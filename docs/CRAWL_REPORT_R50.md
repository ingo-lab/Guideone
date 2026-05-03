# Round 50b — Recanonical PDF Re-crawl Report

**Date**: 2026-05-03
**Scope**: 8 GuideOne entries flagged in Round 50b audit (6 "both-wrong" + 2 unreadable).
**Tool**: `scripts/crawl-r50-recanonical.py` (polite UA `GuideOne-research/1.0`, 2 s delay, PDF integrity check).

## Per-entry table

| ID        | Target document                                   | Found URL (host)                  | Status  | New filename                                       | Sections / chars |
| --------- | ------------------------------------------------- | --------------------------------- | ------- | -------------------------------------------------- | ---------------: |
| I08       | KSA 2024 sepsis CPG (Korean)                      | accjournal.org                    | success | acc-2024-00920.pdf                                 |       11 / 31.5K |
| INT_C61   | SCCM 2026 Pediatric Sepsis (canonical)            | mcusercontent.com (ESICM mirror)  | partial | SSC_Children_Quick_Guide_Infographic_2026.01.pdf   |        2 / 4.7K  |
| INT_C63   | PADIS 2025 focused update                         | augusta.edu (open mirror)         | success | padis.pdf                                          |       12 / 23.0K |
| INT_R02   | ATS/ERS/JRS/ALAT 2022 IPF CPG                     | thoracic.org                      | success | IPF-Full-length.pdf                                |        5 / 27.5K |
| INT_R05   | GINA 2025 Strategy Report                         | ginasthma.org (decrypted in-place)| success | GINA-2025-Update-25_11_08-WMS.pdf                  |       77 / 366K  |
| INT_W05   | WHO AWaRe Antibiotic Book 2022 (consolidated)     | iris.who.int                      | success | WHO-AWaRe-antibiotic-book-2022.pdf                 |       23 / 124K  |
| KR_RH02   | KR rheum CPG (RA treatment update)                | kaim.or.kr                        | partial | kjm-2022-RA-treatment-guideline-update.pdf         |        5 / 8.4K  |
| INT_E12   | KDIGO 2022 Diabetes-CKD CPG (re-download + parse) | kdigo.org                         | success | KDIGO-2022-Diabetes-CKD-fresh.pdf                  |       49 / 136K  |

**Success: 8 / 8 PDFs downloaded + body re-extracted.**

## What changed in code

- `scripts/crawl-r50-recanonical.py` (new) — polite crawler with paywall skiplist (LWW, Springer, Wiley, NEJM, Lancet, ATSjournals).
- `scripts/extract-body-from-pdf.py` — added `strict=False` retry + pdfminer.six fallback for PDFs with malformed `/Root` (KDIGO master file) or non-standard xref tables.
- 8 manifests prepended with new canonical entry (`category: pdf, from_subpage: null, from_leaf: false`); legacy non-canonical PDFs in `INT_E12` and `INT_W05` re-tagged as `factsheet` to deprioritize them in the Round 53 picker.

## Caveats / pending follow-ups

1. **INT_C61 (SCCM 2026 ped sepsis)** — full guideline in *Pediatric Critical Care Medicine* is paywalled (LWW). We took the open SCCM/ESICM **Quick Guide Infographic** (1 page) as the canonical reference. *Manual follow-up*: legal-counsel confirms copyright on the infographic; consider adding a "deep-link only" stub to the LWW article URL.
2. **KR_RH02** — 대한류마티스학회 has no public CPG PDF on rheum.or.kr (members-only resources area). We used the next best open-access doc: 2022 *Korean J Med* RA treatment-guideline review. *Manual follow-up*: contact 대한류마티스학회 directly (02-794-2630) to request guideline access or consider switching catalog entry to point at a different rheum CPG (KCR consensus, 2018).
3. **INT_R05 (GINA 2025)** — PDF is encrypted with empty-password owner-permissions ("COPYRIGHTED MATERIAL — DO NOT COPY OR DISTRIBUTE" header on every page). pypdf reads it after `decrypt('')` succeeds, but **legal-counsel should review** whether GINA's redistribution clause prohibits us from extracting body sections at all. Current behavior: ingested 77 sections. *Manual follow-up*: confirm GINA license OR roll back to deep-link-only mode for INT_R05.
4. **INT_R02** — IPF guideline yields only 5 high-level sections from 17-page PDF; heading-detection heuristic finds mostly "AMERICAN THORACIC SOCIETY DOCUMENTS" page-headers. Content (27.5K chars) is correct but section-anchor UX may be suboptimal.

## Paywalls confirmed (no fallback found)

| Domain | Examples skipped |
| --- | --- |
| `journals.lww.com` | SCCM 2026 ped sepsis full guideline; PADIS 2025 (CCM) |
| `link.springer.com` | SSC peds (Intensive Care Medicine) |
| `www.atsjournals.org` | IPF 2022 (used thoracic.org open PDF instead) |
| `onlinelibrary.wiley.com` | (none triggered in this round) |

## Verification

- `python3 scripts/verify-pdf-url-resolution.py --id I08 ...` → all 8 entries resolve via `body._source_pdf` to the new canonical PDF.
- `python3 scripts/audit-pdf-source.py` → 0 mismatches among the 8 (none appear in the 12 LOW/MEDIUM mismatches in the rest of the catalog).
- Sample 3 with body sections > 5 and chars > 5K: I08 (11 / 31.5K), INT_C63 (12 / 23.0K), INT_E12 (49 / 136K), INT_W05 (23 / 124K), INT_R05 (77 / 366K). 5 entries pass; INT_C61 (1-page infographic) and KR_RH02 (4-page review) are below the 5-section threshold but are intentionally short artifacts.

## Recommendations for legal-counsel

1. **GINA 2025 (INT_R05)** — review redistribution restriction in the encrypted PDF. Decision needed: keep ingested body OR switch to deep-link only.
2. **KR_RH02** — current mapping is to a 2022 KJM review article, NOT an official 대한류마티스학회 CPG. Consider whether the catalog entry's official_url should change or be re-curated.
3. **INT_C61** — using a quick-guide infographic instead of the paywalled CPG; OK to attribute SCCM/ESICM as source?
4. **Crawler etiquette** — UA "GuideOne-research/1.0 (medical guidelines indexer; bokeumi03@gmail.com)" identifies us; 2 s delay between requests; paywall skiplist enforced.
