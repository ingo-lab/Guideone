/**
 * UC01 — converters.ts 순수 코어 단위 테스트.
 *
 * 검증:
 *   - 알려진 값 환산(glucose, creatinine, BUN, calcium, bilirubin …)
 *   - 왕복(toSi → toConventional ≈ 원본)
 *   - 알 수 없는 key → null
 *   - 유한하지 않은(NaN/Infinity) 값 → null
 *   - 정밀도(precision) 반올림
 *   - SaMD 비접촉: 해석 텍스트 없음, 순수 number 반환
 */

import {
  ANALYTE_CONVERSIONS,
  VITAL_CONVERSIONS,
  convert,
  convertVital,
  getAnalyte,
  listAnalytes,
  listVitals,
} from '../converters';

describe('ANALYTE_CONVERSIONS — 테이블 구조', () => {
  test('항목이 충분히 존재(>= 10)', () => {
    expect(ANALYTE_CONVERSIONS.length).toBeGreaterThanOrEqual(10);
  });

  test('key 유일성', () => {
    const keys = ANALYTE_CONVERSIONS.map((a) => a.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  test('필수 필드 비어있지 않음 + factorToSi 양수 유한', () => {
    for (const a of ANALYTE_CONVERSIONS) {
      expect(a.key.length).toBeGreaterThan(0);
      expect(a.nameKo.length).toBeGreaterThan(0);
      expect(a.nameEn.length).toBeGreaterThan(0);
      expect(a.conventionalUnit.length).toBeGreaterThan(0);
      expect(a.siUnit.length).toBeGreaterThan(0);
      expect(Number.isFinite(a.factorToSi)).toBe(true);
      expect(a.factorToSi).toBeGreaterThan(0);
      expect(a.precision).toBeGreaterThanOrEqual(0);
    }
  });

  test('listAnalytes() 는 불변 사본 — 원본을 변형하지 않음', () => {
    const a = listAnalytes();
    const before = ANALYTE_CONVERSIONS.length;
    a.push({
      key: 'x',
      nameKo: 'x',
      nameEn: 'x',
      conventionalUnit: 'x',
      siUnit: 'x',
      factorToSi: 1,
      precision: 0,
    });
    expect(ANALYTE_CONVERSIONS.length).toBe(before);
  });
});

describe('getAnalyte', () => {
  test('알려진 key → 항목', () => {
    expect(getAnalyte('glucose')?.nameKo).toBe('포도당');
  });

  test('알 수 없는 key → null', () => {
    expect(getAnalyte('nope')).toBeNull();
    expect(getAnalyte('')).toBeNull();
  });
});

describe('convert — 알려진 값', () => {
  test('포도당 90 mg/dL ≈ 5.0 mmol/L', () => {
    // 90 × 0.0555 = 4.995 → precision 2 → 5.0 (5)
    expect(convert('glucose', 90, 'toSi')).toBeCloseTo(5.0, 1);
  });

  test('포도당 100 mg/dL ≈ 5.55 mmol/L', () => {
    expect(convert('glucose', 100, 'toSi')).toBe(5.55);
  });

  test('크레아티닌 1.0 mg/dL = 88.4 µmol/L', () => {
    expect(convert('creatinine', 1.0, 'toSi')).toBe(88.4);
  });

  test('크레아티닌 88.4 µmol/L → 1.0 mg/dL', () => {
    expect(convert('creatinine', 88.4, 'toConventional')).toBe(1.0);
  });

  test('요소질소 BUN 20 mg/dL ≈ 7.14 mmol/L', () => {
    expect(convert('bun', 20, 'toSi')).toBe(7.14);
  });

  test('칼슘 10 mg/dL = 2.5 mmol/L', () => {
    expect(convert('calcium', 10, 'toSi')).toBe(2.5);
  });

  test('총빌리루빈 1.0 mg/dL = 17.1 µmol/L', () => {
    expect(convert('bilirubin', 1.0, 'toSi')).toBe(17.1);
  });

  test('총콜레스테롤 200 mg/dL ≈ 5.18 mmol/L', () => {
    expect(convert('cholesterol', 200, 'toSi')).toBe(5.18);
  });

  test('요산 6 mg/dL ≈ 356.9 µmol/L', () => {
    // 6 × 59.48 = 356.88 → precision 1 → 356.9
    expect(convert('uric_acid', 6, 'toSi')).toBe(356.9);
  });

  test('헤모글로빈 14 g/dL = 140 g/L', () => {
    expect(convert('hemoglobin', 14, 'toSi')).toBe(140);
  });
});

describe('convert — 왕복(round-trip)', () => {
  test('toSi → toConventional ≈ 원본 (모든 항목)', () => {
    // 작은 factor(예: 중성지방 0.0113) 항목은 SI 값이 precision step 보다
    // 작아질 수 있어 고정 소수 반올림 후 왕복하면 절대 오차가 커진다. 이는
    // 환산기의 본질적 특성이므로 상대 오차(5%) + 절대 floor(0.5) 로 검증한다.
    const samples = [1, 5, 10, 42.5, 123.4];
    for (const a of ANALYTE_CONVERSIONS) {
      for (const original of samples) {
        const si = convert(a.key, original, 'toSi');
        expect(si).not.toBeNull();
        const back = convert(a.key, si as number, 'toConventional');
        expect(back).not.toBeNull();
        const tolerance = Math.max(0.5, original * 0.05);
        expect(Math.abs((back as number) - original)).toBeLessThanOrEqual(tolerance);
      }
    }
  });

  test('충분히 큰 값은 왕복 오차가 작다(creatinine 1.0 정확 복원)', () => {
    const si = convert('creatinine', 1.0, 'toSi'); // 88.4
    expect(convert('creatinine', si as number, 'toConventional')).toBe(1.0);
  });
});

describe('convert — 방어적 처리', () => {
  test('알 수 없는 key → null', () => {
    expect(convert('unobtainium', 5, 'toSi')).toBeNull();
    expect(convert('', 5, 'toSi')).toBeNull();
  });

  test('NaN → null', () => {
    expect(convert('glucose', NaN, 'toSi')).toBeNull();
  });

  test('Infinity / -Infinity → null', () => {
    expect(convert('glucose', Infinity, 'toSi')).toBeNull();
    expect(convert('glucose', -Infinity, 'toConventional')).toBeNull();
  });

  test('0 입력 → 0 (정상 number, -0 아님)', () => {
    const r = convert('glucose', 0, 'toSi');
    expect(r).toBe(0);
    expect(Object.is(r, -0)).toBe(false);
  });

  test('음수 입력 → 순수 math, 부호 유지', () => {
    expect(convert('calcium', -4, 'toSi')).toBe(-1);
  });
});

describe('convert — 정밀도(precision)', () => {
  test('precision 1 항목은 소수 1자리로 반올림', () => {
    // creatinine precision 1: 1.234 × 88.4 = 109.0856 → 109.1
    expect(convert('creatinine', 1.234, 'toSi')).toBe(109.1);
  });

  test('precision 2 항목은 소수 2자리로 반올림', () => {
    // glucose precision 2: 99 × 0.0555 = 5.4945 → 5.49
    expect(convert('glucose', 99, 'toSi')).toBe(5.49);
  });

  test('반환은 순수 number (해석 텍스트 없음) — SaMD 비접촉', () => {
    const r = convert('glucose', 90, 'toSi');
    expect(typeof r).toBe('number');
  });
});

describe('convertVital — 생체 단위', () => {
  test('체온 37 °C = 98.6 °F', () => {
    expect(convertVital('temperature', 37, 'toB')).toBe(98.6);
  });

  test('체온 98.6 °F = 37 °C', () => {
    expect(convertVital('temperature', 98.6, 'toA')).toBe(37);
  });

  test('체중 70 kg ≈ 154.3 lb', () => {
    expect(convertVital('weight', 70, 'toB')).toBe(154.3);
  });

  test('알 수 없는 key → null', () => {
    expect(convertVital('height', 180, 'toB')).toBeNull();
  });

  test('NaN → null', () => {
    expect(convertVital('temperature', NaN, 'toB')).toBeNull();
  });

  test('listVitals() 항목 존재 + 불변 사본', () => {
    expect(VITAL_CONVERSIONS.length).toBeGreaterThanOrEqual(2);
    const v = listVitals();
    const before = VITAL_CONVERSIONS.length;
    v.pop();
    expect(VITAL_CONVERSIONS.length).toBe(before);
  });
});
