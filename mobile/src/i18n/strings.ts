/**
 * Round 32 — central i18n strings.
 * Round 116 — expanded for EN coverage audit.
 *
 * Phase 0 — 키 base 한국어, EN 보조. 모든 화면이 한 번에 번역되진 않고
 * 새 화면부터 점진적으로 i18n key 사용. 기존 hardcode 한국어 화면들은
 * 영어 사용자에게 한국어로 보이지만 의료 카피는 한글 우선이라 OK
 * (학회 가이드라인이 한국어이기에 자연스러움).
 *
 * F250 — Action verbs forbidden in BOTH KO and EN:
 *   - KO: 처방, 권고, 시행, 투여, 처치
 *   - EN: prescribe, administer, "we recommend", "we suggest",
 *         "please take", "you should", diagnose
 *   These belong to a clinician, not the app. The app surfaces information
 *   only ("Educational reference", "Open guideline", "Continue reading"…).
 *   Test: __tests__/compliance/no-action-verbs.test.tsx
 *
 * 사용:
 *   import { t } from '@/i18n/strings';
 *   const lang = useSettingsStore(s => s.lang);
 *   <Text>{t(lang, 'home.search.placeholder')}</Text>
 */

import type { Lang } from '@/stores/settings';

type Dict = Record<string, { ko: string; en: string }>;

