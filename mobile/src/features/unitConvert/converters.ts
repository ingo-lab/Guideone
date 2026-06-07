/**
 * UC01 — 임상 단위 변환기 (Clinical Unit Converter) 순수 코어.
 *
 * 국제 문헌·가이드라인은 SI 단위(mmol/L)를, 국내 임상은 관용 단위(mg/dL)를
 * 주로 쓴다. 본 모듈은 검사 항목을 고르고 한쪽 단위 값을 입력하면 반대 단위
 * 값을 즉시 환산한다.
 *
 * 설계 원칙:
 *   - 순수 함수만. React / store / I/O import 절대 없음.
 *   - 단순 곱셈 환산(분자량 기반 상수)만. 정상/높음/낮음 같은 임상 해석 X.
 *     => SaMD 비접촉: 수학이지 조언이 아니다.
 *   - factorToSi 는 표준 환산 상수(관용 단위 → SI). si = conventional × factor,
 *     conventional = si ÷ factor.
 *   - 방어적: 알 수 없는 key / 유한하지 않은 값 → null.
 *   - 불변: 모든 테이블은 readonly, 함수는 새 값만 반환.
 *
 * 환산 상수 출처(표준 임상화학 상수, 분자량 기반):
 *   포도당 glucose         mg/dL → mmol/L   ×0.0555   (MW 180.16)
 *   크레아티닌 creatinine  mg/dL → µmol/L   ×88.4     (MW 113.12)
 *   요소질소 BUN(urea-N)   mg/dL → mmol/L   ×0.357    (urea, N×2)
 *   총콜레스테롤 cholesterol mg/dL → mmol/L ×0.0259   (MW 386.65)
 *   LDL 콜레스테롤         mg/dL → mmol/L   ×0.0259
 *   HDL 콜레스테롤         mg/dL → mmol/L   ×0.0259
 *   중성지방 triglyceride  mg/dL → mmol/L   ×0.0113   (MW ~885)
 *   칼슘 calcium           mg/dL → mmol/L   ×0.25     (MW 40.08)
 *   요산 uric acid         mg/dL → µmol/L   ×59.48    (MW 168.11)
 *   총빌리루빈 bilirubin   mg/dL → µmol/L   ×17.1     (MW 584.66)
 *   인 phosphate           mg/dL → mmol/L   ×0.323    (MW 30.97)
 *   마그네슘 magnesium     mg/dL → mmol/L   ×0.4114   (MW 24.31)
 *   총단백 total protein   g/dL  → g/L      ×10       (단위 척도)
 *   알부민 albumin         g/dL  → g/L      ×10       (단위 척도)
 *   헤모글로빈 hemoglobin  g/dL  → g/L      ×10       (단위 척도)
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** 변환 방향: 관용(mg/dL 등) → SI, 또는 SI → 관용. */
export type ConvertDirection = 'toSi' | 'toConventional';

export interface AnalyteConversion {
  /** 고유 key (예: 'glucose'). 라우팅·로그 식별자로도 사용. */
  key: string;
  /** 한글 표시명. */
  nameKo: string;
  /** 영문/약어 표시명. */
  nameEn: string;
  /** 관용(국내) 단위 라벨. */
  conventionalUnit: string;
  /** SI 단위 라벨. */
  siUnit: string;
  /** 관용 → SI 곱셈 상수. si = conventional × factorToSi. */
  factorToSi: number;
  /**
   * 결과 표시 소수 자리수. 항목별 임상에서 통상 쓰는 정밀도.
   * 환산 자체의 반올림 정밀도로도 사용.
   */
  precision: number;
}

// ---------------------------------------------------------------------------
// Data — lab analytes (core)
// ---------------------------------------------------------------------------

/**
 * 검사 항목 환산 테이블. 모두 확인된 표준 상수만 포함.
 * 확인 불가한 항목은 추가하지 않는다(추측 금지).
 */
