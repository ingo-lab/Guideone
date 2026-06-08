/**
 * EBM 연구 통계 계산기 — calculators.ts 순수 코어 단위 테스트.
 *
 * 검증:
 *   - 2×2 진단검사: 알려진 값(sens/spec/PPV/NPV/LR±/accuracy)
 *   - 치료효과: 알려진 값(ARR/RRR/RR/NNT)
 *   - 사후확률(odds 형식, 교육용)
 *   - 분모 0 / 빈 입력 → null, 음수·유한하지 않은 값 → null
 *   - 반올림 정밀도, 불변(입력 비변형)
 *   - SaMD 비접촉: 해석 텍스트 없음, 순수 number / null 반환
 */

import {
  diagnostic2x2,
  postTestProbability,
  treatmentEffect,
} from '../calculators';

describe('diagnostic2x2 — 알려진 값', () => {
  test('TP=90,FP=10,FN=10,TN=90 → 대칭 검사 특성', () => {
    const r = diagnostic2x2({ tp: 90, fp: 10, fn: 10, tn: 90 });
    expect(r).not.toBeNull();
    // sens = 90/(90+10) = 0.9
    expect(r!.sensitivity).toBe(0.9);
    // spec = 90/(90+10) = 0.9
    expect(r!.specificity).toBe(0.9);
    // PPV = 90/(90+10) = 0.9
    expect(r!.ppv).toBe(0.9);
    // NPV = 90/(90+10) = 0.9
    expect(r!.npv).toBe(0.9);
    // accuracy = (90+90)/200 = 0.9
    expect(r!.accuracy).toBe(0.9);
    // LR+ = 0.9 / (1 − 0.9) = 9
    expect(r!.lrPos).toBe(9);
    // LR− = (1 − 0.9) / 0.9 = 0.1111…  → 3자리 0.111
    expect(r!.lrNeg).toBeCloseTo(0.111, 3);
  });

  test('비대칭 표 TP=80,FP=5,FN=20,TN=95', () => {
    const r = diagnostic2x2({ tp: 80, fp: 5, fn: 20, tn: 95 });
    expect(r).not.toBeNull();
    // sens = 80/100 = 0.8
    expect(r!.sensitivity).toBe(0.8);
    // spec = 95/100 = 0.95
    expect(r!.specificity).toBe(0.95);
    // PPV = 80/85 ≈ 0.9412
    expect(r!.ppv).toBeCloseTo(0.9412, 4);
    // NPV = 95/115 ≈ 0.8261
    expect(r!.npv).toBeCloseTo(0.8261, 4);
    // accuracy = 175/200 = 0.875
    expect(r!.accuracy).toBe(0.875);
    // LR+ = 0.8 / (1 − 0.95) = 16
    expect(r!.lrPos).toBe(16);
    // LR− = (1 − 0.8) / 0.95 ≈ 0.2105
    expect(r!.lrNeg).toBeCloseTo(0.211, 3);
  });

  test('perfect 검사 spec=1 → LR+ 무한대 차단 → lrPos null', () => {
    // FP=0 → spec=1 → (1−spec)=0 분모 → LR+ null. sens/spec 등은 계산.
    const r = diagnostic2x2({ tp: 50, fp: 0, fn: 10, tn: 40 });
    expect(r).not.toBeNull();
    expect(r!.specificity).toBe(1);
    expect(r!.lrPos).toBeNull();
    // LR− = (1 − sens)/1 = 1 − (50/60) ≈ 0.167
    expect(r!.lrNeg).toBeCloseTo(0.167, 3);
  });
});

