/**
 * UX02 — Universal Search Engine
 *
 * Powers the Cmd+K command palette. Aggregates results from:
 *   - Guidelines (via existing F210 searchEngine)
 *   - Clinical scores (SCORE_REGISTRY)
 *   - Formula calculators (CALC_REGISTRY)
 *   - User bookmarks (useBookmarksStore)
 *   - User SR cards (useSrCardsStore)
 *   - Static navigation shortcuts
 *
 * Empty query → recent items (bookmarks + SR cards + top calcs) capped at 12.
 * With query  → fuzzy match across all sources, scored and merged, top 12.
 *
 * This module is pure (no React). Import from UI components or tests directly.
 *
 * Copyright safety: no guideline body text is stored or searched — only
 * metadata + external URLs (same constraints as F210 searchEngine).
 *
 * SaMD safety: results are navigation pointers only. No action verbs
 * ("권고", "시행", "처방") appear in any returned string.
 */

import { ALL_CALC_DEFS } from '@/features/calc/registry';
import { searchAll } from '@/features/search/searchEngine';
import { ALL_SCORE_DEFS } from '@/features/score/registry';
import { useBookmarksStore } from '@/stores/bookmarks';
import { useSrCardsStore } from '@/stores/srCards';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type UniversalResultType =
  | 'guideline'
  | 'card'
  | 'score'
  | 'calc'
  | 'note'
  | 'bookmark'
  | 'page'
  | 'shortcut';

export interface UniversalResult {
  type: UniversalResultType;
  id: string;
  title: string;
  subtitle?: string;
  href: string;
  /** Emoji icon for the result row */
  icon?: string;
  /** Relevance score 0-1 (higher = more relevant) */
  score: number;
}

// ---------------------------------------------------------------------------
// Static shortcut definitions
// ---------------------------------------------------------------------------

interface StaticShortcut {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  icon: string;
  keywords: string[];
}