export const ANALYTE_CONVERSIONS: readonly AnalyteConversion[] = [
  {
    key: 'glucose',
    nameKo: '포도당',
    nameEn: 'Glucose',
    conventionalUnit: 'mg/dL',
    siUnit: 'mmol/L',
    factorToSi: 0.0555,
    precision: 2,
  },
  {
    key: 'creatinine',
    nameKo: '크레아티닌',
    nameEn: 'Creatinine',
    conventionalUnit: 'mg/dL',
    siUnit: 'µmol/L',
    factorToSi: 88.4,
    precision: 1,
  },
  {
    key: 'bun',
    nameKo: '요소질소',
    nameEn: 'BUN (urea-N)',
    conventionalUnit: 'mg/dL',
    siUnit: 'mmol/L',
    factorToSi: 0.357,
    precision: 2,
  },
  {
    key: 'cholesterol',
    nameKo: '총콜레스테롤',
    nameEn: 'Total Cholesterol',
    conventionalUnit: 'mg/dL',
    siUnit: 'mmol/L',
    factorToSi: 0.0259,
    precision: 2,
  },
  {
    key: 'ldl',
    nameKo: 'LDL 콜레스테롤',
    nameEn: 'LDL Cholesterol',
    conventionalUnit: 'mg/dL',
    siUnit: 'mmol/L',
    factorToSi: 0.0259,
    precision: 2,
  },
  {
    key: 'hdl',
    nameKo: 'HDL 콜레스테롤',
    nameEn: 'HDL Cholesterol',
    conventionalUnit: 'mg/dL',
    siUnit: 'mmol/L',
    factorToSi: 0.0259,
    precision: 2,
  },
  {
    key: 'triglyceride',
    nameKo: '중성지방',
    nameEn: 'Triglyceride',
    conventionalUnit: 'mg/dL',
    siUnit: 'mmol/L',
    factorToSi: 0.0113,
    precision: 2,
  },
  {
    key: 'calcium',
    nameKo: '칼슘',
    nameEn: 'Calcium',
    conventionalUnit: 'mg/dL',
    siUnit: 'mmol/L',
    factorToSi: 0.25,
    precision: 2,
  },
  {
    key: 'uric_acid',
    nameKo: '요산',
    nameEn: 'Uric Acid',
    conventionalUnit: 'mg/dL',
    siUnit: 'µmol/L',
    factorToSi: 59.48,
    precision: 1,
  },
  {
    key: 'bilirubin',
    nameKo: '총빌리루빈',
    nameEn: 'Total Bilirubin',
    conventionalUnit: 'mg/dL',
    siUnit: 'µmol/L',
    factorToSi: 17.1,
    precision: 1,
  },
  {
    key: 'phosphate',
    nameKo: '인',
    nameEn: 'Phosphate',
    conventionalUnit: 'mg/dL',
    siUnit: 'mmol/L',
    factorToSi: 0.323,
    precision: 2,
  },
  {
    key: 'magnesium',
    nameKo: '마그네슘',
    nameEn: 'Magnesium',
    conventionalUnit: 'mg/dL',
    siUnit: 'mmol/L',
    factorToSi: 0.4114,
    precision: 2,
  },
  {
    key: 'total_protein',
    nameKo: '총단백',
    nameEn: 'Total Protein',
    conventionalUnit: 'g/dL',
    siUnit: 'g/L',
    factorToSi: 10,
    precision: 1,
  },
  {
    key: 'albumin',
    nameKo: '알부민',
    nameEn: 'Albumin',
    conventionalUnit: 'g/dL',
    siUnit: 'g/L',
    factorToSi: 10,
    precision: 1,
  },
  {
    key: 'hemoglobin',
    nameKo: '헤모글로빈',
    nameEn: 'Hemoglobin',
    conventionalUnit: 'g/dL',
    siUnit: 'g/L',
    factorToSi: 10,
    precision: 1,
  },
] as const;

