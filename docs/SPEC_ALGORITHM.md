# SPEC — Algorithm Flowchart Visualizer (Pattern F)

> **owner**: solution-architect / mobile-dev
> **status**: v0 (Phase 1 prototype landed in Round 51)
> **basis**: `docs/PRESENTATION_PROPOSAL.md` §2 Pattern F + §7 Long Bet
> **flag**: shares `settings.aiSummaryEnabled` (no new flag — AI features are bundled)

---

## 1. Why this pattern is the long bet

UpToDate, Medscape, AMBOSS render treatment algorithms as static PNG/PDF figures. None of them auto-generate flowcharts from local-language guideline text. GuideOne owns 191 auto-extracted recommendations across 36 Tier 1 bodies. With the same Claude infrastructure that already powers Pattern E (AI Summary, Round 50), we can produce an interactive flowchart per guideline.

Phase 1 ships a prototype that exposes the LLM-generated flow directly to the user behind the same opt-in flag as AI Summary. Phase 2 (out of scope here) introduces a curator review queue so reviewed flows are pre-baked and shipped statically — at which point the LLM is only on the curation side, not on the runtime path.

---

## 2. Phase 1 (this round) — opt-in, per-call generation

### 2.1 Trigger

User opens `/(tabs)/guidelines/[id]` with `settings.aiSummaryEnabled = true` → button "🌳 알고리듬 보기 (AI 생성)" rendered just below the GuidelineReader (and beneath QuickReferenceCard, which lives inside the reader). Tap → `router.push('/algorithm/<id>')`.

### 2.2 Route

`mobile/app/algorithm/[id].tsx`

States:

- **idle** — no cached flow → CTA "알고리듬 생성", cost notice "약 ₩15-20 / 1회"
- **loading** — Claude call in flight (~10 sec target)
- **success** — `<AlgorithmFlowView>` with "재생성" / "지움" controls
- **error** — Korean message + "다시 시도" button

Screen also shows a permanent disclaimer footer:

> AI 생성 · 오류 가능 · 반드시 원문 확인 · 교육·참고용 · 진료 판단은 의료진의 책임입니다.

### 2.3 Generation pipeline

`mobile/src/features/algorithm/generate.ts`

- Model: `claude-haiku-4-5`
- Temperature: default (no override)
- Input: `title_ko` + `publisher` + first 8 sections, each clamped to 1500 chars
- Output schema (STRICT JSON): `{ entryStepId, steps[] }` where each step has
  `id`, `label` (≤30 char Korean), optional `condition`, optional `actions[]`
  (≤5 items, ≤30 char Korean, no command verbs), optional `branches[]`, mandatory
  `citation { sectionIdx, quote }`
- Max 12 steps (token budget + UX clarity)

### 2.4 Cache

`mobile/src/stores/algorithm.ts` — Zustand persist, AsyncStorage backed,
keyed by `guidelineId`. Methods: `getFlow`, `setFlow`, `removeFlow`, `clearAll`.

### 2.5 Renderer

`mobile/src/ui/molecules/AlgorithmFlowView.tsx`

- **Mobile (`width < 640`)**: vertical linear list. Each step = card with class
  border accent; branches stack as small chips below the parent card; tap a
  step → modal with full detail + citation + "본문 N 섹션 보기" deep link.
- **Tablet+/Wide (`width ≥ 640`)**: SVG-based DAG. Nodes positioned by
  topological depth from entry; bezier-arrow edges with mid-line labels for
  each branch's `conditionLabel`. Pinch / wheel zoom (web) via CSS
  `transform: scale()` plus a dedicated +/- button row for both platforms.

Visual encoding:

| Class | Border accent | Notes |
|-------|---------------|-------|
| I     | green ring (rec.classI) | emphasis on accept |
| IIa   | lime          | conditional accept |
| IIb   | amber         | weak accept |
| III   | rose          | reject |
| critical=true | yellow halo | layered on top of class color |

### 2.6 Entry to body

When the citation modal's "§N 섹션 보기" is tapped, the screen pushes back to `/(tabs)/guidelines/<id>#section-<idx>`. The hash anchor is captured for future scroll-to-section behaviour; today the detail screen re-renders without auto-scroll.

---

## 3. Hallucination guards (defence-in-depth)

Listed in priority order. (1) and (2) are enforced at the prompt + parse boundary; (3)–(5) are validation passes that run before any flow is persisted.

1. **STRICT JSON only.** The system prompt forbids markdown / prose / fenced blocks. `extractJson()` rejects any output where the first `{` and last `}` do not bracket a parseable object → `AlgorithmError("JSON 응답을 해석할 수 없습니다…")`.

