/**
 * Generic clinical score definition.
 *
 * 모든 점수 (Wells DVT, qSOFA, CURB-65, …) 가 같은 shape 를 따름.
 * 새 점수 추가 = ScoreDef 객체 하나 + registry 에 등록.
 */

export type Severity = 'low' | 'medium' | 'high';

export interface ScoreItem {
  key: string;
  labelKo: string;
  labelEn?: string;
  /** Positive = adds to score, negative = subtracts (e.g. Wells alternative dx). */
  weight: number;
  detailKo?: string;
}

export interface ScoreTier {
  /** Inclusive range of summed score that puts patient in this tier. */
  range: [number, number];
  severity: Severity;
  /** Optional probability percentage (Wells DVT has it; qSOFA does not). */
  probabilityPct?: number;
  /** Tier label only — no action verbs (의료기기 회피 per ingo_clinical spec §2.2). */
  labelKo: string;
  /**
   * @deprecated Removed for medical-device avoidance. Action recommendations
   * (e.g. "권고", "시행", "처방") classify the app as software-medical-device.
   * Use `ScoreDef.references` to point users to the original guideline instead.
   */
  recommendationKo?: never;
}

export interface ScoreDef {
  code: string;
  nameKo: string;
  nameEn: string;
  /** Internal category key (e.g. 'cardiovascular'). */
  category: string;
  /** Korean display label (e.g. '심혈관'). */
  categoryKo: string;
  description: string;
  source: string;
  /** ISO date or null if pending review. */
  reviewedAt: string | null;
  items: readonly ScoreItem[];
  tiers: readonly ScoreTier[];
  /**
   * Citation strings shown verbatim to the user. The score result UI MUST
   * render these — they are the only acceptable substitute for the removed
   * `recommendationKo` action text. Format: 'AuthorYY journal volume(issue):pages'.
   */
  references: readonly string[];
  /**
   * Optional URL pointing the user to a related guideline page so they can
   * read the actionable interpretation in context. Spec §2.2 explicitly
   * permits "[관련 가이드라인 보기 →]" but forbids us authoring the action.
   */
  relatedGuidelineUrl?: string;
}

export interface ScoreResult {
  score: number;
  severity: Severity;
  probabilityPct?: number;
  labelKo: string;
  /** Mirrored from ScoreDef.references for convenience. */
  references: readonly string[];
}

export type ScoreInputs = Record<string, boolean>;
