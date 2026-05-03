#!/usr/bin/env python3
"""Round 44 — deep batch crawler with Wayback fallback.

Goal: move guidelines from Tier 2 (iframe of dead/blocked URL) → Tier 1
(extracted PDF body). Target the 474 entries with NO existing manifest.

Strategy per entry:
    A. If official_url ends with .pdf → download direct.
    B. Fetch official_url HTML. Extract embedded PDF links (same-host or
       common gov/society CDN). Download up to 3.
    C. If A/B yielded nothing OR official_url 404'd, query Wayback Machine
       availability API for the most-recent snapshot of the URL. If a
       snapshot exists, fetch it and re-run step B against the snapshot HTML
       (Wayback rewrites links — we resolve them via urljoin against the
       wayback page).
    D. Mark official_url_status: 'ok' | 'archive' | 'dead' | 'paywall'.

Politeness: 2s sleep between hosts (per-entry). UA identifies project.
Skip paywalls: if host is in a known-paywall set, mark as 'paywall' and
abandon that entry (no Wayback try — the page is inherently subscription).

Idempotent: if `content/assets/<id>/manifest.json` exists AND it has at
least one downloaded PDF, skip the entry entirely. If manifest exists but
no PDFs, retry (we may have crawled with --no-deep before).

Usage:
    python3 scripts/crawl-deep-batch.py
    python3 scripts/crawl-deep-batch.py --limit 200 --by-priority
    python3 scripts/crawl-deep-batch.py --kr-only
    python3 scripts/crawl-deep-batch.py --id C04
    python3 scripts/crawl-deep-batch.py --report-only

Output:
    docs/CRAWL_REPORT_R44.md  (per-entry log + summary)
    content/assets/<id>/manifest.json  (existing schema, augmented with
        `wayback_used`, `wayback_url` fields)
    content/samples/guidelines-index.json  (adds `official_url_status`)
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
REPORT_PATH = ROOT / "docs" / "CRAWL_REPORT_R44.md"

USER_AGENT = (
    "GuideOne-Research-Bot/0.4 (+https://github.com/ingo-lab/Guideone; "
    "Korean clinical guidelines indexing for medical-student app, personal-use)"
)
REQUEST_TIMEOUT = 20
MAX_PDF_BYTES = 50 * 1024 * 1024
SLEEP_BETWEEN_REQUESTS = 2.0
MAX_PDFS_PER_ENTRY = 3

_SSL_CTX = ssl.create_default_context()
_SSL_CTX.check_hostname = False
_SSL_CTX.verify_mode = ssl.CERT_NONE

PDF_RX = re.compile(r"\.pdf(?:\?|$|#)", re.IGNORECASE)
ANCHOR_RX = re.compile(
    r'<a\s+[^>]*?href\s*=\s*["\']([^"\']+)["\'][^>]*>(.*?)</a>',
    re.IGNORECASE | re.DOTALL,
)

# Hosts that we will not try to bypass (paywalled primary literature).
PAYWALL_HOSTS = {
    "www.nejm.org", "nejm.org",
    "www.thelancet.com", "thelancet.com",
    "jamanetwork.com", "www.jamanetwork.com",
    "www.uptodate.com", "uptodate.com",
    "academic.oup.com",
    "www.sciencedirect.com", "sciencedirect.com",
    "onlinelibrary.wiley.com",
    "link.springer.com",
}

# Hosts known to host society PDFs that often work via Wayback even if
# the live site is dead/redirected.
WAYBACK_FRIENDLY_HINTS = (
    "escardio.org", "ahajournals.org", "acc.org", "uroweb.org",
    "easl.eu", "aasld.org", "esmo.org", "rheumatology.org",
    "koreanhypertension.org", "diabetes.or.kr", "kams.or.kr",
    "kma.org", "korl.or.kr", "kdca.go.kr",
)


def http_get(url: str, *, binary: bool = False, max_bytes: int = 3 * 1024 * 1024):
    """Returns (body, content_type, status). body bytes or str depending on binary."""
    try:
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT, context=_SSL_CTX) as r:
            ct = r.headers.get("Content-Type", "")
            if binary:
                # Stream up to MAX_PDF_BYTES
                buf = bytearray()
                while True:
                    chunk = r.read(64 * 1024)
                    if not chunk:
                        break
                    buf.extend(chunk)
                    if len(buf) > MAX_PDF_BYTES:
                        return None, ct, "too-big"
                return bytes(buf), ct, "ok"
            data = r.read(max_bytes)
            if "html" not in ct.lower() and "xml" not in ct.lower() and "json" not in ct.lower():
                # Possibly a PDF being returned at official_url
                return data, ct, "ok"
            try:
                return data.decode("utf-8", errors="replace"), ct, "ok"
            except Exception:
                return None, ct, "decode-fail"
    except urllib.error.HTTPError as e:
        return None, "", f"http-{e.code}"
    except Exception as e:
        return None, "", f"err-{type(e).__name__}"


def strip_tags(s: str) -> str:
    return re.sub(r"<[^>]+>", "", s).strip()


def filename_for(url: str) -> str:
    parsed = urllib.parse.urlparse(url)
    last = Path(parsed.path).name or hashlib.md5(url.encode()).hexdigest()[:12]
    last = re.sub(r"[^\w.-]", "_", last)[:120]
    if not last.lower().endswith(".pdf"):
        last += ".pdf"
    return last


def extract_pdf_links(html: str, base_url: str) -> list[dict]:
    """Pull PDF anchors. Returns list of {url, text}."""
    seen: set[str] = set()
    out: list[dict] = []
    for m in ANCHOR_RX.finditer(html):
        href, inner = m.group(1), m.group(2)
        if not href or href.startswith(("javascript:", "mailto:", "#")):
            continue
        full = urllib.parse.urljoin(base_url, href.strip())
        if full in seen:
            continue
        seen.add(full)
        if PDF_RX.search(full):
            text = strip_tags(inner)[:140]
            out.append({"url": full, "text": text})
        elif re.search(r"(file_download|fileDownload|board_download|/download[/\?]|attach.*?download)",
                       full, re.IGNORECASE):
            text = strip_tags(inner)[:140]
            out.append({"url": full, "text": text})
    return out


def is_pdf_bytes(data: bytes) -> bool:
    return len(data) > 8 and data[:4] == b"%PDF"


def save_pdf(out_dir: Path, url: str, data: bytes, source_label: str) -> dict:
    out_dir.mkdir(parents=True, exist_ok=True)
    fname = filename_for(url)
    dest = out_dir / fname
    # Avoid filename clash
    if dest.exists() and dest.stat().st_size != len(data):
        fname = f"{Path(fname).stem}_{hashlib.md5(url.encode()).hexdigest()[:6]}.pdf"
        dest = out_dir / fname
    dest.write_bytes(data)
    return {
        "url": url,
        "filename": fname,
        "size_bytes": len(data),
        "downloaded": True,
        "category": "pdf",
        "status": "downloaded",
        "source": source_label,
    }


def wayback_lookup(url: str) -> str | None:
    """Return Wayback snapshot URL for the most recent capture, or None."""
    api = f"https://archive.org/wayback/available?url={urllib.parse.quote(url, safe=':/?&=')}"
    body, ct, status = http_get(api, max_bytes=64 * 1024)
    if status != "ok" or not isinstance(body, str):
        return None
    try:
        data = json.loads(body)
    except Exception:
        return None
    snap = (data.get("archived_snapshots") or {}).get("closest") or {}
    if snap.get("available") and snap.get("url"):
        return snap["url"]
    return None


def host_of(url: str) -> str:
    try:
        return (urllib.parse.urlparse(url).hostname or "").lower()
    except Exception:
        return ""


def already_has_pdf(out_dir: Path) -> bool:
    return out_dir.exists() and any(out_dir.glob("*.pdf"))


def crawl_entry(entry: dict, log: list[str]) -> dict:
    """Returns {status, items[], wayback_used, official_url_status}."""
    gid = entry["id"]
    url = entry.get("official_url")
    out_dir = ASSETS_DIR / gid

    result = {
        "guideline_id": gid,
        "official_url": url,
        "fetched_at": datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "html_status": "skipped",
        "wayback_used": False,
        "wayback_url": None,
        "items": [],
    }

    if not url:
        result["html_status"] = "no-url"
        result["official_url_status"] = "dead"
        log.append(f"[{gid}] no-url")
        return result

    h = host_of(url)
    if h in PAYWALL_HOSTS:
        result["html_status"] = "paywall"
        result["official_url_status"] = "paywall"
        log.append(f"[{gid}] paywall: {h}")
        return result

    if already_has_pdf(out_dir):
        result["html_status"] = "skip-cached"
        result["official_url_status"] = "ok"
        log.append(f"[{gid}] skip-cached (PDFs already present)")
        # Still populate items from existing manifest if present
        mf = out_dir / "manifest.json"
        if mf.exists():
            try:
                old = json.loads(mf.read_text(encoding="utf-8"))
                result["items"] = old.get("items", [])
            except Exception:
                pass
        return result

    # Step A — direct PDF
    if PDF_RX.search(url):
        log.append(f"[{gid}] direct-pdf {url}")
        body, ct, st = http_get(url, binary=True)
        if st == "ok" and isinstance(body, bytes) and is_pdf_bytes(body):
            result["items"].append(save_pdf(out_dir, url, body, "direct"))
            result["html_status"] = "ok"
            result["official_url_status"] = "ok"
            return result
        log.append(f"  direct-pdf-failed: {st}")

    # Step B — fetch HTML
    body, ct, st = http_get(url)
    if st == "ok" and isinstance(body, bytes) and is_pdf_bytes(body):
        # official URL HTML page actually serves a PDF
        result["items"].append(save_pdf(out_dir, url, body, "direct-html-was-pdf"))
        result["html_status"] = "ok"
        result["official_url_status"] = "ok"
        return result

    pdf_links: list[dict] = []
    if st == "ok" and isinstance(body, str):
        result["html_status"] = "ok"
        result["official_url_status"] = "ok"
        pdf_links = extract_pdf_links(body, url)
        log.append(f"[{gid}] official ok, {len(pdf_links)} pdf links")
    else:
        result["html_status"] = st
        log.append(f"[{gid}] official {st}")

    # Try downloading up to N PDFs from official page
    downloaded = 0
    for cand in pdf_links[:MAX_PDFS_PER_ENTRY]:
        time.sleep(SLEEP_BETWEEN_REQUESTS)
        b, ct2, st2 = http_get(cand["url"], binary=True)
        if st2 == "ok" and isinstance(b, bytes) and is_pdf_bytes(b):
            item = save_pdf(out_dir, cand["url"], b, "official")
            item["text"] = cand["text"]
            result["items"].append(item)
            downloaded += 1
        else:
            log.append(f"  cand-fail: {cand['url'][:80]} → {st2}")

    if downloaded > 0:
        return result

    # Step C — Wayback fallback
    log.append(f"[{gid}] trying wayback…")
    time.sleep(SLEEP_BETWEEN_REQUESTS)
    snap = wayback_lookup(url)
    if not snap:
        result["official_url_status"] = "dead" if result["html_status"] != "ok" else "ok"
        log.append(f"  no-wayback")
        return result

    result["wayback_used"] = True
    result["wayback_url"] = snap
    log.append(f"  wayback: {snap[:120]}")
    time.sleep(SLEEP_BETWEEN_REQUESTS)
    sb, sct, sst = http_get(snap)
    if sst != "ok":
        log.append(f"  wayback-fetch-fail: {sst}")
        result["official_url_status"] = "dead"
        return result
    if isinstance(sb, bytes) and is_pdf_bytes(sb):
        result["items"].append(save_pdf(out_dir, snap, sb, "wayback-direct"))
        result["official_url_status"] = "archive"
        return result
    if isinstance(sb, str):
        wb_links = extract_pdf_links(sb, snap)
        log.append(f"  wayback {len(wb_links)} pdf links")
        for cand in wb_links[:MAX_PDFS_PER_ENTRY]:
            time.sleep(SLEEP_BETWEEN_REQUESTS)
            b, ct3, st3 = http_get(cand["url"], binary=True)
            if st3 == "ok" and isinstance(b, bytes) and is_pdf_bytes(b):
                item = save_pdf(out_dir, cand["url"], b, "wayback")
                item["text"] = cand["text"]
                result["items"].append(item)
                downloaded += 1
        if downloaded > 0:
            result["official_url_status"] = "archive"
            return result

    # Nothing worked
    result["official_url_status"] = "dead" if result["html_status"] != "ok" else "ok"
    return result


def write_manifest(gid: str, result: dict) -> None:
    out_dir = ASSETS_DIR / gid
    if not result["items"]:
        return
    out_dir.mkdir(parents=True, exist_ok=True)
    mf = out_dir / "manifest.json"
    # Preserve any prior items
    existing_items = []
    if mf.exists():
        try:
            existing = json.loads(mf.read_text(encoding="utf-8"))
            existing_items = existing.get("items", [])
        except Exception:
            pass
    seen_urls = {it.get("url") for it in existing_items}
    for it in result["items"]:
        if it.get("url") not in seen_urls:
            existing_items.append(it)
    manifest = {
        "guideline_id": gid,
        "official_url": result["official_url"],
        "fetched_at": result["fetched_at"],
        "html_status": result["html_status"],
        "wayback_used": result["wayback_used"],
        "wayback_url": result["wayback_url"],
        "items": existing_items,
    }
    mf.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--limit", type=int, default=200)
    ap.add_argument("--id", type=str)
    ap.add_argument("--kr-only", action="store_true")
    ap.add_argument("--by-priority", action="store_true",
                    help="Sort uncrawled entries by priority desc, then crawl --limit of them.")
    ap.add_argument("--report-only", action="store_true",
                    help="Just regenerate report from manifests; no fetch.")
    args = ap.parse_args()

    if not CATALOG.exists():
        print(f"[err] catalog missing: {CATALOG}", file=sys.stderr)
        return 1
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    entries = catalog.get("guidelines", [])

    if args.id:
        entries = [e for e in entries if e["id"] == args.id]
    elif args.kr_only:
        entries = [e for e in entries if (e.get("region") or "kr") == "kr"]

    # Filter to those without PDFs unless --id
    if not args.id and not args.report_only:
        entries = [e for e in entries if not already_has_pdf(ASSETS_DIR / e["id"])]
        if args.by_priority:
            entries.sort(key=lambda e: (-(e.get("priority") or 0), e["id"]))
        entries = entries[: args.limit]

    print(f"Crawling {len(entries)} entries")
    log: list[str] = []
    summary = {
        "attempted": 0, "ok": 0, "archive": 0, "dead": 0, "paywall": 0,
        "skipped_cached": 0, "items_downloaded": 0,
        "by_region": {},
    }
    statuses_to_write: dict[str, str] = {}

    for i, e in enumerate(entries, 1):
        if args.report_only:
            break
        gid = e["id"]
        region = e.get("region", "kr")
        try:
            res = crawl_entry(e, log)
        except Exception as ex:
            log.append(f"[{gid}] EXC {type(ex).__name__}: {ex}")
            continue
        write_manifest(gid, res)
        summary["attempted"] += 1
        st = res.get("official_url_status", "?")
        statuses_to_write[gid] = st
        if st in ("ok", "archive", "dead", "paywall"):
            summary[st] = summary.get(st, 0) + 1
        if res.get("html_status") == "skip-cached":
            summary["skipped_cached"] += 1
        downloads = sum(1 for it in res["items"] if it.get("downloaded"))
        summary["items_downloaded"] += downloads
        rkey = summary["by_region"].setdefault(region, {"attempted": 0, "ok": 0, "archive": 0, "dead": 0, "paywall": 0, "downloads": 0})
        rkey["attempted"] += 1
        if st in rkey:
            rkey[st] += 1
        rkey["downloads"] += downloads
        if i % 10 == 0:
            print(f"  [{i}/{len(entries)}] {gid} → {st} ({downloads} dl)")
        # Polite throttle between entries (in addition to per-request)
        time.sleep(SLEEP_BETWEEN_REQUESTS)

    # Update guidelines-index.json with official_url_status
    if statuses_to_write:
        for e in catalog["guidelines"]:
            if e["id"] in statuses_to_write:
                e["official_url_status"] = statuses_to_write[e["id"]]
        CATALOG.write_text(
            json.dumps(catalog, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        print(f"Updated catalog with {len(statuses_to_write)} url-status tags")

    # Write report
    REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
    lines = ["# Round 44 — Deep Crawl Report", ""]
    lines.append(f"Generated: {datetime.now(timezone.utc).isoformat(timespec='seconds')}")
    lines.append("")
    lines.append("## Summary")
    lines.append("")
    lines.append(f"- attempted: {summary['attempted']}")
    lines.append(f"- ok (live URL worked): {summary.get('ok', 0)}")
    lines.append(f"- archive (Wayback rescued): {summary.get('archive', 0)}")
    lines.append(f"- dead: {summary.get('dead', 0)}")
    lines.append(f"- paywall: {summary.get('paywall', 0)}")
    lines.append(f"- PDFs downloaded: {summary['items_downloaded']}")
    lines.append("")
    lines.append("## By region")
    lines.append("")
    lines.append("| region | attempted | ok | archive | dead | paywall | PDFs |")
    lines.append("|---|---|---|---|---|---|---|")
    for region, r in sorted(summary["by_region"].items()):
        lines.append(
            f"| {region} | {r['attempted']} | {r.get('ok', 0)} | "
            f"{r.get('archive', 0)} | {r.get('dead', 0)} | "
            f"{r.get('paywall', 0)} | {r['downloads']} |"
        )
    lines.append("")
    lines.append("## Per-entry log (last 400 lines)")
    lines.append("")
    lines.append("```")
    lines.extend(log[-400:])
    lines.append("```")
    REPORT_PATH.write_text("\n".join(lines), encoding="utf-8")
    print()
    print(f"Report → {REPORT_PATH.relative_to(ROOT)}")
    print("=== Summary ===")
    for k, v in summary.items():
        if k != "by_region":
            print(f"  {k}: {v}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