describe('diagnostic2x2 — 분모 0 / 개별 null', () => {
  test('TP+FN=0 → sensitivity null', () => {
    const r = diagnostic2x2({ tp: 0, fp: 5, fn: 0, tn: 5 });
    expect(r).not.toBeNull();
    expect(r!.sensitivity).toBeNull();
    // spec = 5/(5+5) = 0.5
    expect(r!.specificity).toBe(0.5);
  });

  test('TP+FP=0 → ppv null', () => {
    const r = diagnostic2x2({ tp: 0, fp: 0, fn: 10, tn: 10 });
    expect(r).not.toBeNull();
    expect(r!.ppv).toBeNull();
    // sens = 0/(0+10) = 0
    expect(r!.sensitivity).toBe(0);
  });

  test('TN+FN=0 → npv null', () => {
    const r = diagnostic2x2({ tp: 10, fp: 10, fn: 0, tn: 0 });
    expect(r).not.toBeNull();
    expect(r!.npv).toBeNull();
  });

  test('spec 분모(TN+FP)=0 → specificity, lrPos, lrNeg null', () => {
    const r = diagnostic2x2({ tp: 10, fp: 0, fn: 5, tn: 0 });
    expect(r).not.toBeNull();
    expect(r!.specificity).toBeNull();
    expect(r!.lrPos).toBeNull();
    expect(r!.lrNeg).toBeNull();
  });
});

describe('diagnostic2x2 — 방어적 처리', () => {
  test('total 0(모든 칸 0) → 전체 null', () => {
    expect(diagnostic2x2({ tp: 0, fp: 0, fn: 0, tn: 0 })).toBeNull();
  });

  test('음수 칸 → 전체 null', () => {
    expect(diagnostic2x2({ tp: -1, fp: 10, fn: 10, tn: 10 })).toBeNull();
  });

  test('NaN 칸 → 전체 null', () => {
    expect(diagnostic2x2({ tp: NaN, fp: 10, fn: 10, tn: 10 })).toBeNull();
  });

  test('Infinity 칸 → 전체 null', () => {
    expect(diagnostic2x2({ tp: Infinity, fp: 10, fn: 10, tn: 10 })).toBeNull();
  });

  test('입력 객체를 변형하지 않음(불변)', () => {
    const input = { tp: 90, fp: 10, fn: 10, tn: 90 };
    const snapshot = { ...input };
    diagnostic2x2(input);
    expect(input).toEqual(snapshot);
  });

  test('모든 결과 필드는 number / null / number-쌍(CI) (해석 텍스트 없음) — SaMD 비접촉', () => {
    const r = diagnostic2x2({ tp: 90, fp: 10, fn: 10, tn: 90 });
    expect(r).not.toBeNull();
    for (const v of Object.values(r!)) {
      // 점추정치는 number|null, 신뢰구간(*Ci)은 [number, number]|null.
      const ok =
        v === null ||
        typeof v === 'number' ||
        (Array.isArray(v) &&
          v.length === 2 &&
          typeof v[0] === 'number' &&
          typeof v[1] === 'number');
      expect(ok).toBe(true);
    }
  });
});

describe('treatmentEffect — 알려진 값', () => {
  test('CER=0.2, EER=0.1 → ARR 0.1, RR 0.5, RRR 0.5, NNT 10', () => {
    const r = treatmentEffect({ cer: 0.2, eer: 0.1 });
    expect(r).not.toBeNull();
    expect(r!.arr).toBe(0.1);
    expect(r!.rr).toBe(0.5);
    expect(r!.rrr).toBe(0.5);
    expect(r!.nnt).toBe(10);
  });

  test('CER=0.3, EER=0.2 → ARR 0.1, RR≈0.667, RRR≈0.333, NNT 10', () => {
    const r = treatmentEffect({ cer: 0.3, eer: 0.2 });
    expect(r).not.toBeNull();
    expect(r!.arr).toBeCloseTo(0.1, 4);
    expect(r!.rr).toBeCloseTo(0.667, 3);
    expect(r!.rrr).toBeCloseTo(0.3333, 4);
    expect(r!.nnt).toBe(10);
  });

  test('비정수 NNT는 올림(ceil): CER=0.15, EER=0.10 → ARR 0.05, NNT 20', () => {
    const r = treatmentEffect({ cer: 0.15, eer: 0.1 });
    expect(r).not.toBeNull();
    expect(r!.arr).toBeCloseTo(0.05, 4);
    // 1 / 0.05 = 20
    expect(r!.nnt).toBe(20);
  });

  test('ARR 이 분수일 때 ceil: CER=0.5, EER=0.42 → ARR 0.08, NNT ceil(12.5)=13', () => {
    const r = treatmentEffect({ cer: 0.5, eer: 0.42 });
    expect(r).not.toBeNull();
    expect(r!.arr).toBeCloseTo(0.08, 4);
    expect(r!.nnt).toBe(13);
  });
});

