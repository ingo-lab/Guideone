# SPEC — OCR Fallback for Garbled Tier 1 Bodies

**Status**: implemented (Round 50f)
**Owners**: solution-architect (spec) · backend-dev/content-curator (impl)
**Files**:
- `scripts/ocr-fallback.py` — pypdfium2 + tesseract path (default)
- `scripts/ocr-fallback-claude.py` — Claude Haiku 4.5 vision path (paid, optional)
- `mobile/src/lib/guidelineBody.ts` — `_extraction_method` typing
- `mobile/src/ui/molecules/GuidelineReader.tsx` — "OCR 추출" badge, downgrade-notice gating

---

## 1. Problem

Round 50e detected that some Tier 1 PDFs (e.g. `C01` 2022 고혈압, `KR_NM01`)
have custom embedded fonts with no `ToUnicode` map. pypdf "extracts" text but
the codepoints land in unrelated Unicode blocks (Devanagari/Tamil/Hebrew),
producing un-readable Korean. clean-bodies v2.3.0 auto-downgrades these to
Tier 2 iframe view and stamps `_garbled_downgrade=true`.

Iframe is a worse UX than an inline structured body — no in-app search,
quick reference card, or recommendation summary. We want a build-time path
to recover the actual text.

## 2. Decision tree

```
ingested-pdf body
    │
    ├─ body_garbled_ratio ≤ 0.30 AND no _garbled_downgrade
    │     → keep pypdf result (no action)
    │
    └─ body_garbled_ratio > 0.30 OR _garbled_downgrade
          │
          └─ ocr-fallback.py (tesseract)
                ├─ korean_ratio_OCR > korean_ratio_pypdf + 0.05  → REPLACE
                │     • _raw.sections ← OCR sections
                │     • clean-bodies + recs + quick-ref re-run
                │     • tier=1, is_embed=false, _garbled_downgrade=false
                │     • _extraction_method='ocr-tesseract', _ocr_quality='good'
                │
                ├─ otherwise → KEEP pypdf result
                │     • _ocr_attempted=true, _ocr_quality='insufficient'|'failed'
                │     • Tier 2 iframe stays; downgrade notice still shown
                │
                └─ optional escalation: ocr-fallback-claude.py
                      • run only when tesseract was 'insufficient'
                      • cost-gated; default abort > $0.50 estimated
```

## 3. Architecture

### 3.1 Selection

```
tier == 1 (or auto-downgraded to 2) AND
( body_garbled_ratio > 0.30 OR _garbled_downgrade=true ) AND
_ocr_attempted is False  (idempotency)
```

### 3.2 Render

`pypdfium2` opens PDF, renders each page at **300 DPI** to PNG, cached at
`content/bodies/_ocr_cache/<gid>/page_NNN.png`. Cache survives across runs;
gitignored. Conservative cap: `MAX_PAGES_OCR = 200`.

### 3.3 OCR

`pytesseract` (preferred) or shell `tesseract` (fallback) on each PNG with
`lang='kor+eng'`, `--psm 4` (single column variable size). Output: a list of
per-page strings — same shape as `extract_text_per_page` in
`extract-body-from-pdf.py`.

### 3.4 Quality gate (CRITICAL)

```
korean_ratio = #[가-힣] / #non-whitespace chars
gain         = korean_ratio_OCR - korean_ratio_pypdf
quality:
    'good'        if gain ≥ 0.05 AND sections > 0  (5pp absolute)
    'insufficient' if gain < 0.05 AND sections > 0
    'failed'      if no sections produced
```

A `good` verdict swaps `_raw.sections`, runs the rest of the pipeline, and
upgrades from any prior Tier 2 downgrade. `insufficient`/`failed` only stamp
metadata so we never retry on the same source PDF.

### 3.5 Section reconstruction

OCR text is fed through the existing `split_into_sections()` from
`extract-body-from-pdf.py`. The same heading regex matrix (Korean
`제 N 장 / 1.1 / 권고요약`, English `Chapter N / Section N`, etc.) applies —
no parallel detection logic to maintain.

### 3.6 Downstream pipeline

After a successful replace we shell out to:

  1. `clean-bodies.py --id <gid> --force` — reflow with v2.3.0 cleanup
  2. `extract-recommendations.py` — pattern-based class/grade detection
  3. `extract-quick-ref.py --id <gid>` — top recs / drugs / scores

