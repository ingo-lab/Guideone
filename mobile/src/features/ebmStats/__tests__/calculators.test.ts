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

  test('모든 결과 필드는 number 또는 null (해석 텍스트 없음) — SaMD 비접촉', () => {
    const r = diagnostic2x2({ tp: 90, fp: 10, fn: 10, tn: 90 });
    expect(r).not.toBeNull();
    for (const v of Object.values(r!)) {
      expect(v === null || typeof v === 'number').toBe(true);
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

  test('결과 필드는 number 또는 null — SaMD 비접촉', () => {
    const r = treatmentEffect({ cer: 0.2, eer: 0.1 });
    expect(r).not.toBeNull();
    for (const v of Object.values(r!)) {
      expect(v === null || typeof v === 'number').toBe(true);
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
