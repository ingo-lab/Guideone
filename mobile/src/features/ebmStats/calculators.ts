/**
 * EBM 연구 통계 계산기 (Study Appraisal Statistics) — 순수 코어.
 *
 * 저널클럽·비판적 문헌고찰(critical appraisal)에서 전공의·연구자가 손으로
 * 계산하는 역학/생물통계 지표를 자동 계산한다.
 *   1) 2×2 진단검사 표 → 민감도/특이도/예측도/우도비/정확도
 *   2) 사건 발생률(CER/EER) → ARR/RRR/RR/NNT
 *   3) (교육용) 사전확률 + LR → 사후확률 (odds 형식)
 *
 * 경계(SaMD 비접촉):
 *   - 사용자가 입력한 *연구 집계 숫자*(2×2 칸, 발생률)로부터의 순수 통계 수학.
 *     특정 환자에 대한 진단/약물/검사/처치를 권고하지 않는다.
 *   - 출력은 숫자 + 통계 용어 라벨(민감도/NNT 등)뿐. 명령형 동사 없음.
 *   - 교육·연구용. 환자별 판정이 아님.
 *   - PHI 0: 연구 집계 숫자만 받는다.
 *
 * 설계 원칙:
 *   - 순수 함수만. React / store / I/O import 절대 없음.
 *   - 방어적: 필수 분모 0 → 해당 필드 null(전체 무효면 전체 null),
 *     음수/유한하지 않은 값 → null.
 *   - 불변: 입력을 변형하지 않고 새 객체만 반환.
 *   - 비율은 0–1 로 반환(% 포맷은 UI 담당). 의미 있는 자리수로 반올림.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** 2×2 진단검사 표 입력(연구 집계 빈도). */
export interface Diagnostic2x2Input {
  /** True Positive — 검사 양성 & 질병 있음. */
  tp: number;
  /** False Positive — 검사 양성 & 질병 없음. */
  fp: number;
  /** False Negative — 검사 음성 & 질병 있음. */
  fn: number;
  /** True Negative — 검사 음성 & 질병 없음. */
  tn: number;
}

/**
 * 95% 신뢰구간 — [하한, 상한] 쌍. 계산 불가(분모 0 등)이면 null.
 * 비율 항목은 0–1 범위(Wilson score), 우도비는 무차원(log method).
 */
export type ConfidenceInterval = [number, number] | null;

/**
 * 진단검사 특성. 비율은 0–1(UI 가 % 포맷). 우도비는 무차원 비율.
 * 분모가 0 인 항목은 개별 null(예: TP+FP=0 → ppv 만 null).
 *
 * 95% 신뢰구간(*Ci 필드)은 점추정치에 추가로 제공(additive). 점추정치가
 * null 이거나 표본 크기가 0 이면 해당 CI 도 null.
 */
export interface Diagnostic2x2Result {
  /** 민감도 = TP / (TP + FN). */
  sensitivity: number | null;
  /** 특이도 = TN / (TN + FP). */
  specificity: number | null;
  /** 양성예측도 PPV = TP / (TP + FP). */
  ppv: number | null;
  /** 음성예측도 NPV = TN / (TN + FN). */
  npv: number | null;
  /** 양성우도비 LR+ = sens / (1 − spec). */
  lrPos: number | null;
  /** 음성우도비 LR− = (1 − sens) / spec. */
  lrNeg: number | null;
  /** 정확도 = (TP + TN) / total. */
  accuracy: number | null;
  /** 민감도 95% 신뢰구간(Wilson score). n = TP+FN. */
  sensitivityCi: ConfidenceInterval;
  /** 특이도 95% 신뢰구간(Wilson score). n = TN+FP. */
  specificityCi: ConfidenceInterval;
  /** PPV 95% 신뢰구간(Wilson score). n = TP+FP. */
  ppvCi: ConfidenceInterval;
  /** NPV 95% 신뢰구간(Wilson score). n = TN+FN. */
  npvCi: ConfidenceInterval;
  /** 정확도 95% 신뢰구간(Wilson score). n = total. */
  accuracyCi: ConfidenceInterval;
  /** LR+ 95% 신뢰구간(log method). */
  lrPosCi: ConfidenceInterval;
  /** LR− 95% 신뢰구간(log method). */
  lrNegCi: ConfidenceInterval;
}