const STATIC_SHORTCUTS: StaticShortcut[] = [
  {
    id: 'sh-home',
    title: '홈',
    subtitle: '홈 탭으로 이동',
    href: '/(tabs)',
    icon: '🏠',
    keywords: ['홈', 'home', '메인', 'main'],
  },
  {
    id: 'sh-guidelines',
    title: '가이드라인',
    subtitle: '가이드라인 탭으로 이동',
    href: '/(tabs)/guidelines',
    icon: '📚',
    keywords: ['가이드라인', 'guideline', '지침', '지침서'],
  },
  {
    id: 'sh-cards',
    title: '임상 카드',
    subtitle: 'STEMI 카드 등 임상 카드 보기',
    href: '/(tabs)/cards',
    icon: '🩺',
    keywords: ['카드', 'card', 'stemi', '심근경색', '임상'],
  },
  {
    id: 'sh-notes',
    title: '메모',
    subtitle: '메모 탭으로 이동',
    href: '/(tabs)/notes',
    icon: '📝',
    keywords: ['메모', 'note', '노트', 'memo'],
  },
  {
    id: 'sh-community',
    title: '커뮤니티',
    subtitle: '의국 노하우 · 커뮤니티',
    href: '/(tabs)/community',
    icon: '👥',
    keywords: ['커뮤니티', 'community', '의국', '동료'],
  },
  {
    id: 'sh-explore',
    title: '발견',
    subtitle: '오늘의 시나리오 · 인기 계산기',
    href: '/(tabs)/explore',
    icon: '🧭',
    keywords: ['발견', 'explore', '탐색', '시나리오', '발견'],
  },
  {
    id: 'sh-search',
    title: '검색',
    subtitle: '가이드라인 · 카드 · 보험 전체 검색',
    href: '/search',
    icon: '🔍',
    keywords: ['검색', 'search', '찾기'],
  },
  {
    id: 'sh-bookmarks',
    title: '즐겨찾기',
    subtitle: '저장한 항목 보기',
    href: '/bookmarks',
    icon: '⭐',
    keywords: ['즐겨찾기', 'bookmark', '북마크', '저장'],
  },
  {
    id: 'sh-calc',
    title: '계산기',
    subtitle: 'eGFR · BMI · BSA · 약물 계산',
    href: '/calc/index',
    icon: '🧮',
    keywords: ['계산기', 'calculator', 'egfr', 'bmi', 'bsa', '약물', '계산', 'calc'],
  },
  {
    id: 'sh-scores',
    title: '임상 점수',
    subtitle: 'CHADS-VASc · TIMI · GRACE · GCS',
    href: '/scores/index',
    icon: '📊',
    keywords: ['점수', 'score', 'chads', 'timi', 'grace', 'gcs', 'nihss', 'wells', 'sofa', 'apache'],
  },
  {
    id: 'sh-paging',
    title: '페이징 받은 편지함',
    subtitle: '호출 수신 내역 · 대기 중인 응답',
    href: '/paging/inbox',
    icon: '📟',
    keywords: ['페이징', 'paging', '호출', '인박스', 'inbox'],
  },
  {
    id: 'sh-learn',
    title: '학습 (SR 카드)',
    subtitle: '오늘의 복습 카드 시작',
    href: '/(tabs)/learn',
    icon: '🎓',
    keywords: ['학습', 'learn', 'sr', '복습', '스페이스드', 'spaced', '카드'],
  },
  {
    id: 'sh-profile',
    title: '내 정보',
    subtitle: '프로필 · 설정 · 구독',
    href: '/(tabs)/profile',
    icon: '👤',
    keywords: ['프로필', 'profile', '내 정보', '설정', 'setting', '구독'],
  },
  // R239 — idea-collider 도구 발견성 통합 (검색·CommandPalette 등록)
  {
    id: 'sh-logbook',
    title: '내 활동 (수련 로그북)',
    subtitle: '도구 사용 자동 집계 · 분과별 활동',
    href: '/logbook',
    icon: '📈',
    keywords: ['내 활동', '로그북', 'logbook', '수련', '포트폴리오', '활동', '집계'],
  },
  {
    id: 'sh-call-log',
    title: '당직 콜 기록',
    subtitle: '콜 1탭 기록 · 시간대·사유별 부담',
    href: '/call-log',
    icon: '☎️',
    keywords: ['당직', '콜', 'call', '콜로그', '당직 부담', 'oncall', '지진계'],
  },
  {
    id: 'sh-review-queue',
    title: '복습 큐',
    subtitle: '오래 안 본 도구 간격 반복 복습',
    href: '/review-queue',
    icon: '🔁',
    keywords: ['복습', 'review', '복습 큐', '간격 반복', 'spaced', 'sr'],
  },
  {
    id: 'sh-abbreviations',
    title: '의학 약어 사전',
    subtitle: '차트 약어 즉시 조회 (s/p · NPO · q6h)',
    href: '/abbreviations',
    icon: '🔤',
    keywords: ['약어', 'abbreviation', '약어 사전', '용어', 'acronym', 'npo', 'dnr', '차트'],
  },
  {
    id: 'sh-mnemonics',
    title: '의학 니모닉',
    subtitle: '암기법 모음 (MUDPILES · SOCRATES · SITS)',
    href: '/mnemonics',
    icon: '🧠',
    keywords: ['니모닉', '암기법', 'mnemonic', '암기', 'mudpiles', 'socrates', '두문자', '외우기'],
  },
  {
    id: 'sh-unit-convert',
    title: '임상 단위 변환기',
    subtitle: 'mg/dL ↔ mmol/L 등 검사 수치 환산',
    href: '/calc/unit-convert',
    icon: '🔀',
    keywords: ['단위', 'unit', '변환', 'convert', 'mmol', 'mg/dl', 'si', '환산'],
  },
  {
    id: 'sh-ebm-stats',
    title: 'EBM 연구 통계',
    subtitle: 'NNT · 민감도 · LR · 저널클럽 통계',
    href: '/calc/ebm-stats',
    icon: '📐',
    keywords: ['ebm', '통계', 'nnt', '민감도', '특이도', 'sensitivity', 'specificity', '저널클럽', 'stats'],
  },
  {
    id: 'sh-checklist-builder',
    title: '내 체크리스트',
    subtitle: '나만의 체크리스트 만들기 · 집중 리더 실행',
    href: '/checklist/builder',
    icon: '✅',
    keywords: ['체크리스트', 'checklist', '내 체크리스트', '빌더', '집중 리더', '템플릿'],
  },
];

// ---------------------------------------------------------------------------
// Score definitions → UniversalResult shapes
// ---------------------------------------------------------------------------

function scoreResults(): UniversalResult[] {
  return ALL_SCORE_DEFS.map((def) => ({
    type: 'score' as const,
    id: `score:${def.code}`,
    title: def.nameKo,
    subtitle: `${def.categoryKo} · ${def.nameEn}`,
    href: `/scores/${def.code}`,
    icon: '📊',
    score: 0,
  }));
}

// ---------------------------------------------------------------------------
// Calc definitions → UniversalResult shapes
// ---------------------------------------------------------------------------

