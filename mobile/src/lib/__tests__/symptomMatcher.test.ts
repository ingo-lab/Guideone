/**
 * Round 170 — symptomMatcher.ts unit tests
 *
 * 검증 항목:
 *   1. 빈 query / 공백 → 빈 배열
 *   2. case-insensitive 매칭
 *   3. 한국어 키워드 매칭
 *   4. 영어 키워드 매칭
 *   5. 약어 매칭 (CP / AKI / SOB / FUO 등)
 *   6. 결과 최대 MATCH_LIMIT (3건)
 *   7. 점수 정렬 — 더 구체적인 매칭이 첫 번째
 *   8. 매칭 없는 쿼리 → 빈 배열
 */

import { matchSymptom, MATCH_LIMIT } from '../symptomMatcher';

// ---------------------------------------------------------------------------
// 1. Empty / blank queries
// ---------------------------------------------------------------------------

describe('matchSymptom — 빈/공백 입력', () => {
  test('빈 문자열 → 빈 배열', () => {
    expect(matchSymptom('')).toEqual([]);
  });

  test('공백만 → 빈 배열', () => {
    expect(matchSymptom('   ')).toEqual([]);
  });

  test('탭 문자 → 빈 배열', () => {
    expect(matchSymptom('\t')).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 2. Case-insensitive matching
// ---------------------------------------------------------------------------

describe('matchSymptom — case-insensitive', () => {
  test('"CHEST PAIN" (대문자) 와 "chest pain" (소문자) 동일 결과', () => {
    const upper = matchSymptom('CHEST PAIN').map((r) => r.id);
    const lower = matchSymptom('chest pain').map((r) => r.id);
    expect(upper).toEqual(lower);
  });

  test('"DYSPNEA" → dyspnea 포함', () => {
    const results = matchSymptom('DYSPNEA');
    expect(results.map((r) => r.id)).toContain('dyspnea');
  });

  test('"Sepsis" (첫 글자 대문자) → sepsis 포함', () => {
    const results = matchSymptom('Sepsis');
    expect(results.map((r) => r.id)).toContain('sepsis');
  });

  test('"Stroke" → stroke-symptoms 포함', () => {
    const results = matchSymptom('Stroke');
    expect(results.map((r) => r.id)).toContain('stroke-symptoms');
  });
});

// ---------------------------------------------------------------------------
// 3. Korean keyword matching
// ---------------------------------------------------------------------------

describe('matchSymptom — 한국어 매칭', () => {
  test('"흉통" → chest-pain 포함', () => {
    expect(matchSymptom('흉통').map((r) => r.id)).toContain('chest-pain');
  });

  test('"패혈증" → sepsis 포함', () => {
    expect(matchSymptom('패혈증').map((r) => r.id)).toContain('sepsis');
  });

  test('"호흡곤란" → dyspnea 포함', () => {
    expect(matchSymptom('호흡곤란').map((r) => r.id)).toContain('dyspnea');
  });

  test('"의식변화" → altered-mental-status 포함', () => {
    expect(matchSymptom('의식변화').map((r) => r.id)).toContain('altered-mental-status');
  });

  test('"복통" → abdominal-pain 포함', () => {
    expect(matchSymptom('복통').map((r) => r.id)).toContain('abdominal-pain');
  });

  test('"고칼륨혈증" → hyperkalemia 포함', () => {
    expect(matchSymptom('고칼륨혈증').map((r) => r.id)).toContain('hyperkalemia');
  });

  test('"실신" → syncope 포함', () => {
    expect(matchSymptom('실신').map((r) => r.id)).toContain('syncope');
  });

  test('"요통" → back-pain 포함', () => {
    expect(matchSymptom('요통').map((r) => r.id)).toContain('back-pain');
  });

  test('"뇌졸중" → stroke-symptoms 포함', () => {
    expect(matchSymptom('뇌졸중').map((r) => r.id)).toContain('stroke-symptoms');
  });

  test('"출혈" → bleeding 포함', () => {
    expect(matchSymptom('출혈').map((r) => r.id)).toContain('bleeding');
  });
});

// ---------------------------------------------------------------------------
// 4. English keyword matching
// ---------------------------------------------------------------------------

describe('matchSymptom — 영어 매칭', () => {
  test('"chest pain" → chest-pain 포함', () => {
    expect(matchSymptom('chest pain').map((r) => r.id)).toContain('chest-pain');
  });

  test('"dyspnea" → dyspnea 포함', () => {
    expect(matchSymptom('dyspnea').map((r) => r.id)).toContain('dyspnea');
  });

  test('"syncope" → syncope 포함', () => {
    expect(matchSymptom('syncope').map((r) => r.id)).toContain('syncope');
  });

  test('"stroke" → stroke-symptoms 포함', () => {
    expect(matchSymptom('stroke').map((r) => r.id)).toContain('stroke-symptoms');
  });

  test('"sepsis" → sepsis 포함', () => {
    expect(matchSymptom('sepsis').map((r) => r.id)).toContain('sepsis');
  });

  test('"hyperkalemia" → hyperkalemia 포함', () => {
    expect(matchSymptom('hyperkalemia').map((r) => r.id)).toContain('hyperkalemia');
  });
});

// ---------------------------------------------------------------------------
// 5. Abbreviation matching
// ---------------------------------------------------------------------------

describe('matchSymptom — 약어 매칭', () => {
  test('"CP" → chest-pain 포함', () => {
    expect(matchSymptom('CP').map((r) => r.id)).toContain('chest-pain');
  });

  test('"AKI" → acute-kidney-injury 포함', () => {
    expect(matchSymptom('AKI').map((r) => r.id)).toContain('acute-kidney-injury');
  });

  test('"AMS" → altered-mental-status 포함', () => {
    expect(matchSymptom('AMS').map((r) => r.id)).toContain('altered-mental-status');
  });

  test('"SOB" → dyspnea 포함', () => {
    expect(matchSymptom('SOB').map((r) => r.id)).toContain('dyspnea');
  });

  test('"FUO" → fever-without-source 포함', () => {
    expect(matchSymptom('FUO').map((r) => r.id)).toContain('fever-without-source');
  });

  test('"LOC" → syncope 포함', () => {
    expect(matchSymptom('LOC').map((r) => r.id)).toContain('syncope');
  });

  test('"TIA" → stroke-symptoms 포함', () => {
    expect(matchSymptom('TIA').map((r) => r.id)).toContain('stroke-symptoms');
  });

  test('"LBP" → back-pain 포함', () => {
    expect(matchSymptom('LBP').map((r) => r.id)).toContain('back-pain');
  });
});

// ---------------------------------------------------------------------------
// 6. Top 3 limit (MATCH_LIMIT)
// ---------------------------------------------------------------------------

describe('matchSymptom — top 3 정렬 (MATCH_LIMIT)', () => {
  test('MATCH_LIMIT 상수는 3', () => {
    expect(MATCH_LIMIT).toBe(3);
  });

  test('복합 쿼리도 최대 MATCH_LIMIT 건', () => {
    const results = matchSymptom('fever pain bleeding sepsis');
    expect(results.length).toBeLessThanOrEqual(MATCH_LIMIT);
  });

  test('단일 키워드 → 1건 이상, 최대 MATCH_LIMIT', () => {
    const results = matchSymptom('흉통');
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results.length).toBeLessThanOrEqual(MATCH_LIMIT);
  });

  test('반환된 모든 항목에 id / symptomKo / missedItems 존재', () => {
    const results = matchSymptom('chest pain');
    results.forEach((r) => {
      expect(r.id).toBeTruthy();
      expect(r.symptomKo).toBeTruthy();
      expect(Array.isArray(r.missedItems)).toBe(true);
    });
  });
});

// ---------------------------------------------------------------------------
// 7. Score ordering — most specific match first
// ---------------------------------------------------------------------------

describe('matchSymptom — 점수 정렬 (첫 번째 결과가 가장 관련성 높음)', () => {
  test('"흉통" → chest-pain 이 첫 번째 결과', () => {
    expect(matchSymptom('흉통')[0].id).toBe('chest-pain');
  });

  test('"패혈증" → sepsis 이 첫 번째 결과', () => {
    expect(matchSymptom('패혈증')[0].id).toBe('sepsis');
  });

  test('"뇌졸중" → stroke-symptoms 이 첫 번째 결과', () => {
    expect(matchSymptom('뇌졸중')[0].id).toBe('stroke-symptoms');
  });

  test('"고칼륨혈증" → hyperkalemia 이 첫 번째 결과', () => {
    expect(matchSymptom('고칼륨혈증')[0].id).toBe('hyperkalemia');
  });

  test('"acute kidney injury" → acute-kidney-injury 이 첫 번째 결과', () => {
    expect(matchSymptom('acute kidney injury')[0].id).toBe('acute-kidney-injury');
  });
});

// ---------------------------------------------------------------------------
// 8. No-match queries
// ---------------------------------------------------------------------------

describe('matchSymptom — 매칭 없는 쿼리', () => {
  test('전혀 관련 없는 텍스트 → 빈 배열', () => {
    expect(matchSymptom('xyzxyzxyz무관한텍스트abcabc')).toHaveLength(0);
  });

  test('숫자만 → 빈 배열', () => {
    expect(matchSymptom('12345')).toHaveLength(0);
  });

  test('특수문자만 → 빈 배열', () => {
    expect(matchSymptom('!!!###')).toHaveLength(0);
  });
});
