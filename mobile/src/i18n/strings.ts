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
  'tab.notes': { ko: '케이스 기록', en: 'Case records' },
  'tab.community': { ko: '커뮤니티', en: 'Community' },
  'tab.explore': { ko: '발견', en: 'Discover' },
  'tab.profile': { ko: '내 정보', en: 'Profile' },
  'tab.learn': { ko: '학습', en: 'Learn' },
  'tab.cards': { ko: '카드', en: 'Cards' },
  'tab.insurance': { ko: '보험', en: 'Insurance' },
  'tab.rounds': { ko: '회진', en: 'Rounds' },
  // R173 — per-segment tab manifest (연구자/펠로우/교수/개원의)
  'tab.research': { ko: '연구', en: 'Research' },
  'tab.teach': { ko: '교육', en: 'Teaching' },
  'tab.opd': { ko: '외래', en: 'OPD' },
  'tab.notes.student': { ko: '학습', en: 'Study' },

  // ---------------------------------------------------------------
  // Home
  // ---------------------------------------------------------------
  'home.greeting.morning': { ko: '오늘도 좋은 진료 되세요', en: 'Good morning' },
  'home.greeting.afternoon': { ko: '오후에도 화이팅이에요', en: 'Good afternoon' },
  'home.greeting.evening': { ko: '오늘 하루 수고 많으셨어요', en: 'Good evening' },
  'home.greeting.night': { ko: '당직 잘 보내고 계세요?', en: 'Working the night shift?' },
  'home.greeting.name': { ko: '안녕하세요, {name}님', en: 'Hello, {name}' },
  // Round 128 — S-3 fix. Symmetric salute used by (tabs)/index.tsx top
  // greeting line. KO retains the 님 honorific; EN omits it. Use double-curly
  // {{name}} placeholder + manual `.replace('{{name}}', name)` since `t()`
  // does not interpolate.
  'home.greeting.salute': { ko: '안녕하세요, {{name}}님', en: 'Hello, {{name}}' },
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

  // Round 128 — search screen wiring (BUGS Top 50 #21–30, 34, 38)
  'search.aiToggleA11y': { ko: 'AI 검색 켜기/끄기', en: 'Toggle AI search' },
  'search.aiRunA11y': { ko: 'AI 검색 실행', en: 'Run AI search' },
  'search.aiAnalyze': { ko: 'Claude가 임상 시나리오를 분석합니다', en: 'Claude analyzes the clinical scenario' },
  'search.dataLoading': { ko: '데이터 로딩 중…', en: 'Loading data…' },
  'search.synonymHint': {
    ko: "한국어 ↔ 영어 동의어 자동 확장 — 'MI' 검색하면 '심근경색' / 'STEMI' 도 매칭됩니다.",
    en: "Korean ↔ English synonyms expand automatically — searching 'MI' also matches '심근경색' / 'STEMI'.",
  },
  'search.suggestionA11y': { ko: '{q} 검색', en: 'Search for {q}' },
  'search.filter.guideline': { ko: '가이드라인', en: 'Guidelines' },
  'search.filter.score': { ko: '점수', en: 'Scores' },
  'search.filter.insurance': { ko: '보험', en: 'Insurance' },
  'search.filter.drug': { ko: '약물', en: 'Drugs' },
  'search.filter.learning': { ko: '학습', en: 'Learning' },

  // ---------------------------------------------------------------
  // Cards tab (Round 128 — BUGS Top 50 #31, 32)
  // ---------------------------------------------------------------
  'cards.heroEyebrow': { ko: '임상 카드', en: 'Clinical cards' },
  'cards.heroTitle': { ko: '가이드라인 카드 {count}개', en: '{count} guideline cards' },
  'cards.heroSubtitleEmpty': { ko: '가이드라인 별로 정리된 임상 카드', en: 'Cards organized by guideline' },
  'cards.heroSubtitle': {
    ko: '{count}개 가이드라인 · STEMI / 패혈증 / CAP / 당뇨 / 고혈압 / AF / PE / COPD / 뇌졸중',
    en: '{count} guidelines · STEMI / Sepsis / CAP / DM / HTN / AF / PE / COPD / Stroke',
  },
  'cards.searchPlaceholder': { ko: '카드 / 권고 / 약 / 점수 검색', en: 'Search cards / drugs / scores' },
  'cards.searchA11y': { ko: '카드 검색', en: 'Search cards' },
  'cards.loading': { ko: '불러오는 중…', en: 'Loading…' },
  'cards.errorTitle': { ko: '불러오지 못함', en: 'Unable to load' },
  'cards.errorBody': { ko: 'Backend 응답 없음.', en: 'Backend not responding.' },
  'cards.cardType.diagnosis': { ko: '진단', en: 'Diagnosis' },
  'cards.cardType.treatment': { ko: '치료', en: 'Treatment' },
  'cards.cardType.drug': { ko: '약', en: 'Drug' },
  'cards.cardType.caution': { ko: '주의', en: 'Caution' },

  // ---------------------------------------------------------------
  // Guidelines tab (Round 128 — BUGS Top 50 #34)
  // ---------------------------------------------------------------
  'guidelines.searchPlaceholder': { ko: '가이드라인 / 학회 / 키워드 / ICD-10 검색', en: 'Search guidelines / society / keyword / ICD-10' },

  // ---------------------------------------------------------------
  // Auth
  // ---------------------------------------------------------------
  // R194 UX audit: legacy DEMO badge — only shown when EXPO_PUBLIC_DEMO_MODE=true
  // (build-time flag, disabled in production since R189). Copy below explains the
  // demo posture for the rare developer build that still uses demo mode.
  'auth.demoBadge': { ko: 'DEMO 모드', en: 'DEMO mode' },
  'auth.demoBody': {
    ko: '데모 빌드입니다. 실제 인증·동기화는 일반 빌드에서 활성화됩니다.',
    en: 'Demo build. Real authentication and sync are enabled in standard builds.',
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

  // Auth screen — tab/form labels (Phase 0 local auth)
  'auth.tabSignIn': { ko: '로그인', en: 'Sign in' },
  'auth.tabSignUp': { ko: '회원가입', en: 'Sign up' },
  'auth.emailLabel': { ko: '이메일', en: 'Email' },
  'auth.emailPlaceholder': { ko: 'your@email.com', en: 'your@email.com' },
  'auth.displayNameLabel': { ko: '닉네임', en: 'Display name' },
  'auth.displayNamePlaceholder': { ko: '최대 20자', en: 'Up to 20 chars' },
  'auth.segmentLabel': { ko: '직종 / 연차', en: 'Role' },
  'auth.signInCta': { ko: '계속하기', en: 'Continue' },
  'auth.signUpCta': { ko: '가입 완료', en: 'Create account' },
  'auth.guestCta': { ko: '둘러보기 (로그인 없이)', en: 'Browse as guest' },
  'auth.signInLoading': { ko: '확인 중…', en: 'Checking…' },
  'auth.signUpLoading': { ko: '가입 중…', en: 'Creating account…' },
  'auth.signInNotFound': { ko: '등록되지 않은 이메일입니다. 회원가입해주세요.', en: 'Email not found. Please sign up.' },
  'auth.signUpSuccess': { ko: '가입됐어요! 환영합니다.', en: 'Account created. Welcome!' },
  'auth.signInSuccess': { ko: '로그인됐어요.', en: 'Signed in.' },
  'auth.errorEmailEmpty': { ko: '이메일을 입력해주세요.', en: 'Email is required.' },
  'auth.errorEmailInvalid': { ko: '올바른 이메일 형식으로 입력해주세요.', en: 'Enter a valid email.' },
  'auth.errorNameEmpty': { ko: '닉네임을 입력해주세요.', en: 'Display name is required.' },
  'auth.errorNameTooLong': { ko: '닉네임은 20자 이하로 입력해주세요.', en: 'Display name must be 20 chars or fewer.' },

  // ── Round 198 — Supabase resilience copy ─────────────────────────────────
  // All keys below are informational (F250). No action verbs.
  'auth.networkDown': {
    ko: '인증 서버 응답이 잠시 느려요. 잠시 후 다시 시도하거나, 둘러보기로 먼저 살펴봐 주세요.',
    en: 'Authentication server is slow right now. You can try again later, or browse as a guest in the meantime.',
  },
  'auth.guestFallbackCta': {
    ko: '둘러보기 (게스트) 로 시작',
    en: 'Browse as guest',
  },
  'auth.guestFallbackHint': {
    ko: '게스트 모드에서도 가이드라인·계산기 같은 참고 기능은 그대로예요. 로그인은 나중에 프로필에서 이어가실 수 있어요.',
    en: 'Guest mode keeps reference features like guidelines and calculators available. You can sign in later from the profile screen.',
  },
  'auth.reloginHint': {
    ko: '오랜만에 오셨네요. 보안을 위해 다시 한번 로그인 부탁드려요.',
    en: 'It has been a while. For security, signing in again is required.',
  },
  'auth.magicLinkNotReceived': {
    ko: '이메일이 안 보이면 스팸함도 한번 확인해 주세요. 24시간 안에 안 도착하면 새 링크를 요청해 주세요.',
    en: 'If the email is missing, please check the spam folder. After 24 hours, a fresh link can be requested.',
  },
  'auth.linkExpiredHint': {
    ko: '인증 링크는 24시간만 유효해요. 새 링크는 로그인 화면에서 요청할 수 있어요.',
    en: 'Verification links are valid for 24 hours. A new link can be requested from the sign-in screen.',
  },

  // Profile edit screen
  'profileEdit.title': { ko: '프로필 편집', en: 'Edit profile' },
  'profileEdit.displayName': { ko: '닉네임', en: 'Display name' },
  'profileEdit.displayNameHint': { ko: '최대 20자 · 앱 내 표시 이름', en: 'Up to 20 chars · shown in app' },
  'profileEdit.emailLabel': { ko: '이메일', en: 'Email' },
  'profileEdit.emailDisabled': { ko: '이메일 변경은 Phase 1 에서 가능해요', en: 'Email change available in Phase 1' },
  'profileEdit.segmentLabel': { ko: '직종 / 연차', en: 'Role' },
  'profileEdit.saveCta': { ko: '저장', en: 'Save' },
  'profileEdit.saved': { ko: '저장됐어요', en: 'Saved' },
  'profileEdit.errorNameEmpty': { ko: '닉네임을 입력해주세요.', en: 'Display name is required.' },
  'profileEdit.errorNameTooLong': { ko: '닉네임은 20자 이하로 입력해주세요.', en: 'Display name must be 20 chars or fewer.' },

  // Account email screen (stub)
  'accountEmail.title': { ko: '이메일 변경', en: 'Change email' },
  'accountEmail.body': { ko: '이메일 변경은 Phase 1 출시 시 사용 가능해요.', en: 'Email change is available starting Phase 1.' },
  'accountEmail.contactSupport': { ko: '지원에 문의하기', en: 'Contact support' },

  // Delete account flow
  'deleteAccount.title': { ko: '계정 탈퇴', en: 'Delete account' },
  'deleteAccount.confirmTitle': { ko: '정말 탈퇴할까요?', en: 'Delete your account?' },
  'deleteAccount.pipaNote': {
    ko: 'PIPA §39 — 탈퇴 후 30일간 데이터 복구 가능. 30일 이후 완전 삭제됩니다.',
    en: 'PIPA §39 — data recoverable for 30 days post-deletion. Permanently erased after 30 days.',
  },
  'deleteAccount.dataWillBeDeleted': {
    ko: '삭제될 데이터',
    en: 'Data that will be deleted',
  },
  'deleteAccount.typeToConfirm': { ko: '"삭제" 를 입력하면 탈퇴가 완료됩니다.', en: 'Type "삭제" to confirm.' },
  'deleteAccount.typeHint': { ko: '"삭제" 입력', en: 'Type "삭제"' },
  'deleteAccount.ctaLabel': { ko: '계정 탈퇴', en: 'Delete account' },
  'deleteAccount.ctaLoading': { ko: '탈퇴 중…', en: 'Deleting…' },
  'deleteAccount.cancel': { ko: '취소', en: 'Cancel' },
  'deleteAccount.done': { ko: '탈퇴가 완료됐어요.', en: 'Account deleted.' },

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
  // R194 UX audit: post-R190 corrections. Supabase is now wired in production,
  // and internal "Round 33" naming should never leak into user-facing copy.
  'profile.demoMode': { ko: '게스트', en: 'Guest' },
  'profile.demoNote': { ko: '로그인 또는 게스트로 계속할 수 있어요.', en: 'Sign in or continue as guest.' },
  'profile.appSettingsHint': { ko: '각 항목을 탭하면 옵션 화면이 열려요.', en: 'Tap a row to open its options.' },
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

  // Round 128 — additional profile screen keys (S-3 follow-up + BUGS Top 50).
  // Greetings & dialogs
  'profile.signOutTitle': { ko: '로그아웃', en: 'Sign out' },
  'profile.signOutCancel': { ko: '취소', en: 'Cancel' },
  'profile.deleteAccountTitle': { ko: '계정 탈퇴', en: 'Delete account' },
  'profile.alertsValueAllOff': { ko: '끔', en: 'Off' },
  'profile.bookmarksAllNone': { ko: '없음', en: 'None' },
  'profile.bookmarksCount': { ko: '{count}개', en: '{count} items' },
  'profile.legalPrivacy': { ko: 'Privacy Policy', en: 'Privacy Policy' },
  'profile.legalTerms': { ko: 'Terms of Service', en: 'Terms of Service' },
  'profile.dangerZoneAccountDelete': { ko: '계정 탈퇴 (PIPA)', en: 'Delete account (PIPA)' },
  'profile.appName': { ko: 'GuideOne · v0.1.0', en: 'GuideOne · v0.1.0' },
  'profile.emrVisionTitle': { ko: 'EMR Vision 베타 활성', en: 'EMR Vision beta — activate' },
  'profile.emrVisionBody': {
    ko: '사진은 디바이스에서 마스킹된 뒤에만 분석에 사용되며 저장 / 업로드되지 않습니다. 활성화하시겠습니까?',
    en: 'Photos are masked on-device before analysis, never stored or uploaded. Activate?',
  },
  'profile.pinAlertTitle': { ko: 'PIN 인증', en: 'PIN authentication' },

  // Segment labels (used by profile + onboarding)
  'segment.student': { ko: '본과생', en: 'Medical student' },
  'segment.intern': { ko: '인턴', en: 'Intern (PGY-1)' },
  'segment.r1': { ko: 'R1 전공의', en: 'R1 resident' },
  'segment.r2': { ko: 'R2 전공의', en: 'R2 resident' },
  'segment.r3': { ko: 'R3 전공의', en: 'R3 resident' },
  'segment.r4': { ko: 'R4 전공의', en: 'R4 resident' },
  'segment.fellow': { ko: 'Fellow', en: 'Fellow' },
  'segment.attending': { ko: '전문의/교수', en: 'Attending / Faculty' },
  'segment.researcher': { ko: '연구자', en: 'Researcher' },
  'segment.private': { ko: '개원의', en: 'Private practitioner' },

  // Theme labels
  'theme.light': { ko: '라이트', en: 'Light' },
  'theme.dark': { ko: '다크', en: 'Dark' },
  'theme.system': { ko: '시스템 따라가기', en: 'System' },

  // Language labels
  'lang.korean': { ko: '한국어', en: 'Korean' },
  'lang.english': { ko: 'English', en: 'English' },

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
  // Cache / fallback badges (Round 127 friction #1 fix)
  // Replaces all "오프라인" copy with "캐시" so the badge is
  // informational rather than alarming to KMLE students and interns.
  // The API contract field source:'fallback' is unchanged — this is
  // display-only copy.
  // ---------------------------------------------------------------
  'cache.response': { ko: '캐시 응답', en: 'Cached' },
  'cache.questions': { ko: '캐시 문제', en: 'Cached questions' },
  'cache.results': { ko: '캐시 결과', en: 'Cached results' },
  'cache.catalog_count': { ko: '캐시된 카탈로그 · {{count}}건', en: 'Cached catalog · {{count}} entries' },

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

  // ---------------------------------------------------------------
  // Personal Library (F011) — Round 191
  // F250: no action verbs. 교육·참고용 only.
  // ---------------------------------------------------------------
  'library.title': { ko: '내 라이브러리', en: 'My Library' },
  'library.emptyTitle': { ko: '라이브러리가 비어있어요', en: 'Library is empty' },
  'library.emptyBody': {
    ko: '학회에서 받은 PDF 를 추가해서 시작해보세요.',
    en: 'Add PDFs you obtained from medical societies to get started.',
  },
  'library.emptyChecklistLink': { ko: '다운로드 체크리스트 보기', en: 'View download checklist' },
  'library.addFab': { ko: '+ PDF 추가', en: '+ Add PDF' },
  'library.entryCount': { ko: '{count}개', en: '{count} files' },
  'library.sizeTotal': { ko: '총 {size}', en: 'Total {size}' },
  'library.matchLabel.exact': { ko: '자동 매칭', en: 'Auto-matched' },
  'library.matchLabel.fuzzy': { ko: '유사 매칭', en: 'Fuzzy-matched' },
  'library.matchLabel.manual': { ko: '직접 선택', en: 'Manually linked' },
  'library.matchLabel.unmatched': { ko: '미연결', en: 'Unlinked' },

  // Add flow
  'library.add.title': { ko: 'PDF 추가', en: 'Add PDF' },
  'library.add.pickButton': { ko: 'PDF 파일 선택', en: 'Select PDF' },
  'library.add.matchHeading': { ko: '가이드라인 연결', en: 'Link to guideline' },
  'library.add.matchSubtitle': {
    ko: '이 PDF 와 가장 가까운 가이드라인을 선택해주세요.',
    en: 'Select the closest matching guideline for this PDF.',
  },
  'library.add.noMatch': { ko: '일치하는 항목 없음', en: 'No match found' },
  'library.add.searchManual': { ko: '직접 검색', en: 'Search manually' },
  'library.add.skipMatch': { ko: '건너뛰기', en: 'Skip' },
  'library.add.confirm': { ko: '추가하기', en: 'Add to library' },
  'library.add.adding': { ko: '추가 중…', en: 'Adding…' },
  'library.add.successToast': { ko: '라이브러리에 추가됐습니다', en: 'Added to library' },
  'library.add.errorToast': { ko: 'PDF 추가 중 문제가 생겼습니다', en: 'Could not add PDF' },

  // Viewer
  'library.viewer.openError': { ko: 'PDF 를 열 수 없습니다', en: 'Cannot open PDF' },
  'library.viewer.easRequired': {
    ko: 'PDF 뷰어는 EAS Build 에서 사용 가능합니다.',
    en: 'The PDF viewer is available in EAS Build.',
  },
  'library.viewer.changeMatch': { ko: '매칭 변경', en: 'Change match' },
  'library.viewer.removeEntry': { ko: '라이브러리에서 제거', en: 'Remove from library' },
  'library.viewer.removeConfirmTitle': { ko: '라이브러리에서 제거', en: 'Remove from library' },
  'library.viewer.removeConfirmBody': {
    ko: '이 PDF 가 라이브러리에서 제거됩니다. 기기에서 삭제되어요.',
    en: 'This PDF will be removed from your library and deleted from your device.',
  },

  // Profile row
  'library.profileRow': { ko: '내 PDF 라이브러리 ({count}개)', en: 'My PDF Library ({count} files)' },

  // Molecule link row
  'library.linkRow.openPdf': { ko: '내 PDF 열기', en: 'Open my PDF' },
  'library.linkRow.addPdf': { ko: '내 PDF 연결', en: 'Link my PDF' },

  // ---------------------------------------------------------------
  // R195 — F080 Guideline revision tracking
  // ---------------------------------------------------------------
  'guideline.recentlyChanged': { ko: '최근 개정', en: 'Recently changed' },
  /** Use manual .replace('{days}', String(days)) — t() does not interpolate. */
  'guideline.daysAgo': { ko: '{days}일 전 개정', en: 'Revised {days}d ago' },

  // ---------------------------------------------------------------
  // R195 Phase B — OPD 5-minute Quick-Card (F081)
  // ---------------------------------------------------------------
  'opd.title': { ko: '외래 카드', en: 'OPD Card' },
  'opd.section.guideline': { ko: '가이드라인', en: 'Guideline' },
  'opd.section.drugs': { ko: '관련 약물', en: 'Related drugs' },
  'opd.section.icd10': { ko: 'ICD-10', en: 'ICD-10' },
  'opd.section.note': { ko: '외래 메모', en: 'OPD note' },
  'opd.section.openOfficial': { ko: '원본 가이드라인 보기', en: 'Open original' },
  'opd.cta.openCard': { ko: '외래 카드로 보기', en: 'Open OPD card' },
  'opd.cta.dosecalc': { ko: '용량 계산기 진입', en: 'Open dose calc' },
  'opd.cta.copyIcd10': { ko: '복사', en: 'Copy' },
  'opd.empty.guideline': { ko: '가이드라인 정보 준비 중', en: 'Guideline info pending' },
  'opd.note.placeholder': { ko: '외래 관련 메모 (환자 식별 정보 제외)', en: 'OPD note (no patient identifiers)' },
  'opd.note.save': { ko: '저장', en: 'Save' },
  'opd.note.saved': { ko: '저장됐어요', en: 'Saved' },
  'opd.note.phiWarning': { ko: '환자 식별 정보가 감지됐어요. 수정 후 저장해주세요.', en: 'Patient identifier detected. Please revise before saving.' },
  'opd.drugs.referenceLabel': { ko: '참고 용량 범위', en: 'Reference dose range' },
  'opd.icd10.copied': { ko: 'ICD-10 복사됐어요', en: 'ICD-10 copied' },
  // R195 Phase B.5 — clipboard + fullscreen mode
  'opd.copied.icd10': { ko: 'ICD-10 코드 복사됨', en: 'ICD-10 code copied' },
  'opd.mode.sheet': { ko: '카드 (시트)', en: 'Card (sheet)' },
  'opd.mode.fullscreen': { ko: '풀스크린', en: 'Fullscreen' },
  'settings.opdMode.label': { ko: '외래 카드 표시 방식', en: 'OPD card display' },
  'settings.opdMode.hint': { ko: '시트 = 작게 / 풀스크린 = 크게 (가독성 우선)', en: 'Sheet = compact / Fullscreen = larger (readability)' },
  // R195 Phase D — 분과 보드 prep SR 카드
  'learn.boardPrep.title': { ko: '분과 보드 prep', en: 'Board prep' },
  'learn.boardPrep.subtitle': { ko: 'R3/R4 대상 · 한국 분과 보드 SR 카드', en: 'For R3/R4 · Korean board prep' },
  'learn.boardPrep.select': { ko: '분과 선택', en: 'Select specialty' },
  'learn.boardPrep.dueCount': { ko: '오늘 {count}장 due', en: '{count} due today' },
  'learn.boardPrep.progress': { ko: '진행률 {percent}%', en: '{percent}% complete' },
  'card.source': { ko: '참고 가이드라인', en: 'Source guideline' },
  'card.keyKeywords': { ko: '핵심 키워드', en: 'Key keywords' },
  // R196 polish — β16+ friction fixes
  'fsrs.preview.days': { ko: '{days}일 뒤 재출현', en: 'Next due in {days}d' },
  'notFound.deepLink.title': { ko: '잘못된 링크', en: 'Invalid link' },
  'notFound.deepLink.body': { ko: '이 링크는 더 이상 사용되지 않거나 주소가 잘못되었어요.', en: 'This link is invalid or no longer in use.' },
  'dose.units.monitoring': { ko: '모니터링 필요', en: 'Monitoring required' },
  'calc.nicu.comingSoon': { ko: 'NICU v2 준비 중', en: 'NICU v2 coming' },
  'boardPrep.mySpecialty': { ko: '내 분과 우선', en: 'My specialty first' },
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
