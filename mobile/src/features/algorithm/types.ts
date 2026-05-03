/**
 * Algorithm Flow — Pattern F (Algorithm Flowchart Visualizer) types.
 *
 * Pattern F from docs/PRESENTATION_PROPOSAL.md §7 — the "long bet" pattern
 * combining Pattern E (LLM Smart Summary) infrastructure with treatment
 * algorithm visualization. Phase 1 prototype:
 *
 *   1. User opens guideline detail → "🌳 알고리듬 보기" button
 *   2. /algorithm/<id> route, idle → tap "생성" → claude-haiku-4-5 produces
 *      flowchart JSON from body sections
 *   3. Each step cites a sectionIdx + verbatim quote (mandatory)
 *   4. Render as DAG with branches; tap a step → modal with citation +
 *      "본문 N 섹션 보기" deep link
 *
 * Hallucination guards baked into the schema:
 *   - citation field is optional in the type but flagged as required by the
 *     prompt; generate.ts rejects steps without it (clamped to inferred 0)
 *   - actions[] = informational (≤30 char Korean, no command verbs) per
 *     CLAUDE.md §6 SaMD avoidance — UI never renders "X 처방" / "Y 시행"
 *   - max 12 steps (token budget + UX clarity)
 *
 * Difference vs AiSummaryDecisionStep (Pattern E):
 *   - That is a flat list (step → condition → action)
 *   - AlgorithmFlow is a DAG with named branches (YES/NO / value labels)
 *     and an explicit entryStepId; renders as connected nodes, not a list
 */

/**
 * Class of recommendation per ESC/ACC system.
 * Optional — we only annotate when the source body explicitly states it.
 */
export type AlgorithmStepClass = 'I' | 'IIa' | 'IIb' | 'III';

/**
 * Pointer back into the body that justifies this step.
 *
 * sectionIdx must map to a real index in body.sections[]; generate.ts clamps
 * out-of-range values rather than dropping the step (defence-in-depth: if the
 * model misreports the index, we still keep the citation visible so a curator
 * or reader can verify).
 */
export interface AlgorithmStepCitation {
  sectionIdx: number;
  /** Verbatim quote from the body (≤200 char). */
  quote: string;
}

/**
 * Branch from the parent step to a child step. Branch label is shown on the
 * arrow ("YES" / "NO" / "SBP ≥ 140" / etc.). nextStepId must reference an
 * existing AlgorithmStep.id in the same flow.
 */
export interface AlgorithmBranch {
  conditionLabel: string;
  nextStepId: string;
}

/**
 * A single node in the flow.
 *
 *   - When `condition` is set, the node is a decision point; `branches` should
 *     describe the YES/NO (or value-based) outgoing edges.
 *   - When `actions[]` is set, the node is a "do this" step (Korean,
 *     informational language only — no command verbs).
 *   - A node may have both (a decision plus a contextual action list).
 */
export interface AlgorithmStep {
  /** Stable identifier — e.g. 'step-1', 'step-1a'. Referenced by branches. */
  id: string;
  /** Short Korean label (≤30 char) shown on the node. */
  label: string;
  /** Decision criterion in Korean (e.g. "SBP ≥ 140?"). */
  condition?: string;
  /** Informational steps in Korean (no command verbs). */
  actions?: string[];
  /** Outgoing branches when this is a decision node. */
  branches?: AlgorithmBranch[];
  /** Citation back into body.sections[] (mandatory in the prompt). */
  citation?: AlgorithmStepCitation;
  /** ESC/ACC class when explicitly stated in the source. */
  class?: AlgorithmStepClass;
  /** Highlight as a "critical" branch — yellow ring in the UI. */
  critical?: boolean;
}

/**
 * Full flowchart for one guideline. Persisted by guidelineId in the
 * algorithm Zustand store; users can clear / regenerate.
 */
export interface AlgorithmFlow {
  guidelineId: string;
  /** id of the step rendered at the top. Must exist in steps[]. */
  entryStepId: string;
  steps: AlgorithmStep[];
  /** ISO timestamp when generated. */
  generatedAt: string;
  /** Model used, e.g. 'claude-haiku-4-5'. */
  modelUsed: string;
  /** Citations validated and clamped — count surfaced for trust signal. */
  citationsCount: number;
  /** Approximate KRW cost for this generation. */
  costEstimateKrw: number;
}
