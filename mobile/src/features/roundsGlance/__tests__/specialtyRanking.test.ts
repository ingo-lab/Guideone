/**
 * specialtyRanking 테스트 — GS01 A2.
 * 픽스처는 전부 합성 데이터(실제 카탈로그 항목 아님).
 */
import type { GuidelineIndexEntry } from '@/lib/api';
import { rankGuidelinesForSpecialty } from '../specialtyRanking';

const NOW = new Date('2026-08-02T00:00:00Z'); // nowYear = 2026

function entry(over: Partial<GuidelineIndexEntry> & { id: string }): GuidelineIndexEntry {
  return {
    title_ko: `제목 ${over.id}`,
    society: { code: 'test', name_ko: '테스트학회', name_en: 'Test Society' },
    specialty: 'cardiology',
    specialty_ko: '순환기내과',
    publication_year: 2020,
    version: '1',
    official_url: `https://example.org/${over.id}`,
    ...over,
  } as GuidelineIndexEntry;
}

describe('rankGuidelinesForSpecialty', () => {
  it('빈 입력이면 빈 배열을 돌려준다', () => {
    expect(rankGuidelinesForSpecialty({ entries: [], specialty: 'cardiology', now: NOW })).toEqual(
      [],
    );
  });

  it('limit 이 0 이하면 빈 배열을 돌려준다', () => {
    const entries = [entry({ id: 'A', region: 'kr' })];
    expect(rankGuidelinesForSpecialty({ entries, now: NOW, limit: 0 })).toEqual([]);
    expect(rankGuidelinesForSpecialty({ entries, now: NOW, limit: -3 })).toEqual([]);
  });

  it('내 과와 정확히 일치하는 지침이 다른 과보다 앞선다', () => {
    const entries = [
      entry({ id: 'OTHER', specialty: 'dermatology', region: 'kr', publication_year: 2026 }),
      entry({ id: 'MINE', specialty: 'cardiology', publication_year: 2015 }),
    ];
    const out = rankGuidelinesForSpecialty({ entries, specialty: 'cardiology', now: NOW });
    expect(out[0]?.entry.id).toBe('MINE');
    expect(out[0]?.reasons).toContain('specialty-exact');
  });

  it('세부 과가 달라도 같은 계열이면 가점을 받는다', () => {
    const entries = [
      entry({ id: 'SAME_PARENT', specialty: 'nephrology' }),
      entry({ id: 'FAR', specialty: 'orthopedics' }),
    ];
    const out = rankGuidelinesForSpecialty({ entries, specialty: 'cardiology', now: NOW });
    const ids = out.map((r) => r.entry.id);
    expect(ids[0]).toBe('SAME_PARENT');
    expect(out[0]?.reasons).toContain('specialty-parent');
    // 계열이 다른 항목은 과 가점이 없다
    expect(out.find((r) => r.entry.id === 'FAR')?.reasons ?? []).not.toContain('specialty-parent');
  });

  it('국내(kr) 지침에 domestic 가점이 붙는다', () => {
    const entries = [
      entry({ id: 'KR', region: 'kr', publication_year: 2015 }),
      entry({ id: 'US', region: 'us', publication_year: 2015 }),
    ];
    const out = rankGuidelinesForSpecialty({ entries, specialty: 'cardiology', now: NOW });
    expect(out[0]?.entry.id).toBe('KR');
    expect(out[0]?.reasons).toContain('domestic');
    expect(out.find((r) => r.entry.id === 'US')?.reasons ?? []).not.toContain('domestic');
  });

  it('최근 개정일수록 높은 점수를 받고, 6년 이상 지나면 가점이 사라진다', () => {
    const entries = [
      entry({ id: 'Y2026', publication_year: 2026 }),
      entry({ id: 'Y2023', publication_year: 2023 }),
      entry({ id: 'Y2019', publication_year: 2019 }), // 7년 전 → 가점 0
    ];
    const out = rankGuidelinesForSpecialty({ entries, specialty: 'cardiology', now: NOW, limit: 3 });
    expect(out.map((r) => r.entry.id)).toEqual(['Y2026', 'Y2023', 'Y2019']);
    expect(out[2]?.reasons).not.toContain('recent-edition');
  });

  it('발행 연도가 미래면 최신성 가점을 주지 않는다 (데이터 오류 방어)', () => {
    const out = rankGuidelinesForSpecialty({
      entries: [entry({ id: 'FUTURE', publication_year: 2099 })],
      specialty: 'cardiology',
      now: NOW,
    });
    expect(out[0]?.reasons).not.toContain('recent-edition');
  });

  it('최근 열람한 지침이 가점을 받고, 더 최근일수록 가점이 크다', () => {
    const entries = [entry({ id: 'FIRST' }), entry({ id: 'SECOND' }), entry({ id: 'NEVER' })];
    const out = rankGuidelinesForSpecialty({
      entries,
      specialty: 'cardiology',
      recentlyOpenedIds: ['FIRST', 'SECOND'],
      now: NOW,
      limit: 3,
    });
    const score = (id: string) => out.find((r) => r.entry.id === id)?.score ?? 0;
    expect(score('FIRST')).toBeGreaterThan(score('SECOND'));
    expect(score('SECOND')).toBeGreaterThan(score('NEVER'));
    expect(out.find((r) => r.entry.id === 'NEVER')?.reasons).not.toContain('recently-opened');
  });

  it('열람 이력이 아주 오래된 항목(10번째 이후)은 가점이 없다', () => {
    const opened = Array.from({ length: 12 }, (_, i) => `G${i}`);
    const out = rankGuidelinesForSpecialty({
      entries: [entry({ id: 'G11' })], // 12번째 = index 11 → 가점 0
      specialty: 'cardiology',
      recentlyOpenedIds: opened,
      now: NOW,
    });
    expect(out[0]?.reasons).not.toContain('recently-opened');
  });

  it('priority 가 작을수록 curated 가점이 크다', () => {
    const entries = [entry({ id: 'P1', priority: 1 }), entry({ id: 'P4', priority: 4 })];
    const out = rankGuidelinesForSpecialty({ entries, specialty: 'cardiology', now: NOW });
    expect(out[0]?.entry.id).toBe('P1');
    expect(out[0]?.reasons).toContain('curated');
  });

  it('점수가 같으면 최신 연도 → id 순으로 결정적으로 정렬된다', () => {
    const entries = [
      entry({ id: 'B', publication_year: 2010 }),
      entry({ id: 'A', publication_year: 2010 }),
      entry({ id: 'C', publication_year: 2011 }),
    ];
    const run = () =>
      rankGuidelinesForSpecialty({ entries, specialty: 'cardiology', now: NOW, limit: 3 }).map(
        (r) => r.entry.id,
      );
    expect(run()).toEqual(['C', 'A', 'B']);
    expect(run()).toEqual(run()); // 반복 실행에도 동일
  });

  it('specialty 를 주지 않으면 과 가점 없이 나머지 신호로만 정렬한다', () => {
    const entries = [
      entry({ id: 'KR', specialty: 'dermatology', region: 'kr', publication_year: 2010 }),
      entry({ id: 'US', specialty: 'cardiology', region: 'us', publication_year: 2010 }),
    ];
    const out = rankGuidelinesForSpecialty({ entries, now: NOW, limit: 2 });
    expect(out[0]?.entry.id).toBe('KR');
    expect(out.every((r) => !r.reasons.includes('specialty-exact'))).toBe(true);
  });

  it('limit 만큼만 돌려준다', () => {
    const entries = Array.from({ length: 10 }, (_, i) =>
      entry({ id: `G${i}`, region: 'kr', publication_year: 2026 - i }),
    );
    expect(rankGuidelinesForSpecialty({ entries, specialty: 'cardiology', now: NOW })).toHaveLength(
      3,
    );
    expect(
      rankGuidelinesForSpecialty({ entries, specialty: 'cardiology', now: NOW, limit: 5 }),
    ).toHaveLength(5);
  });

  it('입력 배열을 변형하지 않는다 (불변)', () => {
    const entries = [entry({ id: 'B', region: 'kr' }), entry({ id: 'A', region: 'kr' })];
    const snapshot = entries.map((e) => e.id);
    rankGuidelinesForSpecialty({ entries, specialty: 'cardiology', now: NOW });
    expect(entries.map((e) => e.id)).toEqual(snapshot);
  });

  it('어떤 신호에도 걸리지 않는 항목은 결과에서 빠진다', () => {
    const out = rankGuidelinesForSpecialty({
      entries: [
        entry({ id: 'NOTHING', specialty: 'orthopedics', region: 'us', publication_year: 2000 }),
      ],
      specialty: 'cardiology',
      now: NOW,
    });
    expect(out).toEqual([]);
  });
});
