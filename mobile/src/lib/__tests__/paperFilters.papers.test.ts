/**
 * PP01 — paperFilters.ts 순수 함수 단위 테스트
 *
 * 검증 항목:
 *   1. filterPapers — DEFAULT_PAPER_FILTERS 는 입력 리스트를 그대로 통과 (순서 보존)
 *   2. recency 필터 (1y / 5y / all) — nowYear 주입
 *   3. year == null 인 paper 는 특정 recency 필터에서 제외
 *   4. highIfOnly 필터 — HIGH_IF_THRESHOLD 기준
 *   5. studyType 필터 — title 키워드 기반 분류
 *   6. detectStudyType — meta > rct > review > observational 우선순위
 *   7. 복합 필터 (AND)
 *   8. 불변성 — 입력 배열 미변경
 *   9. studyTypeLabelKo — 한국어 라벨
 */

import {
  DEFAULT_PAPER_FILTERS,
  HIGH_IF_THRESHOLD,
  detectStudyType,
  filterPapers,
  studyTypeLabelKo,
  type PaperFilters,
} from '../paperFilters';
import type { RecommendedPaper } from '../paperRecommendations';

// ---------------------------------------------------------------------------
// Test data factory
// ---------------------------------------------------------------------------

function makePaper(overrides: Partial<RecommendedPaper> = {}): RecommendedPaper {
  return {
    pmid: overrides.pmid ?? '10000001',
    title: 'Generic clinical study of something',
    authors: 'Kim DY, Park JH',
    journal: 'Lancet',
    year: 2024,
    source: 'Lancet. 2024;403(10437):100-110',
    doi: null,
    impactFactor: 50,
    pubmedUrl: 'https://pubmed.ncbi.nlm.nih.gov/10000001/',
    relevanceReason: '내과 최신 문헌 — Lancet 2024',
    specialtyCode: 'im',
    ...overrides,
  };
}

const NOW_YEAR = 2026;

// ---------------------------------------------------------------------------
// 1. Default filters = passthrough
// ---------------------------------------------------------------------------

