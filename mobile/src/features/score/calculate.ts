import type { ScoreDef, ScoreInputs, ScoreResult } from './types';

export function calculate(def: ScoreDef, inputs: ScoreInputs): ScoreResult {
  const score = def.items.reduce(
    (sum, it) => sum + (inputs[it.key] ? it.weight : 0),
    0,
  );
  const tier =
    def.tiers.find((t) => score >= t.range[0] && score <= t.range[1]) ??
    def.tiers[0];
  return {
    score,
    severity: tier.severity,
    probabilityPct: tier.probabilityPct,
    labelKo: tier.labelKo,
    recommendationKo: tier.recommendationKo,
  };
}