const STRINGS: Dict = {
  // ---------------------------------------------------------------
  // Tab labels
  // ---------------------------------------------------------------
  'tab.home': { ko: '홈', en: 'Home' },
  'tab.guidelines': { ko: '가이드라인', en: 'Guidelines' },
  'tab.notes': { ko: '메모', en: 'Notes' },
  'tab.community': { ko: '커뮤니티', en: 'Community' },
  'tab.explore': { ko: '발견', en: 'Discover' },
  'tab.profile': { ko: '내 정보', en: 'Profile' },
  'tab.learn': { ko: '학습', en: 'Learn' },
  'tab.cards': { ko: '카드', en: 'Cards' },
  'tab.insurance': { ko: '보험', en: 'Insurance' },

  // ---------------------------------------------------------------
  // Home
  // ---------------------------------------------------------------
  'home.greeting.morning': { ko: '오늘도 좋은 진료 되세요', en: 'Good morning' },
  'home.greeting.afternoon': { ko: '오후에도 화이팅이에요', en: 'Good afternoon' },
  'home.greeting.evening': { ko: '오늘 하루 수고 많으셨어요', en: 'Good evening' },
  'home.greeting.night': { ko: '당직 잘 보내고 계세요?', en: 'Working the night shift?' },
  'home.greeting.name': { ko: '안녕하세요, {name}님', en: 'Hello, {name}' },
  'home.search.placeholder': { ko: '어떤 환자를 보고 계세요?', en: 'Search a clinical case…' },
  'home.section.quick': { ko: '빠른 진입', en: 'Quick access' },
  'home.section.continue': { ko: '어제 보던 카드', en: 'Continue reading' },
  'home.section.calc': { ko: '임상 계산기', en: 'Clinical calculators' },
  'home.section.peer': { ko: '이번 주 인턴이 많이 본', en: 'Trending this week' },
  'home.section.weekly': { ko: '이번 주 GuideOne', en: 'This week on GuideOne' },
  'home.section.dailyCuration': { ko: '오늘의 5분 가이드라인', en: 'Today’s 5-min guideline' },
  'home.section.oncall': { ko: '오늘 당직', en: 'On call today' },
  'home.section.rounds': { ko: '회진 모드', en: 'Rounds mode' },
  'home.section.roundsFollowup': { ko: '회진 · 팔로업', en: 'Rounds · follow-up' },
  'home.cta.continue': { ko: '이어보기', en: 'Continue' },
  'home.cta.viewAll': { ko: '더보기', en: 'View all' },
  'home.cta.viewAllCount': { ko: '전체 {count}개', en: 'See all {count}' },
  'home.continue.duration': { ko: '3분 분량', en: '3 min read' },
  'home.continue.viewers': { ko: '{count}명이 봤어요', en: '{count} viewers' },
  'home.continue.reviewedAt': { ko: '검수 {date}', en: 'Reviewed {date}' },
  'home.stats.title': { ko: '이번 주 GuideOne', en: 'This week on GuideOne' },
  'home.stats.subtitle': { ko: '꾸준히 쓰고 계세요. 다음 주도 가요.', en: 'Nice streak. See you next week.' },
  'home.stats.searches': { ko: '검색', en: 'Searches' },
  'home.stats.bookmarks': { ko: '즐겨찾기', en: 'Bookmarks' },
  'home.stats.scoresRun': { ko: '점수 계산', en: 'Scores run' },
  'home.specialtyPinned': { ko: '내 분과에 맞춤 · {label}', en: 'Pinned for {label}' },

  // ---------------------------------------------------------------
  // Quick action labels
  // ---------------------------------------------------------------
  'qa.search': { ko: '증상으로', en: 'Symptoms' },
  'qa.search.sub': { ko: '검색어 입력', en: 'Enter query' },
  'qa.symptom': { ko: '증상으로 검색', en: 'Symptom search' },
  'qa.symptom.sub': { ko: '가이드라인 섹션', en: 'Section match' },
  'qa.insurance': { ko: '약 + 보험', en: 'Drugs + insurance' },
  'qa.calc': { ko: '점수·계산기', en: 'Scores · Calc' },
  'qa.prepare': { ko: '분과 준비', en: 'Rotation prep' },
  'qa.prepare.sub': { ko: '제안 모음', en: 'Suggestions' },
  'qa.notes': { ko: '케이스 메모', en: 'Case notes' },
  'qa.notes.sub': { ko: '내 환자 기록', en: 'Local journal' },
  'qa.community': { ko: '의국 노하우', en: 'Community' },
  'qa.community.sub': { ko: '병원별 팁', en: 'By hospital' },
  'qa.research': { ko: '임상 연구', en: 'Research' },
  'qa.updates': { ko: '개정 알림', en: 'Updates' },
  'qa.updates.sub': { ko: '학회별 변경', en: 'Society updates' },
  'qa.learn': { ko: '학습 모드', en: 'Learn mode' },
  'qa.guidelines': { ko: '내 분과', en: 'My specialty' },
  'qa.guidelines.sub': { ko: '관련 가이드', en: 'Related' },

  // ---------------------------------------------------------------
  // Common UI
  // ---------------------------------------------------------------
  'common.back': { ko: '뒤로', en: 'Back' },
  'common.close': { ko: '닫기', en: 'Close' },
  'common.save': { ko: '저장', en: 'Save' },
  'common.cancel': { ko: '취소', en: 'Cancel' },
  'common.delete': { ko: '삭제', en: 'Delete' },
  'common.edit': { ko: '편집', en: 'Edit' },
  'common.loading': { ko: '불러오는 중…', en: 'Loading…' },
  'common.errorGeneric': { ko: '잠시 후 다시 시도해주세요', en: 'Please try again later' },
  'common.retry': { ko: '다시 시도', en: 'Retry' },
  'common.ok': { ko: '확인', en: 'OK' },
  'common.notSet': { ko: '미설정', en: 'Not set' },
  'common.none': { ko: '없음', en: 'None' },
  'common.on': { ko: '켜짐', en: 'On' },
  'common.off': { ko: '꺼짐', en: 'Off' },
  'common.activate': { ko: '활성', en: 'Activate' },

  // ---------------------------------------------------------------
  // A11y common
  // ---------------------------------------------------------------
  'a11y.back': { ko: '뒤로 가기', en: 'Go back' },
  'a11y.close': { ko: '닫기', en: 'Close' },
  'a11y.notifications': { ko: '개정 알림', en: 'Update notifications' },

  // ---------------------------------------------------------------
  // Search
  // ---------------------------------------------------------------
  'search.placeholder': { ko: '검색어를 입력해주세요', en: 'Enter a search term' },
  'search.placeholderGuidelines': { ko: '가이드라인 / 학회 / 키워드 / ICD-10 검색', en: 'Search guidelines / society / keyword / ICD-10' },
  'search.placeholderCards': { ko: '카드 / 권고 / 약 / 점수 검색', en: 'Search cards / drugs / scores' },
  'search.placeholderBookmarks': { ko: '즐겨찾기 검색…', en: 'Search bookmarks…' },
  'search.aiToggle': { ko: 'AI 검색', en: 'AI search' },
  'search.aiRun': { ko: '검색', en: 'Search' },
  'search.recent': { ko: '최근 검색', en: 'Recent' },
  'search.suggestions': { ko: '추천 검색어', en: 'Suggestions' },
  'search.clearAll': { ko: '모두 지우기', en: 'Clear all' },
  'search.noResults': { ko: '검색 결과 없음', en: 'No results' },
  'search.noResultsHint': { ko: '다른 키워드로 시도해보세요', en: 'Try different keywords' },
  'search.opening': { ko: '학회 사이트로 이동', en: 'Open society site' },
  'search.unifiedHeader': { ko: '통합 검색', en: 'All results' },
  'search.aiResults': { ko: 'AI 검색 결과', en: 'AI results' },
  'search.guidelineHeader': { ko: '가이드라인 — 학회 원문 링크', en: 'Guidelines — official society links' },
  'search.cardsHeader': { ko: '임상 카드 · 보험', en: 'Clinical cards · insurance' },

  // ---------------------------------------------------------------
  // Auth
  // ---------------------------------------------------------------
  'auth.demoBadge': { ko: 'DEMO 모드', en: 'DEMO mode' },
  'auth.demoBody': {
    ko: '실제 인증은 시험 후 Supabase 연결 시 활성. 지금은 데모 사용자가 즉시 로그인됩니다.',
    en: 'Real auth ships post-exam (Supabase). Demo mode signs you in instantly.',
  },
  'auth.heroTitle': { ko: 'GuideOne 에\n오신 것을 환영해요', en: 'Welcome to\nGuideOne' },
  'auth.heroSubtitle': {
    ko: '가이드라인·약·점수를 한 곳에서. 본과생부터 전공의까지.',
    en: 'Guidelines, drug references, and scores in one place — for students through residents.',
  },
  'auth.kakao': { ko: '카카오로 시작', en: 'Continue with KakaoTalk' },
  'auth.apple': { ko: 'Apple 로 시작', en: 'Continue with Apple' },
  'auth.email': { ko: '이메일로 시작', en: 'Continue with email' },
  'auth.or': { ko: '또는', en: 'or' },
  'auth.finePrint': {
    ko: '가입은 Privacy Policy + Terms + 의료 면책 동의로 간주됩니다.\n14세 미만은 가입할 수 없어요 (PIPA).',
    en: 'Sign-up implies acceptance of Privacy, Terms, and the medical disclaimer.\nUnder-14 cannot register (PIPA).',
  },

  // ---------------------------------------------------------------
  // Splash / boot
  // ---------------------------------------------------------------
  'splash.tagline': { ko: '한국 임상 가이드라인 · 점수 · 보험', en: 'Korean clinical guidelines · scores · insurance' },
  'splash.waiting': { ko: '잠시만 기다려주세요…', en: 'Just a moment…' },

  // ---------------------------------------------------------------
  // Profile / settings
  // ---------------------------------------------------------------
  'profile.demo': { ko: 'DEMO · 로컬 데이터', en: 'DEMO · Local data' },
  'profile.greetingSuffix': { ko: '님', en: '' }, // appended in KO only
  'profile.section.account': { ko: '계정', en: 'Account' },
  'profile.section.specialty': { ko: '내 분과 · 병원', en: 'My specialty · Hospital' },
  'profile.section.appSettings': { ko: '앱 설정', en: 'App settings' },
  'profile.section.content': { ko: '콘텐츠', en: 'Content' },
  'profile.section.alerts': { ko: '알림', en: 'Notifications' },
  'profile.section.security': { ko: '보안', en: 'Security' },
  'profile.section.labs': { ko: '실험실 (베타)', en: 'Labs (beta)' },
  'profile.section.legal': { ko: '약관 · 면책', en: 'Legal · Disclaimer' },
  'profile.section.dangerZone': { ko: '위험 영역', en: 'Danger zone' },
  'profile.specialty': { ko: '관심 분과', en: 'Interest specialty' },
  'profile.hospital': { ko: '소속 병원 카테고리', en: 'Hospital category' },
  'profile.lang': { ko: '언어', en: 'Language' },
  'profile.theme': { ko: '테마', en: 'Theme' },
  'profile.fontScale': { ko: '글자 크기', en: 'Font size' },
  'profile.unset': { ko: '미설정', en: 'Not set' },
  'profile.cumulativeStats': { ko: '누적 활동', en: 'Lifetime activity' },
  'profile.cumulativeSubtitle': { ko: '지금까지 이만큼 봤어요', en: 'What you’ve covered so far' },
  'profile.statSearches': { ko: '검색', en: 'Searches' },
  'profile.statCards': { ko: '카드 열람', en: 'Cards opened' },
  'profile.statBookmarks': { ko: '즐겨찾기', en: 'Bookmarks' },
  'profile.signOut': { ko: '로그아웃', en: 'Sign out' },
  'profile.signOutConfirm': { ko: '데모 사용자에서 로그아웃할까요?', en: 'Sign out of the demo user?' },
  'profile.deleteAccount': { ko: '계정 탈퇴 (PIPA)', en: 'Delete account (PIPA)' },
  'profile.signIn': { ko: '로그인 · 회원가입', en: 'Sign in · sign up' },
  'profile.accountInfo': { ko: '계정 정보', en: 'Account info' },
  'profile.demoMode': { ko: '데모 모드', en: 'Demo mode' },
  'profile.demoNote': { ko: '지금은 로컬 데모 — Supabase 연결은 시험 후.', en: 'Local demo for now — Supabase ships post-exam.' },
  'profile.appSettingsHint': { ko: '각 항목 탭 → 옵션 선택 화면 (Round 33).', en: 'Tap a row to open its options.' },
  'profile.specialtyHint': {
    ko: '설정 시 가이드라인 / 커뮤니티 화면에 내 분과 · 병원 노트가 우선 노출됩니다.',
    en: 'Once set, your specialty and hospital notes float to the top.',
  },
  'profile.checklist': { ko: '재진 체크리스트', en: 'Follow-up checklist' },
  'profile.checklistValue': { ko: '5개 만성질환', en: '5 chronic conditions' },
  'profile.viewAllGuidelines': { ko: '전체 가이드라인 보기', en: 'View all guidelines' },
  'profile.bookmarks': { ko: '즐겨찾기', en: 'Bookmarks' },
  'profile.readLater': { ko: '나중에 보기', en: 'Read later' },
  'profile.searchHistory': { ko: '검색 history', en: 'Search history' },
  'profile.dataExport': { ko: '데이터 내보내기 (PIPA)', en: 'Export my data (PIPA)' },
  'profile.alertsLabel': { ko: '가이드라인 개정 알림', en: 'Guideline update alerts' },
  'profile.alertsValueOff': { ko: '끔', en: 'Off' },
  'profile.alertsValueUnread': { ko: '{count}건 새 글', en: '{count} unread' },
  'profile.alertsValueSubs': { ko: '{count}개 구독', en: '{count} subscriptions' },
  'profile.alertsHint': {
    ko: '구독한 가이드라인 개정 시 알림 — 가이드라인 detail 화면에서 구독 가능.',
    en: 'Subscribe to a guideline from its detail screen to get update alerts.',
  },
  'profile.autolock': { ko: '자동 잠금', en: 'Auto-lock' },
  'profile.autolockValue': { ko: '설정', en: 'Configure' },
  'profile.pinBio': { ko: 'PIN + 생체인증', en: 'PIN + biometrics' },
  'profile.emrVision': { ko: 'EMR Vision (촬영 → 분석)', en: 'EMR Vision (capture → analyze)' },
  'profile.aiSummary': { ko: 'AI 요약 (Pattern E)', en: 'AI summary (Pattern E)' },
  'profile.apiKey': { ko: 'Claude API 키', en: 'Claude API key' },
  'profile.labsHint': {
    ko: '옵트인 베타 · PHI는 디바이스에서만 마스킹 후 처리됩니다. AI 요약은 본문 텍스트만 Claude API 로 전송 (PHI 없음).',
    en: 'Opt-in beta. PHI is masked on-device only. AI summary sends body text only to the Claude API (no PHI).',
  },
  'profile.legalDisclaimer': { ko: '의료 면책', en: 'Medical disclaimer' },
  'profile.versionRelease': { ko: 'Phase 0 · 시험 후 v1 출시 예정', en: 'Phase 0 · v1 ships post-exam' },
  'profile.changelog': { ko: '변경 내역', en: 'Changelog' },
  'profile.sourceCode': { ko: '소스 코드', en: 'Source code' },
  'profile.sendFeedback': { ko: '피드백 보내기', en: 'Send feedback' },
  'profile.comingSoon': { ko: '시험 후 활성됩니다.', en: 'Ships post-exam.' },
  'profile.comingSoonPhase1': { ko: '시험 후 활성됩니다 (Phase 1).', en: 'Ships post-exam (Phase 1).' },

  // ---------------------------------------------------------------
  // Rounds (handoff/회진)
  // ---------------------------------------------------------------
  'rounds.start.title': { ko: '회진 시작', en: 'Start rounds' },
  'rounds.cta.startNow': { ko: '바로 시작', en: 'Start now' },
  'rounds.cta.starting': { ko: '시작 중…', en: 'Starting…' },
  'rounds.cta.startWithCount': { ko: '회진 시작 ({count}명)', en: 'Start rounds ({count})' },
  'rounds.cta.addToList': { ko: '목록에 추가', en: 'Add to list' },
  'rounds.cta.endSession': { ko: '회진 종료', en: 'End rounds' },
  'rounds.section.addPatient': { ko: '환자 추가 (선택)', en: 'Add patient (optional)' },
  'rounds.section.added': { ko: '추가된 환자 {count}명', en: '{count} patients added' },
  'rounds.input.aliasLabel': { ko: '침대 번호 · 별칭 (이름 입력 금지)', en: 'Bed number · alias (no real names)' },
  'rounds.input.diagnosis': { ko: '진단', en: 'Diagnosis' },
  'rounds.diagnosis.unset': { ko: '진단 미설정', en: 'No diagnosis' },
  'rounds.phi.warning': { ko: '입력에 개인정보가 포함되어 추가할 수 없습니다', en: 'Input contains PHI and was not added' },

  // ---------------------------------------------------------------
  // Disclaimer
  // ---------------------------------------------------------------
  'disclaimer.short': {
    ko: '교육·참고용 · 진료 판단은 의료진의 책임입니다',
    en: 'Educational reference · clinical judgment remains with the clinician',
  },
  'disclaimer.cardFooter': {
    ko: '본 정보는 학회 가이드라인 인용·요약이며, 교육·참고용입니다. 진료 판단은 의료진의 책임입니다.',
    en: 'This card cites and summarizes society guidelines for educational use. All clinical decisions remain the clinician’s responsibility.',
  },
  'disclaimer.scoreFooter': {
    ko: '교육·참고용. 진료 판단은 의료진 책임.',
    en: 'Educational reference only — clinical judgment remains with the clinician.',
  },
};

export function t(lang: Lang, key: keyof typeof STRINGS | string): string {
  const entry = STRINGS[key];
  if (!entry) return key;
  return entry[lang] ?? entry.ko;
}

/**
 * Internal — exported for the i18n coverage compliance test only.
 * Don't use in app code; use `t(lang, key)` instead.
 */
export const __STRINGS_FOR_TEST = STRINGS;
