#!/usr/bin/env python3
"""Round 50b — 8 entry recanonical PDF re-crawl.

audit-pdf-source.py 가 6 entry "both-wrong" + 2 entry "unreadable" 로 표시한
8개 GuideOne entry 의 진짜 canonical CPG PDF 를 web-search 로 찾아 폴백
URL 들을 시도, 첫 100 bytes %PDF- 검증 통과한 첫 번째 PDF 를
content/assets/<id>/ 에 저장 + manifest.json 에 추가한다.

특성:
  - 정중한 (polite) 크롤러: 2초 delay, identifying UA "GuideOne-research/1.0"
  - paywall (NEJM/Lancet/Wiley/Springer/LWW) skip
  - PDF 무결성 검증 (first 100 bytes startswith b'%PDF-')
  - idempotent: 이미 manifest 에 같은 filename 있으면 skip
  - failure 시 status 에 reason 기록 후 continue (다음 fallback 시도)

Usage:
    python3 scripts/crawl-r50-recanonical.py            # 모든 8개
    python3 scripts/crawl-r50-recanonical.py --id I08
    python3 scripts/crawl-r50-recanonical.py --dry-run

각 ID 의 후보 URL 은 본 파일 상단 CANDIDATES 에 정의 (web-search 결과
+ Wayback fallback). 첫 번째 성공하는 URL 만 추가하고 stop (canonical 1
개만 필요).
"""
from __future__ import annotations

import argparse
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
ASSETS_DIR = ROOT / "content" / "assets"

USER_AGENT = "GuideOne-research/1.0 (medical guidelines indexer; bokeumi03@gmail.com)"
TIMEOUT = 30
MAX_PDF_BYTES = 60 * 1024 * 1024  # 60 MB — IPF guideline can be large
SLEEP_BETWEEN = 2.0  # polite

# ssl context for older society sites with weak certs
_SSL_CTX = ssl.create_default_context()
_SSL_CTX.check_hostname = False
_SSL_CTX.verify_mode = ssl.CERT_NONE


# Domains we will NOT attempt (paywalls / login redirects)
PAYWALL_DOMAINS = {
    "journals.lww.com",
    "link.springer.com",  # 303 to login
    "www.nejm.org",
    "www.thelancet.com",
    "jamanetwork.com",
    "onlinelibrary.wiley.com",
    "www.atsjournals.org",  # also paywalled — use thoracic.org direct PDF instead
}


