/**
 * Round 170 — symptomGuidelineMap.ts unit tests
 *
 * 검증 항목:
 *   1. 최소 10개 entry 존재
 *   2. 각 entry 의 필수 필드 (id / symptomKo / keywords / specialty / guidelineIds / missedItems) 비어있지 않음
 *   3. F250 audit: missedItems[].labelKo 에 액션 동사 0회
 *      ("처방" / "투여" / "시행" / "권고" / "처치")
 *   4. id 는 kebab-case, 전체 catalog 에서 고유
 *   5. relatedScoreIds (있는 경우) 가 CLINICAL_SCORES 에 존재
 *   6. getSymptomEntry / getSymptomsBySpecialty 헬퍼 동작
 *   7. matchSymptom 정확성 — chest-pain ↔ "흉통"/"chest pain"/"CP"
 */

import { CLINICAL_SCORES } from '../clinicalScores';
import {
  SYMPTOM_GUIDELINE_MAP,
  getSymptomEntry,
  getSymptomsBySpecialty,
  type SymptomEntry,
} from '../symptomGuidelineMap';
import { matchSymptom } from '../../lib/symptomMatcher';

// ---------------------------------------------------------------------------
// F250 금지 단어
// ---------------------------------------------------------------------------

const F250_BANNED_WORDS = ['처방', '투여', '시행', '권고', '처치'] as const;

