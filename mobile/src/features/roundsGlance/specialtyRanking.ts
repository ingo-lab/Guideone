/**
 * specialtyRanking.ts — GS01 트랙 A2. 회진 글랜스에 띄울 "내 과 지침" 사전 랭킹.
 *
 * 회진 중에는 검색할 시간이 없다(ROADMAP_GUIDELINE_SURFACING §1). 그래서 과·최근
 * 열람 이력만으로 후보를 미리 정렬해 두고, 사용자는 고르기만 한다.
 *
 * 원칙:
 *   - 순수 함수: 입력만으로 결정. 시간은 now 주입, 네트워크·스토어 접근 0.
 *   - PHI 0: 입력은 지침 메타데이터와 본인 열람 이력(지침 id)뿐. 환자 데이터 미사용.
 *   - SaMD 비접촉: 점수는 **사용 통계·메타데이터**로만 만든다. 임상적 우열 판단 0.
 *     reason 라벨도 '내 과'·'국내 지침'·'최근 열람' 같은 사실 서술만 쓴다.
 *   - 저작권: 메타데이터만 다룬다. 본문 접근 없음.
 */
import { getParentSpecialty } from '@/data/specialtyTaxonomy';
import type { GuidelineIndexEntry } from '@/lib/api';

/** 점수에 기여한 사실. 화면에 그대로 노출해도 되는 중립 라벨. */
export type RankReason =
  | 'specialty-exact' // 내 과
  | 'specialty-parent' // 내 과 계열
  | 'domestic' // 국내 지침
  | 'recent-edition' // 최신 개정
  | 'recently-opened' // 최근 열람
  | 'curated'; // 카탈로그 우선순위

export interface RankedGuideline {
  entry: GuidelineIndexEntry;
  score: number;
  reasons: RankReason[];
}

export interface SpecialtyRankInput {
  entries: GuidelineIndexEntry[];
  /** 사용자 세부 과 코드(예: 'cardiology'). 없으면 과 가점 없이 일반 랭킹. */
  specialty?: string | null;
  /** 최근 열람한 지침 id (LB02 로그북에서 공급). 앞쪽일수록 최근. */
  recentlyOpenedIds?: readonly string[];
  /** 최신 개정 가점 계산 기준. 순수성 위해 주입. */
  now?: Date;
  /** 반환 개수. 기본 3 (회진 글랜스 카드 수). */
  limit?: number;
}

// 가중치 — 한곳에 모아 튜닝 가능하게. 상대적 크기만 의미가 있다.
const W_SPECIALTY_EXACT = 100;
const W_SPECIALTY_PARENT = 55;
const W_DOMESTIC = 20;
const W_CURATED_MAX = 15;
const W_RECENT_OPEN_TOP = 30; // 가장 최근 열람
const W_RECENT_OPEN_MIN = 10; // 목록 끝자락
const RECENT_OPEN_CONSIDERED = 10; // 그 이상 과거는 가점 없음
const W_EDITION_MAX = 12;
const EDITION_FRESH_YEARS = 6; // 이 기간을 선형으로 감쇠

const DEFAULT_LIMIT = 3;

/** 발행 연도 기반 최신성 가점. 미래 연도는 0으로 잘라 이상값을 막는다. */
function editionScore(publicationYear: number | undefined, nowYear: number): number {
  if (!publicationYear || !Number.isFinite(publicationYear)) return 0;
  const age = nowYear - publicationYear;
  if (age < 0) return 0; // 데이터 오류(미래 연도) — 가점 없음
  if (age >= EDITION_FRESH_YEARS) return 0;
  const ratio = (EDITION_FRESH_YEARS - age) / EDITION_FRESH_YEARS;
  return Math.round(W_EDITION_MAX * ratio);
}

/** 최근 열람 가점. 목록 앞쪽(최근)일수록 높고, 선형 감쇠 후 0. */
function recencyScore(index: number): number {
  if (index < 0 || index >= RECENT_OPEN_CONSIDERED) return 0;
  const ratio = (RECENT_OPEN_CONSIDERED - index) / RECENT_OPEN_CONSIDERED;
  return Math.round(W_RECENT_OPEN_MIN + (W_RECENT_OPEN_TOP - W_RECENT_OPEN_MIN) * ratio);
}

/** 카탈로그 priority(작을수록 상위)를 가점으로 환산. */
function curatedScore(priority: number | undefined): number {
  if (priority === undefined || !Number.isFinite(priority) || priority < 1) return 0;
  return Math.max(0, W_CURATED_MAX - (priority - 1) * 3);
}

/**
 * 과·열람 이력 기준으로 지침을 정렬한다.
 *
 * 동점 처리: score 내림차순 → publication_year 내림차순 → id 오름차순.
 * id 까지 비교하므로 결과는 항상 결정적이다(같은 입력 = 같은 순서).
 */
export function rankGuidelinesForSpecialty(input: SpecialtyRankInput): RankedGuideline[] {
  const { entries, specialty, recentlyOpenedIds, now, limit } = input;
  if (!Array.isArray(entries) || entries.length === 0) return [];

  const take = limit ?? DEFAULT_LIMIT;
  if (take <= 0) return [];

  const nowYear = (now ?? new Date()).getFullYear();
  const parent = specialty ? getParentSpecialty(specialty) : null;

  // id → 최근 열람 순번. indexOf 를 항목마다 부르면 O(n*m) 이 되므로 미리 map 으로.
  const openedRank = new Map<string, number>();
  (recentlyOpenedIds ?? []).forEach((id, i) => {
    if (!openedRank.has(id)) openedRank.set(id, i);
  });

  const scored: RankedGuideline[] = [];

  for (const entry of entries) {
    let score = 0;
    const reasons: RankReason[] = [];

    if (specialty) {
      if (entry.specialty === specialty) {
        score += W_SPECIALTY_EXACT;
        reasons.push('specialty-exact');
      } else if (parent && getParentSpecialty(entry.specialty) === parent) {
        // 세부 과가 달라도 같은 계열이면 회진에서 자주 함께 본다.
        score += W_SPECIALTY_PARENT;
        reasons.push('specialty-parent');
      }
    }

    if (entry.region === 'kr') {
      // 제품 포지셔닝: 국내 진료 맥락이 우리가 가진 것(PRD_K_UPTODATE §2).
      score += W_DOMESTIC;
      reasons.push('domestic');
    }

    const edition = editionScore(entry.publication_year, nowYear);
    if (edition > 0) {
      score += edition;
      reasons.push('recent-edition');
    }

    const openedAt = openedRank.get(entry.id);
    if (openedAt !== undefined) {
      const bonus = recencyScore(openedAt);
      if (bonus > 0) {
        score += bonus;
        reasons.push('recently-opened');
      }
    }

    const curated = curatedScore(entry.priority);
    if (curated > 0) {
      score += curated;
      reasons.push('curated');
    }

    if (score > 0) scored.push({ entry, score, reasons });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const yearDiff = (b.entry.publication_year ?? 0) - (a.entry.publication_year ?? 0);
    if (yearDiff !== 0) return yearDiff;
    return a.entry.id.localeCompare(b.entry.id);
  });

  return scored.slice(0, take);
}
