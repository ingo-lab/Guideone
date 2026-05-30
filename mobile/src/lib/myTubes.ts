/**
 * myTubes.ts — "내 관 (My Tube)" 순수 로직 (Idea-Collider #3).
 *
 * 점균(Physarum) 모티프: 자주 지나는 동선("관")은 쓸수록 굵어지고, 반복되면
 * 사용자가 이름 붙여 홈에 남긴다. 굵기(tier)는 최근 30일 사용량에서 파생.
 *
 * 이 모듈은 UI·저장소에 의존하지 않는 순수 함수만 export 한다.
 *   - 시간은 항상 인자(now)로 주입 → 결정적 테스트.
 *   - tier 임계값·제안 정책은 아래 상수에서 한 곳으로 튜닝.
 *
 * F250: 모든 export 는 명사형 계산/분류. 액션 동사 없음.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** 관 굵기 등급 — vein 두께로 시각화. */
export type TubeTier = 'new' | 'mid' | 'strong';

/** 동선의 한 스텝 = 라우트 + 명사형 라벨. */
export interface TubeStep {
  /** expo-router 경로 키. 예: '/(tabs)/cards/antibiotics' */
  key: string;
  /** 명사형 한국어 라벨. 예: '항생제 참고' */
  label: string;
}

/** 사용자가 명명한 관. */
export interface Tube {
  id: string;
  /** 사용자가 붙인 이름. 예: '감염 회진' */
  name: string;
  steps: TubeStep[];
  /** 통과 시각(ISO date string) 목록 — 굵기 계산의 원천. */
  traversals: string[];
  /** 생성 시각(ISO date string). */
  createdAt: string;
}

/** 아직 관이 아니지만 반복된 동선 — 생성 제안용. */
export interface SuggestedTube {
  steps: TubeStep[];
  count: number;
}

// ---------------------------------------------------------------------------
// Tuning constants — UX 정책이 사는 곳 (여기만 바꾸면 동작이 바뀜)
// ---------------------------------------------------------------------------

/**
 * 최근 30일 통과 횟수 → tier 경계.
 *   mid=6   : 주 1회 이상 = 자리잡는 중
 *   strong=16: 거의 매 근무일 = 검증된 일상 동선
 * 더 빨리/늦게 굵어지게 하려면 이 두 숫자만 조정.
 */
export const TUBE_TIER_THRESHOLDS = { mid: 6, strong: 16 } as const;

/**
 * 관 생성 제안 최소 반복 횟수.
 * 낮추면 더 적극적(귀찮을 수 있음), 높이면 발견이 늦어짐.
 */
export const SUGGESTION_MIN_REPEATS = 5;

/** tier → vein 두께(px). 목업의 4·7·11 과 일치. */
export const TIER_STROKE_WIDTH: Record<TubeTier, number> = {
  new: 4,
  mid: 7,
  strong: 11,
};

const WINDOW_DAYS = 30;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

// ---------------------------------------------------------------------------
// Pure functions
// ---------------------------------------------------------------------------

/** 최근 사용량(횟수) → 굵기 등급. */
export function deriveThickness(recentTraversals: number): TubeTier {
  if (recentTraversals >= TUBE_TIER_THRESHOLDS.strong) return 'strong';
  if (recentTraversals >= TUBE_TIER_THRESHOLDS.mid) return 'mid';
  return 'new';
}

/** tier → vein 두께(px). */
export function tierStrokeWidth(tier: TubeTier): number {
  return TIER_STROKE_WIDTH[tier];
}

/** 윈도우(기본 30일) 안의 traversal 개수. 잘못된 날짜는 무시. */
export function recentCount(
  traversals: readonly string[],
  now: Date,
  windowDays: number = WINDOW_DAYS,
): number {
  const cutoff = now.getTime() - windowDays * MS_PER_DAY;
  let n = 0;
  for (const iso of traversals) {
    const t = Date.parse(iso);
    if (!Number.isNaN(t) && t >= cutoff) n += 1;
  }
  return n;
}

/** 스텝 key 를 순서 보존해 직렬화 — 동선 식별자. */
export function tubeSignature(steps: readonly TubeStep[]): string {
  return steps.map((s) => s.key).join(' > ');
}

/**
 * 최근 동선들 중, 아직 관이 아니면서 minRepeats 이상 반복된 가장 빈번한 경로를 반환.
 * 없으면 null. 단일 스텝(길이<2) 동선은 관 후보가 아님.
 */
export function detectSuggestion(
  recentSequences: readonly TubeStep[][],
  existingTubes: readonly Tube[],
  minRepeats: number = SUGGESTION_MIN_REPEATS,
): SuggestedTube | null {
  if (minRepeats < 1) return null;

  const existing = new Set(existingTubes.map((t) => tubeSignature(t.steps)));
  const counts = new Map<string, { steps: TubeStep[]; count: number }>();

  for (const seq of recentSequences) {
    if (seq.length < 2) continue;
    const sig = tubeSignature(seq);
    if (existing.has(sig)) continue;
    const cur = counts.get(sig);
    if (cur) cur.count += 1;
    else counts.set(sig, { steps: [...seq], count: 1 });
  }

  let best: SuggestedTube | null = null;
  for (const entry of counts.values()) {
    if (entry.count >= minRepeats && (best === null || entry.count > best.count)) {
      best = { steps: entry.steps, count: entry.count };
    }
  }
  return best;
}