# Per-ID candidate canonical PDF URLs (ordered by preference).
# First successful download wins.
CANDIDATES: dict[str, list[dict]] = {
    "I08": [
        {
            "url": "https://www.accjournal.org/upload/pdf/acc-2024-00920.pdf",
            "text": "Early management of adult sepsis and septic shock: Korean clinical practice guidelines (KSA 2024)",
        },
    ],
    "INT_C61": [
        # SCCM/ESICM 2026 children quick guide infographic (open access)
        {
            "url": "https://mcusercontent.com/acff250cf3d0418bbe904af42/files/640adb17-9ef2-6c34-398e-b5a43624a87b/SSC_Children_Quick_Guide_Infographic_2026.01.pdf",
            "text": "SSC Children Quick Guide Infographic 2026 (SCCM/ESICM)",
        },
        # SCCM-hosted fallback path for children quick guide
        {
            "url": "https://www.sccm.org/SCCM/media/SCCM/PDFs/SSC-Children-Quick-Guide-Infographic-2026.pdf",
            "text": "SSC Children Quick Guide Infographic 2026 (SCCM mirror)",
        },
    ],
    "INT_C63": [
        # PADIS 2025 — augusta.edu open mirror of CCM article
        {
            "url": "https://www.augusta.edu/mcg/center-for-digital-health/documents/padis.pdf",
            "text": "PADIS 2025 focused update (augusta.edu open mirror)",
        },
    ],
    "INT_R02": [
        # ATS official PDF (open)
        {
            "url": "https://www.thoracic.org/statements/resources/interstitial-lung-disease/IPF-Full-length.pdf",
            "text": "Idiopathic Pulmonary Fibrosis (an Update) and Progressive Pulmonary Fibrosis 2022 — ATS/ERS/JRS/ALAT CPG (full-length)",
        },
    ],
    "INT_R05": [
        # GINA 2025 strategy report — already in manifest but encrypted.
        # Try the *non-encrypted* unlocked version (scribd serves a clean version
        # but it's hosted via scribd; instead use the GINA-2024 archived which is
        # not encrypted — Round 50b accepts a slightly older canonical if 2025 unreadable)
        {
            "url": "https://ginasthma.org/wp-content/uploads/2025/05/GINA-2025_tracked-for-archive-WMSA.pdf",
            "text": "GINA 2025 Strategy Report — tracked-for-archive (non-encrypted variant)",
        },
        # Wayback fallback for GINA 2025
        {
            "url": "https://web.archive.org/web/2025/https://ginasthma.org/wp-content/uploads/2025/11/GINA-2025-Update-25_11_08-WMS.pdf",
            "text": "GINA 2025 Strategy Report (Wayback fallback)",
        },
    ],
    "INT_W05": [
        # WHO IRIS — confirmed working endpoint
        {
            "url": "https://iris.who.int/bitstream/handle/10665/365135/9789240062382-eng.pdf",
            "text": "WHO AWaRe (Access, Watch, Reserve) Antibiotic Book 2022 (consolidated)",
        },
        # alt IRIS bitstream URL
        {
            "url": "https://iris.who.int/bitstreams/61517f8b-3a34-413c-ae36-67a059ebe485/download",
            "text": "WHO AWaRe Antibiotic Book (IRIS bitstreams)",
        },
    ],
    "KR_RH02": [
        # Korean Journal of Medicine 2022 RA treatment guideline review
        # (closest open-access canonical KR rheum doc that mentions treatment guidelines)
        {
            "url": "https://www.kaim.or.kr/func/download_ekjm.php?filename=NDI4NDQ4ODMucGRm&path=L2hvbWUvdmlydHVhbC9rYWltL2h0ZG9jcy8uLi9la2ptL3VwbG9hZC80Mjg0NDg4My5wZGY%3D",
            "text": "류마티스관절염 치료지침 업데이트 (Korean J Med 2022)",
            "rename_to": "kjm-2022-RA-treatment-guideline-update.pdf",
        },
        # Synapse KoreaMed alternative — RA clinical features and diagnosis (KAMS)
        {
            "url": "https://synapse.koreamed.org/upload/synapsedata/pdfdata/0119jkma/jkma-53-862.pdf",
            "text": "류마티스 관절염의 임상 증상 및 진단 (J Korean Med Assoc)",
        },
    ],
    "INT_E12": [
        # KDIGO 2022 Diabetes-CKD already correct doc. Issue is text extraction.
        # Try fresh re-download in case the cached file is corrupted, and the
        # KDIGO Public Review Draft (sometimes more readable):
        {
            "url": "https://kdigo.org/wp-content/uploads/2022/10/KDIGO-2022-Clinical-Practice-Guideline-for-Diabetes-Management-in-CKD.pdf",
            "text": "KDIGO 2022 Clinical Practice Guideline for Diabetes Management in CKD (re-download)",
            "force": True,  # always re-download, replace existing file
            "rename_to": "KDIGO-2022-Diabetes-CKD-fresh.pdf",
        },
    ],
}


def fetch_pdf(url: str, dest: Path) -> tuple[bool, int, str]:
    """Returns (ok, size, message)."""
    parsed = urllib.parse.urlparse(url)
    if parsed.netloc in PAYWALL_DOMAINS:
        return False, 0, f"skip-paywall ({parsed.netloc})"

    try:
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": USER_AGENT,
                "Accept": "application/pdf,*/*;q=0.8",
            },
        )
        with urllib.request.urlopen(req, timeout=TIMEOUT, context=_SSL_CTX) as r:
            ct = r.headers.get("Content-Type", "").lower()
            # Reject HTML masquerading as PDF
            if "html" in ct and "pdf" not in ct:
                return False, 0, f"got-html-not-pdf (ct={ct})"

            buf = bytearray()
            total = 0
            while True:
                chunk = r.read(64 * 1024)
                if not chunk:
                    break
                buf.extend(chunk)
                total += len(chunk)
                if total > MAX_PDF_BYTES:
                    return False, total, "too-large"

            # PDF integrity check — first 100 bytes
            if not bytes(buf[:8]).startswith(b"%PDF-"):
                return False, total, f"not-pdf (head={bytes(buf[:8])!r})"

            dest.write_bytes(bytes(buf))
            return True, total, "ok"
    except urllib.error.HTTPError as e:
        return False, 0, f"http-{e.code}"
    except urllib.error.URLError as e:
        return False, 0, f"url-error ({type(e.reason).__name__})"
    except Exception as e:
        return False, 0, f"err ({type(e).__name__}: {str(e)[:60]})"


def filename_from_url(url: str, fallback: str | None = None) -> str:
    parsed = urllib.parse.urlparse(url)
    name = Path(parsed.path).name
    if not name or "." not in name:
        name = fallback or "canonical-r50b.pdf"
    if not name.endswith(".pdf"):
        name = name + ".pdf"
    # Sanitize
    name = re.sub(r"[^A-Za-z0-9._\-]", "-", name)
    return name