This guarantees the OCR'd body has the same downstream artifacts as a
normal pypdf extraction.

### 3.7 Stamps written

| Field | Set when | Meaning |
|---|---|---|
| `_extraction_method` | quality=='good' | `'ocr-tesseract'` or `'ocr-claude'` |
| `_ocr_attempted` | always | Idempotency — true after first run |
| `_ocr_attempted_at` | always | ISO 8601 UTC |
| `_ocr_korean_ratio_before` | always | Pre-OCR Korean char ratio |
| `_ocr_korean_ratio_after` | always | Post-OCR Korean char ratio |
| `_ocr_engine_version` | always | e.g. `tesseract 5.2.0 …` |
| `_ocr_pages_processed` | always | int |
| `_ocr_quality` | always | `'good' \| 'insufficient' \| 'failed'` |
| `_garbled_downgrade` | quality=='good' | flipped to `false` (upgrade) |

## 4. Accuracy expectations

Target Korean character ratio for clean medical text: **30–55 %**. Depends on
the document mix (figures, English drug names, citations).

C01 dry-run baseline:
- pypdf:        1.5 %
- tesseract:    35.2 %
- gain:         +33.7 pp ✓ (well over 5pp threshold)

Tesseract `kor` model is solid on print-quality medical PDFs at 300 DPI but
struggles with:
- Two-column layouts (`--psm 4` helps; `--psm 3/6` worse)
- Vertical Korean text (use `kor_vert` if needed — currently not invoked)
- Hand-drawn figures with Korean labels (low recall, won't change ratio)

When tesseract returns `insufficient`, the operator may escalate to
`ocr-fallback-claude.py` (vision API, ~$0.30–$0.50 per 100-page document
in 2026 pricing).

## 5. Privacy

OCR runs entirely on the operator's machine for the tesseract path. The
Claude Vision path uploads PNG images of the (already-public) PDF to
Anthropic. No PHI is involved — all source PDFs are public guideline
documents from learned societies. Nonetheless, we never include patient
data in OCR inputs; this is enforced by the upstream guarantee that no PHI
is ever stored under `content/`.

## 6. Migration plan

1. **Round 50f (this PR)** — script lands, runs on `C01` and `KR_NM01`.
2. **Future** — when new bodies trigger `_garbled_downgrade`, re-run
   `python3 scripts/ocr-fallback.py --all-garbled` as part of the body
   ingest workflow.
3. **Long term** — when build-time tesseract is available in CI (e.g.
   GitHub Actions `apt install tesseract-ocr-kor`), this can run as part
   of the ingest pipeline rather than as a manual step.

## 7. Acceptance criteria

### F-OCR-001 — tesseract path

- `python3 scripts/ocr-fallback.py --ids C01` runs cleanly with tesseract
  on PATH/conda.
- After run, `content/bodies/C01.json` contains the substrings
  `수축기혈압`, `이완기혈압`, and `고혈압 1기` somewhere in
  `sections[*].paragraphs`.
- `_extraction_method == 'ocr-tesseract'` is stamped.
- `_garbled_downgrade == false` (upgrade applied).
- Re-running with the same arguments is a no-op (`skip-already-attempted`).
- Mobile UI shows the "OCR 추출" badge in the body header card; the
  "본문 추출 품질 낮음" notice is hidden.

### F-OCR-002 — Claude vision path

- Without `ANTHROPIC_API_KEY` set, the script exits with a friendly
  Korean error message before calling the API.
- With `--max-pages 150` and the default `$0.50` ceiling, runs that
  estimate above the limit must abort unless `--confirm-cost` is set.
- Successful Claude OCR sets `_extraction_method='ocr-claude'` and
  produces a `quality='good'` upgrade per the same gate as F-OCR-001.

## 8. Out of scope

- Real-time runtime OCR on mobile devices (build-time only)
- Translation of foreign-language guidelines (this is OCR, not MT)
- Hand-drawn or scanned figure OCR (we only target text extraction)
- Re-deriving `section_anchors` — those still come from the existing
  `extract-pdf-outline.py` pipeline; `enrich-pdf-pages.py` heuristic
  fallback continues to work for OCR'd bodies.
