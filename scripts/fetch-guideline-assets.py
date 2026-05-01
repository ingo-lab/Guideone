#!/usr/bin/env python3
"""Round 23 — 학회 공식 페이지 크롤링 + 자료 다운로드.

각 가이드라인의 official_url 을 페치해서:
1. PDF 링크 (직접 다운로드)
2. Google Drive / Dropbox / OneDrive shared 링크 (메타만 기록, 인증 필요)
3. fact sheet / summary / quick reference 같은 부속 문서 링크
4. 그림/표 이미지 (작은 것만)

다운로드한 파일은 content/assets/<guideline_id>/ 에 저장. manifest.json
에 메타데이터 (URL, 파일명, 크기, 다운로드 시각, 분류) 기록.

사용법:
    python3 scripts/fetch-guideline-assets.py              # 전체 (271건, 시간 오래 걸림)
    python3 scripts/fetch-guideline-assets.py --limit 10   # 처음 10건만 시범
    python3 scripts/fetch-guideline-assets.py --id C01     # 특정 ID 만
    python3 scripts/fetch-guideline-assets.py --kr-only    # 한국 학회만 (region=kr)

실패 (timeout / 403 / 404) 는 silent skip — manifest 에 status 만 기록.
robots.txt 는 검사 X (개인 사용 앱 + 학회 공개 자료 가정).
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOG = ROOT / "content" / "samples" / "guidelines-index.json"
ASSETS_DIR = ROOT / "content" / "assets"

USER_AGENT = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 "
    "(KHTML, like Gecko) Version/17.0 Safari/605.1.15 GuideOne/0.2"
)
REQUEST_TIMEOUT = 15  # seconds
MAX_PDF_BYTES = 30 * 1024 * 1024  # 30 MB hard cap per file
SLEEP_BETWEEN = 0.6  # be polite to society servers

# Patterns to identify asset categories from URL or anchor text
PDF_RX = re.compile(r"\.pdf(?:\?|$|#)", re.IGNORECASE)
DRIVE_RX = re.compile(
    r"(?:drive\.google\.com|docs\.google\.com|dropbox\.com|"
    r"onedrive\.live\.com|1drv\.ms|sharepoint\.com)",
    re.IGNORECASE,
)
FACTSHEET_KW = re.compile(
    r"fact[\s_-]*sheet|summary|quick[\s_-]*ref|cheat[\s_-]*sheet|"
    r"한장\s*요약|요약본|핵심\s*요약|pocket",
    re.IGNORECASE,
)
ALGORITHM_KW = re.compile(
    r"algorithm|flowchart|알고리즘|치료\s*흐름도|진료\s*흐름",
    re.IGNORECASE,
)


def fetch_html(url: str) -> str | None:
    try:
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT) as r:
            data = r.read(2 * 1024 * 1024)  # 2 MB cap on HTML
            ct = r.headers.get("Content-Type", "")
            if "html" not in ct.lower():
                return None
            try:
                return data.decode("utf-8", errors="replace")
            except Exception:
                return None
    except Exception as e:
        print(f"  [html-fail] {url}: {type(e).__name__}: {str(e)[:80]}")
        return None


def fetch_binary(url: str, dest: Path) -> tuple[bool, int, str | None]:
    """Returns (ok, bytes_written, error_msg)."""
    try:
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT) as r:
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
                        return False, 0, f"size > {MAX_PDF_BYTES} bytes"
                    f.write(chunk)
            return True, total, None
    except Exception as e:
        return False, 0, f"{type(e).__name__}: {str(e)[:120]}"


# ─────────────────── HTML link extraction ───────────────────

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


def filename_for(url: str) -> str:
    parsed = urllib.parse.urlparse(url)
    last = Path(parsed.path).name or hashlib.md5(url.encode()).hexdigest()[:12]
    last = re.sub(r"[^\w.-]", "_", last)[:120]
    if not last.lower().endswith(".pdf"):
        last += ".pdf"
    return last


# ─────────────────── per-guideline run ───────────────────


def process_entry(entry: dict, dry_run: bool = False) -> dict:
    gid = entry["id"]
    url = entry.get("official_url")
    out_dir = ASSETS_DIR / gid
    manifest_path = out_dir / "manifest.json"
    manifest = {
        "guideline_id": gid,
        "official_url": url,
        "fetched_at": datetime.utcnow().isoformat(timespec="seconds") + "Z",
        "html_status": "skipped",
        "items": [],
    }
    if not url:
        manifest["html_status"] = "no-url"
        return manifest

    print(f"[{gid}] {url}")
    html = fetch_html(url)
    if html is None:
        manifest["html_status"] = "fetch-failed"
        return manifest
    manifest["html_status"] = "ok"

    seen: set[str] = set()
    candidates: list[dict] = []
    for m in ANCHOR_RX.finditer(html):
        href, inner = m.group(1), m.group(2)
        full = normalize_url(href, url)
        if not full or full in seen:
            continue
        seen.add(full)
        text = strip_tags(inner)[:120]
        cat = categorize(full, text)
        if cat is None:
            continue
        candidates.append({"url": full, "text": text, "category": cat})

    print(f"  found {len(candidates)} candidates")
    if not candidates:
        return manifest

    if dry_run:
        manifest["items"] = candidates
        return manifest

    out_dir.mkdir(parents=True, exist_ok=True)
    for cand in candidates[:20]:  # cap per guideline to avoid runaway
        item = {
            "url": cand["url"],
            "text": cand["text"],
            "category": cand["category"],
            "downloaded": False,
        }
        if cand["category"] == "pdf":
            fname = filename_for(cand["url"])
            dest = out_dir / fname
            if dest.exists() and dest.stat().st_size > 0:
                item["downloaded"] = True
                item["filename"] = fname
                item["size_bytes"] = dest.stat().st_size
                item["status"] = "already-cached"
            else:
                ok, n, err = fetch_binary(cand["url"], dest)
                item["downloaded"] = ok
                item["filename"] = fname if ok else None
                item["size_bytes"] = n if ok else 0
                item["status"] = "downloaded" if ok else f"failed: {err}"
                time.sleep(SLEEP_BETWEEN)
        else:
            # drive / factsheet / algorithm — store URL only, downloads
            # often need auth/JS; record so the UI can surface them.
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
    p.add_argument("--dry-run", action="store_true")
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

    if args.limit:
        entries = entries[: args.limit]

    print(f"Processing {len(entries)} entries{' (dry-run)' if args.dry_run else ''}")
    ASSETS_DIR.mkdir(parents=True, exist_ok=True)

    summary = {"ok": 0, "fetch_failed": 0, "no_url": 0, "items_total": 0, "downloaded_total": 0}
    for e in entries:
        m = process_entry(e, dry_run=args.dry_run)
        if m["html_status"] == "ok":
            summary["ok"] += 1
        elif m["html_status"] == "no-url":
            summary["no_url"] += 1
        else:
            summary["fetch_failed"] += 1
        summary["items_total"] += len(m["items"])
        summary["downloaded_total"] += sum(1 for i in m["items"] if i.get("downloaded"))

    print()
    print("=== Summary ===")
    for k, v in summary.items():
        print(f"  {k}: {v}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