describe('treatmentEffect — 이득 없음 / 해로움', () => {
  test('EER > CER(해로움) → ARR 음수, NNT null', () => {
    const r = treatmentEffect({ cer: 0.1, eer: 0.2 });
    expect(r).not.toBeNull();
    expect(r!.arr).toBeCloseTo(-0.1, 4);
    expect(r!.rr).toBe(2);
    expect(r!.nnt).toBeNull();
  });

  test('CER == EER(차이 없음) → ARR 0, NNT null', () => {
    const r = treatmentEffect({ cer: 0.2, eer: 0.2 });
    expect(r).not.toBeNull();
    expect(r!.arr).toBe(0);
    expect(r!.rr).toBe(1);
    expect(r!.nnt).toBeNull();
  });

  test('CER=0 → RR/RRR null(분모 0), ARR 은 계산', () => {
    const r = treatmentEffect({ cer: 0, eer: 0 });
    expect(r).not.toBeNull();
    expect(r!.arr).toBe(0);
    expect(r!.rr).toBeNull();
    expect(r!.rrr).toBeNull();
    expect(r!.nnt).toBeNull();
  });
});

describe('treatmentEffect — 방어적 처리', () => {
  test('범위 밖(>1) → null', () => {
    expect(treatmentEffect({ cer: 1.5, eer: 0.1 })).toBeNull();
    expect(treatmentEffect({ cer: 0.2, eer: 2 })).toBeNull();
  });

  test('음수 → null', () => {
    expect(treatmentEffect({ cer: -0.1, eer: 0.1 })).toBeNull();
    expect(treatmentEffect({ cer: 0.2, eer: -0.1 })).toBeNull();
  });

  test('NaN / Infinity → null', () => {
    expect(treatmentEffect({ cer: NaN, eer: 0.1 })).toBeNull();
    expect(treatmentEffect({ cer: 0.2, eer: Infinity })).toBeNull();
  });

  test('입력 객체를 변형하지 않음(불변)', () => {
    const input = { cer: 0.2, eer: 0.1 };
    const snapshot = { ...input };
    treatmentEffect(input);
    expect(input).toEqual(snapshot);
  });

  test('결과 필드는 number / null / number-쌍(CI) — SaMD 비접촉', () => {
    // 집단 크기 제공 → CI 배열 필드도 채워진 상태로 형 검증.
    const r = treatmentEffect({ cer: 0.2, eer: 0.1, nControl: 100, nExperimental: 100 });
    expect(r).not.toBeNull();
    for (const v of Object.values(r!)) {
      const ok =
        v === null ||
        typeof v === 'number' ||
        (Array.isArray(v) &&
          v.length === 2 &&
          typeof v[0] === 'number' &&
          typeof v[1] === 'number');
      expect(ok).toBe(true);
    }
  });
});

describe('postTestProbability — 교육용(odds 형식)', () => {
  test('pre=0.5, LR=1 → post 0.5 (정보 변화 없음)', () => {
    expect(postTestProbability(0.5, 1)).toBe(0.5);
  });

  test('pre=0.5, LR=9 → post 0.9', () => {
    // odds(0.5)=1 → 1×9=9 → 9/10 = 0.9
    expect(postTestProbability(0.5, 9)).toBe(0.9);
  });

  test('pre=0.1, LR=10 → post ≈ 0.5263', () => {
    // odds(0.1)=0.1111 → ×10=1.1111 → /2.1111 ≈ 0.5263
    expect(postTestProbability(0.1, 10)).toBeCloseTo(0.5263, 4);
  });

  test('LR<1 → 사후확률 하락: pre=0.5, LR=0.111 → ≈ 0.0999', () => {
    expect(postTestProbability(0.5, 0.111)).toBeCloseTo(0.0999, 3);
  });

  test('pre=0 → post 0', () => {
    expect(postTestProbability(0, 5)).toBe(0);
  });

  test('방어적: pre=1 (odds ∞) → null', () => {
    expect(postTestProbability(1, 5)).toBeNull();
  });

  test('방어적: pre 범위 밖 / 음수 LR / NaN → null', () => {
    expect(postTestProbability(-0.1, 5)).toBeNull();
    expect(postTestProbability(1.2, 5)).toBeNull();
    expect(postTestProbability(0.5, -2)).toBeNull();
    expect(postTestProbability(NaN, 5)).toBeNull();
    expect(postTestProbability(0.5, Infinity)).toBeNull();
  });
});

