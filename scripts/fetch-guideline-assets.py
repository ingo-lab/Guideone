#!/usr/bin/env python3
"""Round 23 v2 — 학회 사이트 깊이 크롤 + 자료 다운로드.

각 가이드라인 official_url 페치 후:
1. 페이지 내 직접 PDF 링크
2. **Sub-section** 링크 (공지사항·자료실·진료지침·notice·archive·resources)
   를 1단계 더 따라가서 추가 PDF 수집
3. Google Drive / Dropbox / OneDrive 공유 링크 (직다운 시도 후 실패시 link-only)
4. fact sheet / quick reference / algorithm 같은 부속 문서

사용법:
    python3 scripts/fetch-guideline-assets.py                  # 전체 271
    python3 scripts/fetch-guideline-assets.py --limit 10
    python3 scripts/fetch-guideline-assets.py --id C01
    python3 scripts/fetch-guideline-assets.py --kr-only
    python3 scripts/fetch-guideline-assets.py --intl-only
    python3 scripts/fetch-guideline-assets.py --no-deep        # depth-1만 (공지사항 follow X)

실패 (timeout / 403 / 404 / SSL) 는 silent skip — manifest 에 status 만 기록.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import ssl
import sys
import time
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOG = ROOT / "content" / "samples" / "guidelines-index.json"
ASSETS_DIR = ROOT / "content" / "assets"

USER_AGENT = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 "
    "(KHTML, like Gecko) Version/17.0 Safari/605.1.15 GuideOne/0.3"
)
REQUEST_TIMEOUT = 15
MAX_PDF_BYTES = 50 * 1024 * 1024  # 50 MB
SLEEP_BETWEEN = 0.5
ITEMS_PER_GUIDELINE_CAP = 30

# Permissive SSL context for older society sites with self-signed / weak certs
_SSL_CTX = ssl.create_default_context()
_SSL_CTX.check_hostname = False
_SSL_CTX.verify_mode = ssl.CERT_NONE

# Asset categorisation patterns
PDF_RX = re.compile(r"\.pdf(?:\?|$|#)", re.IGNORECASE)
DRIVE_RX = re.compile(
    r"(?:drive\.google\.com|docs\.google\.com|dropbox\.com|"
    r"onedrive\.live\.com|1drv\.ms|sharepoint\.com)",
    re.IGNORECASE,
)
GDRIVE_FILE_ID_RX = re.compile(r"drive\.google\.com/file/d/([a-zA-Z0-9_-]+)")
GDRIVE_OPEN_ID_RX = re.compile(r"[?&]id=([a-zA-Z0-9_-]+)")
FACTSHEET_KW = re.compile(
    r"fact[\s_-]*sheet|summary|quick[\s_-]*ref|cheat[\s_-]*sheet|"
    r"한장\s*요약|요약본|핵심\s*요약|pocket|핸드북|handbook",
    re.IGNORECASE,
)
ALGORITHM_KW = re.compile(
    r"algorithm|flowchart|알고리즘|치료\s*흐름도|진료\s*흐름|decision[\s_-]*tree",
    re.IGNORECASE,
)

# Sub-section follow patterns — links that LOOK like archives/notice/library
SUB_FOLLOW_KW = re.compile(
    r"공지사항|자료실|진료지침|학회자료|guideline|notice|archive|resource|"
    r"reference|library|publication|document|download|발간물|간행물|"
    r"학술자료|연구자료|publications?|guidelines?|reports?",
    re.IGNORECASE,
)

# Reject obvious noise links (login / member / mypage / search)
SUB_REJECT_KW = re.compile(
    r"login|signin|signup|register|member|mypage|cart|search\?|admin|logout|"
    r"로그인|회원가입|마이페이지",
    re.IGNORECASE,
)


def fetch_html(url: str) -> tuple[str | None, str]:
    """Returns (html or None, status_string)."""
    try:
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT, context=_SSL_CTX) as r:
            data = r.read(3 * 1024 * 1024)
            ct = r.headers.get("Content-Type", "")
            if "html" not in ct.lower():
                return None, "not-html"
            try:
                return data.decode("utf-8", errors="replace"), "ok"
            except Exception:
                return None, "decode-fail"
    except Exception as e:
        return None, f"err: {type(e).__name__}"


def fetch_binary(url: str, dest: Path) -> tuple[bool, int, str | None]:
    try:
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT, context=_SSL_CTX) as r:
            ct = r.headers.get("Content-Type", "").lower()
            # Reject HTML masquerading as PDF (Drive 'view' page returns HTML)
            if "html" in ct and "pdf" not in ct:
                return False, 0, "got-html-not-pdf"
            total = 0
            with dest.open("wb") as f:
                while True:
                    chunk = r.read(64 * 1024)
                    if not chunk:
                        break
                    total += len(chunk)
                    if total > MAX_PDF_BYTES:
                        f.close()
                        dest.unlink(missing_ok=True)
                        return False, 0, f"size > {MAX_PDF_BYTES}"
                    f.write(chunk)
            # Sanity check: real PDFs start with %PDF
            if total < 8 or dest.read_bytes()[:4] != b"%PDF":
                dest.unlink(missing_ok=True)
                return False, 0, "not-a-pdf"
            return True, total, None
    except Exception as e:
        return False, 0, f"{type(e).__name__}"


# ───────────────── HTML parsing ─────────────────

ANCHOR_RX = re.compile(
    r'<a\s+[^>]*?href\s*=\s*["\']([^"\']+)["\'][^>]*>(.*?)</a>',
    re.IGNORECASE | re.DOTALL,
)


def strip_tags(s: str) -> str:
    return re.sub(r"<[^>]+>", "", s).strip()


def normalize_url(href: str, base: str) -> str | None:
    if not href:
        return None
    href = href.strip()
    if href.startswith(("javascript:", "mailto:", "tel:", "#")):
        return None
    return urllib.parse.urljoin(base, href)


def categorize(url: str, anchor_text: str) -> str | None:
    if PDF_RX.search(url):
        return "pdf"
    if DRIVE_RX.search(url):
        return "drive"
    if FACTSHEET_KW.search(anchor_text) or FACTSHEET_KW.search(url):
        return "factsheet"
    if ALGORITHM_KW.search(anchor_text) or ALGORITHM_KW.search(url):
        return "algorithm"
    return None


def is_followable_subpage(url: str, anchor_text: str, base_host: str) -> bool:
    """Should we recurse into this link?"""
    if SUB_REJECT_KW.search(url) or SUB_REJECT_KW.search(anchor_text):
        return False
    parsed = urllib.parse.urlparse(url)
    # Same host only — don't wander off to external sites
    if parsed.hostname and parsed.hostname.lstrip("www.") != base_host.lstrip("www."):
        return False
    return bool(SUB_FOLLOW_KW.search(url) or SUB_FOLLOW_KW.search(anchor_text))


def filename_for(url: str) -> str:
    parsed = urllib.parse.urlparse(url)
    last = Path(parsed.path).name or hashlib.md5(url.encode()).hexdigest()[:12]
    last = re.sub(r"[^\w.-]", "_", last)[:120]
    if not last.lower().endswith(".pdf"):
        last += ".pdf"
    return last


def gdrive_direct_url(url: str) -> str | None:
    """Convert a Google Drive share URL to a direct-download URL (best effort).

    Works for 'anyone with link can view' files. Authenticated/restricted
    files still won't download — caller falls back to link-only.
    """
    m = GDRIVE_FILE_ID_RX.search(url) or GDRIVE_OPEN_ID_RX.search(url)
    if not m:
        return None
    fid = m.group(1)
    return f"https://drive.google.com/uc?export=download&id={fid}"


def extract_links(html: str, base_url: str) -> list[dict]:
    """Pull all anchors from html → list of {url, text, category, follow}."""
    parsed_base = urllib.parse.urlparse(base_url)
    base_host = parsed_base.hostname or ""
    seen: set[str] = set()
    out: list[dict] = []
    for m in ANCHOR_RX.finditer(html):
        href, inner = m.group(1), m.group(2)
        full = normalize_url(href, base_url)
        if not full or full in seen:
            continue
        seen.add(full)
        text = strip_tags(inner)[:140]
        cat = categorize(full, text)
        follow = is_followable_subpage(full, text, base_host)
        if cat or follow:
            out.append({"url": full, "text": text, "category": cat, "follow": follow})
    return out


# ───────────────── per-guideline run ─────────────────


def resolve_leaf_page(url: str, anchor_text: str) -> list[dict]:
    """Fetch a 'leaf' page (e.g. notice viewer) and pull out direct download
    links — PDFs / Drive shares / file-attachment endpoints. Returns a list
    of {url, text, category} dicts (max 4 per leaf).
    """
    html, _ = fetch_html(url)
    if html is None:
        return []
    out: list[dict] = []
    seen: set[str] = set()
    for m in ANCHOR_RX.finditer(html):
        href, inner = m.group(1), m.group(2)
        full = normalize_url(href, url)
        if not full or full in seen:
            continue
        seen.add(full)
        text = strip_tags(inner)[:140]
        # Direct PDF
        if PDF_RX.search(full):
            out.append({"url": full, "text": text or anchor_text, "category": "pdf"})
            continue
        # Drive share
        if DRIVE_RX.search(full):
            out.append({"url": full, "text": text or anchor_text, "category": "drive"})
            continue
        # KR society common attach endpoints
        if re.search(r"(file_download|fileDownload|attach|board.*?download|board_download|/files?/|download\.php)",
                     full, re.IGNORECASE):
            out.append({"url": full, "text": text or anchor_text, "category": "pdf"})
            continue
        if len(out) >= 4:
            break
    return out


def process_entry(entry: dict, deep: bool = True, dry_run: bool = False) -> dict:
    gid = entry["id"]
    url = entry.get("official_url")
    out_dir = ASSETS_DIR / gid
    manifest_path = out_dir / "manifest.json"
    manifest = {
        "guideline_id": gid,
        "official_url": url,
        "fetched_at": datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "html_status": "skipped",
        "subpages_followed": 0,
        "leaf_pages_resolved": 0,
        "items": [],
    }
    if not url:
        manifest["html_status"] = "no-url"
        return manifest

    print(f"[{gid}] {url}")
    html, status = fetch_html(url)
    if html is None:
        manifest["html_status"] = status
        return manifest
    manifest["html_status"] = "ok"

    # Pass 1 — links from official page itself
    candidates_map: dict[str, dict] = {}
    subpages_to_follow: list[dict] = []
    for link in extract_links(html, url):
        if link["category"]:
            candidates_map[link["url"]] = {
                "url": link["url"],
                "text": link["text"],
                "category": link["category"],
                "from_subpage": None,
            }
        elif link["follow"] and deep:
            subpages_to_follow.append(link)

    # Pass 2 — follow up to 5 sub-pages, harvest more candidates
    if deep:
        for sub in subpages_to_follow[:5]:
            sub_url = sub["url"]
            if sub_url == url:
                continue
            print(f"  → sub: {sub['text'][:40] or sub_url}")
            time.sleep(SLEEP_BETWEEN)
            sub_html, _ = fetch_html(sub_url)
            if sub_html is None:
                continue
            manifest["subpages_followed"] += 1
            for sub_link in extract_links(sub_html, sub_url):
                if sub_link["category"] and sub_link["url"] not in candidates_map:
                    candidates_map[sub_link["url"]] = {
                        "url": sub_link["url"],
                        "text": sub_link["text"],
                        "category": sub_link["category"],
                        "from_subpage": sub_url,
                    }

    # Pass 3 — for non-PDF/non-Drive candidates that are factsheet/algorithm,
    # fetch the leaf page and extract embedded PDF/Drive links. Replace the
    # leaf candidate with the resolved direct downloads.
    if deep:
        leaf_to_resolve = [
            c for c in candidates_map.values()
            if c["category"] in ("factsheet", "algorithm")
            and not PDF_RX.search(c["url"])
            and not DRIVE_RX.search(c["url"])
        ]
        for leaf in leaf_to_resolve[:12]:  # cap leaf resolutions per guideline
            print(f"  ↳ leaf: {leaf['text'][:50]}")
            time.sleep(SLEEP_BETWEEN)
            embeds = resolve_leaf_page(leaf["url"], leaf["text"])
            if not embeds:
                continue
            manifest["leaf_pages_resolved"] += 1
            # Drop the leaf candidate, add the embedded direct downloads
            candidates_map.pop(leaf["url"], None)
            for emb in embeds:
                if emb["url"] in candidates_map:
                    continue
                candidates_map[emb["url"]] = {
                    "url": emb["url"],
                    "text": leaf["text"] + (f" · {emb['text']}" if emb["text"] else ""),
                    "category": emb["category"],
                    "from_subpage": leaf["url"],
                    "from_leaf": True,
                }

    candidates = list(candidates_map.values())
    print(
        f"  found {len(candidates)} candidates "
        f"({manifest['subpages_followed']} subpages, {manifest['leaf_pages_resolved']} leaf-resolved)"
    )
    if not candidates:
        return manifest

    if dry_run:
        manifest["items"] = candidates
        return manifest

    out_dir.mkdir(parents=True, exist_ok=True)
    for cand in candidates[:ITEMS_PER_GUIDELINE_CAP]:
        item = {
            "url": cand["url"],
            "text": cand["text"],
            "category": cand["category"],
            "downloaded": False,
            "from_subpage": cand.get("from_subpage"),
            "from_leaf": cand.get("from_leaf", False),
        }
        target_url = cand["url"]
        is_pdf_attempt = False

        if cand["category"] == "pdf":
            is_pdf_attempt = True
        elif cand["category"] == "drive":
            direct = gdrive_direct_url(cand["url"])
            if direct:
                target_url = direct
                is_pdf_attempt = True
                item["resolved_url"] = direct

        if is_pdf_attempt:
            fname = filename_for(
                target_url if not target_url.startswith("https://drive.google.com/uc")
                else f"{cand['category']}_{hashlib.md5(cand['url'].encode()).hexdigest()[:10]}.pdf"
            )
            dest = out_dir / fname
            if dest.exists() and dest.stat().st_size > 0:
                item["downloaded"] = True
                item["filename"] = fname
                item["size_bytes"] = dest.stat().st_size
                item["status"] = "already-cached"
            else:
                ok, n, err = fetch_binary(target_url, dest)
                item["downloaded"] = ok
                item["filename"] = fname if ok else None
                item["size_bytes"] = n if ok else 0
                item["status"] = "downloaded" if ok else f"failed: {err}"
                time.sleep(SLEEP_BETWEEN)
        else:
            item["status"] = "link-only"
        manifest["items"].append(item)

    manifest_path.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    return manifest


def main() -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--limit", type=int, default=None)
    p.add_argument("--id", type=str, default=None)
    p.add_argument("--kr-only", action="store_true")
    p.add_argument("--intl-only", action="store_true")
    p.add_argument("--no-deep", action="store_true", help="Don't follow sub-pages")
    p.add_argument("--dry-run", action="store_true")
    p.add_argument(
        "--missing-only",
        action="store_true",
        help="Skip guidelines whose manifest.json already exists (resume mode).",
    )
    args = p.parse_args()

    if not CATALOG.exists():
        print(f"[err] catalog missing: {CATALOG}", file=sys.stderr)
        return 1
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    entries = catalog.get("guidelines", [])

    if args.id:
        entries = [g for g in entries if g["id"] == args.id]
    elif args.kr_only:
        entries = [g for g in entries if (g.get("region") or "kr") == "kr"]
    elif args.intl_only:
        entries = [g for g in entries if g.get("region") == "intl"]

    # --missing-only: skip if manifest.json already exists for this guideline.
    # Used for resumable batch runs across the full 665-guideline catalog —
    # the first N runs don't have to re-process the same 200 successes.
    if args.missing_only:
        before = len(entries)
        entries = [g for g in entries if not (ASSETS_DIR / g["id"] / "manifest.json").exists()]
        print(
            f"[--missing-only] skip {before - len(entries)} already-manifested → "
            f"{len(entries)} to process",
            file=sys.stderr,
        )

    if args.limit:
        entries = entries[: args.limit]

    print(f"Processing {len(entries)} entries (deep={not args.no_deep}, dry={args.dry_run})")
    ASSETS_DIR.mkdir(parents=True, exist_ok=True)

    summary = {
        "ok": 0,
        "fetch_failed": 0,
        "no_url": 0,
        "subpages_followed_total": 0,
        "items_total": 0,
        "downloaded_total": 0,
    }
    for e in entries:
        m = process_entry(e, deep=not args.no_deep, dry_run=args.dry_run)
        if m["html_status"] == "ok":
            summary["ok"] += 1
        elif m["html_status"] == "no-url":
            summary["no_url"] += 1
        else:
            summary["fetch_failed"] += 1
        summary["subpages_followed_total"] += m.get("subpages_followed", 0)
        summary["items_total"] += len(m["items"])
        summary["downloaded_total"] += sum(1 for i in m["items"] if i.get("downloaded"))

    print()
    print("=== Summary ===")
    for k, v in summary.items():
        print(f"  {k}: {v}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