2. **Mandatory citations.** Every step must carry `{ sectionIdx, quote }`. Steps without a quote are dropped (single-section bodies get a free pass on the entry step, since there is nothing else to cite). `sectionIdx` is clamped into `[0, numSections-1]` rather than dropped — anti-data-loss when the model misnumbers.

3. **No command verbs in actions.** The prompt explicitly bans 권고/시행/처방/투여/시작 etc. (see CLAUDE.md §6 SaMD avoidance). Phase 2 will add a pattern-based filter on the parsed `actions[]` for belt-and-braces enforcement.

4. **Class-aware.** Class I-III is surfaced ONLY when the source body explicitly states it. The prompt instructs the model not to invent a class. Anything other than `'I' | 'IIa' | 'IIb' | 'III'` becomes `undefined` — the renderer falls back to the neutral accent ring.

5. **Branch integrity.** After collecting steps we drop branches that point at a non-existent `nextStepId` (orphan defence). When a step's branches list collapses to empty, the property itself is removed so the renderer falls through to "no outgoing edges".

6. **Bounded fan-out.** Max 12 steps per flow; max 5 actions per step; max 30-char labels; max 200-char citation quote. All clamped server-side of the parser.

---

## 4. Cost model

`claude-haiku-4-5` (2026 pricing): $1 / M input · $5 / M output · 1300 KRW/USD.

Per-call estimate:

| Item                         | Tokens | Cost (USD) |
|------------------------------|--------|------------|
| Input (8 sections × 1500ch)  | ~10000 | $0.010     |
| Output (12 steps × ~150 tok) | ~1800  | $0.009     |
| **Total**                    | ~11800 | **~$0.019** |

In KRW: **~₩25** worst case · ~₩15 typical (smaller bodies). Surface "약 ₩15-20" on the idle screen for predictability.

For comparison, Pattern E AI Summary is ~₩2-15. The slightly higher upper bound comes from the larger output token budget (3072 vs 2048) needed for branch metadata.

---

## 5. Privacy

- **Body text → Anthropic** via the user's own API key (sk-ant-…). The key is read at call-time from `expo-secure-store` (native) or AsyncStorage (web). Never logged.
- **GuideOne backend never sees the request or response.** The fetch goes directly to `api.anthropic.com`.
- **No PHI possible** — guideline body is public, copyright-safe, ingested text. (Tier 1 is the only tier where sections[] are populated; Tier 2/3 short-circuit before we reach the algorithm screen.)
- Cache is local (AsyncStorage) and user-clearable via the "지움" button.

---

## 6. Phase 2 (future) — content-curator review queue

When generated flows have been validated empirically:

1. Curator runs a CLI (`scripts/draft-algorithms.py`) that calls the same prompt against each body and writes `content/algorithms/<guideline_id>.json` as DRAFT.
2. `clinical-validator` reviews. Approved flows get `_status: "published"` + `_reviewed_at` + `_reviewed_by` stamps.
3. Mobile app fetches `/api/guidelines/<id>/algorithm` from the backend; falls back to LLM generation only when no published flow exists.
4. UI shows a green "검수 완료" badge for published flows, no AI disclaimer needed.
5. Gating moves from `aiSummaryEnabled` → unconditional view (curator-reviewed).

Estimated effort: ~2 weeks for the full 271 guideline set (Claude drafts in 1 day, reviewer + iteration over 2 weeks at ~40 flows/day).

---

## 7. Open questions

- **OQ-A1**: Should the renderer support cycle detection? Today our topological layering puts back-edges as orphan layers; it works for tree-like flowcharts but degrades for true graphs. Ship Phase 1 → reassess after curator feedback.
- **OQ-A2**: Should `aiSummaryEnabled` split into separate flags per AI feature (summary vs algorithm vs future) for finer-grained opt-in? Probably not — a single "AI features on/off" mental model is simpler. Keep bundled until users complain.
- **OQ-A3**: The hash anchor `#section-N` is captured but `[id].tsx` doesn't scroll to it. Cross-route deep linking to scroll position is a separate small piece of work.

---

## 8. Files in this round

- `mobile/src/features/algorithm/types.ts` — `AlgorithmStep`, `AlgorithmFlow`
- `mobile/src/features/algorithm/generate.ts` — `generateAlgorithm()` + `AlgorithmError`
- `mobile/src/features/algorithm/__tests__/generate.test.ts` — 3 mocked cases
- `mobile/src/stores/algorithm.ts` — Zustand persist cache
- `mobile/src/ui/molecules/AlgorithmFlowView.tsx` — DAG / linear renderer
- `mobile/app/algorithm/[id].tsx` — route screen (idle / loading / success / error)
- `mobile/app/_layout.tsx` — Stack.Screen registration for `algorithm/[id]`
- `mobile/app/(tabs)/guidelines/[id].tsx` — entry button (gated on aiSummaryEnabled)
- `docs/SPEC_ALGORITHM.md` — this document
