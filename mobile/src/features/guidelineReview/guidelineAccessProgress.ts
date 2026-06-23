/**
 * guidelineAccessProgress.ts — 가이드라인 회독 진도 집계 (순수).
 *
 * examPasses 회독은 본인 수동 스테퍼. 여기 회독은 *자동 신호* — 가이드라인 북마크를 열 때마다
 * bookmarks store 의 accessCount 가 bump 된다(recordAccess). 그 빈도 + 신선도(마지막 열람 후
 * 경과일)를 묶어 "자주 봤는데 오래 안 본" 가이드라인 = stale(복습 우선순위)을 드러낸다.
 * UpToDate history(단순 최근목록)와 달리 *복습 우선순위*를 만든다.
 *
 * 저작권 0: 제목(서지 메타) + 본인 열람 횟수/시각만 — 가이드라인 본문 0. 순수·결정적. PHI 0 · F250.
 */

const MS_PER_DAY = 86_400_000;

/** stale 판정 기준: 이만큼 자주 봤는데(누적) 이만큼 오래 안 봤으면 복습 우선. */
const STALE_MIN_ACCESS = 2;
const STALE_MIN_DAYS = 30;

/** 집계 입력 — 가이드라인 북마크의 최소 필드. */
export interface GuidelineAccessInput {
  bookmarkId: string;
  title: string;
  accessCount: number;
  /** 마지막 열람 ms. */
  lastAccessedAt: number;
}

/** 가이드라인별 회독 행. */
export interface GuidelineAccessRow {
  bookmarkId: string;
  title: string;
  accessCount: number;
  /** 마지막 열람 후 경과일(>=0). */
  daysSinceAccess: number;
  /** 자주 봤는데 오래 안 봄 → 복습 우선. */
  stale: boolean;
}

export interface GuidelineAccessSummary {
  /** 북마크된 가이드라인 수. */
  totalGuidelines: number;
  /** 누적 열람 횟수 합. */
  totalAccesses: number;
  /** stale(복습 우선) 가이드라인 수. */
  staleCount: number;
  /**
   * 회독 행 — stale 우선, 그다음 열람 빈도 내림차순.
   * 동률이면 더 오래된(daysSinceAccess 큰) 것 우선.
   */
  rows: GuidelineAccessRow[];
}

/** 경과일(floor, 음수 방지). 순수. */
export function daysSince(lastMs: number, nowMs: number): number {
  return Math.max(0, Math.floor((nowMs - lastMs) / MS_PER_DAY));
}

/**
 * 가이드라인 북마크 열람 신호 집계. now 주입(테스트 가능). 결정적·순수.
 */
export function aggregateGuidelineAccess(
  entries: readonly GuidelineAccessInput[],
  nowMs: number,
): GuidelineAccessSummary {
  const rows: GuidelineAccessRow[] = entries.map((e) => {
    const days = daysSince(e.lastAccessedAt, nowMs);
    return {
      bookmarkId: e.bookmarkId,
      title: e.title,
      accessCount: e.accessCount,
      daysSinceAccess: days,
      stale: e.accessCount >= STALE_MIN_ACCESS && days >= STALE_MIN_DAYS,
    };
  });

  rows.sort((a, b) => {
    if (a.stale !== b.stale) return a.stale ? -1 : 1;
    if (b.accessCount !== a.accessCount) return b.accessCount - a.accessCount;
    return b.daysSinceAccess - a.daysSinceAccess;
  });

  return {
    totalGuidelines: entries.length,
    totalAccesses: entries.reduce((sum, e) => sum + e.accessCount, 0),
    staleCount: rows.filter((r) => r.stale).length,
    rows,
  };
}
