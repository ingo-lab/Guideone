/**
 * MS01 — physicalExam.ts 단위 테스트
 *
 * 검증 항목:
 *   1. 8개 계통(ExamSystem) 모두 정확히 1개 가이드씩 존재
 *   2. 각 가이드 6–12개 단계
 *   3. 단계 필드 유효성 (id / technique / stepKo)
 *   4. F250 금지 단어 스캔 (처방/투여/권고/시행/처치/"하세요"/"해야 합니다")
 *   5. getGuidesBySystem 동작
 *   6. searchGuides 동작
 *   7. 가이드·단계 ID 중복 없음
 *   8. estimatedMinutes 3–10 범위
 *   9. redFlagsKo 2–4개
 */

import {
  PHYSICAL_EXAM_GUIDES,
  EXAM_SYSTEM_ORDER,
  getGuidesBySystem,
  searchGuides,
  type ExamSystem,
  type ExamTechnique,
} from '../physicalExam';

// ---------------------------------------------------------------------------
// F250 금지 단어
// ---------------------------------------------------------------------------

const F250_BANNED = ['처방', '투여', '권고', '시행', '처치', '하세요', '해야 합니다'];

const VALID_TECHNIQUES: ExamTechnique[] = [
  'inspection',
  'palpation',
  'percussion',
  'auscultation',
  'special',
];

/** 가이드의 모든 한국어 텍스트를 평탄화하여 반환. */
function collectKoText(guideIndex: number): { text: string; context: string }[] {
  const g = PHYSICAL_EXAM_GUIDES[guideIndex];
  const entries: { text: string; context: string }[] = [
    { text: g.overviewKo, context: `${g.id}.overviewKo` },
    { text: g.positioningKo, context: `${g.id}.positioningKo` },
  ];
  g.steps.forEach((s) => {
    entries.push({ text: s.stepKo, context: `${s.id}.stepKo` });
    if (s.normalFindingKo) {
      entries.push({ text: s.normalFindingKo, context: `${s.id}.normalFindingKo` });
    }
    if (s.pearlKo) {
      entries.push({ text: s.pearlKo, context: `${s.id}.pearlKo` });
    }
  });
  g.redFlagsKo.forEach((r, i) => {
    entries.push({ text: r, context: `${g.id}.redFlagsKo[${i}]` });
  });
  return entries;
}

// ---------------------------------------------------------------------------
// 1. 8개 계통 모두 정확히 1개씩
// ---------------------------------------------------------------------------

describe('PHYSICAL_EXAM_GUIDES — 계통 커버리지', () => {
  test('총 8개 가이드', () => {
    expect(PHYSICAL_EXAM_GUIDES.length).toBe(8);
  });

  test('8개 계통 각각 정확히 1개 가이드', () => {
    EXAM_SYSTEM_ORDER.forEach((system) => {
      const matches = PHYSICAL_EXAM_GUIDES.filter((g) => g.system === system);
      expect(matches.length).toBe(1);
    });
  });

  test('EXAM_SYSTEM_ORDER 에 8개 계통 모두 포함', () => {
    const expected: ExamSystem[] = [
      'vitals',
      'heent',
      'cardiovascular',
      'respiratory',
      'abdominal',
      'neuro',
      'musculoskeletal',
      'skin',
    ];
    expect([...EXAM_SYSTEM_ORDER].sort()).toEqual([...expected].sort());
  });
});

// ---------------------------------------------------------------------------
// 2. 단계 수 6–12개
// ---------------------------------------------------------------------------

describe('PHYSICAL_EXAM_GUIDES — 단계 수', () => {
  PHYSICAL_EXAM_GUIDES.forEach((g) => {
    test(`${g.id}: 단계 6–12개`, () => {
      expect(g.steps.length).toBeGreaterThanOrEqual(6);
      expect(g.steps.length).toBeLessThanOrEqual(12);
    });
  });
});

// ---------------------------------------------------------------------------
// 3. 단계 필드 유효성
// ---------------------------------------------------------------------------

describe('PHYSICAL_EXAM_GUIDES — 단계 필드 유효성', () => {
  PHYSICAL_EXAM_GUIDES.forEach((g) => {
    g.steps.forEach((s) => {
      test(`${s.id}: id/technique/stepKo 유효`, () => {
        expect(s.id.length).toBeGreaterThan(0);
        expect(VALID_TECHNIQUES).toContain(s.technique);
        expect(s.stepKo.trim().length).toBeGreaterThan(0);
      });
    });
  });

  test('가이드 필수 텍스트 필드 비어있지 않음', () => {
    PHYSICAL_EXAM_GUIDES.forEach((g) => {
      expect(g.titleKo.trim().length).toBeGreaterThan(0);
      expect(g.overviewKo.trim().length).toBeGreaterThan(0);
      expect(g.positioningKo.trim().length).toBeGreaterThan(0);
    });
  });
});

