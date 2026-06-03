/**
 * filterTools — calculator / score 검색 순수 함수 단위 테스트 (Round 213).
 *
 * 실제 registry 데이터 위에서 동작 검증. 한국어/영문/약어/토큰 AND 매칭.
 */

import { ALL_SCORE_DEFS } from '../../score/registry';
import {
  buildHaystack,
  filterCalculators,
  filterScores,
  matchesQuery,
  normalizeQuery,
} from '../filterTools';
import { ALL_CALC_DEFS } from '../registry';

describe('normalizeQuery', () => {
  it('trim + 소문자로 정규화한다', () => {
    expect(normalizeQuery('  Wells  ')).toBe('wells');
  });

  it('다중 공백을 단일 공백으로 합친다', () => {
    expect(normalizeQuery('wells   pe')).toBe('wells pe');
  });

  it('빈/공백 검색어는 빈 문자열을 반환한다', () => {
    expect(normalizeQuery('')).toBe('');
    expect(normalizeQuery('   ')).toBe('');
  });
});

describe('buildHaystack', () => {
  it('null/undefined 필드를 무시하고 소문자로 합친다', () => {
    expect(buildHaystack(['BMI', null, undefined, '체질량'])).toBe('bmi 체질량');
  });

  it('모두 비어있으면 빈 문자열', () => {
    expect(buildHaystack([null, undefined, ''])).toBe('');
  });
});

describe('matchesQuery', () => {
  it('빈 검색어는 항상 매칭된다', () => {
    expect(matchesQuery('anything', '')).toBe(true);
  });

  it('모든 토큰이 포함되어야 매칭된다 (AND)', () => {
    expect(matchesQuery('wells pe probability', 'wells pe')).toBe(true);
    expect(matchesQuery('wells dvt probability', 'wells pe')).toBe(false);
  });
});

describe('filterCalculators', () => {
  it('빈 검색어는 전체 목록(복사본)을 반환한다', () => {
    const result = filterCalculators(ALL_CALC_DEFS, '');
    expect(result).toHaveLength(ALL_CALC_DEFS.length);
    // 입력과 다른 배열 참조여야 함 (immutable)
    expect(result).not.toBe(ALL_CALC_DEFS);
  });

  it('공백만 있는 검색어도 전체를 반환한다', () => {
    expect(filterCalculators(ALL_CALC_DEFS, '   ')).toHaveLength(ALL_CALC_DEFS.length);
  });

  it('영문 약어로 BMI 를 찾는다', () => {
    const result = filterCalculators(ALL_CALC_DEFS, 'BMI');
    expect(result.some((d) => d.code === 'bmi')).toBe(true);
  });

  it('한국어로 체질량 계산기를 찾는다', () => {
    const result = filterCalculators(ALL_CALC_DEFS, '체질량');
    expect(result.some((d) => d.code === 'bmi')).toBe(true);
  });

  it('code 일부로도 매칭된다 (egfr)', () => {
    const result = filterCalculators(ALL_CALC_DEFS, 'egfr');
    expect(result.some((d) => d.code.includes('egfr'))).toBe(true);
  });

  it('매칭 없는 검색어는 빈 배열', () => {
    expect(filterCalculators(ALL_CALC_DEFS, 'zzzznotacalc')).toEqual([]);
  });

  it('입력 배열을 변경하지 않는다 (immutable)', () => {
    const snapshot = [...ALL_CALC_DEFS];
    filterCalculators(ALL_CALC_DEFS, 'bmi');
    expect(ALL_CALC_DEFS).toEqual(snapshot);
  });

  it('대소문자 무관하게 매칭된다', () => {
    const lower = filterCalculators(ALL_CALC_DEFS, 'bmi');
    const upper = filterCalculators(ALL_CALC_DEFS, 'BMI');
    expect(lower.map((d) => d.code).sort()).toEqual(upper.map((d) => d.code).sort());
  });
});

describe('filterScores', () => {
  it('빈 검색어는 전체 목록(복사본)을 반환한다', () => {
    const result = filterScores(ALL_SCORE_DEFS, '');
    expect(result).toHaveLength(ALL_SCORE_DEFS.length);
    expect(result).not.toBe(ALL_SCORE_DEFS);
  });

  it('영문 약어로 점수를 찾는다 (qSOFA, code 매칭)', () => {
    const result = filterScores(ALL_SCORE_DEFS, 'qsofa');
    expect(result.some((d) => d.code === 'qsofa')).toBe(true);
  });

  it('영문명 일부(VASc)로 CHADS-VASc 를 찾는다', () => {
    const result = filterScores(ALL_SCORE_DEFS, 'vasc');
    expect(result.some((d) => d.code === 'chads-vasc')).toBe(true);
  });

  it('한국어 이름으로 매칭된다', () => {
    const anyKo = ALL_SCORE_DEFS[0]?.nameKo ?? '';
    if (anyKo) {
      const result = filterScores(ALL_SCORE_DEFS, anyKo);
      expect(result.length).toBeGreaterThan(0);
    }
  });

  it('매칭 없는 검색어는 빈 배열', () => {
    expect(filterScores(ALL_SCORE_DEFS, 'zzzznotascore')).toEqual([]);
  });

  it('입력 배열을 변경하지 않는다 (immutable)', () => {
    const snapshot = [...ALL_SCORE_DEFS];
    filterScores(ALL_SCORE_DEFS, 'qsofa');
    expect(ALL_SCORE_DEFS).toEqual(snapshot);
  });
});
