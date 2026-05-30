/**
 * myTubes.ts — pure-logic unit tests (Idea-Collider #3 "내 관").
 *
 * 검증 항목:
 *   1. deriveThickness — new / mid / strong 경계값
 *   2. tierStrokeWidth — tier → vein 두께(px) 매핑
 *   3. recentCount — 30일 윈도우 안의 traversal 만 집계
 *   4. recentCount — 잘못된 ISO 문자열 무시
 *   5. tubeSignature — 순서 보존 직렬화
 *   6. detectSuggestion — minRepeats 미만이면 null
 *   7. detectSuggestion — 반복된 경로를 count 와 함께 반환
 *   8. detectSuggestion — 이미 tube 인 경로 제외
 *   9. detectSuggestion — 가장 많이 반복된 경로 선택
 *  10. detectSuggestion — 단일 스텝(길이<2) 경로 무시
 *
 * 순수 함수 — 시간은 항상 인자로 주입(테스트 결정성).
 */

import {
  deriveThickness,
  tierStrokeWidth,
  recentCount,
  tubeSignature,
  detectSuggestion,
  TUBE_TIER_THRESHOLDS,
  SUGGESTION_MIN_REPEATS,
  type Tube,
  type TubeStep,
} from '../myTubes';

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const step = (key: string, label: string): TubeStep => ({ key, label });
const NOW = new Date('2026-05-30T09:00:00.000Z');
const daysAgo = (n: number): string =>
  new Date(NOW.getTime() - n * 24 * 60 * 60 * 1000).toISOString();

const PATH_A: TubeStep[] = [
  step('/(tabs)/cards/antibiotics', '항생제 참고'),
  step('/(tabs)/scores/dose', '용량 계산'),
  step('/(tabs)/scores/renal', '신기능 보정'),
];
const PATH_B: TubeStep[] = [
  step('/(tabs)/cards/fee-codes', '수가코드'),
  step('/(tabs)/cards/medical-records', '의무기록'),
];

const tube = (id: string, steps: TubeStep[]): Tube => ({
  id,
  name: id,
  steps,
  traversals: [],
  createdAt: NOW.toISOString(),
});

// ---------------------------------------------------------------------------
// 1. deriveThickness
// ---------------------------------------------------------------------------

describe('deriveThickness — 사용량 → tier', () => {
  it('0회는 new', () => {
    expect(deriveThickness(0)).toBe('new');
  });

  it('mid 임계값 바로 아래는 new', () => {
    expect(deriveThickness(TUBE_TIER_THRESHOLDS.mid - 1)).toBe('new');
  });

  it('mid 임계값에서 mid', () => {
    expect(deriveThickness(TUBE_TIER_THRESHOLDS.mid)).toBe('mid');
  });

  it('strong 임계값 바로 아래는 mid', () => {
    expect(deriveThickness(TUBE_TIER_THRESHOLDS.strong - 1)).toBe('mid');
  });

  it('strong 임계값 이상은 strong', () => {
    expect(deriveThickness(TUBE_TIER_THRESHOLDS.strong)).toBe('strong');
    expect(deriveThickness(999)).toBe('strong');
  });

  it('음수는 new 로 안전 처리', () => {
    expect(deriveThickness(-3)).toBe('new');
  });
});

// ---------------------------------------------------------------------------
// 2. tierStrokeWidth
// ---------------------------------------------------------------------------

describe('tierStrokeWidth — tier → vein 두께', () => {
  it('new < mid < strong (단조 증가)', () => {
    expect(tierStrokeWidth('new')).toBeLessThan(tierStrokeWidth('mid'));
    expect(tierStrokeWidth('mid')).toBeLessThan(tierStrokeWidth('strong'));
  });

  it('모든 두께는 양수', () => {
    expect(tierStrokeWidth('new')).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// 3·4. recentCount
// ---------------------------------------------------------------------------

describe('recentCount — 30일 윈도우 집계', () => {
  it('윈도우 안의 traversal 만 집계', () => {
    const traversals = [daysAgo(1), daysAgo(10), daysAgo(29), daysAgo(40)];
    // Arrange/Act
    const count = recentCount(traversals, NOW, 30);
    // Assert — 40일 전은 제외
    expect(count).toBe(3);
  });

  it('윈도우 경계(정확히 30일)는 포함', () => {
    expect(recentCount([daysAgo(30)], NOW, 30)).toBe(1);
  });

  it('잘못된 ISO 문자열은 무시', () => {
    expect(recentCount(['not-a-date', daysAgo(2)], NOW, 30)).toBe(1);
  });

  it('빈 배열은 0', () => {
    expect(recentCount([], NOW)).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// 5. tubeSignature
// ---------------------------------------------------------------------------

describe('tubeSignature — 순서 보존 직렬화', () => {
  it('스텝 key 를 순서대로 직렬화', () => {
    expect(tubeSignature(PATH_B)).toBe(
      '/(tabs)/cards/fee-codes > /(tabs)/cards/medical-records',
    );
  });

  it('순서가 다르면 다른 signature', () => {
    const reversed = [...PATH_B].reverse();
    expect(tubeSignature(reversed)).not.toBe(tubeSignature(PATH_B));
  });
});

// ---------------------------------------------------------------------------
// 6–10. detectSuggestion
// ---------------------------------------------------------------------------

describe('detectSuggestion — 반복 경로 제안', () => {
  it('minRepeats 미만이면 null', () => {
    const seqs = Array(SUGGESTION_MIN_REPEATS - 1).fill(PATH_A);
    expect(detectSuggestion(seqs, [])).toBeNull();
  });

  it('minRepeats 이상 반복되면 count 와 함께 반환', () => {
    const seqs = Array(SUGGESTION_MIN_REPEATS).fill(PATH_A);
    const s = detectSuggestion(seqs, []);
    expect(s).not.toBeNull();
    expect(s?.count).toBe(SUGGESTION_MIN_REPEATS);
    expect(tubeSignature(s!.steps)).toBe(tubeSignature(PATH_A));
  });

  it('이미 tube 인 경로는 제안하지 않음', () => {
    const seqs = Array(SUGGESTION_MIN_REPEATS + 2).fill(PATH_A);
    const existing = [tube('t1', PATH_A)];
    expect(detectSuggestion(seqs, existing)).toBeNull();
  });

  it('가장 많이 반복된 경로를 선택', () => {
    const seqs = [
      ...Array(SUGGESTION_MIN_REPEATS).fill(PATH_B),
      ...Array(SUGGESTION_MIN_REPEATS + 3).fill(PATH_A),
    ];
    const s = detectSuggestion(seqs, []);
    expect(tubeSignature(s!.steps)).toBe(tubeSignature(PATH_A));
    expect(s?.count).toBe(SUGGESTION_MIN_REPEATS + 3);
  });

  it('단일 스텝(길이<2) 경로는 무시', () => {
    const single = [step('/(tabs)/cards', '카드')];
    const seqs = Array(SUGGESTION_MIN_REPEATS + 5).fill(single);
    expect(detectSuggestion(seqs, [])).toBeNull();
  });
});