// ===========================================================================
// 95% 신뢰구간 (ES01/R242 갭 픽스) — Wilson score · LR log method · RR/ARR
// ===========================================================================

describe('diagnostic2x2 — 95% 신뢰구간(Wilson score)', () => {
  test('민감도 90/100 → Wilson CI ≈ [0.8256, 0.9448]', () => {
    // sens = 90/100; n = TP+FN = 100. 알려진 Wilson 값.
    const r = diagnostic2x2({ tp: 90, fp: 10, fn: 10, tn: 90 });
    expect(r).not.toBeNull();
    expect(r!.sensitivityCi).not.toBeNull();
    const [lo, hi] = r!.sensitivityCi!;
    expect(lo).toBeCloseTo(0.8256, 3);
    expect(hi).toBeCloseTo(0.9448, 3);
    // 점추정치는 구간 안에 위치.
    expect(r!.sensitivity!).toBeGreaterThan(lo);
    expect(r!.sensitivity!).toBeLessThan(hi);
  });

  test('비대칭 표 — 모든 비율 항목 CI 가 [0,1] 경계 내 + 점추정치 포함', () => {
    const r = diagnostic2x2({ tp: 80, fp: 5, fn: 20, tn: 95 });
    expect(r).not.toBeNull();
    // sens 80/100 → Wilson [0.7112, 0.8666]
    expect(r!.sensitivityCi![0]).toBeCloseTo(0.7112, 3);
    expect(r!.sensitivityCi![1]).toBeCloseTo(0.8666, 3);
    // spec 95/100 → Wilson [0.8882, 0.9785]
    expect(r!.specificityCi![0]).toBeCloseTo(0.8882, 3);
    expect(r!.specificityCi![1]).toBeCloseTo(0.9785, 3);
    for (const ci of [
      r!.sensitivityCi,
      r!.specificityCi,
      r!.ppvCi,
      r!.npvCi,
      r!.accuracyCi,
    ]) {
      expect(ci).not.toBeNull();
      expect(ci![0]).toBeGreaterThanOrEqual(0);
      expect(ci![1]).toBeLessThanOrEqual(1);
      expect(ci![0]).toBeLessThanOrEqual(ci![1]);
    }
  });

  test('우도비 LR+ CI(log method) — 알려진 2×2(80/5/20/95) ≈ [6.771, 37.809]', () => {
    const r = diagnostic2x2({ tp: 80, fp: 5, fn: 20, tn: 95 });
    expect(r).not.toBeNull();
    expect(r!.lrPosCi).not.toBeNull();
    expect(r!.lrPosCi![0]).toBeCloseTo(6.771, 2);
    expect(r!.lrPosCi![1]).toBeCloseTo(37.809, 1);
    // 점추정 LR+ = 16 은 구간 안.
    expect(r!.lrPos!).toBeGreaterThan(r!.lrPosCi![0]);
    expect(r!.lrPos!).toBeLessThan(r!.lrPosCi![1]);
  });

  test('우도비 LR− CI(log method) — 알려진 2×2(80/5/20/95) ≈ [0.142, 0.312]', () => {
    const r = diagnostic2x2({ tp: 80, fp: 5, fn: 20, tn: 95 });
    expect(r).not.toBeNull();
    expect(r!.lrNegCi).not.toBeNull();
    expect(r!.lrNegCi![0]).toBeCloseTo(0.142, 2);
    expect(r!.lrNegCi![1]).toBeCloseTo(0.312, 2);
  });

  test('CI null 가드: spec=1(FP=0) → lrPosCi null', () => {
    const r = diagnostic2x2({ tp: 50, fp: 0, fn: 10, tn: 40 });
    expect(r).not.toBeNull();
    // spec=1 → (1−spec)=0 분모 → LR+ 및 CI 모두 null.
    expect(r!.lrPos).toBeNull();
    expect(r!.lrPosCi).toBeNull();
  });

  test('sens=0(TP=0) → sensitivityCi 는 [0, 상한] 으로 정의됨(Wilson)', () => {
    // x=0,n=10 → Wilson CI 하한 0. sens=0, spec=1 → LR−=(1−0)/1=1 (정의됨).
    const r = diagnostic2x2({ tp: 0, fp: 0, fn: 10, tn: 10 });
    expect(r).not.toBeNull();
    expect(r!.sensitivityCi).not.toBeNull();
    expect(r!.sensitivityCi![0]).toBe(0);
    expect(r!.sensitivityCi![1]).toBeGreaterThan(0);
  });

  test('CI null 가드: sens=1(FN=0) → LR−=0(log 불가) → lrNegCi null', () => {
    // sens=1 → (1−sens)=0 → LR−=0. log(0) 불가 + 분산 분모 0 → null.
    const r = diagnostic2x2({ tp: 50, fp: 10, fn: 0, tn: 40 });
    expect(r).not.toBeNull();
    expect(r!.sensitivity).toBe(1);
    expect(r!.lrNeg).toBe(0);
    expect(r!.lrNegCi).toBeNull();
  });

  test('CI null 가드: 분모 표본 0(TN+FP=0) → specificityCi·lrPosCi·lrNegCi null', () => {
    const r = diagnostic2x2({ tp: 10, fp: 0, fn: 5, tn: 0 });
    expect(r).not.toBeNull();
    expect(r!.specificityCi).toBeNull();
    expect(r!.lrPosCi).toBeNull();
    expect(r!.lrNegCi).toBeNull();
  });

  test('CI 필드도 number-쌍 또는 null 만 — SaMD 비접촉', () => {
    const r = diagnostic2x2({ tp: 90, fp: 10, fn: 10, tn: 90 });
    expect(r).not.toBeNull();
    for (const ci of [
      r!.sensitivityCi,
      r!.specificityCi,
      r!.ppvCi,
      r!.npvCi,
      r!.accuracyCi,
      r!.lrPosCi,
      r!.lrNegCi,
    ]) {
      const ok =
        ci === null ||
        (Array.isArray(ci) &&
          ci.length === 2 &&
          typeof ci[0] === 'number' &&
          typeof ci[1] === 'number');
      expect(ok).toBe(true);
    }
  });
});