// ---------------------------------------------------------------------------
// 4. F250 금지 단어 스캔
// ---------------------------------------------------------------------------

describe('F250 — 액션 동사 금지', () => {
  PHYSICAL_EXAM_GUIDES.forEach((_, idx) => {
    const guideId = PHYSICAL_EXAM_GUIDES[idx].id;
    test(`${guideId}: 금지 단어 없음`, () => {
      const entries = collectKoText(idx);
      entries.forEach(({ text, context }) => {
        F250_BANNED.forEach((word) => {
          expect(`${context} :: ${text}`.includes(word)).toBe(false);
        });
      });
    });
  });

  test('titleKo 에도 금지 단어 없음', () => {
    PHYSICAL_EXAM_GUIDES.forEach((g) => {
      F250_BANNED.forEach((word) => {
        expect(g.titleKo.includes(word)).toBe(false);
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 5. getGuidesBySystem
// ---------------------------------------------------------------------------

describe('getGuidesBySystem', () => {
  test("'all' 은 전체 반환", () => {
    expect(getGuidesBySystem('all').length).toBe(PHYSICAL_EXAM_GUIDES.length);
  });

  test('특정 계통 필터링', () => {
    const cardio = getGuidesBySystem('cardiovascular');
    expect(cardio.length).toBe(1);
    expect(cardio[0].system).toBe('cardiovascular');
  });

  test('모든 계통이 정확히 1개 반환', () => {
    EXAM_SYSTEM_ORDER.forEach((system) => {
      expect(getGuidesBySystem(system).length).toBe(1);
    });
  });
});

// ---------------------------------------------------------------------------
// 6. searchGuides
// ---------------------------------------------------------------------------

describe('searchGuides', () => {
  test('빈 쿼리는 전체 반환', () => {
    expect(searchGuides('').length).toBe(PHYSICAL_EXAM_GUIDES.length);
    expect(searchGuides('   ').length).toBe(PHYSICAL_EXAM_GUIDES.length);
  });

  test('제목 기준 매칭', () => {
    const results = searchGuides('복부');
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results.some((g) => g.id === 'pe-abdominal')).toBe(true);
  });

  test('단계 텍스트 기준 매칭', () => {
    const results = searchGuides('경정맥압');
    expect(results.some((g) => g.id === 'pe-heent')).toBe(true);
  });

  test('대소문자 무관 영문 매칭', () => {
    const results = searchGuides('gcs');
    expect(results.some((g) => g.id === 'pe-neuro')).toBe(true);
  });

  test('매칭 없는 쿼리는 빈 배열', () => {
    expect(searchGuides('존재하지않는검색어xyz').length).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// 7. ID 중복 없음
// ---------------------------------------------------------------------------

describe('ID 고유성', () => {
  test('가이드 ID 중복 없음', () => {
    const ids = PHYSICAL_EXAM_GUIDES.map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('단계 ID 전체 중복 없음', () => {
    const stepIds = PHYSICAL_EXAM_GUIDES.flatMap((g) => g.steps.map((s) => s.id));
    expect(new Set(stepIds).size).toBe(stepIds.length);
  });
});

// ---------------------------------------------------------------------------
// 8. estimatedMinutes 범위
// ---------------------------------------------------------------------------

describe('estimatedMinutes', () => {
  PHYSICAL_EXAM_GUIDES.forEach((g) => {
    test(`${g.id}: 3–10분 범위`, () => {
      expect(g.estimatedMinutes).toBeGreaterThanOrEqual(3);
      expect(g.estimatedMinutes).toBeLessThanOrEqual(10);
    });
  });
});

// ---------------------------------------------------------------------------
// 9. redFlagsKo 2–4개
// ---------------------------------------------------------------------------

describe('redFlagsKo', () => {
  PHYSICAL_EXAM_GUIDES.forEach((g) => {
    test(`${g.id}: redFlags 2–4개`, () => {
      expect(g.redFlagsKo.length).toBeGreaterThanOrEqual(2);
      expect(g.redFlagsKo.length).toBeLessThanOrEqual(4);
    });
  });
});
