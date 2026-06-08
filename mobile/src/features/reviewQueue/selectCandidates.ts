/**
 * reviewQueue/selectCandidates.ts — 복습 큐 후보 선정 (순수 함수).
 *
 * idea-collider #5 "복습 큐 (Spaced Review Queue)".
 *
 * 자동 수련 로그북({@link LogbookEntry})에 passive 로 쌓인 도구 사용 기록을
 * "능동 학습" 신호로 변환. 한 번 찾아봤지만 *최근에는* 안 본 도구
 * (= 기억에서 흐려지는 중) 를 골라 복습 후보로 노출.
 *
 * passive → active learning. 본 모듈은 학습 도구일 뿐 임상 권고 아님 —
 * 사용량 타임스탬프만 다룸. PHI 없음(toolCode / category / at).
 * F250: 출력은 사용량 정보(명사형)일 뿐 액션 동사 없음.
 *
 * 모든 함수는:
 *   - 순수(부수효과 없음) · 입력 불변(읽기만, 새 객체 반환)
 *   - 방어적(빈 입력 → [], 비유한 now → [])
 *
 * 랭킹 규칙(요약):
 *   1. 후보 자격: 마지막 사용이 COOLDOWN_DAYS 일 이상 전(흐려짐)
 *      AND 최근 1일(EXCLUDE_RECENT_DAYS) 안에 사용한 적 없음.
 *   2. 정렬: daysSinceLastOpen 내림차순(가장 오래 안 본 것 먼저)
 *      → 동률은 openCount 내림차순(자주 쓰던 것 우선 복습)
 *      → 동률은 toolCode 가나다순(안정 정렬).
 */

import type { LogbookEntry } from '@/features/logbook/aggregate';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * 복습 후보 자격 임계값(일). 마지막 사용이 이 일수 이상 전이면
 * "기억에서 흐려지는 중" 으로 보고 복습 후보로 올림.
 */
export const COOLDOWN_DAYS = 3;

/**
 * 최근 사용 제외 임계값(일). 마지막 사용이 이 일수 이내면(아직 생생함)
 * 후보에서 제외. COOLDOWN_DAYS 와 함께 "예전엔 봤지만 최근엔 안 본" 창을 정의.
 */
export const EXCLUDE_RECENT_DAYS = 1;

/** 복습 후보 1개 — 한 도구의 사용 이력 요약. */
export interface ReviewCandidate {
  /** 도구 code (예: 'chads-vasc', 'egfr-ckd-epi', 'metformin'). */
  toolCode: string;
  /** 이 도구를 연 총 횟수. */
  openCount: number;
  /** 마지막으로 연 시각(epoch ms). */
  lastOpenedAt: number;
  /** 마지막 사용 이후 경과 일수(now 기준, 내림). */
  daysSinceLastOpen: number;
}

/** {@link selectReviewCandidates} 옵션. */
export interface SelectReviewOptions {
  /** 후보 자격 임계값(일). 기본 {@link COOLDOWN_DAYS}. */
  cooldownDays?: number;
  /** 최근 사용 제외 임계값(일). 기본 {@link EXCLUDE_RECENT_DAYS}. */
  excludeRecentDays?: number;
  /** 반환 상한. 미지정 시 전체. */
  limit?: number;
}

/** 도구별 누적 상태(중간 집계). */
interface ToolUsage {
  toolCode: string;
  openCount: number;
  lastOpenedAt: number;
}

/** 항목 배열 방어 — 배열 아니면 빈 배열. */
function safeEntries(entries: readonly LogbookEntry[]): readonly LogbookEntry[] {
  return Array.isArray(entries) ? entries : [];
}

/**
 * 로그북 항목에서 복습 후보를 선정해 랭킹된 새 배열로 반환.
 *
 * @param entries 로그북 항목(append-only, oldest-first 가정하지 않음 — 방어적).
 * @param now     기준 시각(epoch ms).
 * @param opts    임계값/상한 override.
 * @returns       랭킹된 후보 배열. 빈 입력/비유한 now → 빈 배열.
 */