describe('diagnostic2x2 — 점추정치 무회귀(CI 추가 전과 동일)', () => {
  test('CI 추가 후에도 점추정 필드는 정확히 이전 값', () => {
    const r = diagnostic2x2({ tp: 90, fp: 10, fn: 10, tn: 90 });
    expect(r).not.toBeNull();
    expect(r!.sensitivity).toBe(0.9);
    expect(r!.specificity).toBe(0.9);
    expect(r!.ppv).toBe(0.9);
    expect(r!.npv).toBe(0.9);
    expect(r!.accuracy).toBe(0.9);
    expect(r!.lrPos).toBe(9);
    expect(r!.lrNeg).toBeCloseTo(0.111, 3);
  });
});

describe('treatmentEffect — RR/ARR 95% 신뢰구간(집단 크기 제공 시)', () => {
  test('CER=0.2,EER=0.1,n=100/100 → RR CI ≈ [0.247, 1.014], ARR CI ≈ [0.002, 0.198]', () => {
    const r = treatmentEffect({
      cer: 0.2,
      eer: 0.1,
      nControl: 100,
      nExperimental: 100,
    });
    expect(r).not.toBeNull();
    // 점추정치는 그대로.
    expect(r!.rr).toBe(0.5);
    expect(r!.arr).toBe(0.1);
    // RR CI(log method).
    expect(r!.rrCi).not.toBeNull();
    expect(r!.rrCi![0]).toBeCloseTo(0.247, 2);
    expect(r!.rrCi![1]).toBeCloseTo(1.014, 2);
    // ARR CI(Wald, 두 비율 차).
    expect(r!.arrCi).not.toBeNull();
    expect(r!.arrCi![0]).toBeCloseTo(0.002, 3);
    expect(r!.arrCi![1]).toBeCloseTo(0.198, 3);
    // RR 점추정은 CI 안.
    expect(r!.rr!).toBeGreaterThan(r!.rrCi![0]);
    expect(r!.rr!).toBeLessThan(r!.rrCi![1]);
  });

  test('집단 크기 미제공 → rrCi/arrCi null (기존 동작, 점추정치 무회귀)', () => {
    const withN = treatmentEffect({
      cer: 0.2,
      eer: 0.1,
      nControl: 100,
      nExperimental: 100,
    });
    const withoutN = treatmentEffect({ cer: 0.2, eer: 0.1 });
    expect(withoutN).not.toBeNull();
    // CI 는 null.
    expect(withoutN!.rrCi).toBeNull();
    expect(withoutN!.arrCi).toBeNull();
    // 점추정치는 n 유무와 무관하게 byte-identical.
    expect(withoutN!.arr).toBe(withN!.arr);
    expect(withoutN!.rr).toBe(withN!.rr);
    expect(withoutN!.rrr).toBe(withN!.rrr);
    expect(withoutN!.nnt).toBe(withN!.nnt);
    // 기존 알려진 값 유지.
    expect(withoutN!.arr).toBe(0.1);
    expect(withoutN!.rr).toBe(0.5);
    expect(withoutN!.rrr).toBe(0.5);
    expect(withoutN!.nnt).toBe(10);
  });

  test('한쪽 집단 크기만 제공 → CI null(둘 다 필요)', () => {
    const onlyControl = treatmentEffect({ cer: 0.2, eer: 0.1, nControl: 100 });
    const onlyExp = treatmentEffect({ cer: 0.2, eer: 0.1, nExperimental: 100 });
    expect(onlyControl!.rrCi).toBeNull();
    expect(onlyControl!.arrCi).toBeNull();
    expect(onlyExp!.rrCi).toBeNull();
    expect(onlyExp!.arrCi).toBeNull();
  });

  test('CI null 가드: CER=0(div-by-zero) → rrCi null, arrCi 는 계산', () => {
    // EER=0.1,CER=0 → RR 분모 0 → rrCi null. ARR CI 는 두 비율 차라 계산됨.
    const r = treatmentEffect({
      cer: 0,
      eer: 0.1,
      nControl: 100,
      nExperimental: 100,
    });
    expect(r).not.toBeNull();
    expect(r!.rrCi).toBeNull();
    expect(r!.arrCi).not.toBeNull();
  });

  test('CI null 가드: 집단 크기 0 → rrCi/arrCi null', () => {
    const r = treatmentEffect({
      cer: 0.2,
      eer: 0.1,
      nControl: 0,
      nExperimental: 100,
    });
    expect(r).not.toBeNull();
    expect(r!.rrCi).toBeNull();
    expect(r!.arrCi).toBeNull();
  });

  test('CI 필드도 number-쌍 또는 null 만 — SaMD 비접촉', () => {
    const r = treatmentEffect({
      cer: 0.2,
      eer: 0.1,
      nControl: 100,
      nExperimental: 100,
    });
    expect(r).not.toBeNull();
    for (const ci of [r!.rrCi, r!.arrCi]) {
      const ok =
        ci === null ||
        (Array.isArray(ci) &&
          ci.length === 2 &&
          typeof ci[0] === 'number' &&
          typeof ci[1] === 'number');
      expect(ok).toBe(true);
    }
  });
});
