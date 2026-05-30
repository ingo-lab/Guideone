/**
 * myTubes Zustand store — 단위 테스트 (Idea-Collider #3 "내 관").
 *
 * 검증 항목:
 *   1. 초기 상태 — 빈 tubes / 빈 recentSequences
 *   2. recordSequence — 동선 누적
 *   3. recordSequence — MAX 초과 시 오래된 것부터 폐기(cap)
 *   4. createTube — 관 생성 + id 반환 + 첫 traversal 기록
 *   5. createTube — 해당 동선을 recentSequences 에서 제거(중복 제안 방지)
 *   6. removeTube — 관 제거
 *   7. recordTraversal — 통과 시각 누적
 *   8. recentCountOf / tierOf — 주입한 now 기준 굵기 파생
 *   9. getSuggestion — 반복 동선 제안, 이미 만든 관은 제외
 *
 * 시간은 명시 ISO 인자로 주입(결정성). 순수 로직은 myTubes.ts 에서 별도 검증.
 */

jest.mock('react-native-url-polyfill/auto', () => {});

import { useMyTubesStore } from '../myTubes';
import { SUGGESTION_MIN_REPEATS, type TubeStep } from '@/lib/myTubes';

const step = (key: string, label: string): TubeStep => ({ key, label });
const NOW = new Date('2026-05-30T09:00:00.000Z');
const daysAgo = (n: number): string =>
  new Date(NOW.getTime() - n * 24 * 60 * 60 * 1000).toISOString();

const PATH: TubeStep[] = [
  step('/(tabs)/cards/antibiotics', '항생제 참고'),
  step('/(tabs)/scores/dose', '용량 계산'),
];

function resetStore() {
  useMyTubesStore.setState((s) => ({ ...s, tubes: [], recentSequences: [] }));
}

beforeEach(resetStore);

describe('myTubes store', () => {
  it('초기 상태는 비어 있다', () => {
    const s = useMyTubesStore.getState();
    expect(s.tubes).toEqual([]);
    expect(s.recentSequences).toEqual([]);
  });

  it('recordSequence 가 동선을 누적한다', () => {
    useMyTubesStore.getState().recordSequence(PATH);
    expect(useMyTubesStore.getState().recentSequences).toHaveLength(1);
  });

  it('recentSequences 는 상한을 넘기지 않는다', () => {
    const rec = useMyTubesStore.getState().recordSequence;
    for (let i = 0; i < 200; i++) rec(PATH);
    expect(useMyTubesStore.getState().recentSequences.length).toBeLessThanOrEqual(100);
  });

  it('createTube 가 관을 만들고 id 를 반환한다', () => {
    const id = useMyTubesStore.getState().createTube('감염 회진', PATH, daysAgo(0));
    const tubes = useMyTubesStore.getState().tubes;
    expect(tubes).toHaveLength(1);
    expect(tubes[0].id).toBe(id);
    expect(tubes[0].name).toBe('감염 회진');
    expect(tubes[0].traversals).toHaveLength(1);
  });

  it('createTube 는 같은 동선을 recentSequences 에서 비운다', () => {
    const s = useMyTubesStore.getState();
    s.recordSequence(PATH);
    s.recordSequence(PATH);
    s.createTube('감염 회진', PATH, daysAgo(0));
    expect(useMyTubesStore.getState().recentSequences).toHaveLength(0);
  });

  it('removeTube 가 관을 제거한다', () => {
    const id = useMyTubesStore.getState().createTube('x', PATH, daysAgo(0));
    useMyTubesStore.getState().removeTube(id);
    expect(useMyTubesStore.getState().tubes).toHaveLength(0);
  });

  it('recordTraversal 이 통과 시각을 누적한다', () => {
    const id = useMyTubesStore.getState().createTube('x', PATH, daysAgo(5));
    useMyTubesStore.getState().recordTraversal(id, daysAgo(1));
    const tube = useMyTubesStore.getState().tubes.find((t) => t.id === id);
    expect(tube?.traversals).toHaveLength(2);
  });

  it('recentCountOf / tierOf 가 주입한 now 기준으로 파생된다', () => {
    const id = useMyTubesStore.getState().createTube('x', PATH, daysAgo(40));
    const s = useMyTubesStore.getState();
    // 40일 전 1건은 윈도우 밖 → 0회 → new
    expect(s.recentCountOf(id, NOW)).toBe(0);
    expect(s.tierOf(id, NOW)).toBe('new');
  });

  it('없는 id 는 0회 / new 로 안전 처리', () => {
    const s = useMyTubesStore.getState();
    expect(s.recentCountOf('nope', NOW)).toBe(0);
    expect(s.tierOf('nope', NOW)).toBe('new');
  });

  it('getSuggestion 이 반복 동선을 제안하고, 만든 관은 제외한다', () => {
    const s = useMyTubesStore.getState();
    for (let i = 0; i < SUGGESTION_MIN_REPEATS; i++) s.recordSequence(PATH);
    expect(useMyTubesStore.getState().getSuggestion()?.count).toBe(SUGGESTION_MIN_REPEATS);
    // 관으로 만들면 제안에서 사라진다
    useMyTubesStore.getState().createTube('감염 회진', PATH, daysAgo(0));
    expect(useMyTubesStore.getState().getSuggestion()).toBeNull();
  });
});
