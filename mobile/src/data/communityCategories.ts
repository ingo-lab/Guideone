/**
 * 커뮤니티 카테고리 확장 — Round 44+.
 *
 * 기존: 의국 노하우 / 자유 게시판
 * 추가: 사례 공유 (이미지) / 퀴즈·학습 / 취업·시험 / 익명 고민
 *
 * Phase 0: device-local only.
 * Phase 1: Supabase moderator label, hot-topic algorithm.
 */

export type PostCategory =
  | 'note'       // 의국 노하우 (기존)
  | 'board'      // 자유 게시판 (기존)
  | 'case'       // 사례 공유 (이미지 위주, 신규)
  | 'quiz'       // 퀴즈 / 학습 자료 (신규)
  | 'career'     // 취업 · 시험 (신규)
  | 'anonymous'; // 익명 고민 (신규)

export interface CategoryMeta {
  id: PostCategory;
  labelKo: string;
  emoji: string;
  badgeColor: string;   // NativeWind bg class
  textColor: string;    // NativeWind text class
  borderColor: string;  // NativeWind border class
  desc: string;
  allowsImages: boolean;
}

export const CATEGORY_META: Record<PostCategory, CategoryMeta> = {
  note: {
    id: 'note',
    labelKo: '의국 노하우',
    emoji: '💡',
    badgeColor: 'bg-amber-50',
    textColor: 'text-amber-700',
    borderColor: 'border-amber-200',
    desc: '카드·가이드라인 연관 임상 팁',
    allowsImages: false,
  },
  board: {
    id: 'board',
    labelKo: '자유 게시판',
    emoji: '📝',
    badgeColor: 'bg-slate-50',
    textColor: 'text-slate-700',
    borderColor: 'border-slate-200',
    desc: '제목 + 본문 자유 게시 (에브리타임 식)',
    allowsImages: true,
  },
  case: {
    id: 'case',
    labelKo: '사례 공유',
    emoji: '🔬',
    badgeColor: 'bg-blue-50',
    textColor: 'text-blue-700',
    borderColor: 'border-blue-200',
    desc: '이미지 포함 임상 사례 (익명화 필수)',
    allowsImages: true,
  },
  quiz: {
    id: 'quiz',
    labelKo: '퀴즈·학습',
    emoji: '🧠',
    badgeColor: 'bg-violet-50',
    textColor: 'text-violet-700',
    borderColor: 'border-violet-200',
    desc: '임상 퀴즈 / 학습 자료 공유',
    allowsImages: true,
  },
  career: {
    id: 'career',
    labelKo: '취업·시험',
    emoji: '📋',
    badgeColor: 'bg-emerald-50',
    textColor: 'text-emerald-700',
    borderColor: 'border-emerald-200',
    desc: '전공의 모집 / 전문의 시험 / 취업 후기',
    allowsImages: false,
  },
  anonymous: {
    id: 'anonymous',
    labelKo: '익명 고민',
    emoji: '🤫',
    badgeColor: 'bg-rose-50',
    textColor: 'text-rose-700',
    borderColor: 'border-rose-200',
    desc: '고민 털어놓기 — 비밀 보장',
    allowsImages: false,
  },
};

export const ALL_CATEGORIES: PostCategory[] = [
  'note',
  'board',
  'case',
  'quiz',
  'career',
  'anonymous',
];

/** Categories that support image-grid gallery view */
export const IMAGE_CATEGORIES: PostCategory[] = ['case', 'board', 'quiz'];
