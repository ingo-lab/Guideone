# Re-extract Report — Round 49

> Auto-generated 2026-05-03 — re-ran `scripts/extract-body-from-pdf.py --force` on Tier 1 placeholder/stub bodies after broadening heading regex (Chapter N.M:Title, all-caps short, Roman numerals, Korean PART/장).

## Summary

- Candidates re-extracted: **64**
- Bodies with improved section count: **41**
- Unchanged (heading regex still missed): **23**

## Per-region anchor score improvement

| region | candidates | improved | sec_count Δ | char_count Δ | anchor avg before | anchor avg after |
|---|---:|---:|---|---|---:|---:|
| eu | 5 | 2 | 8 → 11 | 39,874 → 61,731 | 0.000 | 0.233 |
| us | 30 | 25 | 31 → 212 | 226,453 → 637,081 | 0.189 | 0.653 |
| global | 10 | 7 | 17 → 148 | 79,799 → 288,829 | 0.392 | 0.758 |
| kr | 19 | 7 | 27 → 139 | 83,763 → 495,500 | 0.469 | 0.621 |

## Top 15 improved (sec count Δ desc)

| id | sec before | sec after | Δ sec | chars before | chars after | Δ chars |
|---|---:|---:|---:|---:|---:|---:|
| `KR_GER01` | 2 | 53 | +51 | 15,904 | 205,008 | +189,104 |
| `INT_E13` | 1 | 36 | +35 | 7,836 | 25,699 | +17,863 |
| `INT_E10` | 2 | 19 | +17 | 8,001 | 39,088 | +31,087 |
| `INT_E15` | 2 | 19 | +17 | 8,001 | 39,088 | +31,087 |
| `INT_E18` | 2 | 19 | +17 | 8,001 | 39,088 | +31,087 |
| `INT_E19` | 2 | 19 | +17 | 8,001 | 39,088 | +31,087 |
| `INT_KDIGO02` | 2 | 19 | +17 | 8,001 | 39,088 | +31,087 |
| `KR_GI08` | 1 | 17 | +16 | 7,984 | 70,170 | +62,186 |
| `KR_GI18` | 2 | 18 | +16 | 8,005 | 91,537 | +83,532 |
| `INT_ACC01` | 1 | 16 | +15 | 7,994 | 41,996 | +34,002 |
| `INT_ACC02` | 1 | 16 | +15 | 7,994 | 41,996 | +34,002 |
| `INT_ACC03` | 1 | 16 | +15 | 7,994 | 41,996 | +34,002 |
| `INT_ACC04` | 1 | 16 | +15 | 7,994 | 41,996 | +34,002 |
| `INT_ACC05` | 1 | 16 | +15 | 7,994 | 41,996 | +34,002 |
| `INT_ACC06` | 1 | 16 | +15 | 7,994 | 41,996 | +34,002 |

## Heading-regex changes (Round 49)

`HEADING_PATTERNS` in `scripts/extract-body-from-pdf.py` extended:

- **Korean PART markers**: `^\s*(?:PART|Part|파트)\s*\d{1,2}\s*[:\.\)]?\s*(.{2,80})$`
- **KDIGO subsection numbers**: `Chapter 1.2: Methodology` → captures "Methodology"
- **English code prefixes**: `A1.2 Diagnosis`, `B3 Treatment`
- **Roman numerals**: `I. Introduction`, `II.A Diagnosis`
- **All-caps short headings**: 5–60 chars, no punctuation
- **Korean numbered**: `1장 제목` / `2부 제목`
- **TOC heuristic**: heading ending in 2–4 digit page number is stripped (e.g. `AKI Definition19` → `AKI Definition`)

## Unchanged candidates (heading regex still missed; manual override candidates)

| id | reason |
|---|---|
| `C046` | KSC fact sheet (image-heavy infographic) |
| `C047` | KSC fact sheet (image-heavy infographic) |
| `C050` | KSAS sedation guideline — short PDF |
| `C075` | JAMA patient hand-out (no chapters) |
| `INT_ESC05` | PDF lacks recognizable chapter structure (infographic/poster) |
| `INT_ESC06` | PDF lacks recognizable chapter structure (infographic/poster) |
| `INT_ESC08` | PDF lacks recognizable chapter structure (infographic/poster) |
| `INT_I06` | IDSA supplementary material (single-question) |
| `INT_I15` | IDSA figure dataset |
| `INT_I18` | IDSA clinician summary (no chapters) |
| `INT_R02` | ATS/ERS annual report PDF (wrong asset) |
| `INT_W02` | WHO HIV — Arabic edition / OCR limited |
| `INT_W05` | WHO meningitis — Arabic edition |
| `INT_W06` | WHO mhGAP — Arabic edition |
| `KR_GI11` | Supplementary figure only |
| `KR_GI12` | Supplementary figure only |
| `KR_GI13` | Supplementary appendix only |
| `KR_NS-IM02` | Single-page download.php |
| `KR_NS-IM03` | Single-page download.php |
| `KR_NS-IM05` | Single-page download.php |
| `KR_NS02` | KSC vision2021 brochure |
| `KR_NS03` | KSC vision2021 brochure |
| `KR_NS04` | KSC vision2021 brochure |

## Next steps

1. Manual override review for the unchanged candidates — most have wrong PDF asset selected (`pick_main_pdf` returned a supplement instead of main guideline). Need `content/section-anchor-overrides.json` entries OR `_source_pdf` switched in body file.
2. ESC PDFs returned mostly disclosure pages (financial declarations, not clinical content). The actual ESC guideline is on a separate URL gated by login — switch to ESC pocket guides if available.
3. WHO Arabic OCR — switch language asset to English where available.

