# Offline Capability Audit — GuideOne (F240)

Date: 2026-05-08  
Auditor: mobile-dev (round-79)

---

## Already Offline-Capable

| Feature | How | Notes |
|---|---|---|
| Bookmarks (F340) | SQLite `bookmark_v2` table via Drizzle | Fully local; no network needed after first load |
| Legacy bookmarks | SQLite `bookmark` table | Same |
| Score calculators | Static `SCORE_REGISTRY` in `src/features/score/registry.ts` | 100% local computation, no fetch |
| FSRS spaced repetition (EDU01) | `srCards` Zustand store persisted to AsyncStorage | `go.srCards` key; schedule logic local |
| Search index (post-load) | MiniSearch in-memory after `buildSearchIndex()` | Index built from data already on device |
| Guidelines catalog cache | SQLite `guideline_cache` + `guideline_cache_meta` tables | 665 entries cached on first sync |
| Settings | `settings` Zustand store → AsyncStorage | Fully local |
| PIN / lock | `pin` Zustand store → AsyncStorage | Fully local |
| View history | SQLite `view_history` | Write-local, no network on read |
| Search history | SQLite `search_history` | Write-local |
| Calculators (`app/calc/*`) | Static `CALC_REGISTRY` (same pattern as score) | 100% offline |
| Disclaimer / legal text | Embedded in component JSX | No network dependency |

---

## NOT Yet Offline

| Screen / Component | Fetches From Network On Render | Severity | Fix (F240) |
|---|---|---|---|
| `mobile/app/research.tsx` (PubMedList) | NCBI E-utilities (`esearch.fcgi` + `esummary.fcgi`) via `@tanstack/react-query` | High | Wrap with `getCachedJSON` (24hr TTL); show offline empty state |
| `mobile/src/ui/molecules/PubMedList.tsx` | Same NCBI fetch via `useQuery(['pubmed', ...])` | High | Cache layer in `searchPubMed()` caller or query-level wrapper |
| `mobile/app/(tabs)/community/index.tsx` | Backend API (posts feed) | Medium | Out of F240 scope — community is user-generated content; mark as "requires connection" |
| `mobile/app/(tabs)/community/gallery.tsx` | Backend API (image feed) | Medium | Same — deferred |
| `mobile/app/(tabs)/community/compose.tsx` | Backend API (POST create) | Low | Write queue via `pending_sync` table (already exists in schema) |
| `mobile/src/features/ai-summary/generate.ts` | `api.anthropic.com/v1/messages` (Claude Haiku) | Low | AI summary is opt-in; show "오프라인 — AI 요약 불가" when offline |
| `mobile/app/algorithm/[id].tsx` | LLM generation call | Low | Same pattern as AI summary |
| `mobile/app/(tabs)/guidelines` | Guideline metadata — uses SQLite cache; body is deep-link | None | Already offline via `guideline_cache` table |
| `mobile/app/scores/*` | No network call — static registry | None (confirmed offline) | No action needed |
| `mobile/app/calc/*` | No network call — static registry | None (confirmed offline) | No action needed |

---

## Summary

**Offline by default (no changes needed):**
- Score calculators, FSRS, bookmarks, search (post-index-build), settings/PIN, view/search history, guidelines catalog (after first sync)

**Offline with F240 cache layer (this sprint):**
- PubMed research screen — `getCachedJSON` + offline empty state + `NetworkBanner`

**Deferred / out of scope for F240:**
- Community feed (requires backend; mark as "online-only" feature with clear UX signal)
- AI Summary / Algorithm (opt-in network feature; handle gracefully offline)

---

## Cache Budget

| Asset | Uncompressed | Notes |
|---|---|---|
| `guidelines-index.json` | 534,855 bytes | 665 guidelines metadata |
| `synonyms.ts` | 6,401 bytes | Korean synonym map |
| SCORE_REGISTRY (estimated) | ~15,000 bytes | 11 score definitions |
| FSRS seed cards (estimated) | ~8,000 bytes | Initial seed cards |
| **Total** | **~564 KB** | **Well under 1 MB limit** |

Gzip estimates: ~160 KB compressed. Initial sync budget is comfortable.