describe('filterPapers — 기본 필터(전체)', () => {
  test('DEFAULT_PAPER_FILTERS 는 모든 paper 를 순서 그대로 통과', () => {
    const papers = [
      makePaper({ pmid: 'a', year: 2010 }),
      makePaper({ pmid: 'b', year: 2026, impactFactor: 1 }),
      makePaper({ pmid: 'c', year: null }),
    ];

    const result = filterPapers(papers, DEFAULT_PAPER_FILTERS, NOW_YEAR);

    expect(result.map((p) => p.pmid)).toEqual(['a', 'b', 'c']);
  });

  test('빈 리스트 → 빈 리스트', () => {
    expect(filterPapers([], DEFAULT_PAPER_FILTERS, NOW_YEAR)).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 2 & 3. Recency filter
// ---------------------------------------------------------------------------

describe('filterPapers — recency(연도) 필터', () => {
  const papers = [
    makePaper({ pmid: 'cur', year: 2026 }),
    makePaper({ pmid: 'y2', year: 2023 }),
    makePaper({ pmid: 'y6', year: 2020 }),
    makePaper({ pmid: 'none', year: null }),
  ];

  test("'1y' → 최근 1년(2026) 만 통과", () => {
    const filters: PaperFilters = { ...DEFAULT_PAPER_FILTERS, recency: '1y' };
    const result = filterPapers(papers, filters, NOW_YEAR);
    expect(result.map((p) => p.pmid)).toEqual(['cur']);
  });

  test("'5y' → 2022~2026 통과, 2020/null 제외", () => {
    const filters: PaperFilters = { ...DEFAULT_PAPER_FILTERS, recency: '5y' };
    const result = filterPapers(papers, filters, NOW_YEAR);
    expect(result.map((p) => p.pmid)).toEqual(['cur', 'y2']);
  });

  test('year == null 인 paper 는 특정 recency 필터에서 제외', () => {
    const filters: PaperFilters = { ...DEFAULT_PAPER_FILTERS, recency: '5y' };
    const result = filterPapers(papers, filters, NOW_YEAR);
    expect(result.some((p) => p.pmid === 'none')).toBe(false);
  });

  test("'all' recency 는 null year 포함 모두 통과", () => {
    const filters: PaperFilters = { ...DEFAULT_PAPER_FILTERS, recency: 'all' };
    const result = filterPapers(papers, filters, NOW_YEAR);
    expect(result).toHaveLength(4);
  });
});

// ---------------------------------------------------------------------------
// 4. High-IF filter
// ---------------------------------------------------------------------------

describe('filterPapers — highIfOnly(주요 저널) 필터', () => {
  test(`IF >= ${HIGH_IF_THRESHOLD} 만 통과, null IF 제외`, () => {
    const papers = [
      makePaper({ pmid: 'high', impactFactor: HIGH_IF_THRESHOLD }),
      makePaper({ pmid: 'low', impactFactor: HIGH_IF_THRESHOLD - 0.1 }),
      makePaper({ pmid: 'null', impactFactor: null }),
    ];
    const filters: PaperFilters = { ...DEFAULT_PAPER_FILTERS, highIfOnly: true };
    const result = filterPapers(papers, filters, NOW_YEAR);
    expect(result.map((p) => p.pmid)).toEqual(['high']);
  });

  test('highIfOnly=false 면 IF 무관 통과', () => {
    const papers = [makePaper({ impactFactor: null }), makePaper({ impactFactor: 0 })];
    const result = filterPapers(papers, DEFAULT_PAPER_FILTERS, NOW_YEAR);
    expect(result).toHaveLength(2);
  });
});

// ---------------------------------------------------------------------------
// 5 & 6. Study-type detection + filter
// ---------------------------------------------------------------------------

describe('detectStudyType — title 키워드 분류', () => {
  test('meta-analysis 감지', () => {
    expect(detectStudyType('A meta-analysis of statin therapy')).toBe('meta');
    expect(detectStudyType('Updated metaanalysis of outcomes')).toBe('meta');
  });

  test('RCT(randomized / double-blind / placebo) 감지', () => {
    expect(detectStudyType('A randomized controlled trial of drug X')).toBe('rct');
    expect(detectStudyType('Double-blind study of therapy Y')).toBe('rct');
    expect(detectStudyType('Placebo-controlled phase 3 trial')).toBe('rct');
  });

  test('review / systematic review / guideline 감지', () => {
    expect(detectStudyType('Systematic review of biomarkers')).toBe('review');
    expect(detectStudyType('A narrative review of sepsis')).toBe('review');
    expect(detectStudyType('2025 clinical practice guidelines')).toBe('review');
  });

  test('observational(cohort / case-control / registry) 감지', () => {
    expect(detectStudyType('A prospective cohort study')).toBe('observational');
    expect(detectStudyType('Case-control analysis of risk factors')).toBe('observational');
    expect(detectStudyType('Nationwide registry data')).toBe('observational');
  });

  test('meta 가 review 보다 우선 (systematic review and meta-analysis)', () => {
    expect(
      detectStudyType('Systematic review and meta-analysis of outcomes'),
    ).toBe('meta');
  });

  test('서명 없으면 null', () => {
    expect(detectStudyType('Some unrelated clinical observation paper')).toBe(null);
    expect(detectStudyType('')).toBe(null);
    expect(detectStudyType(undefined)).toBe(null);
  });
});

describe('filterPapers — studyType 필터', () => {
  const papers = [
    makePaper({ pmid: 'rct', title: 'A randomized controlled trial' }),
    makePaper({ pmid: 'meta', title: 'A meta-analysis of trials' }),
    makePaper({ pmid: 'rev', title: 'A systematic review' }),
    makePaper({ pmid: 'plain', title: 'Some descriptive paper' }),
  ];

  test("'rct' → RCT 만", () => {
    const result = filterPapers(
      papers,
      { ...DEFAULT_PAPER_FILTERS, studyType: 'rct' },
      NOW_YEAR,
    );
    expect(result.map((p) => p.pmid)).toEqual(['rct']);
  });

  test("'meta' → 메타분석 만", () => {
    const result = filterPapers(
      papers,
      { ...DEFAULT_PAPER_FILTERS, studyType: 'meta' },
      NOW_YEAR,
    );
    expect(result.map((p) => p.pmid)).toEqual(['meta']);
  });

  test('미분류 paper 는 특정 studyType 필터에서 제외', () => {
    const result = filterPapers(
      papers,
      { ...DEFAULT_PAPER_FILTERS, studyType: 'review' },
      NOW_YEAR,
    );
    expect(result.some((p) => p.pmid === 'plain')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 7. Combined filters (AND)
// ---------------------------------------------------------------------------

describe('filterPapers — 복합 필터(AND)', () => {
  test('recency + studyType + highIf 동시 적용', () => {
    const papers = [
      makePaper({
        pmid: 'match',
        title: 'A randomized controlled trial',
        year: 2026,
        impactFactor: 50,
      }),
      makePaper({
        pmid: 'old-rct',
        title: 'A randomized controlled trial',
        year: 2018,
        impactFactor: 50,
      }),
      makePaper({
        pmid: 'low-if-rct',
        title: 'A randomized controlled trial',
        year: 2026,
        impactFactor: 2,
      }),
      makePaper({
        pmid: 'recent-review',
        title: 'A systematic review',
        year: 2026,
        impactFactor: 50,
      }),
    ];

    const filters: PaperFilters = {
      recency: '5y',
      studyType: 'rct',
      highIfOnly: true,
    };

    const result = filterPapers(papers, filters, NOW_YEAR);
    expect(result.map((p) => p.pmid)).toEqual(['match']);
  });
});

// ---------------------------------------------------------------------------
// 8. Immutability
// ---------------------------------------------------------------------------

describe('filterPapers — 불변성', () => {
  test('입력 배열을 변경하지 않음', () => {
    const papers = [
      makePaper({ pmid: 'a', year: 2026 }),
      makePaper({ pmid: 'b', year: 2010 }),
    ];
    const snapshot = [...papers];

    filterPapers(papers, { ...DEFAULT_PAPER_FILTERS, recency: '1y' }, NOW_YEAR);

    expect(papers).toEqual(snapshot);
    expect(papers).toHaveLength(2);
  });

  test('새 배열 인스턴스를 반환', () => {
    const papers = [makePaper()];
    const result = filterPapers(papers, DEFAULT_PAPER_FILTERS, NOW_YEAR);
    expect(result).not.toBe(papers);
  });
});

// ---------------------------------------------------------------------------
// 9. studyTypeLabelKo
// ---------------------------------------------------------------------------

describe('studyTypeLabelKo — 한국어 라벨', () => {
  test('각 타입의 한국어 라벨', () => {
    expect(studyTypeLabelKo('rct')).toBe('RCT');
    expect(studyTypeLabelKo('meta')).toBe('메타분석');
    expect(studyTypeLabelKo('review')).toBe('리뷰');
    expect(studyTypeLabelKo('observational')).toBe('관찰연구');
  });

  test('null → null', () => {
    expect(studyTypeLabelKo(null)).toBe(null);
  });
});
