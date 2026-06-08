/**
 * UC01 — bulk.ts 순수 코어 단위 테스트(여러 값 환산).
 *
 * 검증:
 *   - parseValueList: 줄바꿈/쉼표/혼합 구분자, 잘못된 토큰 → null, 빈 → [], 순서 보존
 *   - convertList: 알려진 값(glucose 90,100 → 5,5.55), 잘못된 입력 → output null,
 *                  알 수 없는 항목 → 모든 output null, 입력↔출력 1:1
 *   - formatBulkOutput: 사람용 텍스트 + 잘못된 행 처리
 *   - 불변성: 입력 변형 없음, 새 배열 반환
 */

import {
  convertList,
  formatBulkOutput,
  parseValueList,
  type BulkConvertRow,
} from '../bulk';

describe('parseValueList — 구분자 파싱', () => {
  test('줄바꿈 구분', () => {
    const r = parseValueList('90\n100\n110');
    expect(r.map((x) => x.value)).toEqual([90, 100, 110]);
    expect(r.map((x) => x.raw)).toEqual(['90', '100', '110']);
  });

  test('쉼표 구분', () => {
    expect(parseValueList('90,100,110').map((x) => x.value)).toEqual([90, 100, 110]);
  });

  test('탭 구분', () => {
    expect(parseValueList('90\t100\t110').map((x) => x.value)).toEqual([90, 100, 110]);
  });

  test('공백 구분', () => {
    expect(parseValueList('90 100 110').map((x) => x.value)).toEqual([90, 100, 110]);
  });

  test('혼합 구분자 + 잉여 공백', () => {
    const r = parseValueList('  90 , 100\n110\t120 ; 130  ');
    expect(r.map((x) => x.value)).toEqual([90, 100, 110, 120, 130]);
  });

  test('잘못된 토큰 → value null, raw 유지(1:1)', () => {
    const r = parseValueList('90, abc, 100, 1.2.3, -5');
    expect(r.map((x) => x.raw)).toEqual(['90', 'abc', '100', '1.2.3', '-5']);
    expect(r.map((x) => x.value)).toEqual([90, null, 100, null, -5]);
  });

  test('소수·부호 형태 인정 (.5, 4., +7, -3.5)', () => {
    expect(parseValueList('.5, 4., +7, -3.5').map((x) => x.value)).toEqual([
      0.5, 4, 7, -3.5,
    ]);
  });

  test('빈 문자열 → []', () => {
    expect(parseValueList('')).toEqual([]);
  });

  test('공백만 → []', () => {
    expect(parseValueList('   \n\t  ')).toEqual([]);
  });

  test('빈 토큰 skip (연속 구분자)', () => {
    expect(parseValueList('90,,,100').map((x) => x.value)).toEqual([90, 100]);
  });

  test('순서 보존', () => {
    expect(parseValueList('3\n1\n2').map((x) => x.value)).toEqual([3, 1, 2]);
  });

  test('새 배열 반환(불변) — 호출 간 독립', () => {
    const a = parseValueList('1,2');
    const b = parseValueList('1,2');
    expect(a).not.toBe(b);
    expect(a).toEqual(b);
  });
});

describe('convertList — 일괄 환산', () => {
  test('포도당 [90,100] mg/dL → mmol/L ≈ [5, 5.55]', () => {
    const rows = convertList('glucose', '90, 100', 'toSi');
    expect(rows.map((r) => r.input)).toEqual([90, 100]);
    expect(rows.map((r) => r.output)).toEqual([5, 5.55]);
  });

  test('포도당 줄바꿈 열 입력 [90,100,110] → [5, 5.55, 6.11]', () => {
    const rows = convertList('glucose', '90\n100\n110', 'toSi');
    expect(rows.map((r) => r.output)).toEqual([5, 5.55, 6.11]);
  });

  test('크레아티닌 [1,2] mg/dL → µmol/L = [88.4, 176.8]', () => {
    const rows = convertList('creatinine', '1\n2', 'toSi');
    expect(rows.map((r) => r.output)).toEqual([88.4, 176.8]);
  });

  test('toConventional 방향도 동작 (mmol/L → mg/dL)', () => {
    const rows = convertList('glucose', '5.55', 'toConventional');
    expect(rows[0].output).toBeCloseTo(100, 0);
  });

  test('입력↔출력 1:1 (잘못된 입력 섞여도 길이·순서 보존)', () => {
    const rows = convertList('glucose', '90, abc, 100', 'toSi');
    expect(rows).toHaveLength(3);
    expect(rows.map((r) => r.raw)).toEqual(['90', 'abc', '100']);
    expect(rows.map((r) => r.input)).toEqual([90, null, 100]);
    expect(rows.map((r) => r.output)).toEqual([5, null, 5.55]);
  });

  test('잘못된 입력 토큰 → output null', () => {
    const rows = convertList('glucose', 'abc', 'toSi');
    expect(rows[0].input).toBeNull();
    expect(rows[0].output).toBeNull();
  });

  test('알 수 없는 항목 → 모든 output null (입력은 보존)', () => {
    const rows = convertList('unobtainium', '90, 100', 'toSi');
    expect(rows.map((r) => r.input)).toEqual([90, 100]);
    expect(rows.map((r) => r.output)).toEqual([null, null]);
  });

  test('빈 텍스트 → []', () => {
    expect(convertList('glucose', '', 'toSi')).toEqual([]);
  });

  test('새 배열 반환(불변)', () => {
    const a = convertList('glucose', '90', 'toSi');
    const b = convertList('glucose', '90', 'toSi');
    expect(a).not.toBe(b);
    expect(a).toEqual(b);
  });

  test('반환 행은 순수 number/null (해석 텍스트 없음) — SaMD 비접촉', () => {
    const rows = convertList('glucose', '90', 'toSi');
    expect(typeof rows[0].output).toBe('number');
    expect(Object.keys(rows[0]).sort()).toEqual(['input', 'output', 'raw']);
  });
});

describe('formatBulkOutput — 사람용 텍스트', () => {
  test('알려진 항목 — "입력 단위 → 출력 단위" 줄바꿈 결합', () => {
    const rows: BulkConvertRow[] = convertList('glucose', '90\n100', 'toSi');
    const text = formatBulkOutput('glucose', rows, 'toSi');
    expect(text).toBe('90 mg/dL → 5 mmol/L\n100 mg/dL → 5.55 mmol/L');
  });

  test('잘못된 행 → "원문 → 확인 필요"', () => {
    const rows = convertList('glucose', '90, abc', 'toSi');
    const text = formatBulkOutput('glucose', rows, 'toSi');
    expect(text).toBe('90 mg/dL → 5 mmol/L\nabc → 확인 필요');
  });

  test('toConventional 방향은 단위 라벨이 뒤바뀜', () => {
    const rows = convertList('creatinine', '88.4', 'toConventional');
    const text = formatBulkOutput('creatinine', rows, 'toConventional');
    expect(text).toBe('88.4 µmol/L → 1 mg/dL');
  });

  test('빈 행 → 빈 문자열', () => {
    expect(formatBulkOutput('glucose', [], 'toSi')).toBe('');
  });

  test('알 수 없는 항목 → 모든 행 "확인 필요"', () => {
    const rows = convertList('nope', '90', 'toSi');
    expect(formatBulkOutput('nope', rows, 'toSi')).toBe('90 → 확인 필요');
  });
});
