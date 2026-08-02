#!/usr/bin/env python3
"""Round 32 — body ingest orchestrator for ALL 665 catalog entries.

Goal: every guideline in `content/samples/guidelines-index.json` ends up with a
`content/bodies/<id>.json` file.

⚠️  NAMING COLLISION — read before touching this file. The "Tier 1/2/3" ladder
below is about **how we can access the content** (parse a PDF / iframe it /
link out). It is NOT the "Tier 1/2/3" in `docs/GUIDELINE_LICENSE_TIERS.md`,
which is about **what we are legally allowed to display**. The two axes are
independent: an ACC/AHA guideline is access-Tier-1 (we have the PDF) and
license-Tier-3 (link-only forever). Round 307 added `lib.license_gate` so this
script consults the licensing axis before writing any extracted full text.

Access-tier ladder:

    Tier 1 — extracted from PDF (best). Reuses `extract-body-from-pdf.py`
             logic via importable helpers (pick_main_pdf, extract_text_per_page,
             split_into_sections, build_body).

    Tier 2 — iframe-embed stub. official_url is HTML and looks embeddable
             (no .pdf, not obviously a paywall). Mobile reader will render
             an inline iframe of `embed_url`.

    Tier 3 — link-only stub. official_url missing OR PDF-only OR known
             paywalled / blocked. Mobile reader shows external CTA only.

Schema additions (Round 32):
    - tier:      1 | 2 | 3
    - is_embed:  bool   (true only when tier == 2)
    - embed_url: str?   (for tier 2; the URL to iframe)

Existing fields are preserved. Hand-curated bodies (`_status` other than
"stub-auto" / "ingested-pdf") are skipped entirely except to backfill
the new tier/is_embed fields if missing.

Idempotent: re-runs do nothing on already-tier-tagged entries.

Usage:
    python3 scripts/ingest-all-bodies.py
    python3 scripts/ingest-all-bodies.py --force      # re-ingest tier 2/3 stubs
    python3 scripts/ingest-all-bodies.py --dry-run
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import sys
from datetime import date
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
CATALOG = ROOT / "content" / "samples" / "guidelines-index.json"
ASSETS_DIR = ROOT / "content" / "assets"
BODIES_DIR = ROOT / "content" / "bodies"

# Round 307 — license gate. `scripts/lib` is a package, but this file may be run
# from any cwd, so put `scripts/` on the path explicitly rather than relying on
# sys.path[0].
sys.path.insert(0, str(ROOT / "scripts"))
from lib.license_gate import (  # noqa: E402
    body_holds_fulltext,
    is_fulltext_allowed,
)

# --- Lazy import sibling extractor (filename has hyphens → use spec loader) ---
_EXTRACT_MOD = None


def _load_extractor():
    global _EXTRACT_MOD
    if _EXTRACT_MOD is not None:
        return _EXTRACT_MOD
    p = ROOT / "scripts" / "extract-body-from-pdf.py"
    spec = importlib.util.spec_from_file_location("_extract_body", p)
    mod = importlib.util.module_from_spec(spec)
    assert spec.loader is not None
    spec.loader.exec_module(mod)
    _EXTRACT_MOD = mod
    return mod


# --- Tier classification heuristics ---

# Domains where iframe embed reliably fails (X-Frame-Options DENY etc.). Use
# Tier 3 (external CTA only) for these.
_KNOWN_BLOCKED_HOSTS = {
    "uptodate.com",
    "www.uptodate.com",
    "nice.org.uk",
    "www.nice.org.uk",
    "ahajournals.org",
    "www.ahajournals.org",
    "academic.oup.com",
    "jamanetwork.com",
    "nejm.org",
    "www.nejm.org",
    "thelancet.com",
    "www.thelancet.com",
    "sciencedirect.com",
    "www.sciencedirect.com",
    "jstage.jst.go.jp",
}


def classify_url(url: str | None) -> tuple[int, str | None]:
    """Return (tier, embed_url). Tier 1 caller handles separately.

    Tier 2 → iframe-embed (HTML page, host not blocked).
    Tier 3 → link-only (no URL, PDF, or known-blocked host).
    """
    if not url:
        return 3, None
    u = url.strip()
    if not u:
        return 3, None
    lower = u.lower()
    # Direct PDF download is fine to embed in <iframe> on web (browsers render
    # native PDF viewer); count as Tier 2 with embed_url.
    if lower.endswith(".pdf"):
        return 2, u
    # Extract host
    try:
        from urllib.parse import urlparse
        host = urlparse(u).hostname or ""
    except Exception:
        host = ""
    if host.lower() in _KNOWN_BLOCKED_HOSTS:
        return 3, u  # external CTA only; we still keep url for the button
    return 2, u


# --- Stub builders ---


def make_tier2_stub(entry: dict, embed_url: str) -> dict[str, Any]:
    title_ko = entry.get("title_ko", "(제목 없음)")
    title_en = entry.get("title_en")
    society_ko = (entry.get("society") or {}).get("name_ko", "—")
    year = entry.get("publication_year")
    version = entry.get("version", "")
    keywords = entry.get("keywords_ko") or []

    overview = [f"{society_ko} · {year} · {version}".strip(" ·")]
    if title_en:
        overview.append(title_en)
    if keywords:
        overview.append("키워드: " + ", ".join(keywords[:8]))

    return {
        "_status": "stub-auto",
        "_comment": (
            "Round 32 — Tier 2 iframe-embed stub. 본문은 학회 공식 페이지에 "
            "임베드되어 표시됩니다. 모바일 reader 가 embed_url 을 iframe 으로 "
            "렌더합니다 (web). native 는 외부 브라우저 fallback."
        ),
        "_generated_at": date.today().isoformat(),
        "tier": 2,
        "is_embed": True,
        "embed_url": embed_url,
        "title_ko": title_ko,
        "title_en": title_en,
        "publisher": society_ko,
        "version": str(version),
        "sections": [
            {
                "heading": "한 줄 요약",
                "level": 2,
                "paragraphs": overview,
            },
            {
                "heading": "본문 임베드",
                "level": 2,
                "paragraphs": [
                    "본문은 학회 공식 페이지에서 임베드되어 표시됩니다.",
                    "임베드가 차단되면 아래 '외부에서 열기' 버튼으로 새 창에서 보세요.",
                ],
            },
        ],
        "references_external": [embed_url],
    }


def make_tier3_stub(entry: dict) -> dict[str, Any]:
    title_ko = entry.get("title_ko", "(제목 없음)")
    title_en = entry.get("title_en")
    society_ko = (entry.get("society") or {}).get("name_ko", "—")
    year = entry.get("publication_year")
    version = entry.get("version", "")
    official = entry.get("official_url")

    overview = [f"{society_ko} · {year} · {version}".strip(" ·")]
    if title_en:
        overview.append(title_en)

    refs: list[str] = []
    if official:
        refs.append(official)

    return {
        "_status": "stub-auto",
        "_comment": (
            "Round 32 — Tier 3 link-only stub. 학회 페이지가 임베드를 차단하거나 "
            "공식 링크가 없어 외부 페이지로만 안내합니다."
        ),
        "_generated_at": date.today().isoformat(),
        "tier": 3,
        "is_embed": False,
        "title_ko": title_ko,
        "title_en": title_en,
        "publisher": society_ko,
        "version": str(version),
        "sections": [
            {
                "heading": "한 줄 요약",
                "level": 2,
                "paragraphs": overview,
            },
            {
                "heading": "외부 링크에서 열람",
                "level": 2,
                "paragraphs": [
                    "이 가이드라인은 학회 공식 페이지에서 직접 열람하세요.",
                    "(학회 사이트가 인앱 임베드를 차단해 외부 브라우저로 안내합니다.)",
                ],
            },
        ],
        "references_external": refs,
    }


# --- Tier 1 ingest (delegate to extractor) ---


MIN_TIER1_TEXT_CHARS = 100


def try_tier1(entry: dict) -> dict[str, Any] | None:
    """Attempt Tier 1 PDF extraction. Returns body dict or None on fail.

    NOTE: "Tier 1" here means *content access method* (we have a PDF we can
    parse) — NOT the licensing tier in docs/GUIDELINE_LICENSE_TIERS.md. An
    ACC/AHA guideline is access-Tier-1 and license-Tier-3 at the same time.
    Round 307 added the licence precondition below; before that, this function
    happily extracted full text from Tier 3 publishers.
    """
    ext = _load_extractor()
    gid = entry["id"]

    # Round 307 license gate — refuse full-text extraction unless the licence
    # is on the Tier 1 allowlist. Returning None makes the caller fall through
    # to a metadata-only Tier 2/3 stub, which is legal for every entry.
    if not is_fulltext_allowed(entry.get("license_type")):
        return None

    pdf = ext.pick_main_pdf(gid)
    if pdf is None:
        return None
    try:
        pages = ext.extract_text_per_page(pdf)
    except Exception:
        return None
    if not pages:
        return None
    total_chars = sum(len(p) for p in pages)
    if total_chars < MIN_TIER1_TEXT_CHARS:
        return None
    sections = ext.split_into_sections(pages)
    if not sections:
        return None
    # Sanity: meaningful section text length
    section_chars = sum(
        sum(len(p) for p in s.get("paragraphs", [])) for s in sections
    )
    if section_chars < MIN_TIER1_TEXT_CHARS:
        return None
    body = ext.build_body(entry, pdf, sections)
    body["tier"] = 1
    body["is_embed"] = False
    return body


# --- Orchestrator ---


def needs_processing(body_path: Path, force: bool) -> tuple[bool, dict | None]:
    """(needs_write, existing_body_or_None)."""
    if not body_path.exists():
        return True, None
    try:
        existing = json.loads(body_path.read_text(encoding="utf-8"))
    except Exception:
        return True, None
    # Already has tier tag → skip unless --force
    if "tier" in existing and not force:
        return False, existing
    return True, existing


def process_entry(
    entry: dict, force: bool = False, dry_run: bool = False
) -> str:
    gid = entry.get("id")
    if not gid:
        return "no-id"
    body_path = BODIES_DIR / f"{gid}.json"
    needs, existing = needs_processing(body_path, force)
    if not needs:
        return f"skip-tier{existing.get('tier')}"  # type: ignore[union-attr]

    # Preserve hand-curated PoC bodies — only backfill tier metadata.
    if existing and existing.get("_status") == "poc-stub":
        existing.setdefault("tier", 1)
        existing.setdefault("is_embed", False)
        if not dry_run:
            body_path.write_text(
                json.dumps(existing, ensure_ascii=False, indent=2),
                encoding="utf-8",
            )
        return "backfill-poc"

    # Existing ingested-pdf — backfill tier=1
    if existing and existing.get("_status") == "ingested-pdf":
        # Round 307 license gate — do NOT rewrite full text that should never
        # have been stored. Refusing to write leaves the file untouched and
        # surfaces the violation in the run summary instead of laundering it
        # through another write. Purging is a deliberate, reviewed act
        # (see docs/round-307-tier3-fulltext-purge.md), not a side effect of
        # a routine ingest run.
        if body_holds_fulltext(existing) and not is_fulltext_allowed(
            entry.get("license_type")
        ):
            print(
                f"  [license-gate] {gid}: existing full text but "
                f"license_type={entry.get('license_type') or 'UNKNOWN'!r} "
                f"is not Tier 1 — refusing to write.",
                file=sys.stderr,
            )
            return "blocked-license"
        existing.setdefault("tier", 1)
        existing.setdefault("is_embed", False)
        if not dry_run:
            body_path.write_text(
                json.dumps(existing, ensure_ascii=False, indent=2),
                encoding="utf-8",
            )
        return "backfill-tier1"

    # Try Tier 1 if PDFs exist
    body = try_tier1(entry)
    if body is not None:
        if not dry_run:
            body_path.write_text(
                json.dumps(body, ensure_ascii=False, indent=2),
                encoding="utf-8",
            )
        return "tier1-extracted"

    # Fall back to Tier 2 / 3 by URL classification
    tier, embed_url = classify_url(entry.get("official_url"))
    if tier == 2 and embed_url:
        body = make_tier2_stub(entry, embed_url)
        result = "tier2-embed"
    else:
        body = make_tier3_stub(entry)
        result = "tier3-linkonly"
    if not dry_run:
        body_path.write_text(
            json.dumps(body, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )
    return result


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true", help="re-process even if tier already set")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--limit", type=int)
    args = ap.parse_args()

    if not CATALOG.exists():
        print(f"[err] catalog missing: {CATALOG}", file=sys.stderr)
        return 1
    BODIES_DIR.mkdir(parents=True, exist_ok=True)

    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    entries = catalog.get("guidelines", [])
    if args.limit:
        entries = entries[: args.limit]

    print(f"Ingesting bodies for {len(entries)} entries (force={args.force}, dry_run={args.dry_run})")
    counts: dict[str, int] = {}
    for i, e in enumerate(entries, start=1):
        try:
            status = process_entry(e, force=args.force, dry_run=args.dry_run)
        except Exception as exc:
            status = f"error-{type(exc).__name__}"
            print(f"  [{e.get('id')}] {status}: {exc}")
        counts[status] = counts.get(status, 0) + 1
        if i % 50 == 0:
            print(f"  ... {i}/{len(entries)} processed")

    print()
    print("=== Summary ===")
    for k, v in sorted(counts.items(), key=lambda x: -x[1]):
        print(f"  {k}: {v}")

    # Tier breakdown over filesystem
    tier_counts = {1: 0, 2: 0, 3: 0, "untagged": 0}
    for f in BODIES_DIR.glob("*.json"):
        try:
            d = json.loads(f.read_text(encoding="utf-8"))
            t = d.get("tier")
            if t in (1, 2, 3):
                tier_counts[t] += 1
            else:
                tier_counts["untagged"] += 1
        except Exception:
            tier_counts["untagged"] += 1
    print()
    print("=== Tier breakdown (on disk) ===")
    for k, v in tier_counts.items():
        print(f"  tier {k}: {v}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
