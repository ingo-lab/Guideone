/**
 * researchUpdates selector — unit tests.
 *
 * 케이스:
 *   1. 'minor'(errata) 항목 제외, 'revised' + 'new' 만 surface
 *   2. publishedAt 기준 newest-first 정렬
 *   3. limit 적용 (기본 RESEARCH_UPDATE_LIMIT)
 *   4. limit 0 / 음수 → 빈 배열
 *   5. 원본 배열 비변경 (immutability)
 *   6. 실제 GUIDELINE_UPDATES 와 호환 (minor 모두 제외)
 */

import { GUIDELINE_UPDATES } from '@/data/guidelineUpdates';
import type { UpdateEntry } from '@/stores/notifications';

import {
  RESEARCH_UPDATE_LIMIT,
  selectResearchUpdates,
} from '../researchUpdates';

function entry(
  id: string,
  kind: UpdateEntry['kind'],
  publishedAt: string,
): UpdateEntry {
  return {
    id,
    guidelineId: `g_${id}`,
    guidelineTitleKo: `지침 ${id}`,
    societyCode: 'TST',
    societyNameKo: '테스트학회',
    kind,
    summaryKo: '요약',
    publishedAt,
  };
}

describe('selectResearchUpdates', () => {
  it('excludes minor errata, keeps revised and new', () => {
    const input = [
      entry('a', 'minor', '2026-04-01T00:00:00.000Z'),
      entry('b', 'revised', '2026-04-02T00:00:00.000Z'),
      entry('c', 'new', '2026-04-03T00:00:00.000Z'),
    ];

    const result = selectResearchUpdates(input);

    expect(result.map((u) => u.id)).toEqual(['c', 'b']);
  });

  it('sorts newest first by publishedAt', () => {
    const input = [
      entry('old', 'new', '2026-01-01T00:00:00.000Z'),
      entry('mid', 'revised', '2026-03-01T00:00:00.000Z'),
      entry('new', 'new', '2026-05-01T00:00:00.000Z'),
    ];

    const result = selectResearchUpdates(input);

    expect(result.map((u) => u.id)).toEqual(['new', 'mid', 'old']);
  });

  it('applies the requested limit', () => {
    const input = [
      entry('a', 'new', '2026-04-04T00:00:00.000Z'),
      entry('b', 'new', '2026-04-03T00:00:00.000Z'),
      entry('c', 'new', '2026-04-02T00:00:00.000Z'),
    ];

    expect(selectResearchUpdates(input, 2)).toHaveLength(2);
    expect(selectResearchUpdates(input, 2).map((u) => u.id)).toEqual([
      'a',
      'b',
    ]);
  });

  it('returns an empty array for a non-positive limit', () => {
    const input = [entry('a', 'new', '2026-04-04T00:00:00.000Z')];

    expect(selectResearchUpdates(input, 0)).toEqual([]);
    expect(selectResearchUpdates(input, -3)).toEqual([]);
  });

  it('does not mutate the source array', () => {
    const input = [
      entry('a', 'minor', '2026-04-01T00:00:00.000Z'),
      entry('b', 'new', '2026-04-02T00:00:00.000Z'),
    ];
    const snapshot = input.map((u) => u.id);

    selectResearchUpdates(input);

    expect(input.map((u) => u.id)).toEqual(snapshot);
  });

  it('works against the real GUIDELINE_UPDATES feed without surfacing minor', () => {
    const result = selectResearchUpdates(GUIDELINE_UPDATES);

    expect(result.length).toBeLessThanOrEqual(RESEARCH_UPDATE_LIMIT);
    expect(result.every((u) => u.kind !== 'minor')).toBe(true);
    // newest-first invariant
    for (let i = 1; i < result.length; i += 1) {
      expect(
        new Date(result[i - 1].publishedAt).getTime(),
      ).toBeGreaterThanOrEqual(new Date(result[i].publishedAt).getTime());
    }
  });
});
