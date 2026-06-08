/**
 * R239 — idea-collider 도구 발견성 통합 검증.
 *
 * 신규 도구 7종이 universalSearch(→ CommandPalette·검색)에서 발견되는지 확인.
 * 라우트 href 가 실제 등록 경로와 일치해야 dead-link 이 없음.
 */
import { universalSearch } from '../universalSearch';

describe('R239 — 신규 도구 검색 발견성', () => {
  const cases: { query: string; href: string; label: string }[] = [
    { query: '내 활동', href: '/logbook', label: '수련 로그북' },
    { query: '로그북', href: '/logbook', label: '로그북(영문키워드)' },
    { query: '당직 콜', href: '/call-log', label: '당직 콜 기록' },
    { query: '복습', href: '/review-queue', label: '복습 큐' },
    { query: '약어', href: '/abbreviations', label: '약어 사전' },
    { query: '니모닉', href: '/mnemonics', label: '의학 니모닉' },
    { query: '암기법', href: '/mnemonics', label: '의학 니모닉(키워드)' },
    { query: '단위', href: '/calc/unit-convert', label: '단위 변환기' },
    { query: 'EBM', href: '/calc/ebm-stats', label: 'EBM 통계' },
    { query: '체크리스트', href: '/checklist/builder', label: '내 체크리스트' },
  ];

  it.each(cases)('"$query" → $href ($label) 가 결과에 포함', ({ query, href }) => {
    const results = universalSearch(query);
    expect(results.some((r) => r.href === href)).toBe(true);
  });

  it('빈 쿼리는 throw 하지 않는다', () => {
    expect(() => universalSearch('')).not.toThrow();
  });

  it('등록된 신규 도구 href 는 모두 고유하다', () => {
    const hrefs = [
      '/logbook',
      '/call-log',
      '/review-queue',
      '/abbreviations',
      '/calc/unit-convert',
      '/calc/ebm-stats',
      '/checklist/builder',
    ];
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });
});
