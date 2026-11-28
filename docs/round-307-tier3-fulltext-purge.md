# Round 307 — Tier 3 full-text purge + ingest licence gate

> 2026-08-02. Policy of record: [`GUIDELINE_LICENSE_TIERS.md`](./GUIDELINE_LICENSE_TIERS.md).
> Nothing in this round was mass-deleted. Four entries were purged on explicit
> instruction; everything else is **listed for review**, not touched.

---

## 1. What was removed

Four ACC/AHA guidelines had extracted PDF full text stored in
`content/bodies/`. ACC/AHA is named in the policy as **Tier 3 — link-only 영구**
(§Tier 3: "AHA Journals, ESC, IDSA, ASH 등 상업 학회 / 학회지 운영체 — 라이선스
매매 채널 자체가 없음").

| id | title | before | after | sections removed |
|---|---|---:|---:|---:|
| `INT_ACC01` | 2017 ACC/AHA Hypertension | 93 KB | 1 KB | 16 |
| `INT_ACC02` | 2018 ACC/AHA Cholesterol | 93 KB | 1 KB | 16 |
| `INT_ACC03` | 2022 AHA/ACC/HFSA Heart Failure | 93 KB | 1 KB | 16 |
| `INT_ACC04` | 2023 AHA/ACC Stable Ischemic Heart Disease | 93 KB | 1 KB | 16 |

**Replaced, not deleted.** `scripts/extract-recommendations.py`,
`scripts/clean-bodies.py`, `scripts/ocr-fallback.py` and others glob
`content/bodies/*.json`; a missing file is a different failure mode than a stub.
Each now holds a metadata-only stub in the same shape
`generate-body-stubs.py` produces — catalog title, society, year, keywords,
official URL — plus `_purged_from` provenance recording what was removed.

`license_type` for these four flipped `UNKNOWN` → `PROPRIETARY` in
`content/samples/guidelines-index.json` (4-line diff, targeted).

### Why not `audit-licenses.py --apply`

`--apply` flips **every** HIGH-confidence + currently-`UNKNOWN` entry: 4 →
`PROPRIETARY` plus 9 CDC/USPSTF → `PUBLIC_DOMAIN_US_GOV`. That second group is
the problem — `PUBLIC_DOMAIN_US_GOV` is *on the Tier 1 allowlist*, so a bulk
apply would newly **authorise** full-text display for nine entries as a side
effect of removing it from four. (The script already holds that token back, but
the targeted edit avoids relying on that.) Those nine are almost certainly
genuine US federal works (17 USC §105), but that is a legal-counsel call, not a
side effect.

---

## 2. Exposure assessment — do not overstate

- The GitHub repo is **private**.
- The app-side gate `canDisplayFullText()` in
  `mobile/src/ui/molecules/LicenseBadge.tsx` passes only `PUBLIC_NURI` /
  `CC_BY` on this branch. None of the affected entries carried either token, so
  **this text was never served to users**.
- The exposure was therefore *at-rest in a private repo*, not published.

That is a real risk worth closing, and it is not a breach.

---

## 3. The guard

### Root cause: a naming collision

`ingest-all-bodies.py` has its own "Tier 1/2/3" ladder meaning **content access
method** (parse a PDF / iframe it / link out). `GUIDELINE_LICENSE_TIERS.md` uses
"Tier 1/2/3" to mean **licensing rights**. They are independent axes that
collide on the same word.

An ACC/AHA guideline is access-Tier-1 (we hold the PDF) *and* license-Tier-3
(never displayable). It was ingested by a function literally named `try_tier1`,
which had never once read `license_type`. The code read as though it honoured
the policy while doing the opposite.

### `scripts/lib/license_gate.py`

Single choke point. Tier 1 allowlist:

```
PUBLIC_NURI · CC_BY · CC_BY_ND · PUBLIC_DOMAIN_US_GOV
```

Closed by default — a missing, empty, or unrecognised token is **denied**.

> `PUBLIC_DOMAIN_US_GOV` is on the allowlist because policy §Tier 1 names
> "미국 연방 정부 저작물", and `audit-licenses.py` already recommends the token
> for 9 CDC/USPSTF entries. It is **not** yet in the app's `LicenseType` union
> on this branch — a sibling round-307 branch
> (`feat/round-307-license-token-us-gov`, commit `592bd92`) adds it. This has
> no practical effect today either way: **zero** catalog entries currently carry
> the token, so it cannot unlock anything until legal-counsel signs off on the
> flip. The two branches should land together.

Deliberately excluded: `PUBLIC_NURI_CANDIDATE` (policy requires promotion after
review; "candidate" is not consent), `CC_BY_NC` / `CC_BY_NC_ND` (Tier 2),
`PROPRIETARY` / `UNKNOWN` (Tier 3 / unassessed).

**Scope: full text only.** Metadata-only stubs carry no copyrighted expression
and stay legal for every entry. Gating all body writes would have turned the
whole pipeline into a no-op, since the catalog currently holds **zero** Tier 1
entries (631 `UNKNOWN`, 16 `CC_BY_NC_ND`, 14 `PUBLIC_NURI_CANDIDATE`,
4 → now 8 `PROPRIETARY`).

### Wired into every write path

| script | behaviour |
|---|---|
| `extract-body-from-pdf.py` | `process_entry()` returns `blocked-license` before parsing, **even under `--force`** |
| `ingest-all-bodies.py` | `try_tier1()` returns `None` → falls through to a metadata stub; the `ingested-pdf` backfill branch refuses to rewrite offending text and reports it |
| `ocr-fallback.py` | returns `skip-license` before spending OCR time |
| `ocr-fallback-claude.py` | returns `skip-license` before spending vision-API tokens |

The two OCR scripts were **not** in the original brief. They were found during
the sweep, recover prose into the same body files, and would have left the guard
trivially bypassable.

`scripts/ingest-guideline.mjs`, named in the brief, **does not exist** — the
policy doc references it at §Tier 1 step 1, but the real path is the Python
scripts above. The policy doc has drifted from the code.

### Test — `backend/tests/test_guideline_license_gate.py` (34 tests)

Lives in `backend/tests/` because that is the only suite the round gate actually
runs (`cd backend && python3 -m pytest tests/ -q`); no CI workflow runs pytest at
all. The valuable ones are the repo invariants, not the unit tests:

- the four purged bodies hold no full text and **still exist as stubs**
- `test_no_new_license_violations` — fails when any *new* full-text body appears
  under a non-Tier-1 licence, baselined against
  `content/known-license-violations.json` (95 entries)
- `test_baseline_does_not_list_already_purged_entries` — keeps the baseline
  honest so the backlog cannot look permanently stuck at its original size

Baselining rather than asserting zero is deliberate: 95 pre-existing violations
cannot be resolved in one round, but *regressions* must fail immediately.

---

## 4. Sweep — 95 remaining, listed not deleted

The brief estimated "87 entries with bodies over 5 KB." The real figure is
**99 full-text bodies under a non-Tier-1 licence** (95 after this round's four),
totalling ~13 MB. The original audit only flagged four ACC entries because
`LICENSE_AUDIT_R49.md` audited **"top 30 of 92"** — `INT_ACC05..09` were never
sampled. The "four affected ids" boundary was an artefact of truncation, not a
real one.

Run `python3 scripts/purge-nontier1-fulltext.py --report` to regenerate.

### 4a. Named Tier 3 publishers — highest priority

| publisher | n | ids | licence | size |
|---|---:|---|---|---:|
| **ACC / AHA** | 5 | `INT_ACC05` `INT_ACC06` `INT_ACC07` `INT_ACC08` `INT_ACC09` | `UNKNOWN` | 465 KB |
| **KDIGO** | 12 | `INT_E10`–`INT_E13`, `INT_E15`–`INT_E20`, `INT_KDIGO01` `INT_KDIGO02` | `CC_BY_NC_ND` | 3,553 KB |
| **IDSA** | 9 | `INT_I06` `INT_I15` `INT_I17` `INT_I18` `INT_I22` `INT_I28` `INT_I30` `INT_I33` `INT_I34` | `UNKNOWN` | 391 KB |
| **ASH** | 6 | `INT_H02` `INT_H03` `INT_H04` `INT_H05` `INT_H07` `INT_H08` | `UNKNOWN` | 225 KB |
| **ESC** | 5 | `INT_ESC01` `INT_ESC05` `INT_ESC06` `INT_ESC07` `INT_ESC08` | `UNKNOWN` | 135 KB |
| **SCCM / SCCM-ESICM** | 3 | `INT_C61` `INT_C62` `INT_C63` | `UNKNOWN` | 554 KB |
| **GINA / GOLD** | 3 | `INT_R05` `INT_R04` `INT_GOLD01` | **`PROPRIETARY`** | 1,399 KB |
| **ATS/ERS** | 1 | `INT_R02` | `UNKNOWN` | 63 KB |

**`INT_ACC05`–`INT_ACC09` are the same case as the four purged** — same
publisher, same policy line, same 93 KB extraction. They were left alone only
because the brief scoped removal to four explicit ids. **Recommend purging
them with the same command.**

**GINA/GOLD is the sharpest finding**: these entries are *already marked
`PROPRIETARY`* in the catalog and still hold 1.4 MB of full text. This proves
flipping `license_type` does nothing on its own — the licence field and the
stored bytes were never connected. `INT_R05` alone is 765 KB, the largest
single violation.

**KDIGO is the largest group** (3.5 MB) and is the one genuine judgement call:
`CC_BY_NC_ND` is a real Creative Commons licence, not an absence of one. Policy
§Tier 2 lists `CC_BY_NC` as "제한적 오픈 라이선스 — 협상 후 추가 가능". Whether
GuideOne counts as non-commercial is a legal question. Flagged, untouched.

### 4b. Probably legitimate once assessed — do NOT purge

| publisher | n | ids | likely correct token |
|---|---:|---|---|
| USPSTF | 8 | `C071`–`C078` | `PUBLIC_DOMAIN_US_GOV` (17 USC §105) |
| US CDC | 2 | `C088` `C092` | `PUBLIC_DOMAIN_US_GOV` |
| US ACIP | 2 | `C086` `C087` | `PUBLIC_DOMAIN_US_GOV` |
| WHO | 3 | `INT_W02` `INT_W05` `INT_W06` | WHO/IGO open licence → policy Tier 1 |

These 15 are flagged only because their `license_type` is still `UNKNOWN`. The
text is very likely legal to hold. **The fix is to assess the licence, not to
delete the body** — deleting would destroy legitimately usable content.

### 4c. Korean societies — Tier 2, negotiate

~50 entries across 30 societies, all `UNKNOWN`, ~5.5 MB. Largest:
`C05` 대한심부전학회 (950 KB), `C02` 한국지질·동맥경화학회 (866 KB),
`C057` 대한신장학회 (496 KB), `C01` 대한고혈압학회 (490 KB),
`KR_GER01` (454 KB), `KR_ON01` 대한폐암학회 (370 KB).

Policy §Tier 2 routes these to `partnership-coordinator` outreach, and
`docs/round-305` already drafted society licence request e-mails. Several are
on the policy's priority list (대한심장학회, 대한당뇨병학회, 대한고혈압학회,
대한신장학회). Purging them would throw away the exact content the outreach is
trying to license. **Left alone deliberately.**

---

## 5. Open decisions (need sign-off)

1. **`INT_ACC05`–`INT_ACC09`** — purge like the other four? Same publisher,
   same policy line. Recommend yes.
2. **`CC_BY_ND` in the allowlist.** `GUIDELINE_LICENSE_TIERS.md` §Tier 1 lists
   it; `LEGAL.md` §1.3 (the runtime guard of record) does not. This gate follows
   the tiers doc. The two documents must be reconciled — a legal-counsel call.
3. **KDIGO `CC_BY_NC_ND` ×12** — does GuideOne qualify as non-commercial?
4. **The 15 US-gov / WHO entries** — assess licence rather than purge.
5. **GINA/GOLD ×3** — already `PROPRIETARY`, still holding 1.4 MB. Purge should
   be uncontroversial.

## 6. Known issues, unrelated to this round

- `backend/tests/test_migration_003.py::test_create_policy_present` fails on
  `origin/main` (expects 1 `CREATE POLICY`, finds 0). Neither the test nor any
  SQL file is modified here. Pre-existing; **not** fixed in this round.
- `GUIDELINE_LICENSE_TIERS.md` §Tier 1 step 1 references
  `scripts/ingest-guideline.mjs`, which does not exist. Doc should be corrected
  to name the Python ingest path.
