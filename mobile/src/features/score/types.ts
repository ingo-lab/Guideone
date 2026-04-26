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
  labelKo: string;
  recommendationKo: string;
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
}

export interface ScoreResult {
  score: number;
  severity: Severity;
  probabilityPct?: number;
  labelKo: string;
  recommendationKo: string;
}

export type ScoreInputs = Record<string, boolean>;