/** 치료효과 입력(사건 발생률, 비율 0–1). */
export interface TreatmentEffectInput {
  /** 대조군 사건 발생률 Control Event Rate (0–1). */
  cer: number;
  /** 실험군 사건 발생률 Experimental Event Rate (0–1). */
  eer: number;
  /**
   * 대조군 집단 크기(선택). RR/ARR 의 95% 신뢰구간 계산에 필요.
   * 미제공(undefined)이면 점추정치만 — 기존 동작 그대로(CI 는 null).
   */
  nControl?: number;
  /**
   * 실험군 집단 크기(선택). RR/ARR 의 95% 신뢰구간 계산에 필요.
   * 미제공(undefined)이면 점추정치만 — 기존 동작 그대로(CI 는 null).
   */
  nExperimental?: number;
}

/**
 * 치료효과 지표. ARR 은 0–1 비율, RR/RRR 은 무차원, NNT 는 정수.
 *
 * 95% 신뢰구간(rrCi/arrCi)은 집단 크기(nControl·nExperimental)가 둘 다
 * 제공될 때만 계산. 미제공이면 null — 점추정치 동작은 변하지 않는다(무회귀).
 */
export interface TreatmentEffectResult {
  /** 절대위험감소 ARR = CER − EER (0–1). */
  arr: number;
  /** 상대위험감소 RRR = ARR / CER (= 1 − RR). */
  rrr: number | null;
  /** 상대위험 RR = EER / CER. */
  rr: number | null;
  /** 치료필요수 NNT = ceil(1 / ARR). ARR ≤ 0 이면 null(이득 없음/해로움). */
  nnt: number | null;
  /** RR 95% 신뢰구간(log method). 집단 크기 미제공 시 null. */
  rrCi: ConfidenceInterval;
  /** ARR 95% 신뢰구간(Wald, 두 비율 차). 집단 크기 미제공 시 null. */
  arrCi: ConfidenceInterval;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** 유한한 음이 아닌 숫자인지(빈도 칸용). */
function isNonNegFinite(value: number): boolean {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

/** 유한한 숫자인지. */
function isFiniteNumber(value: number): boolean {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * 비율 자리수로 반올림. 부동소수 오차를 정리하고 −0 을 0 으로 정규화.
 * 비율(0–1)은 소수 4자리, 우도비/RR 등은 소수 3자리가 기본 호출 패턴.
 */
function roundTo(value: number, precision: number): number {
  const factor = 10 ** precision;
  const rounded = Math.round((value + Number.EPSILON) * factor) / factor;
  return rounded === 0 ? 0 : rounded;
}

/**
 * a / b 를 안전 계산. b 가 0 이거나 결과가 유한하지 않으면 null.
 * round 자리수로 반올림한 number 반환.
 */
function safeDiv(a: number, b: number, precision: number): number | null {
  if (b === 0) return null;
  const raw = a / b;
  if (!Number.isFinite(raw)) return null;
  return roundTo(raw, precision);
}

// 비율(민감도·특이도·예측도·정확도·ARR·RRR)은 소수 4자리.
const PROPORTION_PRECISION = 4;
// 우도비·RR 은 소수 3자리.
const RATIO_PRECISION = 3;

// 95% 신뢰구간의 표준정규 분위수 z(0.975).
const Z_95 = 1.96;

// ---------------------------------------------------------------------------
// Confidence interval helpers (pure)
// ---------------------------------------------------------------------------

/**
 * 비율(proportion)의 95% 신뢰구간 — Wilson score interval.
 *
 *   center = (p + z²/2n) / (1 + z²/n)
 *   half   = (z / (1 + z²/n)) · sqrt( p(1−p)/n + z²/4n² )
 *   CI     = [max(0, center − half), min(1, center + half)]
 *
 * Wald(정규근사)보다 작은 표본·극단 비율에서 안정적이고 [0,1] 경계를 넘지
 * 않는다. n = 0 이거나 입력이 유효하지 않으면 null.
 *
 * @param x 성공(사건) 빈도 — 음이 아닌 정수 기대.
 * @param n 시행(전체) 빈도.
 */
function wilsonCi(x: number, n: number): ConfidenceInterval {
  if (!isNonNegFinite(x) || !isNonNegFinite(n)) return null;
  if (n === 0) return null;
  if (x > n) return null;

  const p = x / n;
  const z2 = Z_95 * Z_95;
  const denom = 1 + z2 / n;
  const center = (p + z2 / (2 * n)) / denom;
  const half = (Z_95 / denom) * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n));

  if (!Number.isFinite(center) || !Number.isFinite(half)) return null;

  const lower = Math.max(0, center - half);
  const upper = Math.min(1, center + half);
  return [roundTo(lower, PROPORTION_PRECISION), roundTo(upper, PROPORTION_PRECISION)];
}

/**
 * 양성우도비 LR+ 의 95% 신뢰구간 — log method.
 *
 *   ln(LR+) ± z · sqrt( (1−sens)/(sens·(TP+FN)) + spec/((1−spec)·(TN+FP)) )
 *
 * 지수화하여 비율 스케일로 반환. sens=0(또는 분자 0), spec=1(분모 0),
 * 분모 빈도 0 이면 분산이 정의되지 않으므로 null.
 */
function lrPosCi(
  sens: number,
  spec: number,
  nDiseased: number,
  nHealthy: number,
): ConfidenceInterval {
  if (sens <= 0 || spec >= 1) return null;
  if (nDiseased <= 0 || nHealthy <= 0) return null;

  const lr = sens / (1 - spec);
  if (!Number.isFinite(lr) || lr <= 0) return null;

  const variance = (1 - sens) / (sens * nDiseased) + spec / ((1 - spec) * nHealthy);
  if (!Number.isFinite(variance) || variance < 0) return null;

  const se = Math.sqrt(variance);
  const lnLr = Math.log(lr);
  const lower = Math.exp(lnLr - Z_95 * se);
  const upper = Math.exp(lnLr + Z_95 * se);
  if (!Number.isFinite(lower) || !Number.isFinite(upper)) return null;

  return [roundTo(lower, RATIO_PRECISION), roundTo(upper, RATIO_PRECISION)];
}

/**
 * 음성우도비 LR− 의 95% 신뢰구간 — log method.
 *
 *   ln(LR−) ± z · sqrt( sens/((1−sens)·(TP+FN)) + (1−spec)/(spec·(TN+FP)) )
 *
 * 지수화하여 비율 스케일로 반환. sens=1(분모 0), spec=0(분모 0),
 * 분자(1−sens) 0 → LR−=0(log 불가), 분모 빈도 0 이면 null.
 */
function lrNegCi(
  sens: number,
  spec: number,
  nDiseased: number,
  nHealthy: number,
): ConfidenceInterval {
  if (sens >= 1 || spec <= 0) return null;
  if (nDiseased <= 0 || nHealthy <= 0) return null;

  const lr = (1 - sens) / spec;
  if (!Number.isFinite(lr) || lr <= 0) return null;

  const variance = sens / ((1 - sens) * nDiseased) + (1 - spec) / (spec * nHealthy);
  if (!Number.isFinite(variance) || variance < 0) return null;

  const se = Math.sqrt(variance);
  const lnLr = Math.log(lr);
  const lower = Math.exp(lnLr - Z_95 * se);
  const upper = Math.exp(lnLr + Z_95 * se);
  if (!Number.isFinite(lower) || !Number.isFinite(upper)) return null;

  return [roundTo(lower, RATIO_PRECISION), roundTo(upper, RATIO_PRECISION)];
}

/**
 * 상대위험 RR 의 95% 신뢰구간 — log method (집단 크기 필요).
 *
 *   a = round(EER·nExp), b = nExp − a
 *   c = round(CER·nCtrl), d = nCtrl − c
 *   ln(RR) ± z · sqrt( (1−EER)/(EER·nExp) + (1−CER)/(CER·nCtrl) )
 *
 * 지수화하여 무차원 비율로 반환. EER=0 또는 CER=0(분모 0/log 불가),
 * nExp·nCtrl ≤ 0 이면 null.
 */
function rrCi(
  cer: number,
  eer: number,
  nControl: number,
  nExperimental: number,
): ConfidenceInterval {
  if (!isNonNegFinite(nControl) || !isNonNegFinite(nExperimental)) return null;
  if (nControl <= 0 || nExperimental <= 0) return null;
  if (cer <= 0 || eer <= 0) return null;

  const rr = eer / cer;
  if (!Number.isFinite(rr) || rr <= 0) return null;

  const variance =
    (1 - eer) / (eer * nExperimental) + (1 - cer) / (cer * nControl);
  if (!Number.isFinite(variance) || variance < 0) return null;

  const se = Math.sqrt(variance);
  const lnRr = Math.log(rr);
  const lower = Math.exp(lnRr - Z_95 * se);
  const upper = Math.exp(lnRr + Z_95 * se);
  if (!Number.isFinite(lower) || !Number.isFinite(upper)) return null;

  return [roundTo(lower, RATIO_PRECISION), roundTo(upper, RATIO_PRECISION)];
}

/**
 * 절대위험감소 ARR 의 95% 신뢰구간 — 두 비율 차의 Wald 구간(집단 크기 필요).
 *
 *   ARR = CER − EER
 *   SE  = sqrt( CER(1−CER)/nCtrl + EER(1−EER)/nExp )
 *   CI  = ARR ± z · SE
 *
 * ARR 은 −1…1 범위라 [0,1] 클램프하지 않는다(음수=해로움 표현 보존).
 * nCtrl·nExp ≤ 0 이면 null.
 */
function arrCi(
  cer: number,
  eer: number,
  nControl: number,
  nExperimental: number,
): ConfidenceInterval {
  if (!isNonNegFinite(nControl) || !isNonNegFinite(nExperimental)) return null;
  if (nControl <= 0 || nExperimental <= 0) return null;

  const arr = cer - eer;
  const variance =
    (cer * (1 - cer)) / nControl + (eer * (1 - eer)) / nExperimental;
  if (!Number.isFinite(variance) || variance < 0) return null;

  const se = Math.sqrt(variance);
  const lower = arr - Z_95 * se;
  const upper = arr + Z_95 * se;
  if (!Number.isFinite(lower) || !Number.isFinite(upper)) return null;

  return [roundTo(lower, PROPORTION_PRECISION), roundTo(upper, PROPORTION_PRECISION)];
}

// ---------------------------------------------------------------------------
// Diagnostic 2×2
// ---------------------------------------------------------------------------

/**
 * 2×2 진단검사 표에서 검사 특성을 계산.
 *
 *   민감도   sens = TP / (TP + FN)
 *   특이도   spec = TN / (TN + FP)
 *   PPV           = TP / (TP + FP)
 *   NPV           = TN / (TN + FN)
 *   LR+           = sens / (1 − spec)
 *   LR−           = (1 − sens) / spec
 *   정확도        = (TP + TN) / total
 *
 * 방어적:
 *   - 칸 중 하나라도 음수/유한하지 않음 → 전체 null.
 *   - total(=TP+FP+FN+TN) 0 → 전체 null.
 *   - 개별 항목의 분모가 0 이면 그 항목만 null
 *     (예: spec 의 분모 TN+FP=0 → spec, lrPos, lrNeg 가 영향받아 null).
 *
 * @returns 결과 객체, 또는 입력 자체가 무효이면 null.
 */
export function diagnostic2x2(input: Diagnostic2x2Input): Diagnostic2x2Result | null {
  const { tp, fp, fn, tn } = input;

  if (
    !isNonNegFinite(tp) ||
    !isNonNegFinite(fp) ||
    !isNonNegFinite(fn) ||
    !isNonNegFinite(tn)
  ) {
    return null;
  }

  const total = tp + fp + fn + tn;
  if (total === 0) return null;

  const sensitivity = safeDiv(tp, tp + fn, PROPORTION_PRECISION);
  const specificity = safeDiv(tn, tn + fp, PROPORTION_PRECISION);
  const ppv = safeDiv(tp, tp + fp, PROPORTION_PRECISION);
  const npv = safeDiv(tn, tn + fn, PROPORTION_PRECISION);
  const accuracy = safeDiv(tp + tn, total, PROPORTION_PRECISION);

  // 우도비는 sens / spec 의 원시값(반올림 전)으로 계산해 누적 오차를 줄인다.
  const sensRaw = tp + fn === 0 ? null : tp / (tp + fn);
  const specRaw = tn + fp === 0 ? null : tn / (tn + fp);

  let lrPos: number | null = null;
  if (sensRaw !== null && specRaw !== null) {
    const denom = 1 - specRaw;
    lrPos = denom === 0 ? null : roundTo(sensRaw / denom, RATIO_PRECISION);
    if (lrPos !== null && !Number.isFinite(lrPos)) lrPos = null;
  }

  let lrNeg: number | null = null;
  if (sensRaw !== null && specRaw !== null) {
    lrNeg = specRaw === 0 ? null : roundTo((1 - sensRaw) / specRaw, RATIO_PRECISION);
    if (lrNeg !== null && !Number.isFinite(lrNeg)) lrNeg = null;
  }

  // 95% 신뢰구간(additive). 비율은 Wilson score, 우도비는 log method.
  // 표본 크기가 0 인 항목은 해당 CI 만 null.
  const sensitivityCi = wilsonCi(tp, tp + fn);
  const specificityCi = wilsonCi(tn, tn + fp);
  const ppvCi = wilsonCi(tp, tp + fp);
  const npvCi = wilsonCi(tn, tn + fn);
  const accuracyCi = wilsonCi(tp + tn, total);

  // 우도비 CI 는 반올림 전 원시 sens/spec 과 질병군/비질병군 빈도로 계산.
  const lrPositiveCi =
    sensRaw !== null && specRaw !== null
      ? lrPosCi(sensRaw, specRaw, tp + fn, tn + fp)
      : null;
  const lrNegativeCi =
    sensRaw !== null && specRaw !== null
      ? lrNegCi(sensRaw, specRaw, tp + fn, tn + fp)
      : null;

  return {
    sensitivity,
    specificity,
    ppv,
    npv,
    lrPos,
    lrNeg,
    accuracy,
    sensitivityCi,
    specificityCi,
    ppvCi,
    npvCi,
    accuracyCi,
    lrPosCi: lrPositiveCi,
    lrNegCi: lrNegativeCi,
  };
}

// ---------------------------------------------------------------------------
// Treatment effect
// ---------------------------------------------------------------------------

/**
 * 사건 발생률에서 치료효과 지표를 계산.
 *
 *   ARR = CER − EER          (절대위험감소)
 *   RR  = EER / CER          (상대위험)
 *   RRR = ARR / CER (= 1 − RR)(상대위험감소)
 *   NNT = ceil(1 / ARR)      (ARR > 0 일 때만; 그 외 null)
 *
 * 입력 의미론: CER/EER 은 비율(proportion) 0–1. (UI 는 % 입력을 받아
 *   /100 후 이 함수로 전달한다.)
 *
 * 방어적:
 *   - CER/EER 이 유한하지 않거나 [0,1] 범위를 벗어나면 → 전체 null.
 *   - CER = 0 → RR/RRR 의 분모가 0 이라 해당 항목만 null(ARR 은 계산됨).
 *   - ARR ≤ 0(이득 없음/해로움) → NNT null(∞ 대신 null 처리).
 *
 * @returns 결과 객체, 또는 입력 자체가 무효이면 null.
 */
export function treatmentEffect(input: TreatmentEffectInput): TreatmentEffectResult | null {
  const { cer, eer, nControl, nExperimental } = input;

  if (!isFiniteNumber(cer) || !isFiniteNumber(eer)) return null;
  if (cer < 0 || cer > 1 || eer < 0 || eer > 1) return null;

  const arr = roundTo(cer - eer, PROPORTION_PRECISION);
  const rr = safeDiv(eer, cer, RATIO_PRECISION);
  const rrr = safeDiv(cer - eer, cer, PROPORTION_PRECISION);

  // NNT: ARR > 0 일 때만 의미. 반올림된 ARR 로 계산해 부동소수 잔차(예:
  // 0.3 − 0.2 = 0.09999…)가 ceil 을 1 만큼 부풀리는 것을 막는다.
  // 반올림(소수 4자리)은 float dust 만 제거하고 실제 분수 ARR(0.08 등)은 보존.
  const nnt = arr > 0 ? Math.ceil(1 / arr) : null;

  // 95% 신뢰구간: 집단 크기가 *둘 다* 제공될 때만 계산. 미제공이면 null
  // — 점추정치(arr/rr/rrr/nnt) 동작은 변하지 않는다(무회귀).
  const hasGroupSizes =
    isFiniteNumber(nControl as number) && isFiniteNumber(nExperimental as number);
  const rrInterval = hasGroupSizes
    ? rrCi(cer, eer, nControl as number, nExperimental as number)
    : null;
  const arrInterval = hasGroupSizes
    ? arrCi(cer, eer, nControl as number, nExperimental as number)
    : null;

  return { arr, rrr, rr, nnt, rrCi: rrInterval, arrCi: arrInterval };
}

// ---------------------------------------------------------------------------
// Post-test probability (educational, odds form)
// ---------------------------------------------------------------------------

/**
 * 사후확률(post-test probability)을 우도비로 계산 — 교육용.
 *
 *   pre-test odds  = p / (1 − p)
 *   post-test odds = pre-test odds × LR
 *   post-test prob = odds / (1 + odds)
 *
 * 베이즈 정리의 odds 형식. 사전확률 + 우도비로 사후확률을 구하는 과정을
 * 보여주는 *교육용* 도구이며, 특정 환자에 대한 진단을 내리지 않는다.
 *
 * 방어적:
 *   - preProb 가 [0,1) 범위를 벗어나거나 유한하지 않으면 null
 *     (p = 1 이면 pre-test odds 가 ∞ 라 제외).
 *   - lr 이 음수/유한하지 않으면 null.
 *
 * @returns 사후확률(0–1), 또는 무효 입력이면 null.
 */
export function postTestProbability(preProb: number, lr: number): number | null {
  if (!isFiniteNumber(preProb) || !isFiniteNumber(lr)) return null;
  if (preProb < 0 || preProb >= 1) return null;
  if (lr < 0) return null;

  const preOdds = preProb / (1 - preProb);
  const postOdds = preOdds * lr;
  const postProb = postOdds / (1 + postOdds);

  if (!Number.isFinite(postProb)) return null;
  return roundTo(postProb, PROPORTION_PRECISION);
}