function calcResults(): UniversalResult[] {
  return ALL_CALC_DEFS.map((def) => ({
    type: 'calc' as const,
    id: `calc:${def.code}`,
    title: def.nameKo,
    subtitle: `${def.categoryKo} · ${def.nameEn}`,
    href: `/calc/${def.code}`,
    icon: '🧮',
    score: 0,
  }));
}

// ---------------------------------------------------------------------------
// Fuzzy match helper — pure string similarity (no deps)
// Returns 0-1 relevance for `query` in `text`. Case-insensitive.
// ---------------------------------------------------------------------------

function fuzzyScore(query: string, text: string): number {
  const q = query.toLowerCase();
  const t = text.toLowerCase();

  if (t === q) return 1;
  if (t.startsWith(q)) return 0.95;
  if (t.includes(q)) return 0.85;

  // Token-level match
  const tokens = q.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return 0;
  const matchedTokens = tokens.filter((tok) => t.includes(tok));
  if (matchedTokens.length === tokens.length) return 0.75;
  if (matchedTokens.length > 0) return 0.5 * (matchedTokens.length / tokens.length);

  return 0;
}

function scoreForResult(query: string, title: string, subtitle: string, keywords: string[] = []): number {
  const titleScore = fuzzyScore(query, title);
  const subtitleScore = fuzzyScore(query, subtitle) * 0.6;
  const keywordScore =
    keywords.length > 0
      ? Math.max(...keywords.map((kw) => fuzzyScore(query, kw))) * 0.8
      : 0;
  return Math.max(titleScore, subtitleScore, keywordScore);
}

// ---------------------------------------------------------------------------
// Default recent items (empty query)
// ---------------------------------------------------------------------------

function defaultItems(): UniversalResult[] {
  const out: UniversalResult[] = [];

  // Recent bookmarks (up to 5)
  const bookmarks = useBookmarksStore
    .getState()
    .top20()
    .slice(0, 5);

  for (const bm of bookmarks) {
    const hrefMap: Record<string, string> = {
      card: `/(tabs)/cards/${bm.targetId}`,
      score: `/scores/${bm.targetId}`,
      calc: `/calc/${bm.targetId}`,
      insurance: `/(tabs)/insurance/${bm.targetId}`,
      guideline: '/search',
      note: `/(tabs)/notes/${bm.targetId}`,
      checklist: `/(tabs)/notes/${bm.targetId}`,
    };
    out.push({
      type: 'bookmark',
      id: `bookmark:${bm.id}`,
      title: bm.titleSnapshot ?? bm.targetId,
      subtitle: `즐겨찾기 · ${bm.categorySnapshot ?? bm.targetType}`,
      href: hrefMap[bm.targetType] ?? '/bookmarks',
      icon: '⭐',
      score: 0.9,
    });
  }

  // Recent SR cards (up to 3)
  const srCards = Object.values(useSrCardsStore.getState().cards)
    .sort((a, b) => b.lastReview - a.lastReview)
    .slice(0, 3);

  for (const card of srCards) {
    out.push({
      type: 'note',
      id: `sr:${card.id}`,
      title: card.front,
      subtitle: `SR 카드 · ${card.cardType}`,
      href: '/(tabs)/learn',
      icon: '🎓',
      score: 0.7,
    });
  }

  // Top calculators (up to 4)
  const TOP_CALC_CODES = ['egfr-ckd-epi', 'bmi', 'cha2ds2_vasc', 'gcs'];
  for (const code of TOP_CALC_CODES) {
    const def = ALL_CALC_DEFS.find((d) => d.code === code);
    if (def) {
      out.push({
        type: 'calc',
        id: `calc:${def.code}`,
        title: def.nameKo,
        subtitle: def.categoryKo,
        href: `/calc/${def.code}`,
        icon: '🧮',
        score: 0.6,
      });
    }
  }

  return out.slice(0, 12);
}

// ---------------------------------------------------------------------------
// Main export
// ---------------------------------------------------------------------------

/**
 * Universal search across all GuideOne content types.
 *
 * @param query - Search query. Empty string returns recent/default items.
 * @returns Top 12 results sorted by relevance score (descending).
 */
