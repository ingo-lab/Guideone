/**
 * AI Summary — Pattern E types
 *
 * Pattern E from docs/PRESENTATION_PROPOSAL.md — opt-in LLM smart summary.
 * The user supplies their own Anthropic API key (Round 41 wiring); the app
 * sends only the published guideline body text (no PHI possible) and renders
 * the JSON summary locally. Cached in AsyncStorage; user clears explicitly.
 *
 * Citations are mandatory in the prompt — every keyRec must reference a
 * sectionIdx so users can verify against the original body. The hallucination
 * disclaimer is rendered alongside the summary in AiSummaryCard.
 */

export type RecClass = 'I' | 'IIa' | 'IIb' | 'III' | 'unknown';

export interface AiSummaryKeyRec {
  /** ESC/ACC class. 'unknown' when the body did not state a class. */
  class: RecClass;
  /** Recommendation text — kept brief by prompt (≤30 char target). */
  text: string;
}

export interface AiSummaryKeyDrug {
  /** Drug name (Korean preferred, INN OK). */
  name: string;
  /** Dose / route, e.g. "200mg PO BID". */
  dose?: string;
  /** Caveat / context, e.g. "신기능 저하 시 감량". */
  note?: string;
}

export interface AiSummaryDecisionStep {
  step: number;
  /** Condition / branch criterion ("SBP ≥ 140"). */
  condition: string;
  /** Action / outcome ("ARB 또는 CCB 1차 고려"). */
  action: string;
}

export interface AiSummaryCitation {
  /** Index into body.sections[]. Must match a real section. */
  sectionIdx: number;
  /** Short verbatim quote used to ground the recommendation. */
  quote: string;
}

export interface AiSummary {
  /** Guideline ID this summary is for (cache key). */
  guidelineId: string;
  /** 한국어 요약 본문 — 1~3 문단. */
  summaryKo: string;
  /** 5–7 핵심 권고. */
  keyRecs: AiSummaryKeyRec[];
  /** 3–5 핵심 약물. */
  keyDrugs: AiSummaryKeyDrug[];
  /** Optional decision tree steps. */
  decisionFlow?: AiSummaryDecisionStep[];
  /** RAG-grounded citations into body.sections[]. */
  citations: AiSummaryCitation[];
  /** ISO timestamp when generated. */
  generatedAt: string;
  /** Model used, e.g. 'claude-haiku-4-5'. */
  modelUsed: string;
  /** Approximate KRW cost for this generation. */
  costEstimateKrw: number;
}