export function selectReviewCandidates(
  entries: readonly LogbookEntry[],
  now: number,
  opts: SelectReviewOptions = {},
): ReviewCandidate[] {
  if (!Number.isFinite(now)) return [];

  const cooldownDays =
    Number.isFinite(opts.cooldownDays) && (opts.cooldownDays as number) >= 0
      ? (opts.cooldownDays as number)
      : COOLDOWN_DAYS;
  const excludeRecentDays =
    Number.isFinite(opts.excludeRecentDays) && (opts.excludeRecentDays as number) >= 0
      ? (opts.excludeRecentDays as number)
      : EXCLUDE_RECENT_DAYS;

  // 1) 도구별 누적: openCount + 가장 최근 사용 시각(미래 타임스탬프는 무시).
  const usageByTool = new Map<string, ToolUsage>();
  for (const e of safeEntries(entries)) {
    const code = e?.toolCode?.trim();
    if (!code) continue;
    if (!Number.isFinite(e.at) || e.at > now) continue;

    const prev = usageByTool.get(code);
    if (prev) {
      usageByTool.set(code, {
        toolCode: code,
        openCount: prev.openCount + 1,
        lastOpenedAt: Math.max(prev.lastOpenedAt, e.at),
      });
    } else {
      usageByTool.set(code, { toolCode: code, openCount: 1, lastOpenedAt: e.at });
    }
  }

  // 2) 자격 필터: 마지막 사용이 cooldown 이상 전 AND 최근창 밖.
  const candidates: ReviewCandidate[] = [];
  for (const usage of usageByTool.values()) {
    const elapsedMs = now - usage.lastOpenedAt;
    const daysSinceLastOpen = Math.floor(elapsedMs / MS_PER_DAY);

    // 최근창 안(아직 생생) → 제외.
    if (daysSinceLastOpen < excludeRecentDays) continue;
    // 아직 흐려질 만큼 시간이 안 지남 → 제외.
    if (daysSinceLastOpen < cooldownDays) continue;

    candidates.push({
      toolCode: usage.toolCode,
      openCount: usage.openCount,
      lastOpenedAt: usage.lastOpenedAt,
      daysSinceLastOpen,
    });
  }

  // 3) 랭킹: 오래 안 본 것 먼저 → 자주 쓰던 것 → toolCode 안정.
  candidates.sort(
    (a, b) =>
      b.daysSinceLastOpen - a.daysSinceLastOpen ||
      b.openCount - a.openCount ||
      a.toolCode.localeCompare(b.toolCode),
  );

  if (Number.isFinite(opts.limit) && (opts.limit as number) >= 0) {
    return candidates.slice(0, opts.limit as number);
  }
  return candidates;
}

/**
 * COLD-START 시드 후보 1개 — 한 번도 열어본 적 없는 추천 점수.
 *
 * {@link selectReviewCandidates} 는 이미 로그북에 쌓인 도구만 랭킹하므로,
 * 새 사용자(빈 로그북)나 한 번도 안 써본 분과 점수는 영원히 노출되지 않음.
 * 이 시드는 그 공백을 메움 — 분과 관련 점수 중 아직 안 열어본 것을 추천.
 */
export interface SeedReviewCandidate {
  /** 추천 점수 code (예: 'chads2_vasc', 'timi_stemi'). buildReviewCard 호환. */
  toolCode: string;
}

/** {@link seedReviewCandidates} 옵션. */
export interface SeedReviewOptions {
  /** 분과 관련 점수 code 목록(우선순위 = 배열 순서). */
  pinnedScoreCodes: readonly string[];
  /** 사용자가 이미 연 적 있는 도구 code 목록(로그북 기준). */
  loggedToolCodes: readonly string[];
  /** 반환 상한. 기본 {@link SEED_DEFAULT_LIMIT}. */
  limit?: number;
}

/** 시드 후보 기본 상한. */
export const SEED_DEFAULT_LIMIT = 4;

/** 문자열 배열 방어 — 배열 아니면 빈 배열. */
function safeStrings(value: readonly string[] | undefined): readonly string[] {
  return Array.isArray(value) ? value : [];
}

/**
 * 분과 관련 점수 중 "아직 한 번도 안 연" 것을 추천 시드로 선정.
 *
 * pinnedScoreCodes 순서를 보존(안정) · 중복 제거 · 로그북에 있는 code 제외.
 * 순수 · 불변 · 방어적(빈/undefined → []).
 *
 * @param opts pinnedScoreCodes / loggedToolCodes / (선택) limit.
 * @returns 안 열어본 추천 점수 후보(우선순위 순), 상한 적용.
 */
export function seedReviewCandidates(opts: SeedReviewOptions): SeedReviewCandidate[] {
  const pinned = safeStrings(opts?.pinnedScoreCodes);
  const logged = safeStrings(opts?.loggedToolCodes);

  // 이미 연 도구 집합(공백 trim 후, 비어있지 않은 것만).
  const loggedSet = new Set<string>();
  for (const raw of logged) {
    const code = raw?.trim();
    if (code) loggedSet.add(code);
  }

  const limit =
    Number.isFinite(opts?.limit) && (opts.limit as number) >= 0
      ? (opts.limit as number)
      : SEED_DEFAULT_LIMIT;

  const seen = new Set<string>();
  const seeds: SeedReviewCandidate[] = [];
  for (const raw of pinned) {
    if (seeds.length >= limit) break;
    const code = raw?.trim();
    if (!code) continue; // 빈/공백 제외
    if (seen.has(code)) continue; // 중복 제거
    if (loggedSet.has(code)) continue; // 이미 연 것 제외
    seen.add(code);
    seeds.push({ toolCode: code });
  }
  return seeds;
}