function assertF250LabelKo(labelKo: string, context: string): void {
  F250_BANNED_WORDS.forEach((word) => {
    if (labelKo.includes(word)) {
      throw new Error(
        `F250 violation in "${context}": labelKo "${labelKo}" contains banned word "${word}"`,
      );
    }
  });
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const entries = Array.from(SYMPTOM_GUIDELINE_MAP) as SymptomEntry[];

// ---------------------------------------------------------------------------
// 1. Minimum entry count
// ---------------------------------------------------------------------------

describe('SYMPTOM_GUIDELINE_MAP — entry count', () => {
  test('최소 10개 entry 존재', () => {
    expect(entries.length).toBeGreaterThanOrEqual(10);
  });
});

// ---------------------------------------------------------------------------
// 2. Required fields — each entry
// ---------------------------------------------------------------------------

describe('SYMPTOM_GUIDELINE_MAP — 필수 필드', () => {
  test.each(entries)('$id — id 비어있지 않음', (entry) => {
    expect(entry.id.trim().length).toBeGreaterThan(0);
  });

  test.each(entries)('$id — symptomKo 비어있지 않음', (entry) => {
    expect(entry.symptomKo.trim().length).toBeGreaterThan(0);
  });

  test.each(entries)('$id — keywords 최소 3개', (entry) => {
    expect(entry.keywords.length).toBeGreaterThanOrEqual(3);
  });

  test.each(entries)('$id — specialty 비어있지 않음', (entry) => {
    expect(entry.specialty.trim().length).toBeGreaterThan(0);
  });

  test.each(entries)('$id — guidelineIds 최소 1개', (entry) => {
    expect(entry.guidelineIds.length).toBeGreaterThanOrEqual(1);
  });

  test.each(entries)('$id — missedItems 최소 3개', (entry) => {
    expect(entry.missedItems.length).toBeGreaterThanOrEqual(3);
  });

  test.each(entries)('$id — missedItems 각 item labelKo 비어있지 않음', (entry) => {
    entry.missedItems.forEach((item) => {
      expect(item.labelKo.trim().length).toBeGreaterThan(0);
    });
  });

  test.each(entries)('$id — missedItems 각 item id 비어있지 않음', (entry) => {
    entry.missedItems.forEach((item) => {
      expect(item.id.trim().length).toBeGreaterThan(0);
    });
  });
});

// ---------------------------------------------------------------------------
// 3. F250 audit — missedItems labelKo
// ---------------------------------------------------------------------------

describe('F250 audit — missedItems labelKo 액션 동사 금지', () => {
  test.each(entries)('$id — missedItems F250 준수', (entry) => {
    entry.missedItems.forEach((item) => {
      expect(() =>
        assertF250LabelKo(item.labelKo, `${entry.id} / ${item.id}`),
      ).not.toThrow();
    });
  });
});

// ---------------------------------------------------------------------------
// 4. id uniqueness + kebab-case pattern
// ---------------------------------------------------------------------------

describe('SYMPTOM_GUIDELINE_MAP — id 고유성 + kebab-case', () => {
  test('모든 id 가 전체 catalog 에서 고유', () => {
    const ids = entries.map((e) => e.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  const KEBAB_RE = /^[a-z][a-z0-9-]+$/;
  test.each(entries)('$id — kebab-case 패턴 준수', (entry) => {
    expect(KEBAB_RE.test(entry.id)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 5. relatedScoreIds → CLINICAL_SCORES 참조 유효성
// ---------------------------------------------------------------------------

describe('relatedScoreIds — CLINICAL_SCORES 참조 유효성', () => {
  entries.forEach((entry) => {
    (entry.relatedScoreIds ?? []).forEach((scoreId) => {
      test(`"${entry.id}" relatedScoreId "${scoreId}" — CLINICAL_SCORES 에 존재`, () => {
        expect(CLINICAL_SCORES[scoreId as keyof typeof CLINICAL_SCORES]).toBeDefined();
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 6. getSymptomEntry helper
// ---------------------------------------------------------------------------

describe('getSymptomEntry', () => {
  test('알려진 id "chest-pain" → entry 반환', () => {
    const entry = getSymptomEntry('chest-pain');
    expect(entry).toBeDefined();
    expect(entry?.symptomKo).toBe('흉통');
  });

  test('알려진 id "sepsis" → entry 반환', () => {
    const entry = getSymptomEntry('sepsis');
    expect(entry).toBeDefined();
    expect(entry?.symptomKo).toBe('패혈증');
  });

  test('알려진 id "acute-kidney-injury" → specialty nephrology', () => {
    const entry = getSymptomEntry('acute-kidney-injury');
    expect(entry).toBeDefined();
    expect(entry?.specialty).toBe('nephrology');
  });

  test('알 수 없는 id → undefined', () => {
    expect(getSymptomEntry('nonexistent-symptom-xyz')).toBeUndefined();
  });

  test('빈 문자열 → undefined', () => {
    expect(getSymptomEntry('')).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// 7. getSymptomsBySpecialty helper
// ---------------------------------------------------------------------------

describe('getSymptomsBySpecialty', () => {
  test('cardiology → chest-pain 과 syncope 포함', () => {
    const results = getSymptomsBySpecialty('cardiology');
    const ids = results.map((e) => e.id);
    expect(ids).toContain('chest-pain');
    expect(ids).toContain('syncope');
  });

  test('nephrology → acute-kidney-injury 과 hyperkalemia 포함', () => {
    const results = getSymptomsBySpecialty('nephrology');
    const ids = results.map((e) => e.id);
    expect(ids).toContain('acute-kidney-injury');
    expect(ids).toContain('hyperkalemia');
  });

  test('모든 결과가 요청한 specialty 를 가짐', () => {
    const results = getSymptomsBySpecialty('neurology');
    results.forEach((e) => {
      expect(e.specialty).toBe('neurology');
    });
  });

  test('존재하지 않는 specialty 는 빈 배열 반환', () => {
    const results = getSymptomsBySpecialty('dermatology' as never);
    expect(results).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 8. matchSymptom — chest-pain 다중 키워드 정확성
// ---------------------------------------------------------------------------

describe('matchSymptom — chest-pain 매칭 정확성', () => {
  test('"흉통" → chest-pain 매칭', () => {
    const results = matchSymptom('흉통');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].id).toBe('chest-pain');
  });

  test('"chest pain" → chest-pain 매칭 (영어)', () => {
    const results = matchSymptom('chest pain');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].id).toBe('chest-pain');
  });

  test('"CP" → chest-pain 매칭 (약어)', () => {
    const results = matchSymptom('CP');
    const ids = results.map((r) => r.id);
    expect(ids).toContain('chest-pain');
  });

  test('"가슴통증" → chest-pain 매칭', () => {
    const results = matchSymptom('가슴통증');
    const ids = results.map((r) => r.id);
    expect(ids).toContain('chest-pain');
  });

  test('"CHEST PAIN" (대문자) → chest-pain 매칭 (case-insensitive)', () => {
    const results = matchSymptom('CHEST PAIN');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].id).toBe('chest-pain');
  });
});

// ---------------------------------------------------------------------------
// 9. matchSymptom — 기타 증상 매칭
// ---------------------------------------------------------------------------

describe('matchSymptom — 기타 증상 매칭', () => {
  test('"패혈증" → sepsis 매칭', () => {
    const results = matchSymptom('패혈증');
    const ids = results.map((r) => r.id);
    expect(ids).toContain('sepsis');
  });

  test('"AKI" → acute-kidney-injury 매칭', () => {
    const results = matchSymptom('AKI');
    const ids = results.map((r) => r.id);
    expect(ids).toContain('acute-kidney-injury');
  });

  test('"뇌졸중" → stroke-symptoms 매칭', () => {
    const results = matchSymptom('뇌졸중');
    const ids = results.map((r) => r.id);
    expect(ids).toContain('stroke-symptoms');
  });

  test('"호흡곤란" → dyspnea 매칭', () => {
    const results = matchSymptom('호흡곤란');
    const ids = results.map((r) => r.id);
    expect(ids).toContain('dyspnea');
  });

  test('빈 문자열 → 빈 배열 반환', () => {
    expect(matchSymptom('')).toHaveLength(0);
  });

  test('공백만 있는 문자열 → 빈 배열 반환', () => {
    expect(matchSymptom('   ')).toHaveLength(0);
  });

  test('전혀 매칭 안 되는 문자열 → 빈 배열 반환', () => {
    expect(matchSymptom('xyzxyzxyz무관한텍스트')).toHaveLength(0);
  });

  test('결과는 최대 3건', () => {
    const results = matchSymptom('fever sepsis pain');
    expect(results.length).toBeLessThanOrEqual(3);
  });
});
