# SPEC — Guideline versioning & ancillary references (Round 39)

> Source-of-truth for how GuideOne models guideline editions over time and how
> non-CPG references (handbooks, pocket cards, position papers) ride along.

---

## 1. Why archive?

Korean and international clinical practice guidelines are revised every
3–5 years. Older editions remain useful for two reasons:

1. **Audit trail** — clinicians need to verify what was the standard of care
   at a given time (medico-legal, retrospective chart review).
2. **Slow rollout** — many institutions adopt updates with a 6–18 month lag.
   Trainees often learn from the previous edition while the new one
   percolates.

GuideOne therefore keeps the **latest** edition as the catalog row and stores
older editions inline under `previous_versions`.

## 2. Data model

`GuidelineIndexEntry` (defined in `mobile/src/lib/api.ts`) gains three
optional fields:

```ts
version_status?: 'latest' | 'archived';   // default 'latest'
previous_versions?: PreviousVersion[];     // most recent FIRST
ancillary_refs?: AncillaryRef[];

interface PreviousVersion {
  version: string;     // "2018", "JNC 7 (2003)"
  year: number;
  url: string;
  archived_at: string; // ISO date — when GuideOne archived it
}

interface AncillaryRef {
  kind: 'handbook' | 'protocol' | 'position'
      | 'special_report' | 'pocket_card';
  title_ko: string;
  title_en?: string;
  url: string;
  year?: number;
}
```

All three fields are **optional and additive**. Catalog rows that omit them
behave exactly as in Round 38.

## 3. Lifecycle — adding a new edition

When a society publishes a new edition (say KSH 2026 replaces KSH 2022):

1. Open `scripts/seed-archive-fields.py`, find `ENRICHMENTS["C01"]`.
2. **Push the current row's `version` + `publication_year` + `official_url`**
   onto the **front** of `previous_versions` with `archived_at = TODAY`.
3. Update the top-level `version`, `publication_year`, `official_url` to the
   new edition.
4. Re-run `python3 scripts/seed-archive-fields.py`.
5. Restart the FastAPI backend (it reads the JSON at startup).

The script is idempotent: re-running with no changes is a no-op.

## 4. Ancillary references

`ancillary_refs` are non-CPG materials from the **same society** for the
**same topic**. Five `kind` values, surfaced as Korean labels:

| kind             | Korean label   | Example                                     |
| ---------------- | -------------- | ------------------------------------------- |
| `handbook`       | 핸드북          | 당뇨병 환자 교육 핸드북                      |
| `protocol`       | 프로토콜        | STEMI Door-to-balloon 단축 프로토콜          |
| `position`       | 권고문          | KDIGO Diabetes in CKD position statement    |
| `special_report` | 특별보고서      | AHA Heart Disease & Stroke Statistics 2024  |
| `pocket_card`    | 포켓 카드       | ESC AF Pocket Guidelines                    |

Materials from **other** societies on the same topic do **not** belong here
— they get their own catalog row.

## 5. UI surfaces

- **List screen** (`mobile/app/(tabs)/guidelines/index.tsx`):
  - "최신만 / 아카이브 포함" toggle (default = 최신만).
  - Per-row "아카이브 N" badge when `previous_versions.length > 0`.
- **Detail screen** (`mobile/app/(tabs)/guidelines/[id].tsx`):
  - Section "아카이브 (이전 버전)" — visible iff `previous_versions` non-empty.
  - Section "관련 참고자료" — grouped by `kind`, visible iff
    `ancillary_refs` non-empty.
  - Both sit between `<GuidelineReader>` and the visualization placeholder.

## 6. Round 39 enrichment scope

32 entries enriched (top-cited across KSH, KSC, KDA, KSID, KSEM, KNPA, KSLM,
ACC/AHA, ADA, IDSA, NCCN, ESC, NICE, KDIGO, GOLD, GINA, CDC ACIP). See
`scripts/seed-archive-fields.py::ENRICHMENTS` for the full keyed list.

The remaining ~633 catalog entries are unchanged and will be enriched
incrementally as `content-curator` works through them.

## 7. License

`license_type` stays `UNKNOWN` for all archive/ancillary URLs per the
project's link-only convention (docs/LEGAL.md §1.1). We never store body
content — only the URL.