def manifest_already_has(manifest: dict, filename: str) -> bool:
    for item in manifest.get("items", []):
        if item.get("filename") == filename and item.get("downloaded"):
            return True
    return False


def update_manifest(gid: str, item: dict, source_url: str, anchor_text: str) -> bool:
    mpath = ASSETS_DIR / gid / "manifest.json"
    if not mpath.exists():
        print(f"  [{gid}] manifest.json 없음 — skip")
        return False
    manifest = json.loads(mpath.read_text(encoding="utf-8"))
    if manifest_already_has(manifest, item["filename"]):
        print(f"  [{gid}] 이미 manifest 에 있음 ({item['filename']}) — skip")
        return False
    manifest.setdefault("items", []).insert(
        0,  # prepend so audit picker prefers it
        {
            "url": source_url,
            "text": anchor_text,
            "category": "pdf",
            "downloaded": True,
            "from_subpage": None,
            "from_leaf": False,
            "filename": item["filename"],
            "size_bytes": item["size_bytes"],
            "status": "downloaded-r50b",
            "_round": "50b-recanonical",
        },
    )
    manifest["fetched_at_r50b"] = datetime.now(timezone.utc).isoformat()
    mpath.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    return True


def process_id(gid: str, *, dry_run: bool = False) -> dict:
    candidates = CANDIDATES.get(gid, [])
    result = {
        "id": gid,
        "tried": [],
        "success_url": None,
        "filename": None,
        "size_bytes": 0,
        "status": "no-candidates",
    }
    if not candidates:
        return result

    asset_dir = ASSETS_DIR / gid
    asset_dir.mkdir(parents=True, exist_ok=True)

    mpath = asset_dir / "manifest.json"
    manifest = {}
    if mpath.exists():
        try:
            manifest = json.loads(mpath.read_text(encoding="utf-8"))
        except Exception:
            manifest = {}

    for c in candidates:
        url = c["url"]
        anchor = c.get("text", "")
        force = c.get("force", False)
        rename_to = c.get("rename_to")
        fname = rename_to or filename_from_url(url)
        dest = asset_dir / fname

        # Idempotency: skip if already in manifest (unless force)
        if not force and manifest_already_has(manifest, fname):
            result["tried"].append({"url": url, "fname": fname, "status": "already-in-manifest"})
            result["status"] = "already-have"
            result["filename"] = fname
            print(f"  [{gid}] 이미 보유: {fname}")
            return result

        if dry_run:
            print(f"  [{gid}] (dry-run) → {url} → {dest}")
            result["tried"].append({"url": url, "fname": fname, "status": "dry-run"})
            continue

        print(f"  [{gid}] fetching → {url[:90]} ...")
        ok, size, msg = fetch_pdf(url, dest)
        time.sleep(SLEEP_BETWEEN)
        result["tried"].append({"url": url, "fname": fname, "status": msg, "size": size})

        if ok:
            print(f"  [{gid}]   {fname} ({size:,} bytes) — {msg}")
            updated = update_manifest(gid, {"filename": fname, "size_bytes": size}, url, anchor)
            result["success_url"] = url
            result["filename"] = fname
            result["size_bytes"] = size
            result["status"] = "downloaded" if updated else "downloaded-no-manifest-update"
            return result
        else:
            print(f"  [{gid}]   fail: {msg}")
            # Clean up partial download
            if dest.exists():
                try:
                    dest.unlink()
                except Exception:
                    pass

    result["status"] = "all-fallbacks-failed"
    return result


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--id", help="Single guideline id (default: all)")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    target_ids = [args.id] if args.id else list(CANDIDATES.keys())
    print(f"=== Round 50b recanonical crawl ({len(target_ids)} entries) ===")

    summary = []
    for gid in target_ids:
        print(f"\n[{gid}]")
        r = process_id(gid, dry_run=args.dry_run)
        summary.append(r)

    print("\n=== Summary ===")
    for r in summary:
        marker = "OK" if r["status"].startswith("download") or r["status"] == "already-have" else "FAIL"
        print(f"  {marker:5} {r['id']:10} {r['status']:30} {r.get('filename') or '—'}")

    out = ROOT / "docs" / "_r50_crawl_summary.json"
    out.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\n→ summary written: {out}")

    succeeded = sum(1 for r in summary if r["status"].startswith("download") or r["status"] == "already-have")
    print(f"→ {succeeded}/{len(summary)} succeeded")
    return 0 if succeeded > 0 else 1


if __name__ == "__main__":
    sys.exit(main())
