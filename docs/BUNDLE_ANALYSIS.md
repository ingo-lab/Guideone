# Bundle Analysis — 2026-05-04 01:02

스크립트: `scripts/analyze-bundle.sh`
대상: `mobile/dist/` (expo export web)

## Totals

| Metric | Raw | Gzipped |
|---|---|---|
| **All JS + CSS** | 5.22 MB | 1.03 MB |

목표 (Round 51): **< 5 MB raw**, **< 1.5 MB gzipped**

## Top 20 chunks (raw size)

| # | Raw | Gzip | Path |
|---|---|---|---|
| 1 | 4.64 MB | 899 KB | `_expo/static/js/web/entry-90d05904c26c2311c6d2050c39cbbfa7.js` |
| 2 | 566 KB | 153 KB | `_expo/static/js/web/pdf-bbb6dc4ee38ca82cd5e0243e5ba0b658.js` |
| 3 | 29 KB | 6 KB | `_expo/static/css/web-359750274e23beb0c41ff00c1c14fa68.css` |

## Sample route HTML sizes (5)

| Route | Size |
|---|---|
| `paper/[pmid].html` | 62 KB |
| `compare.html` | 60 KB |
| `profile.html` | 68 KB |
| `_sitemap.html` | 17 KB |
| `emr/capture.html` | 60 KB |

## 비고

- Top 1 chunk = entry bundle.  Metro web 의 lazy() splitting 은 chunk 가
  ~85 KB 보다 작으면 net regression (load runtime overhead가 chunk 절약을 능가).
  pdfjs (566 KB) 만 lazy.
- gzip 압축률 ~80% (texty JS) — 실제 over-the-wire size 는 gzipped 칼럼.
- 추가 절감 후보: lucide-react-native icon tree-shake 불완전 → 사용 icon 만
  import 하면 ~80 KB 가능 (Round 52+).

