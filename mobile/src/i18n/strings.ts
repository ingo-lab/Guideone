/**
 * Round 32 — central i18n strings.
 *
 * Phase 0 — 키 base 한국어, EN 보조. 모든 화면이 한 번에 번역되진 않고
 * 새 화면부터 점진적으로 i18n key 사용. 기존 hardcode 한국어 화면들은
 * 영어 사용자에게 한국어로 보이지만 의료 카피는 한글 우선이라 OK
 * (학회 가이드라인이 한국어이기에 자연스러움).
 *
 * 사용:
 *   import { t } from '@/i18n/strings';
 *   const lang = useSettingsStore(s => s.lang);
 *   <Text>{t(lang, 'home.search.placeholder')}</Text>
 */

import type { Lang } from '@/stores/settings';

type Dict = Record<string, { ko: string; en: string }>;

const STRINGS: Dict = {
  // Tab labels
  'tab.home': { ko: '홈', en: 'Home' },
  'tab.guidelines': { ko: '가이드라인', en: 'Guidelines' },
  'tab.notes': { ko: '메모', en: 'Notes' },
  'tab.community': { ko: '커뮤니티', en: 'Community' },
  'tab.explore': { ko: '발견', en: 'Discover' },
  'tab.profile': { ko: '내 정보', en: 'Profile' },
  'tab.learn': { ko: '학습', en: 'Learn' },

  // Home
  'home.greeting.morning': { ko: '오늘도 좋은 진료 되세요', en: 'Good morning' },
  'home.greeting.afternoon': { ko: '오후에도 화이팅이에요', en: 'Good afternoon' },
  'home.greeting.evening': { ko: '오늘 하루 수고 많으셨어요', en: 'Good evening' },
  'home.greeting.night': { ko: '당직 잘 보내고 계세요?', en: 'Working the night shift?' },
  'home.search.placeholder': { ko: '어떤 환자를 보고 계세요?', en: 'Search a clinical case…' },
  'home.section.quick': { ko: '빠른 진입', en: 'Quick access' },
  'home.section.continue': { ko: '어제 보던 카드', en: 'Continue reading' },
  'home.section.calc': { ko: '임상 계산기', en: 'Clinical calculators' },
  'home.section.peer': { ko: '이번 주 인턴이 많이 본', en: 'Trending this week' },
  'home.section.weekly': { ko: '이번 주 GuideOne', en: 'This week on GuideOne' },

  // Quick action labels
  'qa.search': { ko: '증상으로', en: 'Symptoms' },
  'qa.search.sub': { ko: '검색어 입력', en: 'Enter query' },
  'qa.insurance': { ko: '약 + 보험', en: 'Drugs + insurance' },
  'qa.calc': { ko: '점수·계산기', en: 'Scores·Calc' },
  'qa.prepare': { ko: '분과 준비', en: 'Rotation prep' },
  'qa.notes': { ko: '케이스 메모', en: 'Case notes' },
  'qa.community': { ko: '의국 노하우', en: 'Community' },
  'qa.research': { ko: '임상 연구', en: 'Research' },
  'qa.updates': { ko: '개정 알림', en: 'Updates' },
  'qa.learn': { ko: '학습 모드', en: 'Learn mode' },
  'qa.guidelines': { ko: '내 분과', en: 'My specialty' },

  // Profile
  'profile.demo': { ko: 'DEMO · 로컬 데이터', en: 'DEMO · Local data' },
  'profile.section.specialty': { ko: '내 분과 · 병원', en: 'My specialty · Hospital' },
  'profile.specialty': { ko: '관심 분과', en: 'Interest specialty' },
  'profile.hospital': { ko: '소속 병원 카테고리', en: 'Hospital category' },
  'profile.unset': { ko: '미설정', en: 'Not set' },
  'profile.section.app': { ko: '앱 설정', en: 'App settings' },
  'profile.lang': { ko: '언어', en: 'Language' },
  'profile.theme': { ko: '테마', en: 'Theme' },
  'profile.fontScale': { ko: '글자 크기', en: 'Font size' },

  // Disclaimer
  'disclaimer.short': {
    ko: '교육·참고용 · 진료 판단은 의료진의 책임입니다',
    en: 'Educational reference · clinical judgment remains with the clinician',
  },
};

export function t(lang: Lang, key: keyof typeof STRINGS | string): string {
  const entry = STRINGS[key];
  if (!entry) return key;
  return entry[lang] ?? entry.ko;
}