/** key → 항목 빠른 조회용 맵(1회 빌드, 불변). */
const ANALYTE_BY_KEY: Readonly<Record<string, AnalyteConversion>> = Object.freeze(
  Object.fromEntries(ANALYTE_CONVERSIONS.map((a) => [a.key, a])),
);

// ---------------------------------------------------------------------------
// Data — generic vitals (clearly separated; not lab chemistry)
// ---------------------------------------------------------------------------

export interface VitalConversion {
  key: string;
  nameKo: string;
  nameEn: string;
  /** 기준(A) 단위. */
  unitA: string;
  /** 환산(B) 단위. */
  unitB: string;
  precision: number;
  /** A → B 변환. */
  toB: (valueA: number) => number;
  /** B → A 변환. */
  toA: (valueB: number) => number;
}

/** 일반 생체 단위(검사 화학과 분리). 섭씨↔화씨, kg↔lb 등 선형/오프셋 변환. */
export const VITAL_CONVERSIONS: readonly VitalConversion[] = [
  {
    key: 'temperature',
    nameKo: '체온',
    nameEn: 'Temperature',
    unitA: '°C',
    unitB: '°F',
    precision: 1,
    toB: (c) => c * (9 / 5) + 32,
    toA: (f) => (f - 32) * (5 / 9),
  },
  {
    key: 'weight',
    nameKo: '체중',
    nameEn: 'Weight',
    unitA: 'kg',
    unitB: 'lb',
    precision: 1,
    toB: (kg) => kg * 2.2046226218,
    toA: (lb) => lb / 2.2046226218,
  },
] as const;

const VITAL_BY_KEY: Readonly<Record<string, VitalConversion>> = Object.freeze(
  Object.fromEntries(VITAL_CONVERSIONS.map((v) => [v.key, v])),
);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** 전체 검사 항목 목록(불변 사본 — 호출자가 변형해도 원본 안전). */
export function listAnalytes(): AnalyteConversion[] {
  return ANALYTE_CONVERSIONS.slice();
}

/** 전체 생체 단위 목록(불변 사본). */
export function listVitals(): VitalConversion[] {
  return VITAL_CONVERSIONS.slice();
}

/** key 로 검사 항목 조회. 없으면 null. */
export function getAnalyte(key: string): AnalyteConversion | null {
  return ANALYTE_BY_KEY[key] ?? null;
}

/**
 * 입력 정밀도로 반올림. precision 자리에서 부동소수 오차를 정리.
 * 음수 0(-0) 은 0 으로 정규화.
 */
function roundTo(value: number, precision: number): number {
  const factor = 10 ** precision;
  const rounded = Math.round((value + Number.EPSILON) * factor) / factor;
  return rounded === 0 ? 0 : rounded;
}

/**
 * 검사 항목 환산. 방향에 따라 관용 ↔ SI.
 *   toSi:           si = conventional × factorToSi
 *   toConventional: conventional = si ÷ factorToSi
 *
 * 방어적:
 *   - 알 수 없는 key → null
 *   - 유한하지 않은(NaN/Infinity) value → null
 * 결과는 항목 precision 으로 반올림한 number.
 */
export function convert(
  key: string,
  value: number,
  direction: ConvertDirection,
): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;

  const analyte = ANALYTE_BY_KEY[key];
  if (!analyte) return null;

  const raw =
    direction === 'toSi'
      ? value * analyte.factorToSi
      : value / analyte.factorToSi;

  if (!Number.isFinite(raw)) return null;

  return roundTo(raw, analyte.precision);
}

/**
 * 생체 단위 환산(체온·체중 등). 방향 'toB' | 'toA'.
 * 방어적: 알 수 없는 key / 유한하지 않은 값 → null.
 */
export function convertVital(
  key: string,
  value: number,
  direction: 'toB' | 'toA',
): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;

  const vital = VITAL_BY_KEY[key];
  if (!vital) return null;

  const raw = direction === 'toB' ? vital.toB(value) : vital.toA(value);
  if (!Number.isFinite(raw)) return null;

  return roundTo(raw, vital.precision);
}