export function universalSearch(query: string): UniversalResult[] {
  const trimmed = query.trim();

  // Empty query → recent + popular defaults
  if (!trimmed) {
    return defaultItems();
  }

  const results: UniversalResult[] = [];

  // --- 1. Guidelines (via existing F210 searchEngine) ---
  const guidelineHits = searchAll(trimmed);
  for (const hit of guidelineHits.slice(0, 8)) {
    // Normalize score from MiniSearch raw (can be > 1) to 0-1 range
    const normalizedScore = Math.min(1, hit.score / 20);
    let href: string;
    if (hit.docType === 'guideline') {
      href = '/search';
    } else if (hit.docType === 'card') {
      href = `/(tabs)/cards/${hit.id}`;
    } else {
      href = `/(tabs)/insurance/${hit.id}`;
    }
    results.push({
      type: hit.docType === 'guideline' ? 'guideline' : hit.docType === 'card' ? 'card' : 'card',
      id: `${hit.docType}:${hit.id}`,
      title: hit.titleKo,
      subtitle: hit.subtitle,
      href,
      icon: hit.docType === 'guideline' ? '📚' : '🩺',
      score: normalizedScore,
    });
  }

  // --- 2. Clinical scores ---
  for (const def of ALL_SCORE_DEFS) {
    const s = scoreForResult(trimmed, def.nameKo, `${def.categoryKo} ${def.nameEn} ${def.description}`, [def.code, def.nameEn.toLowerCase()]);
    if (s > 0.2) {
      results.push({
        type: 'score',
        id: `score:${def.code}`,
        title: def.nameKo,
        subtitle: `${def.categoryKo} · ${def.nameEn}`,
        href: `/scores/${def.code}`,
        icon: '📊',
        score: s * 0.9, // slight penalty vs exact guideline hits
      });
    }
  }

  // --- 3. Formula calculators ---
  for (const def of ALL_CALC_DEFS) {
    const s = scoreForResult(trimmed, def.nameKo, `${def.categoryKo} ${def.nameEn} ${def.description}`, [def.code, def.nameEn.toLowerCase()]);
    if (s > 0.2) {
      results.push({
        type: 'calc',
        id: `calc:${def.code}`,
        title: def.nameKo,
        subtitle: `${def.categoryKo} · ${def.nameEn}`,
        href: `/calc/${def.code}`,
        icon: '🧮',
        score: s * 0.85,
      });
    }
  }

  // --- 4. User bookmarks ---
  const bookmarkMatches = useBookmarksStore.getState().search(trimmed).slice(0, 5);
  for (const bm of bookmarkMatches) {
    const s = scoreForResult(trimmed, bm.titleSnapshot ?? bm.targetId, bm.categorySnapshot ?? '');
    if (s > 0) {
      const hrefMap: Record<string, string> = {
        card: `/(tabs)/cards/${bm.targetId}`,
        score: `/scores/${bm.targetId}`,
        calc: `/calc/${bm.targetId}`,
        insurance: `/(tabs)/insurance/${bm.targetId}`,
        guideline: '/search',
        note: `/(tabs)/notes/${bm.targetId}`,
        checklist: `/(tabs)/notes/${bm.targetId}`,
      };
      results.push({
        type: 'bookmark',
        id: `bookmark:${bm.id}`,
        title: bm.titleSnapshot ?? bm.targetId,
        subtitle: `즐겨찾기 · ${bm.categorySnapshot ?? bm.targetType}`,
        href: hrefMap[bm.targetType] ?? '/bookmarks',
        icon: '⭐',
        score: Math.min(1, s * 0.8),
      });
    }
  }

  // --- 5. SR cards ---
  const allSrCards = Object.values(useSrCardsStore.getState().cards);
  for (const card of allSrCards) {
    const s = scoreForResult(trimmed, card.front, card.back ?? '');
    if (s > 0.3) {
      results.push({
        type: 'note',
        id: `sr:${card.id}`,
        title: card.front,
        subtitle: `SR 카드 · ${card.cardType}`,
        href: '/(tabs)/learn',
        icon: '🎓',
        score: s * 0.7,
      });
    }
  }

  // --- 6. Static shortcuts ---
  for (const shortcut of STATIC_SHORTCUTS) {
    const s = scoreForResult(trimmed, shortcut.title, shortcut.subtitle, shortcut.keywords);
    if (s > 0.3) {
      results.push({
        type: 'shortcut',
        id: shortcut.id,
        title: shortcut.title,
        subtitle: shortcut.subtitle,
        href: shortcut.href,
        icon: shortcut.icon,
        score: s * 0.6, // shortcuts are lower priority than content
      });
    }
  }

  // Deduplicate by id, keep highest score
  const seen = new Map<string, UniversalResult>();
  for (const r of results) {
    const existing = seen.get(r.id);
    if (!existing || r.score > existing.score) {
      seen.set(r.id, r);
    }
  }

  // Sort by score descending, cap at 12
  return Array.from(seen.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, 12);
}

// ---------------------------------------------------------------------------
// Re-export score/calc lists for tests
// ---------------------------------------------------------------------------

export { scoreResults, calcResults };
