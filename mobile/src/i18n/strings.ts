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
  'tab.rounds': { ko: '회진', en: 'Rounds' },
  // R173 — per-segment tab manifest (연구자/펠로우/교수/개원의)
  'tab.research': { ko: '연구', en: 'Research' },
  'tab.teach': { ko: '교육', en: 'Teaching' },
  'tab.opd': { ko: '외래', en: 'OPD' },
  'tab.notes.student': { ko: '학습', en: 'Study' },
  'tab.reference': { ko: '레퍼런스', en: 'Reference' },
  'tab.ward': { ko: '병동', en: 'Ward' },
  'tab.tools': { ko: '도구', en: 'Tools' },
  'tab.myinfo': { ko: '내정보', en: 'My info' },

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

  // Round 192 — VS01 voice search
  'search.voice': { ko: '음성 검색', en: 'Voice search' },
  'search.voiceListening': { ko: '듣고 있습니다…', en: 'Listening…' },
  'search.voiceError': { ko: '음성 인식에 실패했습니다', en: 'Voice recognition failed' },
  'search.voicePermissionDenied': { ko: '마이크 권한이 필요합니다', en: 'Microphone permission required' },
  'search.voiceNotAvailable': { ko: '음성 검색을 사용할 수 없습니다', en: 'Voice search unavailable' },
  'search.voiceStop': { ko: '음성 인식 중지', en: 'Stop listening' },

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
  // 도구 탭 hero (round-212) — 가이드라인 카드 브라우저 제거 후 도구 카탈로그 중심 카피.
  'tools.heroEyebrow': { ko: '임상 도구', en: 'Clinical tools' },
  'tools.heroTitle': { ko: '진료 도구 {count}개', en: '{count} clinical tools' },
  'tools.heroSubtitle': {
    ko: '당직 · 임상 참조 · 학습 · 진료 보조를 한 곳에서',
    en: 'On-call, clinical reference, study, and workflow aids in one place',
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

  // Phase 1 password + SSO strings (R190)
  'auth.passwordLabel': { ko: '비밀번호', en: 'Password' },
  'auth.passwordPlaceholder': { ko: '8자 이상', en: '8+ characters' },
  'auth.passwordConfirmLabel': { ko: '비밀번호 확인', en: 'Confirm password' },
  'auth.passwordConfirmPlaceholder': { ko: '비밀번호를 다시 입력해주세요', en: 'Re-enter your password' },
  'auth.errorPasswordEmpty': { ko: '비밀번호를 입력해주세요.', en: 'Password is required.' },
  'auth.errorPasswordTooShort': { ko: '비밀번호는 8자 이상이어야 합니다.', en: 'Password must be at least 8 characters.' },
  'auth.errorPasswordMismatch': { ko: '비밀번호가 일치하지 않습니다.', en: 'Passwords do not match.' },
  'auth.forgotPassword': { ko: '비밀번호 찾기', en: 'Forgot password?' },
  'auth.resetPasswordSent': { ko: '비밀번호 재설정 메일을 보냈어요. 받은 편지함을 확인해주세요.', en: 'Password reset email sent. Check your inbox.' },
  'auth.google': { ko: 'Google 로 시작', en: 'Continue with Google' },

  // R211 — Resend confirmation email (signup pending)
  'auth.confirmPending': {
    ko: '확인 메일을 보냈어요. 받은 편지함에서 인증 후 로그인해주세요.',
    en: 'Confirmation email sent. Verify from your inbox, then sign in.',
  },
  'auth.resendConfirm': { ko: '확인 메일 다시 보내기', en: 'Resend confirmation email' },
  'auth.resendConfirmCooldown': { ko: '{sec}초 후 다시 시도', en: 'Retry in {sec}s' },
  'auth.resendConfirmSent': { ko: '확인 메일을 다시 보냈어요.', en: 'Confirmation email resent.' },

  // R211 — Reset-password screen (recovery deep link → set new password)
  'auth.resetPassword.title': { ko: '새 비밀번호 설정', en: 'Set a new password' },
  'auth.resetPassword.subtitle': {
    ko: '받은 편지함의 링크로 들어오셨어요. 새 비밀번호를 정해주세요.',
    en: 'You arrived from your email link. Choose a new password.',
  },
  'auth.resetPassword.newPassword': { ko: '새 비밀번호', en: 'New password' },
  'auth.resetPassword.confirmPassword': { ko: '새 비밀번호 확인', en: 'Confirm new password' },
  'auth.resetPassword.save': { ko: '비밀번호 저장', en: 'Save password' },
  'auth.resetPassword.saving': { ko: '저장 중…', en: 'Saving…' },
  'auth.resetPassword.success': { ko: '비밀번호가 변경됐어요. 다시 로그인해주세요.', en: 'Password changed. Please sign in again.' },
  'auth.resetPassword.expired': {
    ko: '링크가 만료됐거나 유효하지 않아요. 비밀번호 찾기를 다시 시도해주세요.',
    en: 'This link is expired or invalid. Request a new reset link.',
  },
  'auth.resetPassword.weak': { ko: '비밀번호는 8자 이상이어야 해요.', en: 'Password must be at least 8 characters.' },
  'auth.resetPassword.mismatch': { ko: '비밀번호가 일치하지 않아요.', en: 'Passwords do not match.' },
  'auth.resetPassword.empty': { ko: '새 비밀번호를 입력해주세요.', en: 'Enter your new password.' },
  'auth.resetPassword.demoUnavailable': { ko: '데모 모드에서는 사용할 수 없어요.', en: 'Not available in demo mode.' },
  'auth.resetPassword.back': { ko: '돌아가기', en: 'Back' },

  // R211 — Change-password screen (logged-in user, current session)
  'auth.changePassword.title': { ko: '비밀번호 변경', en: 'Change password' },
  'auth.changePassword.subtitle': {
    ko: '새 비밀번호를 입력하면 바로 적용돼요.',
    en: 'Enter a new password to apply it right away.',
  },
  'auth.changePassword.success': { ko: '비밀번호가 변경됐어요.', en: 'Password changed.' },
  'profile.changePassword': { ko: '비밀번호 변경', en: 'Change password' },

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
  // Round 192 — NS01 당직 서바이벌 키트
  // ---------------------------------------------------------------
  'nightShift.eyebrow': { ko: '당직 서바이벌 키트', en: 'Night Shift Survival Kit' },
  'nightShift.title': { ko: '첫 당직 프로토콜', en: 'First On-Call Protocols' },
  'nightShift.subtitle': {
    ko: '분과별 첫 당직 퀵레퍼런스 · 오프라인 완전 지원',
    en: 'Specialty quick-reference · fully offline',
  },
  'nightShift.selectSpecialty': { ko: '분과 선택', en: 'Select Specialty' },
  'nightShift.urgencyCritical': { ko: '긴급', en: 'Critical' },
  'nightShift.urgencyHigh': { ko: '높음', en: 'High' },
  'nightShift.urgencyModerate': { ko: '보통', en: 'Moderate' },
  'nightShift.initialChecklist': { ko: '초기 대응 참고 목록', en: 'Initial Response Checklist' },
  'nightShift.relatedScores': { ko: '관련 점수 참고', en: 'Related Scores' },
  'nightShift.relatedDrugs': { ko: '관련 약물 참고', en: 'Related Drugs' },
  'nightShift.relatedGuidelines': { ko: '관련 가이드라인 키워드', en: 'Related Guideline Keywords' },
  'nightShift.practicalTips': { ko: '실용 팁', en: 'Practical Tips' },
  'nightShift.searchPlaceholder': {
    ko: '프로토콜 검색 (예: 흉통, 발열, 출혈)',
    en: 'Search protocols (e.g. chest pain, fever)',
  },
  'nightShift.emptyTitle': { ko: '검색 결과 없음', en: 'No results' },
  'nightShift.emptyBody': {
    ko: '다른 키워드로 검색하거나 분과를 변경해보세요',
    en: 'Try a different keyword or select another specialty',
  },
  'nightShift.tabLabel': { ko: '당직 키트', en: 'On-Call Kit' },

  // ---------------------------------------------------------------
  // Logbook — "내 활동" 자동 수련 로그북 (Round 215)
  // ---------------------------------------------------------------
  'logbook.title': { ko: '내 활동', en: 'My Activity' },
  'logbook.eyebrow': { ko: '자동 수련 로그북', en: 'Auto training logbook' },
  'logbook.subtitle': {
    ko: '도구를 열 때마다 자동으로 분과·도구별 집계가 쌓입니다. 수동 입력 없음.',
    en: 'Each time you open a tool, activity is tallied by specialty and tool — no manual entry.',
  },
  'logbook.export': { ko: '내보내기', en: 'Export' },
  'logbook.clear': { ko: '비우기', en: 'Clear' },
  'logbook.exportFailTitle': { ko: '내보내기 실패', en: 'Export failed' },
  'logbook.shareUnsupported': { ko: '이 기기에서는 공유를 지원하지 않습니다.', en: 'Sharing is not supported on this device.' },
  'logbook.clearTitle': { ko: '내 활동 비우기', en: 'Clear My Activity' },
  'logbook.clearBody': { ko: '기록된 활동 집계를 모두 삭제합니다. 되돌릴 수 없습니다.', en: 'This deletes all recorded activity tallies and cannot be undone.' },
  'logbook.emptyTitle': { ko: '아직 활동 기록이 없습니다', en: 'No activity yet' },
  'logbook.emptyBody1': {
    ko: '분과·도구별 활동량 자동 집계입니다. 수동 입력 없이 점수·계산기·용량 참고 도구 사용만으로 채워집니다.',
    en: 'Activity is tallied by specialty and tool automatically. It fills in as you use scores, calculators, and dosing references — no manual entry.',
  },
  'logbook.emptyBody2': {
    ko: '로테이션 평가·포트폴리오 정리 때 한눈에 활동 근거 자료가 됩니다.',
    en: 'A quick reference for rotation reviews and portfolio summaries.',
  },
  'logbook.totalLabel': { ko: '총 활동', en: 'Total activity' },
  'logbook.unitCount': { ko: '건', en: 'entries' },
  'logbook.trend7d': { ko: '최근 7일', en: 'Last 7 days' },
  'logbook.byCategory': { ko: '분과별 집계', en: 'By specialty' },
  'logbook.byTool': { ko: '도구별 집계', en: 'By tool' },
  'logbook.disclaimer': {
    ko: '본 집계는 앱 도구 사용 횟수의 참고용 요약입니다. 환자 정보·진단·계산 결과는 저장되지 않으며, 공식 수련 기록을 대체하지 않습니다.',
    en: 'This tally is a reference summary of in-app tool usage. No patient data, findings, or calculation results are stored, and it does not replace official training records.',
  },

  // ---------------------------------------------------------------
  // Call log — "당직 콜 기록" / 당직 콜 지진계 (idea-collider #3)
  // ---------------------------------------------------------------
  'calllog.title': { ko: '당직 콜 기록', en: 'On-call Log' },
  'calllog.eyebrow': { ko: '당직 콜 지진계', en: 'On-call seismograph' },
  'calllog.subtitle': {
    ko: '콜을 받을 때마다 사유 칩을 한 번 누르면 현재 시각으로 기록됩니다. 보이지 않던 업무량을 패턴·근거자료로.',
    en: 'Tap a reason chip whenever a call comes in to log it at the current time — turning hidden workload into patterns and evidence.',
  },
  'calllog.export': { ko: '내보내기', en: 'Export' },
  'calllog.clear': { ko: '비우기', en: 'Clear' },
  'calllog.exportFailTitle': { ko: '내보내기 실패', en: 'Export failed' },
  'calllog.shareUnsupported': { ko: '이 기기에서는 공유를 지원하지 않습니다.', en: 'Sharing is not supported on this device.' },
  'calllog.clearTitle': { ko: '콜 기록 비우기', en: 'Clear call log' },
  'calllog.clearBody': { ko: '기록된 콜 집계를 모두 삭제합니다. 되돌릴 수 없습니다.', en: 'This deletes all recorded call tallies and cannot be undone.' },
  'calllog.emptyTitle': { ko: '아직 콜 기록이 없습니다', en: 'No calls logged yet' },
  'calllog.emptyBody1': {
    ko: '당직 콜 업무량 기록입니다. 위 빠른 기록의 사유 칩 한 번 탭이면 현재 시각으로 자동 기록됩니다.',
    en: 'A record of on-call workload. Tap a reason chip in Quick log above to log it at the current time.',
  },
  'calllog.emptyBody2': {
    ko: '시간대·사유별 패턴이 쌓여 인수인계·당직 부담 근거 자료가 됩니다.',
    en: 'Patterns by hour and reason build up as evidence for handoffs and on-call workload.',
  },
  'calllog.statToday': { ko: '오늘', en: 'Today' },
  'calllog.statTotal': { ko: '누적', en: 'Total' },
  'calllog.unitCall': { ko: '콜', en: 'calls' },
  'calllog.a11yTodayCount': { ko: '오늘 {count}콜', en: '{count} calls today' },
  'calllog.hourly': { ko: '24시간 분포', en: '24-hour distribution' },
  'calllog.hourTick': { ko: '{h}시', en: '{h}h' },
  'calllog.peakHour': { ko: '{h}시', en: '{h}h' },
  'calllog.peakCount': { ko: '{count}콜', en: '{count} calls' },
  'calllog.trend7d': { ko: '최근 7일', en: 'Last 7 days' },
  'calllog.byCategory': { ko: '사유별', en: 'By reason' },
  'calllog.byWard': { ko: '병동별', en: 'By ward' },
  'calllog.disclaimer': {
    ko: '본 집계는 본인이 받은 콜 횟수의 참고용 요약입니다. 환자 정보·진단·임상 판단은 저장되지 않으며, 공식 근무 기록을 대체하지 않습니다.',
    en: 'This tally is a reference summary of calls you received. No patient data, findings, or clinical judgments are stored, and it does not replace official work records.',
  },
  // Quick logger
  'calllog.quickLog': { ko: '빠른 기록', en: 'Quick log' },
  'calllog.quickLogCollapse': { ko: '접기', en: 'Collapse' },
  'calllog.quickLogHint': { ko: '사유 한 번 탭', en: 'Tap a reason' },
  'calllog.quickLogExpand': { ko: '빠른 기록 펼치기', en: 'Expand quick log' },
  'calllog.quickLogCollapseA11y': { ko: '빠른 기록 접기', en: 'Collapse quick log' },
  'calllog.reasonLabel': { ko: '사유 (탭하면 기록)', en: 'Reason (tap to log)' },
  'calllog.reasonChipA11y': { ko: '{cat} 콜 기록', en: 'Log {cat} call' },
  'calllog.wardLabel': { ko: '병동 (선택)', en: 'Ward (optional)' },
  'calllog.wardChipA11y': { ko: '병동 {ward}', en: 'Ward {ward}' },
  'calllog.severityLabel': { ko: '심각도 (선택)', en: 'Severity (optional)' },
  'calllog.severityChipA11y': { ko: '심각도 {label}', en: 'Severity {label}' },
  'calllog.severityLow': { ko: '낮음', en: 'Low' },
  'calllog.severityMed': { ko: '보통', en: 'Medium' },
  'calllog.severityHigh': { ko: '높음', en: 'High' },
  'calllog.quickLogFootnote': {
    ko: '병동·심각도는 한 번 선택하면 다음 기록까지 유지됩니다. 환자 정보는 저장되지 않습니다.',
    en: 'Ward and severity stay selected until the next entry. No patient data is stored.',
  },

  // ---------------------------------------------------------------
  // D-day — "수련 D-day" 카운터 (idea-collider #12)
  // ---------------------------------------------------------------
  'dday.title': { ko: '수련 D-day', en: 'Training D-day' },
  'dday.eyebrow': { ko: '수련 일정 카운터', en: 'Training schedule counter' },
  'dday.subtitle': {
    ko: '전문의 시험·학회 초록 마감·로테이션 종료·당직·휴가까지 남은 일수를 한눈에. 가장 임박한 일정이 위로 정렬됩니다.',
    en: 'Days remaining until board exams, abstract deadlines, rotation ends, on-call, and leave — at a glance. The nearest date sorts to the top.',
  },
  'dday.formAdd': { ko: '일정 추가', en: 'Add a date' },
  'dday.formEdit': { ko: '일정 수정', en: 'Edit date' },
  'dday.cancelEdit': { ko: '수정 취소', en: 'Cancel edit' },
  'dday.labelField': { ko: '일정 이름', en: 'Title' },
  'dday.labelPlaceholder': { ko: '예: 전문의 시험, 학회 초록 마감', en: 'e.g. board exam, abstract deadline' },
  'dday.labelA11y': { ko: '일정 이름 입력', en: 'Enter title' },
  'dday.dateField': { ko: '날짜', en: 'Date' },
  'dday.yearPlaceholder': { ko: '연 (YYYY)', en: 'Year (YYYY)' },
  'dday.monthPlaceholder': { ko: '월', en: 'MM' },
  'dday.dayPlaceholder': { ko: '일', en: 'DD' },
  'dday.yearA11y': { ko: '연도 입력', en: 'Enter year' },
  'dday.monthA11y': { ko: '월 입력', en: 'Enter month' },
  'dday.dayA11y': { ko: '일 입력', en: 'Enter day' },
  'dday.dateInvalid': { ko: '날짜 형식이 올바르지 않습니다 (예: 2026 / 9 / 1).', en: 'Invalid date format (e.g. 2026 / 9 / 1).' },
  'dday.categoryField': { ko: '분류', en: 'Category' },
  'dday.categoryChipA11y': { ko: '분류 {cat}', en: 'Category {cat}' },
  'dday.phiBlocked': {
    ko: '환자 식별정보로 보이는 텍스트는 저장되지 않습니다. 일정 이름에서 환자 성명·번호 등을 빼고 다시 입력해 주세요.',
    en: 'Text that looks like patient identifiers is not stored. Remove patient names or numbers from the title and try again.',
  },
  'dday.phiNotice': {
    ko: '환자 식별정보 입력 금지 — 본인 일정 이름만. 환자 성명·번호 등은 저장되지 않습니다.',
    en: 'No patient identifiers — your own schedule titles only. Patient names and numbers are not stored.',
  },
  'dday.submitAdd': { ko: '추가', en: 'Add' },
  'dday.submitSave': { ko: '저장', en: 'Save' },
  'dday.submitAddA11y': { ko: '일정 추가', en: 'Add date' },
  'dday.submitSaveA11y': { ko: '일정 수정 저장', en: 'Save edited date' },
  'dday.emptyTitle': { ko: '아직 등록된 일정이 없습니다', en: 'No dates yet' },
  'dday.emptyBody': {
    ko: '전문의 시험·학회 마감·로테이션 종료·당직·휴가 등 본인 일정을 추가하면 남은 일수가 D-day 로 정렬됩니다.',
    en: 'Add your own dates — board exams, conference deadlines, rotation ends, on-call, leave — and days remaining sort by D-day.',
  },
  'dday.listHeader': { ko: '임박순 일정', en: 'Upcoming dates' },
  'dday.dateUnset': { ko: '날짜 미정', en: 'No date' },
  'dday.editA11y': { ko: '{label} 수정', en: 'Edit {label}' },
  'dday.deleteA11y': { ko: '{label} 삭제', en: 'Delete {label}' },
  'dday.cat.exam': { ko: '시험', en: 'Exam' },
  'dday.cat.conference': { ko: '학회', en: 'Conference' },
  'dday.cat.rotation': { ko: '로테이션', en: 'Rotation' },
  'dday.cat.oncall': { ko: '당직', en: 'On-call' },
  'dday.cat.leave': { ko: '휴가', en: 'Leave' },
  'dday.cat.other': { ko: '기타', en: 'Other' },

  // ---------------------------------------------------------------
  // Abbreviations — 의학 약어 사전 (AB01) — UI chrome only.
  // Dictionary ENTRIES (abbr / expansionEn / meaningKo) are bilingual
  // reference DATA and are NOT translated here. Category labels reuse
  // ABBREV_CATEGORY_META { ko, en } (no dup keys).
  // ---------------------------------------------------------------
  'abbrev.headerTitle': { ko: '의학 약어 사전', en: 'Medical Abbreviations' },
  'abbrev.eyebrow': { ko: '차트 약어 사전', en: 'Chart abbreviations' },
  'abbrev.heroTitle': { ko: '차트 약어를\n바로 풀어보기.', en: 'Decode chart\nabbreviations fast.' },
  'abbrev.heroSubtitle': {
    ko: 's/p · NPO · BID · q6h · r/o · POD … 약어 또는 의미로 검색. 완전 오프라인.',
    en: 's/p · NPO · BID · q6h · r/o · POD … search by abbreviation or meaning. Fully offline.',
  },
  'abbrev.searchPlaceholder': {
    ko: '약어 / 의미 / 원어 (s/p, 금식, status…)',
    en: 'Abbreviation / meaning / expansion (s/p, NPO, status…)',
  },
  'abbrev.searchA11y': { ko: '의학 약어 검색', en: 'Search medical abbreviations' },
  'abbrev.chipAll': { ko: '전체', en: 'All' },
  'abbrev.chipFilterA11y': { ko: '{label} 카테고리 필터', en: 'Filter by {label}' },
  'abbrev.favorites': { ko: '즐겨찾기', en: 'Favorites' },
  'abbrev.recent': { ko: '최근 본', en: 'Recently viewed' },
  'abbrev.alsoMeans': { ko: '다른 뜻', en: 'Also means' },
  'abbrev.alsoMeansA11y': { ko: '다른 뜻: {alts}', en: 'Also means: {alts}' },
  'abbrev.count': { ko: '{count}개 약어', en: '{count} abbreviations' },
  'abbrev.viewA11y': { ko: '{abbr} 약어 보기', en: 'View abbreviation {abbr}' },
  'abbrev.favoriteAdd': { ko: '즐겨찾기 추가', en: 'Add to favorites' },
  'abbrev.favoriteRemove': { ko: '즐겨찾기 해제', en: 'Remove from favorites' },
  'abbrev.emptyTitle': { ko: '검색 결과 없음', en: 'No results' },
  'abbrev.emptyBody': {
    ko: '다른 약어나 의미로 시도해보세요. 영문 원어(status, nothing by mouth)도 매칭됩니다.',
    en: 'Try a different abbreviation or meaning. English expansions (status, nothing by mouth) also match.',
  },

  // ---------------------------------------------------------------
  // Mnemonics — 의학 니모닉 (MN01) — UI chrome only.
  // Mnemonic ENTRIES (mnemonic / topicKo / items) are bilingual
  // reference DATA and are NOT translated here. Category labels reuse
  // MNEMONIC_CATEGORY_META { ko, en } (no dup keys).
  // ---------------------------------------------------------------
  'mnemonic.headerTitle': { ko: '의학 니모닉', en: 'Medical Mnemonics' },
  'mnemonic.eyebrow': { ko: '의학 니모닉', en: 'Medical mnemonics' },
  'mnemonic.heroTitle': { ko: '외우기 쉬운\n고전 암기법 모음.', en: 'Classic memory aids,\neasy to recall.' },
  'mnemonic.heroSubtitle': {
    ko: 'MUDPILES · SOCRATES · SITS … 니모닉 또는 주제로 검색. 완전 오프라인.',
    en: 'MUDPILES · SOCRATES · SITS … search by mnemonic or topic. Fully offline.',
  },
  'mnemonic.searchPlaceholder': {
    ko: '니모닉 / 주제 / 항목 (mudpiles, 통증, 뇌신경…)',
    en: 'Mnemonic / topic / item (mudpiles, pain, cranial nerves…)',
  },
  'mnemonic.searchA11y': { ko: '의학 니모닉 검색', en: 'Search medical mnemonics' },
  'mnemonic.chipAll': { ko: '전체', en: 'All' },
  'mnemonic.chipFilterA11y': { ko: '{label} 카테고리 필터', en: 'Filter by {label}' },
  'mnemonic.favorites': { ko: '즐겨찾기', en: 'Favorites' },
  'mnemonic.count': { ko: '{count}개 암기법', en: '{count} mnemonics' },
  'mnemonic.viewA11y': { ko: '{mnemonic} 니모닉 보기', en: 'View mnemonic {mnemonic}' },
  'mnemonic.favoriteAdd': { ko: '즐겨찾기 추가', en: 'Add to favorites' },
  'mnemonic.favoriteRemove': { ko: '즐겨찾기 해제', en: 'Remove from favorites' },
  'mnemonic.reviewAdd': { ko: '복습 카드 추가', en: 'Add review card' },
  'mnemonic.reviewAdded': { ko: '복습 카드에 추가됨', en: 'Added to review cards' },
  'mnemonic.reviewAddA11y': { ko: '{mnemonic} 복습 카드 추가', en: 'Add review card for {mnemonic}' },
  'mnemonic.reviewAddedToast': { ko: '{mnemonic} 복습 카드 추가됨', en: '{mnemonic} added to review cards' },
  'mnemonic.featureNote': { ko: '교육용 암기 보조 · 임상 판단 아님', en: 'Educational memory aid · not clinical judgment' },
  'mnemonic.emptyTitle': { ko: '검색 결과 없음', en: 'No results' },
  'mnemonic.emptyBody': {
    ko: '다른 니모닉이나 주제로 시도해보세요. 항목 의미(메탄올, 뇌신경)로도 매칭됩니다.',
    en: 'Try a different mnemonic or topic. Item meanings (methanol, cranial nerves) also match.',
  },

  // ---------------------------------------------------------------
  // Unit converter — 임상 단위 변환기 (UC01) — UI chrome only.
  // Analyte / vital NAMES come from converters.ts { nameKo, nameEn }
  // (rendered by lang). Units (mg/dL, mmol/L) are language-neutral.
  // ---------------------------------------------------------------
  'unitconv.headerTitle': { ko: '단위 변환', en: 'Unit Convert' },
  'unitconv.eyebrow': { ko: '검사 수치 단위 변환', en: 'Lab value unit conversion' },
  'unitconv.title': { ko: '임상 단위 변환기', en: 'Clinical Unit Converter' },
  'unitconv.subtitle': {
    ko: '관용 단위(mg/dL)와 SI 단위(mmol/L)를 즉시 양방향 환산합니다. 한쪽 칸에 값을 입력하면 반대 칸이 자동으로 갱신됩니다.',
    en: 'Convert between conventional (mg/dL) and SI (mmol/L) units both ways instantly. Type a value in one field and the other updates automatically.',
  },
  'unitconv.modeLab': { ko: '검사 수치', en: 'Lab values' },
  'unitconv.modeVital': { ko: '생체 단위', en: 'Vital units' },
  'unitconv.section.analyte': { ko: '항목', en: 'Analyte' },
  'unitconv.inputSingle': { ko: '단일', en: 'Single' },
  'unitconv.inputBulk': { ko: '여러 값', en: 'Multiple' },
  'unitconv.section.convert': { ko: '변환', en: 'Convert' },
  'unitconv.section.bulk': { ko: '여러 값', en: 'Multiple values' },
  'unitconv.fieldInputA11y': { ko: '{unit} 값 입력', en: 'Enter {unit} value' },
  'unitconv.refRangeLabel': { ko: '참고 범위 (관용 단위)', en: 'Reference range (conventional units)' },
  'unitconv.bulkInputLabel': { ko: '입력값 ({unit})', en: 'Input values ({unit})' },
  'unitconv.bulkPlaceholder': { ko: '값을 줄 또는 쉼표로 구분해 입력', en: 'Enter values separated by lines or commas' },
  'unitconv.bulkInputA11y': { ko: '여러 값 입력', en: 'Enter multiple values' },
  'unitconv.bulkResultLabel': { ko: '결과 ({valid} / {total})', en: 'Results ({valid} / {total})' },
  'unitconv.bulkResultA11y': { ko: '결과 {valid}개 변환, 전체 {total}개', en: '{valid} of {total} values converted' },
  'unitconv.copy': { ko: '복사', en: 'Copy' },
  'unitconv.copyA11y': { ko: '결과 복사', en: 'Copy results' },
  'unitconv.rowCheckNeeded': { ko: '— 확인 필요', en: '— Check input' },
  'unitconv.rowCheckNeededA11y': { ko: '{raw} 확인 필요', en: '{raw} needs checking' },
  'unitconv.rowResultA11y': {
    ko: '입력값 {input} {inUnit}, 결과 {output} {outUnit}',
    en: 'Input {input} {inUnit}, result {output} {outUnit}',
  },
  'unitconv.disclaimer': {
    ko: '단순 단위 환산 결과만 표시합니다. 정상·이상 판정이나 임상 해석은 제공하지 않으며, 검사실·측정법에 따라 기준 단위가 다를 수 있습니다.',
    en: 'Shows unit conversion results only. It offers no normal/abnormal judgment or clinical interpretation, and reference units may vary by lab and method.',
  },

  // ---------------------------------------------------------------
  // EBM statistics — EBM 연구 통계 계산기 (UC/EBM) — UI chrome only.
  // Result row labels: KO uses labelKo from the screen, EN reuses the
  // already-English `abbr` (Sensitivity, NNT…) — no duplicate STRINGS.
  // ---------------------------------------------------------------
  'ebm.headerTitle': { ko: 'EBM 통계', en: 'EBM Stats' },
  'ebm.eyebrow': { ko: '연구·저널클럽 통계', en: 'Research · journal-club statistics' },
  'ebm.title': { ko: 'EBM 연구 통계 계산기', en: 'EBM Study Statistics Calculator' },
  'ebm.subtitle': {
    ko: '논문의 2×2 표나 사건 발생률을 입력하면 진단검사 특성(민감도·특이도·우도비)과 치료효과 지표(ARR·NNT)를 즉시 계산합니다.',
    en: 'Enter a study’s 2×2 table or event rates to instantly compute diagnostic test characteristics (sensitivity, specificity, likelihood ratios) and treatment effect measures (ARR, NNT).',
  },
  'ebm.modeDiagnostic': { ko: '진단검사 (2×2)', en: 'Diagnostic (2×2)' },
  'ebm.modeTreatment': { ko: '치료효과', en: 'Treatment effect' },
  'ebm.section.grid': { ko: '2×2 분할표 (빈도)', en: '2×2 contingency table (counts)' },
  'ebm.cell.tpLabel': { ko: '참양성 (TP)', en: 'True positive (TP)' },
  'ebm.cell.tpHint': { ko: '검사 양성 · 질병 있음', en: 'Test positive · disease present' },
  'ebm.cell.fpLabel': { ko: '위양성 (FP)', en: 'False positive (FP)' },
  'ebm.cell.fpHint': { ko: '검사 양성 · 질병 없음', en: 'Test positive · disease absent' },
  'ebm.cell.fnLabel': { ko: '위음성 (FN)', en: 'False negative (FN)' },
  'ebm.cell.fnHint': { ko: '검사 음성 · 질병 있음', en: 'Test negative · disease present' },
  'ebm.cell.tnLabel': { ko: '참음성 (TN)', en: 'True negative (TN)' },
  'ebm.cell.tnHint': { ko: '검사 음성 · 질병 없음', en: 'Test negative · disease absent' },
  'ebm.section.testChar': { ko: '검사 특성', en: 'Test characteristics' },
  'ebm.row.sensitivity': { ko: '민감도', en: 'Sensitivity' },
  'ebm.row.specificity': { ko: '특이도', en: 'Specificity' },
  'ebm.row.ppv': { ko: '양성예측도', en: 'Positive predictive value' },
  'ebm.row.npv': { ko: '음성예측도', en: 'Negative predictive value' },
  'ebm.row.lrPos': { ko: '양성우도비', en: 'Positive likelihood ratio' },
  'ebm.row.lrNeg': { ko: '음성우도비', en: 'Negative likelihood ratio' },
  'ebm.row.accuracy': { ko: '정확도', en: 'Accuracy' },
  'ebm.section.eventRate': { ko: '사건 발생률 (%)', en: 'Event rates (%)' },
  'ebm.field.cerLabel': { ko: '대조군 발생률 (CER)', en: 'Control event rate (CER)' },
  'ebm.field.cerHint': { ko: 'Control Event Rate', en: 'Control Event Rate' },
  'ebm.field.eerLabel': { ko: '실험군 발생률 (EER)', en: 'Experimental event rate (EER)' },
  'ebm.field.eerHint': { ko: 'Experimental Event Rate', en: 'Experimental Event Rate' },
  'ebm.eventRateHint': { ko: '백분율(%)로 입력합니다. 예: 20% → 20', en: 'Enter as a percentage (%). e.g. 20% → 20' },
  'ebm.section.groupSize': { ko: '집단 크기 (선택)', en: 'Group sizes (optional)' },
  'ebm.field.nControlLabel': { ko: '대조군 n', en: 'Control n' },
  'ebm.field.nControlHint': { ko: 'Control group size', en: 'Control group size' },
  'ebm.field.nExperimentalLabel': { ko: '실험군 n', en: 'Experimental n' },
  'ebm.field.nExperimentalHint': { ko: 'Experimental group size', en: 'Experimental group size' },
  'ebm.groupSizeHint': {
    ko: '선택 입력. 두 집단 크기를 모두 입력하면 RR·ARR 의 95% 신뢰구간을 함께 계산합니다. 비워 두면 점추정치만 표시합니다.',
    en: 'Optional. Enter both group sizes to also compute the 95% confidence intervals for RR and ARR. Leave blank to show point estimates only.',
  },
  'ebm.section.treatmentMeasure': { ko: '치료효과 지표', en: 'Treatment effect measures' },
  'ebm.row.arr': { ko: '절대위험감소', en: 'Absolute risk reduction' },
  'ebm.row.rrr': { ko: '상대위험감소', en: 'Relative risk reduction' },
  'ebm.row.rr': { ko: '상대위험', en: 'Relative risk' },
  'ebm.row.nnt': { ko: '치료필요수', en: 'Number needed to treat' },
  'ebm.nntUndefined': {
    ko: 'ARR 이 0 이하이면 NNT 는 정의되지 않습니다 (실험군 발생률이 대조군 이상).',
    en: 'NNT is undefined when ARR is 0 or below (experimental event rate at or above control).',
  },
  'ebm.fieldInputA11y': { ko: '{label} 값 입력', en: 'Enter {label} value' },
  'ebm.rateInputA11y': { ko: '{label} 값 입력 (퍼센트)', en: 'Enter {label} value (percent)' },
  'ebm.ci': { ko: '95% 신뢰구간 {lo}–{hi}', en: '95% CI {lo}–{hi}' },
  'ebm.rowA11y': { ko: '{label} {abbr} {value}', en: '{label} {abbr} {value}' },
  'ebm.disclaimer': {
    ko: '연구·교육용 통계 · 환자별 판정 아님. 입력한 연구 집계 숫자에 대한 역학·통계 계산 결과만 표시하며, 특정 환자의 진단·치료를 판단하지 않습니다.',
    en: 'Research and educational statistics · not a per-patient determination. It shows epidemiologic/statistical results for the aggregate study counts you enter, and makes no determination about any individual patient.',
  },

  // ---------------------------------------------------------------
  // Review queue — 복습 큐 (Spaced Review Queue) — UI chrome only.
  // Tool NAMES come from displayNameForCode(code) and category labels from
  // categoryForCode(code) — both registry reference DATA (Korean only) and
  // are NOT translated here. F250: noun-form labels only ("Review card",
  // "Review candidates"), no action verbs.
  // ---------------------------------------------------------------
  'review.title': { ko: '복습 큐', en: 'Review Queue' },
  'review.eyebrow': { ko: '간격 반복 학습', en: 'Spaced repetition' },
  'review.subtitle': {
    ko: '예전에 찾아봤지만 최근엔 안 본 도구를 모았습니다. 한 번의 탭으로 복습 카드에 담아 간격 반복으로 다시 익혀 보세요.',
    en: 'Tools you looked up before but haven’t opened recently, gathered here. Tap once to add them to your review cards for spaced repetition.',
  },
  'review.openReview': { ko: '복습하기', en: 'Review' },
  'review.openReviewA11y': { ko: '복습하기', en: 'Open review' },
  'review.seedSection': { ko: '추천 시작 점수', en: 'Suggested starters' },
  'review.seedProminent': {
    ko: '아직 열어 본 적 없는 내 분과 점수입니다. 한 번의 탭으로 복습 카드에 담아 처음부터 익혀 보세요.',
    en: 'Scores in your specialty you haven’t opened yet. Tap once to add them to your review cards and learn from the start.',
  },
  'review.seedSublabel': { ko: '추천 시작', en: 'Suggested start' },
  'review.addCard': { ko: '복습 카드 추가', en: 'Add review card' },
  'review.added': { ko: '추가됨', en: 'Added' },
  'review.addCardA11y': { ko: '{name} 복습 카드 추가', en: 'Add review card for {name}' },
  'review.addedToast': { ko: '{name} 복습 카드 추가됨', en: '{name} added to review cards' },
  'review.cannotAddToast': {
    ko: '이 도구는 복습 카드로 추가할 수 없습니다',
    en: 'This tool cannot be added as a review card',
  },
  'review.seedRowA11y': { ko: '{name}, {category}, 추천 시작', en: '{name}, {category}, suggested start' },
  'review.candidateRowA11y': {
    ko: '{name}, {category}, {days}일 전, {count}회',
    en: '{name}, {category}, {days} days ago, {count} times',
  },
  'review.candidateSublabel': {
    ko: '{category} · {days}일 전 · {count}회',
    en: '{category} · {days}d ago · {count}×',
  },
  'review.countLabel': { ko: '복습 후보', en: 'Review candidates' },
  'review.countUnit': { ko: '개', en: 'items' },
  'review.listHeader': { ko: '복습 후보 목록', en: 'Review candidates' },
  'review.emptyTitle': { ko: '복습 후보가 아직 없습니다', en: 'No review candidates yet' },
  'review.emptyBody': {
    ko: '점수·계산기·용량 참고 도구를 사용하면 복습 후보가 쌓입니다. 한 번 열어 본 도구가 며칠 지나 기억에서 흐려질 때쯤 이 목록에 나타납니다.',
    en: 'Candidates build up as you use scores, calculators, and dosing references. A tool you opened once shows up here after a few days, as it fades from memory.',
  },
  'review.viewCards': { ko: '복습 카드 보기', en: 'View review cards' },
  'review.disclaimer': {
    ko: '본 목록은 앱 도구 사용 기록 기반의 학습 참고용 요약입니다. 환자 정보·진단·계산 결과는 포함되지 않으며, 복습 카드 본문은 앱이 보유한 도구 메타데이터만 사용합니다.',
    en: 'This list is a study reference summary based on your in-app tool usage. No patient data, findings, or calculation results are included, and review card bodies use only the app’s own tool metadata.',
  },

  // ---------------------------------------------------------------
  // Checklist reader — 집중 리더 (Hands-free Checklist Reader) — UI chrome.
  // STEP content (labelKo / detailKo) comes from the selected checklist
  // (handoff / rounds / custom DATA) and is NOT translated here. The
  // hands-free accessibility labels/hints are localized so screen-reader
  // users get both languages. F250: noun-form controls only (Next / Prev /
  // Restart / Done / Progress).
  // ---------------------------------------------------------------
  'reader.headerTitle': { ko: '집중 리더', en: 'Focus Reader' },
  'reader.roundsTitle': { ko: '회진 체크리스트', en: 'Rounds checklist' },
  'reader.customTitle': { ko: '내 체크리스트', en: 'My checklist' },
  'reader.progress': { ko: '진행', en: 'Progress' },
  'reader.stepCounter': { ko: '{current} / {total}', en: '{current} / {total}' },
  'reader.stepCounterA11y': { ko: '{total}단계 중 {current}단계', en: 'Step {current} of {total}' },
  'reader.next': { ko: '다음', en: 'Next' },
  'reader.prev': { ko: '이전', en: 'Previous' },
  'reader.restart': { ko: '처음', en: 'Restart' },
  'reader.done': { ko: '완료', en: 'Done' },
  'reader.doneTitle': { ko: '완료', en: 'Done' },
  'reader.doneBody': { ko: '{total}단계 모두 확인했습니다.', en: 'All {total} steps reviewed.' },
  'reader.tapHint': { ko: '화면 아무 곳이나 눌러 다음', en: 'Tap anywhere for next' },
  'reader.tapStageA11y': { ko: '{label}. {n}번째 단계', en: '{label}. Step {n}' },
  'reader.tapStageHint': {
    ko: '화면을 누르면 다음 단계로 이동합니다',
    en: 'Tap the screen to move to the next step',
  },
  'reader.nextA11y': { ko: '다음 단계', en: 'Next step' },
  'reader.nextHint': { ko: '다음 단계로 이동합니다', en: 'Moves to the next step' },
  'reader.prevA11y': { ko: '이전 단계', en: 'Previous step' },
  'reader.prevHintToLast': { ko: '마지막 단계로 돌아갑니다', en: 'Returns to the last step' },
  'reader.restartA11y': { ko: '처음부터 다시', en: 'Restart from the beginning' },
  'reader.restartHint': { ko: '첫 단계로 돌아갑니다', en: 'Returns to the first step' },
  'reader.doneA11y': { ko: '완료', en: 'Done' },
  'reader.undoJustMoved': { ko: '방금 이동', en: 'Just moved' },
  'reader.undo': { ko: '되돌리기', en: 'Undo' },
  'reader.undoA11y': { ko: '되돌리기 · 한 단계 이전', en: 'Undo · one step back' },
  'reader.undoHint': {
    ko: '방금 넘어간 단계를 한 단계 뒤로 되돌립니다',
    en: 'Steps back from the step you just advanced past',
  },
  'reader.boundaryNote': {
    ko: '참고용 단계 표시 · 자동 진행 없음 (수동 탭) · 실제 확인은 직접 수행',
    en: 'Reference step display · no auto-advance (manual tap) · confirm each step yourself',
  },
  'reader.emptyTitle': { ko: '표시할 체크리스트가 없습니다', en: 'No checklist to show' },
  'reader.emptyBody': {
    ko: '인수인계 또는 회진 화면에서 체크리스트를 선택한 뒤 다시 열어주세요.',
    en: 'Select a checklist from the handoff or rounds screen, then open this again.',
  },

  // ---------------------------------------------------------------
  // Custom checklist builder — "내 체크리스트" (builder.*) — UI chrome only.
  // User-typed checklist titles and step text are USER DATA and are NOT
  // translated. App-provided starter template content lives in
  // checklistTemplates.ts ({ titleEn / categoryEn / stepsEn }). F250:
  // noun-form controls only (Create / Add / Step / Run / Delete).
  // ---------------------------------------------------------------
  'builder.listTitle': { ko: '내 체크리스트', en: 'My Checklist' },
  'builder.editTitle': { ko: '체크리스트 편집', en: 'Edit Checklist' },
  'builder.eyebrow': { ko: '나만의 체크리스트', en: 'Your own checklist' },
  'builder.heroTitle': { ko: '내 체크리스트', en: 'My Checklist' },
  'builder.heroSubtitle': {
    ko: '시술 준비·인수인계·병동 루틴을 직접 단계로 만들고 집중 리더로 한 단계씩 실행하세요.',
    en: 'Build your own steps for procedure prep, handoffs, and ward routines, then run them one step at a time in the focus reader.',
  },
  'builder.newSection': { ko: '새 체크리스트', en: 'New checklist' },
  'builder.titlePlaceholder': { ko: '제목 (예: 중심정맥관 준비)', en: 'Title (e.g. central line prep)' },
  'builder.create': { ko: '만들기', en: 'Create' },
  'builder.createA11y': { ko: '만들기', en: 'Create' },
  'builder.newTitleA11y': { ko: '새 체크리스트 제목', en: 'New checklist title' },
  'builder.phiHint': {
    ko: '환자 식별정보 입력 금지 · 이름·주민번호·병록번호 X',
    en: 'No patient identifiers · no names, ID numbers, or chart numbers',
  },
  'builder.phiReject': {
    ko: '환자 정보로 보이는 텍스트는 저장되지 않습니다. 이름·주민번호는 입력하지 마세요.',
    en: 'Text that looks like patient information is not stored. Do not enter names or ID numbers.',
  },
  'builder.emptyReject': { ko: '내용을 입력하세요.', en: 'Enter some content.' },
  'builder.templateSection': { ko: '템플릿으로 시작', en: 'Start from a template' },
  'builder.templateNote': {
    ko: '예시 템플릿 · 직접 검토·수정하세요',
    en: 'Example templates · review and edit them yourself',
  },
  'builder.templateRowA11y': {
    ko: '{title} 예시, {category}, 단계 {count}개, 눌러서 복제',
    en: '{title} example, {category}, {count} steps, tap to copy',
  },
  'builder.templateStepCount': { ko: '{category} · {count}개 단계', en: '{category} · {count} steps' },
  'builder.cloneFail': {
    ko: '템플릿을 복제하지 못했습니다. 잠시 후 다시 시도하세요.',
    en: 'Could not copy the template. Please try again shortly.',
  },
  'builder.cloneDone': {
    ko: '"{title}" 예시를 복제했습니다. 직접 검토·수정하세요.',
    en: 'Copied the "{title}" example. Review and edit it yourself.',
  },
  'builder.capChecklists': {
    ko: '체크리스트는 최대 {max}개까지 만들 수 있습니다.',
    en: 'You can create up to {max} checklists.',
  },
  'builder.capSteps': {
    ko: '단계는 최대 {max}개까지 추가할 수 있습니다.',
    en: 'You can add up to {max} steps.',
  },
  'builder.deleteTitle': { ko: '체크리스트 삭제', en: 'Delete checklist' },
  'builder.deleteBody': {
    ko: '"{title}" 을(를) 삭제합니다. 되돌릴 수 없습니다.',
    en: 'This deletes "{title}" and cannot be undone.',
  },
  'builder.deleteCancel': { ko: '취소', en: 'Cancel' },
  'builder.deleteConfirm': { ko: '삭제', en: 'Delete' },
  'builder.emptyStartTitle': { ko: '빈 페이지로 시작하기', en: 'Start from a blank page' },
  'builder.emptyStartBody': {
    ko: '위 예시 템플릿을 복제하거나, 직접 제목을 입력해 첫 체크리스트를 만들 수 있습니다. 단계는 자유롭게 추가·수정·순서이동이 가능하고, 집중 리더로 한 단계씩 크게 볼 수 있습니다.',
    en: 'Copy an example template above, or enter your own title to make your first checklist. Steps can be freely added, edited, and reordered, and the focus reader shows them one at a time, large.',
  },
  'builder.listSection': { ko: '목록', en: 'List' },
  'builder.listRowA11y': { ko: '{title}, 단계 {count}개', en: '{title}, {count} steps' },
  'builder.stepCountLabel': { ko: '{count}개 단계', en: '{count} steps' },
  'builder.deleteRowA11y': { ko: '{title} 삭제', en: 'Delete {title}' },
  'builder.notFound': { ko: '체크리스트를 찾을 수 없습니다', en: 'Checklist not found' },
  'builder.toList': { ko: '목록', en: 'List' },
  'builder.toListA11y': { ko: '목록으로', en: 'Back to list' },
  'builder.sectionTitle': { ko: '제목', en: 'Title' },
  'builder.titleFieldPlaceholder': { ko: '체크리스트 제목', en: 'Checklist title' },
  'builder.titleFieldA11y': { ko: '체크리스트 제목', en: 'Checklist title' },
  'builder.sectionSteps': { ko: '단계', en: 'Steps' },
  'builder.stepsEmpty': {
    ko: '아직 단계가 없습니다. 아래에서 첫 단계를 추가하세요.',
    en: 'No steps yet. Add your first step below.',
  },
  'builder.stepUpA11y': { ko: '{index}번째 단계 위로', en: 'Move step {index} up' },
  'builder.stepDownA11y': { ko: '{index}번째 단계 아래로', en: 'Move step {index} down' },
  'builder.stepEditA11y': { ko: '{index}번째 단계 수정', en: 'Edit step {index}' },
  'builder.stepDeleteA11y': { ko: '{index}번째 단계 삭제', en: 'Delete step {index}' },
  'builder.stepLabelEditA11y': { ko: '{label}, 눌러서 수정', en: '{label}, tap to edit' },
  'builder.stepEditFieldA11y': { ko: '단계 내용 수정', en: 'Edit step content' },
  'builder.stepPlaceholder': { ko: '단계 내용 (예: 동의서 확인)', en: 'Step content (e.g. consent check)' },
  'builder.stepFieldA11y': { ko: '새 단계 내용', en: 'New step content' },
  'builder.addStep': { ko: '추가', en: 'Add' },
  'builder.addStepA11y': { ko: '단계 추가', en: 'Add step' },
  'builder.runReader': { ko: '집중 리더로 실행', en: 'Run in focus reader' },
  'builder.runReaderHint': {
    ko: '만든 체크리스트를 한 단계씩 크게 봅니다',
    en: 'Shows your checklist one step at a time, large',
  },
  'builder.runReaderNote': {
    ko: '참고용 단계 표시 · 자동 진행 없음 · 모든 내용은 직접 입력한 항목입니다',
    en: 'Reference step display · no auto-advance · all content is what you entered yourself',
  },
  'builder.noStepsToast': { ko: '단계를 먼저 추가하세요.', en: 'Add a step first.' },

  // ---------------------------------------------------------------
  // Rounds chart scan — "차트 스캔으로 추가" (scan.*) — UI chrome only.
  // The alias, diagnosis, and room values a user types/edits are USER DATA
  // and are NOT translated. F250: noun-form labels only ("Scan result",
  // "Alias", "Diagnosis"), no action verbs.
  // ---------------------------------------------------------------
  'scan.headerTitle': { ko: '차트 스캔으로 추가', en: 'Add via chart scan' },
  'scan.cancel': { ko: '취소', en: 'Cancel' },
  'scan.cancelA11y': { ko: '취소', en: 'Cancel' },
  'scan.gateTitle': { ko: '차트 스캔 (베타)', en: 'Chart Scan (beta)' },
  'scan.gateBody': {
    ko: '설정에서 활성화 후 다시 시도해 주세요. 환자는 직접 입력으로도 추가할 수 있어요.',
    en: 'Enable it in Settings and try again. Patients can also be added by manual entry.',
  },
  'scan.back': { ko: '뒤로', en: 'Back' },
  'scan.backA11y': { ko: '뒤로', en: 'Back' },
  'scan.privacyReminder': {
    ko: '사진은 디바이스에서 익명 처리 후 즉시 폐기돼요. 이름·번호는 저장되지 않아요.',
    en: 'Photos are anonymized on-device and discarded immediately. Names and numbers are not stored.',
  },
  'scan.pickError': { ko: '이미지 선택 오류', en: 'Image selection error' },
  'scan.extractError': { ko: '분석 중 오류가 발생했어요.', en: 'An error occurred during analysis.' },
  'scan.viewfinderHint': { ko: '차트 이미지 선택 (Phase 0)', en: 'Pick a chart image (Phase 0)' },
  'scan.pickImage': { ko: '차트 이미지 선택', en: 'Pick a chart image' },
  'scan.pickImageA11y': { ko: '차트 이미지 선택', en: 'Pick a chart image' },
  'scan.picking': { ko: '불러오는 중…', en: 'Loading…' },
  'scan.extracting': { ko: '익명 처리 중…', en: 'Anonymizing…' },
  'scan.extractingNote': { ko: '이미지는 처리 즉시 폐기돼요', en: 'The image is discarded right after processing' },
  'scan.reviewEyebrow': { ko: '스캔 결과 (수정 가능)', en: 'Scan result (editable)' },
  'scan.reviewNote': {
    ko: '자동 생성된 별칭은 이름이 아닌 진단 태그 기반이에요. 필요하면 직접 수정한 뒤 목록에 추가하세요.',
    en: 'The auto-generated alias is based on diagnosis tags, not a name. Edit it if needed, then add it to the list.',
  },
  'scan.aliasLabel': { ko: '별칭 (이름 입력 금지)', en: 'Alias (no name)' },
  'scan.aliasPlaceholder': { ko: '예: 침대7 #폐렴', en: 'e.g. Bed 7 #pneumonia' },
  'scan.aliasA11y': {
    ko: '환자 별칭 — 침대번호와 진단 태그만 입력하세요',
    en: 'Patient alias — enter bed number and diagnosis tags only',
  },
  'scan.diagnosisLabel': { ko: '진단명', en: 'Diagnosis' },
  'scan.diagnosisPlaceholder': { ko: '예: 폐렴, 심부전', en: 'e.g. pneumonia, heart failure' },
  'scan.diagnosisA11y': { ko: '진단명 입력', en: 'Enter diagnosis' },
  'scan.diagnosisUnset': { ko: '진단 미설정', en: 'No diagnosis' },
  'scan.roomLabel': { ko: '호실 (선택, 비우면 자동)', en: 'Room (optional, auto if blank)' },
  'scan.roomPlaceholder': { ko: '예: 712', en: 'e.g. 712' },
  'scan.roomA11y': { ko: '환자 호실 (선택)', en: 'Patient room (optional)' },
  'scan.roomUnit': { ko: '호', en: 'Room' },
  'scan.confirm': { ko: '목록에 추가', en: 'Add to list' },
  'scan.confirmA11y': { ko: '스캔 결과를 목록에 추가', en: 'Add the scan result to the list' },
  'scan.retry': { ko: '다시 선택', en: 'Pick again' },
  'scan.retryA11y': { ko: '다시 선택', en: 'Pick again' },

  // ---------------------------------------------------------------
  // PhiWarningBanner (R261 — 공유 organism)
  // ---------------------------------------------------------------
  'phibanner.staticA11y': {
    ko: 'PHI 입력 안내: 환자 이름 대신 침대 번호와 별칭을 사용하세요',
    en: 'PHI notice: use a bed number and alias instead of the patient name',
  },
  'phibanner.staticTitle': { ko: 'PHI 입력 주의', en: 'PHI input caution' },
  'phibanner.staticBody': {
    ko: '환자 이름 대신 침대 번호·별칭을 사용하세요.\n본 앱은 PHI를 저장하지 않습니다.\n메모는 30일 후 자동 삭제됩니다.',
    en: 'Use a bed number or alias instead of the patient name.\nThis app does not store PHI.\nNotes are auto-deleted after 30 days.',
  },
  'phibanner.warningA11y': { ko: 'PHI 경고: {reason}', en: 'PHI warning: {reason}' },
  'phibanner.defaultReason': {
    ko: '개인정보가 포함된 것 같습니다',
    en: 'This may contain personal information',
  },
  'phibanner.warningTitle': { ko: '개인정보 입력 감지', en: 'Personal info input detected' },
  'phibanner.warningBody2': {
    ko: '환자 이름·주민번호·전화번호는 입력하지 마세요.',
    en: 'Do not enter the patient name, ID number, or phone number.',
  },
  'phibanner.dismiss': { ko: '경고 닫기', en: 'Dismiss warning' },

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
  // ScorePanel (임상 점수 참고 패널) — R262
  // Chrome only. Score names / criteria / interpretations are DATA
  // (rendered from the score registry, not localized here).
  // F250: informational nouns only.
  // ---------------------------------------------------------------
  'scorepanel.title': { ko: '점수 참고 정보', en: 'Score reference' },
  'scorepanel.whenToUse': { ko: '참고 시기', en: 'When to reference' },
  'scorepanel.sourceLink': { ko: '학회 자료', en: 'Society reference' },
  'scorepanel.calcAvailable': { ko: '점수 참고', en: 'Score reference' },
  'scorepanel.calcPending': { ko: '추후 추가', en: 'Coming soon' },
  'scorepanel.close': { ko: '닫기', en: 'Close' },
  'scorepanel.empty': {
    ko: '이 분류에 매핑된 참고 점수가 없습니다',
    en: 'No reference scores are mapped to this category',
  },
  'scorepanel.disclaimer': {
    ko: '본 정보는 참고용 학습 자료입니다. 임상 판단은 담당 의료진 소관입니다.',
    en: 'This is reference study material. Clinical judgment remains with the responsible clinician.',
  },
  'scorepanel.a11yClose': { ko: '점수 panel 닫기', en: 'Close score panel' },
  'scorepanel.a11ySourceOpen': {
    ko: '{name} 학회 참고 자료 열기',
    en: 'Open {name} society reference',
  },
  'scorepanel.a11yCalc': { ko: '{name} 점수 계산기', en: '{name} score calculator' },
  'scorepanel.a11yCalcPending': {
    ko: '{name} 계산기 — 추후 추가 예정',
    en: '{name} calculator — coming soon',
  },

  // ---------------------------------------------------------------
  // DosePanel (약물 용량 참고 패널) — R262
  // Chrome only. Drug names / doses / units / routes / renal text are DATA
  // (rendered from the dosing registry, not localized here).
  // F250: informational reference nouns only — never administer/prescribe.
  // ---------------------------------------------------------------
  'dosepanel.title': { ko: '약물 dose 참고', en: 'Dose reference' },
  'dosepanel.dept.all': { ko: '전체', en: 'All' },
  'dosepanel.dept.im': { ko: '내과', en: 'Internal med' },
  'dosepanel.dept.sx': { ko: '외과', en: 'Surgery' },
  'dosepanel.dept.er': { ko: '응급', en: 'Emergency' },
  'dosepanel.dept.peds': { ko: '소아', en: 'Pediatrics' },
  'dosepanel.dept.psych': { ko: '정신', en: 'Psychiatry' },
  'dosepanel.safety.reference': { ko: '참고', en: 'Reference' },
  'dosepanel.safety.caution': { ko: '주의', en: 'Caution' },
  'dosepanel.safety.contraindicated': { ko: '금기 가능', en: 'Possibly contraindicated' },
  'dosepanel.estimateNote': {
    ko: '참고용 추정치 — 임상 확인 필요',
    en: 'Reference estimate — clinical confirmation required',
  },
  'dosepanel.maxLabel': { ko: '최대', en: 'Max' },
  'dosepanel.weightEgfrPrompt': {
    ko: '체중·eGFR 입력 시 맞춤 추정치 출력 가능',
    en: 'Enter weight and eGFR for a tailored estimate',
  },
  'dosepanel.enterArrow': { ko: '입력 →', en: 'Enter →' },
  'dosepanel.refFallback': { ko: 'KFDA 허가 정보', en: 'KFDA approval information' },
  'dosepanel.disclaimer': {
    ko: '임상 판단은 의료진의 책임. dose 는 참고용 출력 — 직접 확인 필요.',
    en: 'Clinical judgment remains with the clinician. Doses are reference output — verify directly.',
  },
  'dosepanel.searchPlaceholder': {
    ko: '약물 이름 또는 분류 검색…',
    en: 'Search drug name or class…',
  },
  'dosepanel.weightChip': { ko: '체중 {n} kg', en: 'Weight {n} kg' },
  'dosepanel.egfrChip': { ko: 'eGFR {n}', en: 'eGFR {n}' },
  'dosepanel.countLabel': {
    ko: '{n}개 약물 참고 정보',
    en: '{n} drug reference entries',
  },
  'dosepanel.noResults': { ko: '검색 결과 없음', en: 'No results' },
  'dosepanel.emptyHint': {
    ko: '다른 약물 이름 또는 분류어로 검색하세요.',
    en: 'Try a different drug name or class.',
  },
  'dosepanel.missingParams': {
    ko: '체중·eGFR 미입력 — 가이드라인 기준 범위만 출력됩니다.',
    en: 'Weight and eGFR missing — only guideline reference ranges are shown.',
  },
  'dosepanel.enter': { ko: '입력', en: 'Enter' },
  'dosepanel.a11yClose': { ko: '약물 dose 패널 닫기', en: 'Close dose panel' },
  'dosepanel.a11ySafety': { ko: '안전 분류: {label}', en: 'Safety class: {label}' },
  'dosepanel.a11yCard': {
    ko: '{name} 약물 dose 참고 정보',
    en: '{name} dose reference',
  },
  'dosepanel.a11yEditWeightEgfr': {
    ko: '체중·eGFR 입력하기',
    en: 'Enter weight and eGFR',
  },
  'dosepanel.a11yRefLink': {
    ko: '{name} 참고 자료 외부 링크',
    en: '{name} reference external link',
  },
  'dosepanel.a11ySearch': { ko: '약물 검색 입력', en: 'Drug search input' },
  'dosepanel.a11yDeptFilter': { ko: '{label} 분과 필터', en: '{label} department filter' },
  'dosepanel.a11yEditPatient': { ko: '환자 정보 입력하기', en: 'Enter patient details' },

  // ---------------------------------------------------------------
  // OncallWidget (당직 위젯) — R262
  // Chrome only. Doctor names / notes / phone the user entered are DATA.
  // ---------------------------------------------------------------
  'oncall.shift.day': { ko: '주간', en: 'Day' },
  'oncall.shift.night': { ko: '야간', en: 'Night' },
  'oncall.shift.overnight': { ko: '24시간', en: '24h' },
  'oncall.date.today': { ko: '오늘', en: 'Today' },
  'oncall.date.tomorrow': { ko: '내일', en: 'Tomorrow' },
  'oncall.date.yesterday': { ko: '어제', en: 'Yesterday' },
  'oncall.date.monthDay': { ko: '{m}월 {d}일', en: '{m}/{d}' },
  'oncall.eyebrow': { ko: '오늘 당직', en: 'On call today' },
  'oncall.phone': { ko: '전화', en: 'Call' },
  'oncall.page': { ko: '페이지', en: 'Page' },
  'oncall.empty': { ko: '{date} 당직 일정이 없습니다', en: 'No on-call schedule for {date}' },
  'oncall.addSchedule': { ko: '당직표 추가 →', en: 'Add schedule →' },
  'oncall.viewAll': { ko: '전체 당직표 보기', en: 'View full schedule' },
  'oncall.a11yWidget': { ko: '{dept} 당직표', en: '{dept} on-call schedule' },
  'oncall.a11yDoctor': { ko: '당직 의사: {name}', en: 'On-call doctor: {name}' },
  'oncall.a11yPhone': { ko: '{name}에게 전화', en: 'Call {name}' },
  'oncall.a11yPage': { ko: '{name}에게 페이지', en: 'Page {name}' },
  'oncall.a11yPrevDay': { ko: '이전 날', en: 'Previous day' },
  'oncall.a11yNextDay': { ko: '다음 날', en: 'Next day' },
  'oncall.a11yEmpty': { ko: '당직 일정 없음', en: 'No on-call schedule' },
  'oncall.a11yAddSchedule': { ko: '당직표 추가', en: 'Add schedule' },
  'oncall.a11yViewAll': { ko: '전체 당직표 보기', en: 'View full schedule' },

  // ---------------------------------------------------------------
  // CommandPalette (UX02) — palette CHROME only.
  // Search RESULT items (title/subtitle) come from universalSearch
  // STATIC_SHORTCUTS + live data and stay Korean DATA — not translated here.
  // Result-type category labels (가이드라인/점수/계산기 …) ARE chrome and
  // render by lang via cmdpalette.type.*.
  // ---------------------------------------------------------------
  'cmdpalette.placeholder': { ko: '검색어를 입력해주세요', en: 'Type to search…' },
  'cmdpalette.a11ySearch': { ko: '명령 팔레트 검색', en: 'Command palette search' },
  'cmdpalette.a11yHint': { ko: '가이드라인, 계산기, 점수 등을 검색하세요', en: 'Search guidelines, calculators, scores, and more' },
  'cmdpalette.a11yClear': { ko: '검색어 지우기', en: 'Clear search' },
  'cmdpalette.a11yClose': { ko: '명령 팔레트 닫기', en: 'Close command palette' },
  'cmdpalette.a11yTitle': { ko: '명령 팔레트', en: 'Command palette' },
  'cmdpalette.emptyNoResults': { ko: '결과 없음', en: 'No results' },
  'cmdpalette.emptyPrompt': { ko: '검색해 보세요', en: 'Start searching' },
  'cmdpalette.emptyTryOther': { ko: '다른 키워드를 시도해보세요', en: 'Try a different keyword' },
  'cmdpalette.emptyHint': {
    ko: '가이드라인, 점수, 계산기, 즐겨찾기를 한 번에 검색',
    en: 'Search guidelines, scores, calculators, and bookmarks at once',
  },
  'cmdpalette.kbdOpen': { ko: ' 로 열기 · ', en: ' to open · ' },
  'cmdpalette.kbdClose': { ko: ' 로 닫기', en: ' to close' },
  'cmdpalette.footerHints': {
    ko: '↑↓ 이동 · Enter 선택 · Esc 닫기',
    en: '↑↓ navigate · Enter select · Esc close',
  },
  // Result-type category labels (section headers + type badges + a11y)
  'cmdpalette.type.guideline': { ko: '가이드라인', en: 'Guidelines' },
  'cmdpalette.type.card': { ko: '카드', en: 'Cards' },
  'cmdpalette.type.score': { ko: '점수', en: 'Scores' },
  'cmdpalette.type.calc': { ko: '계산기', en: 'Calculators' },
  'cmdpalette.type.bookmark': { ko: '북마크', en: 'Bookmarks' },
  'cmdpalette.type.note': { ko: 'SR 카드', en: 'SR cards' },
  'cmdpalette.type.page': { ko: '페이지', en: 'Pages' },
  'cmdpalette.type.shortcut': { ko: '단축키', en: 'Shortcuts' },

  // ---------------------------------------------------------------
  // GuidelineReader — reading-mode CHROME only.
  // Guideline body/section content is DATA (props) and never translated.
  // ---------------------------------------------------------------
  'guidelinereader.embedNotice': {
    ko: '본문 임베드 모드 — 검색은 학회 페이지에서 직접 이용하세요.',
    en: 'Embedded view — search directly on the society page.',
  },
  'guidelinereader.tier3Note': {
    ko: '외부 학회 페이지에서 본문을 열람하세요.',
    en: 'View the full text on the external society page.',
  },
  'guidelinereader.garbledTitle': {
    ko: '본문 추출 품질이 낮아 PDF 모드를 권장합니다',
    en: 'Extraction quality is low — PDF mode is recommended',
  },
  'guidelinereader.garbledBody': {
    ko: '학회 PDF 의 폰트 매핑 정보가 누락되어 본문이 깨져 보일 수 있어, 학회 공식 페이지를 자동으로 보여드리고 있습니다.',
    en: 'The society PDF is missing font-mapping data, so the text may appear garbled — the official society page is shown instead.',
  },
  'guidelinereader.ocrBadge': { ko: 'OCR 추출', en: 'OCR' },
  'guidelinereader.modeText': { ko: '텍스트', en: 'Text' },
  'guidelinereader.modePdf': { ko: 'PDF', en: 'PDF' },
  'guidelinereader.modeSplit': { ko: '분할', en: 'Split' },
  'guidelinereader.matchCount': { ko: '{count}개 일치', en: '{count} matches' },
  'guidelinereader.searchEmptyTitle': { ko: '검색 결과 없음', en: 'No results' },
  'guidelinereader.searchEmptyBody': {
    ko: '다른 키워드로 시도해보세요.',
    en: 'Try a different keyword.',
  },
  'guidelinereader.referencesLabel': { ko: '참고', en: 'References' },
  'guidelinereader.a11yCollapse': { ko: '접기', en: 'Collapse' },
  'guidelinereader.a11yExpand': { ko: '펼치기', en: 'Expand' },

  // ---------------------------------------------------------------
  // SearchFilterChipBar (F012) — filter-bar CHROME.
  // Society names (SOCIETY_LIST.nameKo) are Korean DATA and not translated.
  // DocTypeFilter values stay Korean (store keys); display labels render by
  // lang via searchfilter.doctype.*.
  // ---------------------------------------------------------------
  'searchfilter.a11yBar': { ko: '검색 필터', en: 'Search filters' },
  'searchfilter.applied': { ko: '필터 {count}개 적용', en: '{count} filters applied' },
  'searchfilter.clearAll': { ko: '전체 해제', en: 'Clear all' },
  'searchfilter.a11yClearAll': { ko: '전체 필터 해제', en: 'Clear all filters' },
  'searchfilter.rowSociety': { ko: '학회', en: 'Society' },
  'searchfilter.rowYear': { ko: '연도', en: 'Year' },
  'searchfilter.rowType': { ko: '유형', en: 'Type' },
  'searchfilter.a11ySocietyRow': { ko: '학회 필터', en: 'Society filter' },
  'searchfilter.a11yYearRow': { ko: '연도 범위 필터', en: 'Year range filter' },
  'searchfilter.a11yTypeRow': { ko: '문서 유형 필터', en: 'Document type filter' },
  'searchfilter.a11ySocietyChip': { ko: '{name} 학회 필터', en: '{name} society filter' },
  'searchfilter.a11yYearChip': { ko: '연도 {label} 필터', en: 'Year {label} filter' },
  'searchfilter.a11yTypeChip': { ko: '{label} 유형 필터', en: '{label} type filter' },
  // Year-range labels
  'searchfilter.year.all': { ko: '전체', en: 'All' },
  'searchfilter.year.last5': { ko: '최근 5년', en: 'Last 5 years' },
  'searchfilter.year.last2': { ko: '최근 2년', en: 'Last 2 years' },
  // Doc-type display labels (store value stays Korean)
  'searchfilter.doctype.전체': { ko: '전체', en: 'All' },
  'searchfilter.doctype.가이드라인': { ko: '가이드라인', en: 'Guidelines' },
  'searchfilter.doctype.카드': { ko: '카드', en: 'Cards' },
  'searchfilter.doctype.점수': { ko: '점수', en: 'Scores' },
  'searchfilter.doctype.보험': { ko: '보험', en: 'Insurance' },
  'searchfilter.doctype.약물': { ko: '약물', en: 'Drugs' },

  // ---------------------------------------------------------------
  // PubMedQueryBuilder (R173b) — chip-button query builder CHROME only.
  // Palette CHIP labels (심장학 / RCT / 최근 5년 …) and PubMed search TERMS
  // are reference DATA tied to pubmedTerm and are NOT translated here.
  // PubMed operators (AND/OR/NOT) are language-neutral.
  // ---------------------------------------------------------------
  'pubmedqb.section.specialty': { ko: '분과', en: 'Specialty' },
  'pubmedqb.section.studyType': { ko: 'Study type', en: 'Study type' },
  'pubmedqb.section.year': { ko: '연도', en: 'Year' },
  'pubmedqb.section.keyword': { ko: '검색어 직접 입력', en: 'Custom search term' },
  'pubmedqb.keyword.placeholder': { ko: '예: heart failure, sepsis, KDIGO', en: 'e.g. heart failure, sepsis, KDIGO' },
  'pubmedqb.keyword.inputA11y': { ko: 'PubMed 검색어 입력', en: 'PubMed search term input' },
  'pubmedqb.keyword.add': { ko: '추가', en: 'Add' },
  'pubmedqb.keyword.addA11y': { ko: '검색어 추가', en: 'Add search term' },
  'pubmedqb.chip.addA11y': { ko: '{label} 추가', en: 'Add {label}' },
  'pubmedqb.selected.title': { ko: '선택된 query · {count}개', en: 'Selected query · {count}' },
  'pubmedqb.selected.clear': { ko: '모두 제거', en: 'Clear all' },
  'pubmedqb.selected.clearA11y': { ko: '모두 제거', en: 'Clear all' },
  'pubmedqb.selected.orderA11y': { ko: '{label} — 순서 {index}', en: '{label} — position {index}' },
  'pubmedqb.selected.moveUpA11y': { ko: '{label} 위로 이동', en: 'Move {label} up' },
  'pubmedqb.selected.moveDownA11y': { ko: '{label} 아래로 이동', en: 'Move {label} down' },
  'pubmedqb.selected.removeA11y': { ko: '{label} 제거', en: 'Remove {label}' },
  'pubmedqb.empty.title': { ko: '위 chip 을 눌러서 query 를 조립하세요', en: 'Tap a chip above to assemble a query' },
  'pubmedqb.empty.hintWeb': { ko: '선택 후 drag-and-drop 또는 ▲▼ 버튼으로 순서 조정', en: 'Reorder by drag-and-drop or the ▲▼ buttons' },
  'pubmedqb.empty.hintNative': { ko: '▲▼ 버튼으로 순서 조정', en: 'Reorder with the ▲▼ buttons' },
  'pubmedqb.search.withTerms': { ko: 'PubMed 검색 ({count} terms)', en: 'PubMed search ({count} terms)' },
  'pubmedqb.search.open': { ko: 'PubMed 열기', en: 'Open PubMed' },
  'pubmedqb.search.a11y': { ko: 'PubMed 검색', en: 'PubMed search' },
  'pubmedqb.urlA11y': { ko: '조립된 PubMed URL', en: 'Assembled PubMed URL' },

  // ---------------------------------------------------------------
  // QuickReferenceCard (Pattern G) — "5-second reference card" CHROME only.
  // Recommendation text, drug names, and score names come from props
  // (quick_ref DATA) and are NOT translated here.
  // ---------------------------------------------------------------
  'quickref.cardA11y': { ko: '빠른 참조 카드', en: 'Quick reference card' },
  'quickref.header': { ko: '빠른 참조', en: 'Quick reference' },
  'quickref.headerTag': { ko: '교육·참고용', en: 'Educational reference' },
  'quickref.drugs': { ko: '주요 약제', en: 'Key drugs' },
  'quickref.scores': { ko: '관련 점수·도구', en: 'Related scores · tools' },
  'quickref.shortcut.cards': { ko: '카드', en: 'Cards' },
  'quickref.shortcut.calc': { ko: '계산기', en: 'Calculator' },
  'quickref.shortcut.insurance': { ko: '보험', en: 'Insurance' },
  'quickref.shortcut.body': { ko: '본문', en: 'Full text' },
  'quickref.shortcut.cardsA11yCount': { ko: '카드 탭으로 이동 ({count}개)', en: 'Go to Cards tab ({count})' },
  'quickref.shortcut.cardsA11y': { ko: '카드 탭으로 이동', en: 'Go to Cards tab' },
  'quickref.shortcut.calcA11y': { ko: '관련 점수 계산기로 이동', en: 'Go to related score calculator' },
  'quickref.shortcut.insuranceA11y': { ko: '건강보험 EDI 조회로 이동', en: 'Go to health-insurance EDI lookup' },
  'quickref.shortcut.bodyA11y': { ko: '본문으로 스크롤', en: 'Scroll to full text' },

  // ---------------------------------------------------------------
  // AlgorithmFlowView (Pattern F) — flow renderer CHROME only.
  // Step labels / conditions / actions / branch conditionLabels /
  // citation quotes / section headings come from props (algorithm DATA)
  // and are NOT translated here. Class labels (Class I/IIa…) are
  // language-neutral and live in CLASS_COLOR.
  // ---------------------------------------------------------------
  'algoflow.eyebrow': { ko: '알고리듬 (베타)', en: 'Algorithm (beta)' },
  'algoflow.stats': { ko: '{steps} 단계 · 인용 {citations} 개', en: '{steps} steps · {citations} citations' },
  'algoflow.close': { ko: '닫기', en: 'Close' },
  'algoflow.criticalBranch': { ko: '중대 분기', en: 'Critical branch' },
  'algoflow.conditionLabel': { ko: '분기 기준', en: 'Branch criteria' },
  'algoflow.actionsLabel': { ko: '참고 단계', en: 'Reference steps' },
  'algoflow.branchesLabel': { ko: '이어지는 단계', en: 'Next steps' },
  'algoflow.branchA11y': { ko: '{label}: {target}', en: '{label}: {target}' },
  'algoflow.citationLabel': { ko: '인용', en: 'Citation' },
  'algoflow.citationSection': { ko: '§{section}{heading} 섹션 보기', en: '§{section}{heading} section' },
  'algoflow.citationSectionA11y': { ko: '본문 섹션 보기', en: 'View source section' },
  'algoflow.zoom': { ko: '확대 · 축소', en: 'Zoom' },
  'algoflow.zoomOut': { ko: '축소', en: 'Zoom out' },
  'algoflow.zoomIn': { ko: '확대', en: 'Zoom in' },

  // ---------------------------------------------------------------
  // StreakDetailModal (EN01) — 연속 학습 기록 상세 모달 CHROME only.
  // Streak counts / dates are DATA (from srCards store) — only the
  // surrounding labels, milestone copy, and date FORMAT are localized.
  // F250: 학습 활동 verbiage only — no clinical action verbs.
  // ---------------------------------------------------------------
  'streakmodal.title': { ko: '오늘의 학습 streak', en: "Today's learning streak" },
  'streakmodal.dayUnit': { ko: '일', en: 'd' },
  // Date format around DATA numbers ({m}/{d} are streak dates)
  'streakmodal.dateLabel': { ko: '{m}월 {d}일', en: '{m}/{d}' },
  // Motivational milestones — {remaining}/{current} are DATA numbers
  'streakmodal.motivate.start': {
    ko: '오늘 첫 카드 1개부터 시작해요',
    en: 'Start today with your first card',
  },
  'streakmodal.motivate.toWeek': {
    ko: '꾸준히 쌓는 중! 7일까지 {remaining}일',
    en: 'Keep it going! {remaining} days to 7',
  },
  'streakmodal.motivate.toMonth': {
    ko: '학습 streak 일주일 넘었어요! 한 달 도전 {remaining}일',
    en: 'Over a week! {remaining} days to a full month',
  },
  'streakmodal.motivate.over': {
    ko: '{current}일 — 진짜 대단해요',
    en: '{current} days — amazing work',
  },
  // Freeze token label ({n} is DATA count)
  'streakmodal.freeze.none': { ko: '없음', en: 'None' },
  'streakmodal.freeze.one': { ko: '❄️ 1개', en: '❄️ 1' },
  'streakmodal.freeze.two': { ko: '❄️❄️ 2개', en: '❄️❄️ 2' },
  // Stats row labels
  'streakmodal.stat.longest': { ko: '최장 학습 streak', en: 'Longest learning streak' },
  'streakmodal.stat.freezeHeld': { ko: '보유 freeze', en: 'Freeze held' },
  'streakmodal.stat.longestValue': { ko: '{n}일', en: '{n}d' },
  // Freeze usage section
  'streakmodal.freezeSection.title': { ko: 'Freeze 사용', en: 'Use freeze' },
  'streakmodal.freezeSection.desc': {
    ko: '최근 3일 중 하루를 선택해 freeze 토큰을 사용하면 학습 streak 이 유지됩니다.',
    en: 'Pick a day from the last 3 to spend a freeze token and keep your learning streak.',
  },
  'streakmodal.freezeSection.rowLabel': {
    ko: '{date} freeze 사용',
    en: 'Use freeze for {date}',
  },
  'streakmodal.freezeSection.tokenOne': { ko: '토큰 1개', en: '1 token' },
  // Empty freeze state
  'streakmodal.freezeEmpty': {
    ko: 'freeze 토큰이 없어요. 매주 일요일 자동으로 +1 지급됩니다 (최대 2개).',
    en: 'No freeze tokens. You get +1 automatically every Sunday (up to 2).',
  },
  // Info note
  'streakmodal.infoNote': {
    ko: '매일 SR 카드를 1개 이상 review 하면 학습 streak 이 쌓입니다. freeze 토큰은 매주 일요일 +1 지급 (최대 2개).',
    en: 'Review at least one SR card each day to build your learning streak. Freeze tokens are granted +1 every Sunday (up to 2).',
  },
  // Alerts
  'streakmodal.alert.usedTitle': { ko: 'Freeze 사용', en: 'Freeze used' },
  'streakmodal.alert.usedBody': {
    ko: '{date} freeze 토큰 사용 완료.\n학습 streak 이 유지됩니다.',
    en: 'Freeze token used for {date}.\nYour learning streak is preserved.',
  },
  'streakmodal.alert.failTitle': { ko: 'Freeze 사용 불가', en: 'Freeze unavailable' },
  'streakmodal.alert.failBody': {
    ko: '해당 날짜에는 freeze 를 사용할 수 없습니다.',
    en: 'Freeze cannot be used for that day.',
  },
  'streakmodal.alert.confirm': { ko: '확인', en: 'OK' },
  // Close + a11y
  'streakmodal.close': { ko: '닫기', en: 'Close' },
  'streakmodal.a11yClose': { ko: '닫기', en: 'Close' },
  'streakmodal.a11yBackdropClose': { ko: '모달 닫기', en: 'Close modal' },

  // ---------------------------------------------------------------
  // ComparisonView (Pattern B) — guideline side-by-side CHROME only.
  // Compared guideline bodies, recommendation text, society names,
  // versions, and section headings come from props (DATA) and are
  // NOT translated here. {n} placeholders are DATA counts.
  // F250: informational nouns only — 권고 = recommendation (noun).
  // ---------------------------------------------------------------
  'comparison.header': { ko: '가이드라인 비교 ({n}개)', en: 'Guideline comparison ({n})' },
  'comparison.eduTag': { ko: '교육·참고용', en: 'Educational reference' },
  // Diff legend
  'comparison.legend.same': { ko: '동일 권고', en: 'Same recommendation' },
  'comparison.legend.differ': { ko: '수치 차이', en: 'Value difference' },
  'comparison.legend.new': { ko: '신규 추가', en: 'New addition' },
  // Summary strip
  'comparison.summary.recCount': { ko: '권고 수', en: 'Recommendation count' },
  'comparison.summary.common': { ko: '공통 권고 {n}개', en: '{n} shared recommendations' },
  'comparison.summary.note': {
    ko: '교육·참고용 · 진료 판단은 의료진의 책임입니다',
    en: 'Educational reference · clinical judgment remains with the clinician',
  },
  // Column / section labels
  'comparison.col.recommendations': { ko: '권고 사항', en: 'Recommendations' },
  'comparison.col.moreRecs': { ko: '+{n}개 더 (원문 참조)', en: '+{n} more (see source)' },
  'comparison.col.moreParas': { ko: '+{n}개 문단', en: '+{n} paragraphs' },
  'comparison.col.allSections': {
    ko: '전체 {n}개 섹션 — 원문에서 확인',
    en: 'All {n} sections — view in source',
  },
  // Empty-column stubs
  'comparison.empty.short': { ko: '본문 대기 중', en: 'Body pending' },
  'comparison.empty.long': {
    ko: '본문이 아직 준비되지 않았습니다. 학회 원문을 직접 확인하세요.',
    en: 'The body is not ready yet. Check the society source directly.',
  },
  // Diff-cell a11y
  'comparison.a11y.recNew': { ko: '권고 (신규): {text}', en: 'Recommendation (new): {text}' },
  'comparison.a11y.recDiffer': { ko: '권고 (차이): {text}', en: 'Recommendation (difference): {text}' },
  'comparison.a11y.rec': { ko: '권고: {text}', en: 'Recommendation: {text}' },
  // Tab a11y
  'comparison.a11y.tab': { ko: '{name} {version} 탭', en: '{name} {version} tab' },
  // Footer disclaimer
  'comparison.footer': {
    ko: '교육·참고용 · 수치 차이는 임상 맥락에 따라 다를 수 있습니다 · 진료 판단은 의료진의 책임입니다',
    en: 'Educational reference · value differences vary by clinical context · clinical judgment remains with the clinician',
  },

  // ---------------------------------------------------------------
  // SymptomSearchSheet — symptom → guideline section search CHROME.
  // Search RESULTS (heading / snippet / guideline titles), extracted
  // chips, and region DATA come from sectionMatch + props and are NOT
  // translated here. Region display labels ARE chrome (symptomsheet.region.*).
  // F250: informational nouns only — "참고" reference, never prescribe.
  // ---------------------------------------------------------------
  'symptomsheet.title': { ko: '증상으로 가이드라인 찾기', en: 'Find guidelines by symptom' },
  'symptomsheet.a11yClose': { ko: '닫기', en: 'Close' },
  'symptomsheet.a11yBackdropClose': { ko: '시트 닫기', en: 'Close sheet' },
  // Extracted-token chips section
  'symptomsheet.chips.header': { ko: '메모에서 추출된 토큰', en: 'Tokens extracted from memo' },
  // Extra query input
  'symptomsheet.input.placeholder': { ko: '추가 증상/수치 입력 (선택)', en: 'Add symptoms/values (optional)' },
  'symptomsheet.input.a11y': { ko: '추가 증상/수치 입력', en: 'Add symptoms or values' },
  // Search button
  'symptomsheet.search.loading': { ko: '로딩 중...', en: 'Loading…' },
  'symptomsheet.search.cta': { ko: '관련 섹션 찾기', en: 'Find related sections' },
  'symptomsheet.search.a11y': { ko: '관련 섹션 검색', en: 'Search related sections' },
  // Disclaimer
  'symptomsheet.disclaimer': {
    ko: '참고용 — 실제 진단·처방은 의료진의 판단에 따라야 합니다.',
    en: 'Reference only — actual clinical decisions rest with the clinician.',
  },
  // Loading
  'symptomsheet.bodiesLoading': { ko: '가이드라인 로딩 중...', en: 'Loading guidelines…' },
  // Results
  'symptomsheet.results.header': { ko: '관련 섹션 {n}건', en: '{n} related sections' },
  'symptomsheet.results.attach': { ko: '메모에 첨부', en: 'Attach to memo' },
  'symptomsheet.results.attachA11y': { ko: '{heading} 메모에 첨부', en: 'Attach {heading} to memo' },
  // Empty state
  'symptomsheet.empty.title': { ko: '관련 섹션 없음', en: 'No related sections' },
  'symptomsheet.empty.body': {
    ko: '더 구체적인 증상이나 수치를 추가해보세요.',
    en: 'Try adding more specific symptoms or values.',
  },
  // Region display labels (search result region is DATA; these are chrome)
  'symptomsheet.region.kr': { ko: '한국', en: 'Korea' },
  'symptomsheet.region.us': { ko: '미국', en: 'USA' },
  'symptomsheet.region.eu': { ko: '유럽', en: 'Europe' },
  'symptomsheet.region.jp': { ko: '일본', en: 'Japan' },
  'symptomsheet.region.global': { ko: '국제', en: 'International' },

  // ---------------------------------------------------------------
  // MyTubesSection — "자주 가는 길 / 내가 빚은 길" 홈 섹션 (UI chrome only).
  // Tube names + step labels are DATA from the myTubes store and are
  // NOT translated here. Only the section scaffolding is localized.
  // ---------------------------------------------------------------
  'mytubes.titleEmpty': { ko: '자주 가는 길', en: 'Frequent paths' },
  'mytubes.title': { ko: '자주 가는 길 · 내가 빚은 길', en: 'Frequent paths · your own paths' },
  'mytubes.demoSeed': { ko: '🧪 데모 길 채우기', en: '🧪 Seed demo paths' },
  'mytubes.a11yDemoSeed': { ko: '데모 길 채우기', en: 'Seed demo paths' },
  'mytubes.empty': {
    ko: '자주 지나는 화면이 모이면 여기 ‘길’로 남아요 — 쓸수록 굵어집니다.',
    en: 'Screens you pass often gather here as a “path” — the more you use it, the thicker it grows.',
  },
  'mytubes.suggestionHeader': { ko: '최근 이 동선을 지났어요', en: 'You took this route recently' },
  'mytubes.suggestionCount': { ko: '{count}회', en: '{count}×' },
  'mytubes.saveCta': { ko: '길로 저장', en: 'Save as path' },
  'mytubes.a11ySave': { ko: '이 동선을 길로 저장', en: 'Save this route as a path' },
  'mytubes.a11yOpen': { ko: '{name} 열기', en: 'Open {name}' },

  // ---------------------------------------------------------------
  // RecommendationsSummary — 권고 등급 요약 박스 (UI chrome only).
  // Recommendation text (rec.text) is DATA from props and is NOT
  // translated. Class labels (Class I/IIa/IIb/III) are clinical
  // scaffolding kept in BUCKET_META { labelKo/labelEn, tooltipKo/En }.
  // ---------------------------------------------------------------
  'recsummary.title': { ko: '권고 등급 요약', en: 'Recommendation classes' },
  'recsummary.a11ySummary': { ko: '권고 등급 요약', en: 'Recommendation class summary' },
  'recsummary.count': { ko: '· {count}개', en: '· {count}' },
  'recsummary.collapse': { ko: '접기', en: 'Collapse' },
  'recsummary.expandMore': { ko: '+{count}개 더 보기', en: '+{count} more' },
  'recsummary.a11yCollapse': { ko: '접기', en: 'Collapse' },
  'recsummary.a11yExpandMore': { ko: '{count}개 더 보기', en: '{count} more' },
  'recsummary.disclaimer': {
    ko: '본문 텍스트에서 자동 추출. 임상 판단은 의료진의 책임입니다.',
    en: 'Auto-extracted from the body text. Clinical judgment rests with the clinician.',
  },

  // ---------------------------------------------------------------
  // PhraseChips — 메모 빠른 입력 문구 칩 (UI chrome only).
  // The SAFE_PHRASES chips themselves are clinical shorthand DATA the
  // user inserts into notes and are NOT translated here.
  // ---------------------------------------------------------------
  'phrasechips.header': { ko: '빠른 입력', en: 'Quick insert' },
  'phrasechips.a11yList': { ko: '빠른 입력 문구 목록', en: 'Quick insert phrase list' },
  'phrasechips.a11yInsert': { ko: '"{phrase}" 입력', en: 'Insert “{phrase}”' },

  // ---------------------------------------------------------------
  // TutorialOverlay — onboarding coach-mark copy (chrome).
  // All step titles/bodies are in-app onboarding copy → localized.
  // 6 steps mirror TUTORIAL_STEPS in src/stores/tutorial.ts.
  // F250: noun-form, no clinical action language.
  // ---------------------------------------------------------------
  'tutorial.step1.title': { ko: '통합 검색', en: 'Unified search' },
  'tutorial.step1.body': {
    ko: '여기서 가이드라인, 점수, 약물, 학습 내용을 한 번에 검색할 수 있어요.',
    en: 'Search guidelines, scores, drugs, and study material all in one place.',
  },
  'tutorial.step2.title': { ko: '회진 모드', en: 'Rounds mode' },
  'tutorial.step2.body': {
    ko: '환자별 카드, 점수 계산기, 메모를 한 곳에 정리할 수 있어요.',
    en: 'Keep per-patient cards, score calculators, and notes together in one place.',
  },
  'tutorial.step3.title': { ko: '가이드라인 탭', en: 'Guidelines tab' },
  'tutorial.step3.body': {
    ko: '24개 분과 + 5가지 type 필터로 필요한 가이드라인을 빠르게 찾아요.',
    en: 'Find the right guideline fast with 24 specialties and 5 type filters.',
  },
  'tutorial.step4.title': { ko: '메모 · 팔로업', en: 'Notes · follow-up' },
  'tutorial.step4.body': {
    ko: '이름 없이 익명으로만 기록해요. 모든 메모는 30일 후 자동 삭제됩니다.',
    en: 'Notes stay anonymous — no names. Every note is auto-deleted after 30 days.',
  },
  'tutorial.step5.title': { ko: '내 정보', en: 'My info' },
  'tutorial.step5.body': {
    ko: '분과·병원을 설정하면 내 역할에 맞는 가이드라인이 먼저 나와요.',
    en: 'Set your specialty and hospital so role-matched guidelines surface first.',
  },
  'tutorial.step6.title': { ko: '의국 프로토콜', en: 'Department protocols' },
  'tutorial.step6.body': {
    ko: '대학병원 인증 후 의국 자체 프로토콜을 업로드할 수 있어요. 같은 병원 구성원만 열람 — RLS 로 다른 병원과 완전 격리됩니다.',
    en: 'After hospital verification, your department can upload its own protocols. Only same-hospital members can view them — RLS fully isolates each hospital.',
  },
  'tutorial.skip': { ko: '건너뛰기', en: 'Skip' },
  'tutorial.done': { ko: '완료', en: 'Done' },
  'tutorial.next': { ko: '다음 ({step}/{total})', en: 'Next ({step}/{total})' },
  'tutorial.a11yAnnounce': {
    ko: '튜토리얼 {step}단계 / {total}단계: {title}',
    en: 'Tutorial step {step} of {total}: {title}',
  },
  'tutorial.a11yBubble': {
    ko: '튜토리얼 {step}단계 / {total}단계: {title}',
    en: 'Tutorial step {step} of {total}: {title}',
  },
  'tutorial.a11yBackdrop': { ko: '튜토리얼 오버레이 배경', en: 'Tutorial overlay backdrop' },
  'tutorial.a11ySkip': { ko: '튜토리얼 건너뛰기', en: 'Skip tutorial' },
  'tutorial.a11yNext': { ko: '다음 — {step}단계로', en: 'Next — go to step {step}' },
  'tutorial.a11yDone': { ko: '튜토리얼 완료', en: 'Finish tutorial' },

  // ---------------------------------------------------------------
  // AiSummaryCard — Pattern E renderer chrome.
  // The AI-generated summary TEXT (summaryKo, recs, drugs, decision
  // steps, citation headings) is runtime DATA from the model and is
  // NOT translated. Only the card chrome below is localized.
  // F250: noun-form, no clinical action language.
  // ---------------------------------------------------------------
  'aisummary.loading': { ko: 'Claude 가 요약 중… (~5초)', en: 'Claude is summarizing… (~5s)' },
  'aisummary.header': { ko: 'AI 요약 (베타)', en: 'AI summary (beta)' },
  'aisummary.regenerate': { ko: '재생성', en: 'Regenerate' },
  'aisummary.a11yRegenerate': { ko: '요약 재생성', en: 'Regenerate summary' },
  'aisummary.clear': { ko: '지움', en: 'Clear' },
  'aisummary.a11yClear': { ko: '요약 지움', en: 'Clear summary' },
  'aisummary.classUnknown': { ko: '미분류', en: 'Unclassified' },
  'aisummary.keyRecs': { ko: '핵심 권고 ({count})', en: 'Key recommendations ({count})' },
  'aisummary.keyDrugs': { ko: '핵심 약물 ({count})', en: 'Key drugs ({count})' },
  'aisummary.decisionSteps': { ko: '의사결정 단계', en: 'Decision steps' },
  'aisummary.citations': { ko: '인용 섹션', en: 'Cited sections' },
  'aisummary.sectionFallback': { ko: '섹션 {num}', en: 'Section {num}' },
  'aisummary.a11yCitation': {
    ko: '섹션 {num} {heading} 로 이동',
    en: 'Go to section {num} {heading}',
  },
  'aisummary.cost': { ko: '이번 요약: ₩{cost} · {model}', en: 'This summary: ₩{cost} · {model}' },
  'aisummary.disclaimer': {
    ko: 'AI 생성 · 오류 가능 · 반드시 원문 확인 · 교육 목적만',
    en: 'AI-generated · may contain errors · always check the source · educational use only',
  },
  'aisummary.errorTitle': { ko: '요약 생성 실패', en: 'Summary generation failed' },
  'aisummary.errorUnknown': {
    ko: '알 수 없는 오류로 요약 생성에 실패했습니다.',
    en: 'Summary generation failed due to an unknown error.',
  },
  'aisummary.errorNoKey': {
    ko: 'Anthropic API 키가 설정되지 않았습니다. /profile 에서 키를 등록해 주세요.',
    en: 'No Anthropic API key configured. Add a key under /profile.',
  },
  'aisummary.retry': { ko: '다시 시도', en: 'Try again' },
  'aisummary.idleTitle': { ko: 'AI 요약 생성', en: 'Generate AI summary' },
  'aisummary.idleBody': {
    ko: '본문에서 핵심 권고 5-7개와 약물·의사결정 단계를 Claude 로 추출합니다.',
    en: 'Claude extracts 5–7 key recommendations plus drugs and decision steps from the body.',
  },
  'aisummary.idleCta': { ko: 'AI 요약 생성', en: 'Generate AI summary' },
  'aisummary.a11yIdleCta': { ko: 'AI 요약 생성', en: 'Generate AI summary' },
  'aisummary.idleCost': {
    ko: 'Anthropic API 키 필요 · 약 ₩2-15 / 1회 (본문 길이에 비례 · 사용자 키로 직접 과금)',
    en: 'Anthropic API key required · about ₩2–15 per run (scales with body length · billed to your key)',
  },

  // ---------------------------------------------------------------
  // PdfSectionNav — PDF table-of-contents nav chrome.
  // Section headings (s.heading) come from the PDF/guideline DATA and
  // are NOT translated. Only nav chrome (TOC labels, page labels,
  // badges, a11y) is localized. F250: noun-form only.
  // ---------------------------------------------------------------
  'pdfnav.toc': { ko: '목차', en: 'Contents' },
  'pdfnav.tocCollapse': { ko: '‹ 목차', en: '‹ Contents' },
  'pdfnav.tocExpand': { ko: '목차 ›', en: 'Contents ›' },
  'pdfnav.a11yCollapse': { ko: '목차 접기', en: 'Collapse contents' },
  'pdfnav.a11yExpand': { ko: '목차 펼치기', en: 'Expand contents' },
  'pdfnav.titleCollapse': { ko: '목차 접기 (Esc)', en: 'Collapse contents (Esc)' },
  'pdfnav.titleExpand': { ko: '목차 펼치기', en: 'Expand contents' },
  'pdfnav.a11ySidebar': { ko: 'PDF 목차', en: 'PDF contents' },
  'pdfnav.headerCount': { ko: '목차 · {count}섹션', en: 'Contents · {count} sections' },
  'pdfnav.a11yClose': { ko: '목차 닫기', en: 'Close contents' },
  'pdfnav.titleClose': { ko: '닫기 (Esc)', en: 'Close (Esc)' },
  'pdfnav.a11yJump': { ko: '{heading} ({page}페이지)로 이동', en: 'Go to {heading} (page {page})' },
  'pdfnav.badgeEstimated': { ko: '추정', en: 'Estimated' },
  'pdfnav.titleEstimated': {
    ko: '추정 위치 — 휴리스틱 매칭 신뢰도 낮음',
    en: 'Estimated position — low heuristic match confidence',
  },
  'pdfnav.badgeVerified': { ko: '검수됨', en: 'Verified' },
  'pdfnav.titleVerified': {
    ko: '검수됨 — 큐레이터가 수동으로 확인한 위치',
    en: 'Verified — position manually confirmed by a curator',
  },
  'pdfnav.sectionCount': { ko: '{count}개 섹션', en: '{count} sections' },
  'pdfnav.a11yToggle': { ko: '섹션 목차 펼치기/접기', en: 'Expand or collapse section contents' },
  'pdfnav.a11yJumpNative': { ko: '{heading} {page}페이지로 이동', en: 'Go to {heading} page {page}' },
  'pdfnav.a11yJumpEstimated': {
    ko: '{heading} {page}페이지로 이동 (추정)',
    en: 'Go to {heading} page {page} (estimated)',
  },
  'pdfnav.a11yJumpVerified': {
    ko: '{heading} {page}페이지로 이동 (검수됨)',
    en: 'Go to {heading} page {page} (verified)',
  },

  // ---------------------------------------------------------------
  // HM02 — HospitalTimerBadge (R269)
  //   Timer values/durations are DATA; chrome only here.
  // ---------------------------------------------------------------
  'hospitaltimer.nationalStandard': { ko: '전국 표준', en: 'National standard' },
  'hospitaltimer.protocolBasis': { ko: '프로토콜 기준', en: 'Protocol target' },
  'hospitaltimer.traumaActivation': { ko: 'Trauma 팀 활성화', en: 'Trauma activation' },
  'hospitaltimer.minutes': { ko: '{value}분', en: '{value} min' },
  'hospitaltimer.hours': { ko: '{value}시간', en: '{value} h' },
  'hospitaltimer.oneHour': { ko: '1시간', en: '1 h' },
  'hospitaltimer.estimateHint': { ko: '추정값 · 탭하여 병원 변경', en: 'Estimate · tap to switch hospital' },
  'hospitaltimer.a11y': {
    ko: '{hospital} 프로토콜 timer 기준값. 탭하면 병원 변경',
    en: '{hospital} protocol timer targets. Tap to switch hospital',
  },

  // ---------------------------------------------------------------
  // RoundsSessionHeader (R269)
  //   Patient alias / session data = DATA; header chrome only here.
  //   Ward label keeps department code (DATA) + localized noun.
  // ---------------------------------------------------------------
  'roundsheader.eyebrow': { ko: '회진 모드', en: 'Rounds mode' },
  'roundsheader.endShort': { ko: '종료', en: 'End' },
  'roundsheader.wardSuffix': { ko: '{dept} 병동', en: '{dept} ward' },
  'roundsheader.wardGeneric': { ko: '병동 회진', en: 'Ward rounds' },
  'roundsheader.title': { ko: '오전 회진 · {ward}', en: 'Morning rounds · {ward}' },
  'roundsheader.privacySubtitle': {
    ko: '식별정보 비공개 · 호실·임상 정보만 표시',
    en: 'Identifiers hidden · room and clinical info only',
  },
  'roundsheader.confirmTitle': { ko: '회진 종료', en: 'End rounds' },
  'roundsheader.confirmBody': { ko: '지금 회진을 종료하시겠습니까?', en: 'End rounds now?' },
  'roundsheader.confirmCancel': { ko: '계속 회진', en: 'Keep going' },
  'roundsheader.confirmEnd': { ko: '종료', en: 'End' },
  'roundsheader.a11yBack': { ko: '뒤로', en: 'Back' },
  'roundsheader.a11yEnd': { ko: '회진 종료', en: 'End rounds' },
  'roundsheader.a11yHeader': {
    ko: '회진 중 — {ward} · {elapsed} · {done}/{total} 완료',
    en: 'In rounds — {ward} · {elapsed} · {done}/{total} done',
  },
  'roundsheader.a11yProgress': {
    ko: '진행률 {done}/{total} · {pct}%',
    en: 'Progress {done}/{total} · {pct}%',
  },

  // ---------------------------------------------------------------
  // CalcPickerSheet (R269)
  //   Calculator names/categories come from the calc registry = DATA.
  //   Sheet chrome only here.
  // ---------------------------------------------------------------
  'calcpicker.runnerTitle': { ko: '계산기 실행', en: 'Calculator' },
  'calcpicker.pickerTitle': { ko: '계산기 선택', en: 'Pick a calculator' },
  'calcpicker.searchPlaceholder': { ko: '계산기 검색 (BSA, GCS, NIHSS…)', en: 'Search calculators (BSA, GCS, NIHSS…)' },
  'calcpicker.empty': { ko: '검색 결과 없음', en: 'No results' },
  'calcpicker.a11yBackToList': { ko: '목록으로 돌아가기', en: 'Back to list' },
  'calcpicker.a11yClose': { ko: '닫기', en: 'Close' },
  'calcpicker.a11ySearch': { ko: '계산기 검색', en: 'Search calculators' },
  'calcpicker.a11ySheetClose': { ko: '시트 닫기', en: 'Close sheet' },
  'calcpicker.a11yRow': { ko: '{name} 계산기 선택', en: 'Pick {name} calculator' },

  // ---------------------------------------------------------------
  // SiblingSheet (R269)
  //   Sibling society/guideline names = DATA; sheet chrome only here.
  // ---------------------------------------------------------------
  'siblingsheet.title': { ko: '다른 학회와 비교', en: 'Compare societies' },
  'siblingsheet.subtitle': { ko: '최대 2개 선택 후 비교 보기', en: 'Pick up to 2, then compare' },
  'siblingsheet.empty': {
    ko: '동일 분과의 다른 학회 가이드라인을 찾지 못했습니다.\n카탈로그가 지속적으로 추가됩니다.',
    en: 'No other society guidelines found in this specialty.\nThe catalog keeps growing.',
  },
  'siblingsheet.pickCounter': {
    ko: '{count}개 선택됨 (현재 가이드라인 포함 총 {total}개)',
    en: '{count} selected (incl. current, {total} total)',
  },
  'siblingsheet.ctaEmpty': { ko: '비교할 가이드라인을 선택하세요', en: 'Pick a guideline to compare' },
  'siblingsheet.ctaCount': { ko: '{total}개 가이드라인 비교 보기', en: 'Compare {total} guidelines' },
  'siblingsheet.a11yClose': { ko: '비교 시트 닫기', en: 'Close compare sheet' },
  'siblingsheet.a11yRow': {
    ko: '{society} {version} 비교 대상으로 {state}',
    en: '{society} {version} as compare item, {state}',
  },
  'siblingsheet.a11yRowSelected': { ko: '선택됨', en: 'selected' },
  'siblingsheet.a11yRowUnselected': { ko: '선택', en: 'select' },

  // ---------------------------------------------------------------
  // CriticalLabsAlert (R183) — 위험/주의 검사치 알림 molecule.
  //   Lab names / values / ref ranges = DATA (untranslated, supplied by
  //   patient.criticalLabs). Only the alert chrome + severity step labels
  //   + a11y are localized here. F250: informational nouns only
  //   ("critical value", "patient", "reference") — NOT action verbs.
  // ---------------------------------------------------------------
  'criticallabs.header': { ko: '주의 lab', en: 'Critical values' },
  'criticallabs.headerCount': { ko: '주의 lab · {count}건', en: 'Critical values · {count}' },
  'criticallabs.subtitle': {
    ko: '환자 {count}명 · 정보 제공 (의료진 판단)',
    en: '{count} patients · reference only (clinician judgment)',
  },
  'criticallabs.refRange': { ko: '기준 {range}', en: 'Reference {range}' },
  // Severity step labels — fixed informational scale (chrome, not data).
  'criticallabs.sev.high': { ko: '주의', en: 'High' },
  'criticallabs.sev.medium': { ko: '관찰', en: 'Watch' },
  'criticallabs.sev.low': { ko: '참고', en: 'Note' },
  'criticallabs.a11ySummary': {
    ko: '주의 lab 결과 {count}건 (환자 {patients}명)',
    en: '{count} critical values ({patients} patients)',
  },
  'criticallabs.a11yExpand': { ko: '주의 lab 목록 펼치기', en: 'Expand critical values list' },
  'criticallabs.a11yCollapse': { ko: '주의 lab 목록 접기', en: 'Collapse critical values list' },
  'criticallabs.a11yRow': {
    ko: '{alias} {lab} {value}, {sev} 단계',
    en: '{alias} {lab} {value}, {sev} level',
  },

  // ---------------------------------------------------------------
  // UrgencySelector (PG01) — 4-tier paging urgency scale.
  //   Tier labels (STAT/긴급/콜부탁/FYI) are a FIXED UI scale = chrome;
  //   labelKo/labelEn live in TIERS and are picked by lang at render.
  //   Tooltips + a11y group label localized here. F250: informational
  //   nouns only (no escalation/call action verbs in EN).
  // ---------------------------------------------------------------
  'urgency.groupLabel': { ko: '긴급도 선택', en: 'Urgency level' },
  'urgency.tooltip.stat': {
    ko: 'STAT = 즉시 처치 필요 (5분 escalation)',
    en: 'STAT = highest priority (5-min escalation)',
  },
  'urgency.tooltip.urgent': {
    ko: '긴급 = 30분 내 확인 필요',
    en: 'Urgent = review within 30 min',
  },
  'urgency.tooltip.callback': {
    ko: '콜부탁 = 시간 여유 있을 때 연락',
    en: 'Callback = contact when time allows',
  },
  'urgency.tooltip.fyi': {
    ko: 'FYI = 참고용 정보 (긴급하지 않음)',
    en: 'FYI = informational (not urgent)',
  },
  'urgency.hint.stat': {
    ko: 'STAT: 즉시 처치 필요. 5분 후 자동 escalation',
    en: 'STAT: highest priority. Auto-escalation after 5 min',
  },
  'urgency.hint.urgent': { ko: '긴급: 30분 내 확인 필요', en: 'Urgent: review within 30 min' },
  'urgency.hint.callback': { ko: '콜부탁: 시간 여유 있을 때 연락', en: 'Callback: contact when time allows' },
  'urgency.hint.fyi': { ko: 'FYI: 참고용 정보, 긴급하지 않음', en: 'FYI: informational, not urgent' },
  'urgency.a11yPill': { ko: '{ko} ({en})', en: '{en}' },

  // ---------------------------------------------------------------
  // QuickGuidelineLookup (R114) — 진단 기반 관련 가이드라인 조회.
  //   Guideline titles / society / year = DATA (GuidelineMeta).
  //   Lookup chrome (header, prompt, empty state, dialogs, a11y) here.
  // ---------------------------------------------------------------
  'quicklookup.prompt': {
    ko: '진단을 입력하면 관련 가이드라인이 표시됩니다',
    en: 'Enter a diagnosis to see related guidelines',
  },
  'quicklookup.header': { ko: '관련 가이드라인', en: 'Related guidelines' },
  'quicklookup.expandToggle': { ko: '참조 ▼', en: 'View ▼' },
  'quicklookup.collapseToggle': { ko: '접기 ▲', en: 'Collapse ▲' },
  'quicklookup.directSearch': { ko: '직접 검색', en: 'Search directly' },
  'quicklookup.directSearchArrow': { ko: '직접 검색 →', en: 'Search directly →' },
  'quicklookup.empty': {
    ko: '관련 가이드라인을 찾지 못했습니다',
    en: 'No related guidelines found',
  },
  'quicklookup.scoreCalcTitle': { ko: '점수 계산기', en: 'Score calculator' },
  'quicklookup.scoreCalcBody': {
    ko: '{name}\n\n점수 계산기는 [계산기] 탭에서 사용할 수 있습니다.',
    en: '{name}\n\nThe score calculator is available in the Calculators tab.',
  },
  'quicklookup.errorTitle': { ko: '오류', en: 'Error' },
  'quicklookup.errorOpenSite': {
    ko: '학회 사이트를 열 수 없습니다. 나중에 다시 시도해 주세요.',
    en: 'Unable to open the society site. Please try again later.',
  },
  'quicklookup.a11yCard': {
    ko: '{name} {year}년, {society}. 학회 사이트 참조',
    en: '{name} {year}, {society}. Society site reference',
  },
  'quicklookup.a11yExpand': { ko: '관련 가이드라인 펼치기', en: 'Expand related guidelines' },
  'quicklookup.a11yCollapse': { ko: '가이드라인 목록 접기', en: 'Collapse guidelines list' },
  'quicklookup.a11yDirectSearch': { ko: '가이드라인 직접 검색', en: 'Search guidelines directly' },

  // ---------------------------------------------------------------
  // PatientCard (R114) — 회진 환자 카드 (list / detail variant).
  //   Patient alias / diagnosis / room = DATA (PHI-safe alias).
  //   Status labels + checklist chrome + a11y localized here.
  // ---------------------------------------------------------------
  'patientcard.status.pending': { ko: '대기 중', en: 'Pending' },
  'patientcard.status.active': { ko: '진행 중', en: 'In progress' },
  'patientcard.status.done': { ko: '완료', en: 'Done' },
  'patientcard.checkRatio': { ko: '체크 {ratio}', en: 'Checked {ratio}' },
  'patientcard.a11yList': {
    ko: '환자 {alias}, {diagnosis}, {status}, 체크 {ratio}',
    en: 'Patient {alias}, {diagnosis}, {status}, checked {ratio}',
  },
  'patientcard.a11yDetail': {
    ko: '환자 {alias}, {diagnosis}, 상태: {status}',
    en: 'Patient {alias}, {diagnosis}, status: {status}',
  },

  // ---------------------------------------------------------------
  // BookmarkMemoEditor (F050) — 북마크 메모 편집 모달.
  //   The user's memo TEXT (draft / entry.memo) = user DATA — NOT translated.
  //   entry.titleSnapshot (bookmarked item title) = DATA — NOT translated.
  //   Only editor chrome (title, placeholder, save/cancel, a11y) localized.
  //   F250: "메모 / 저장 / 취소" are storage ops, not clinical actions.
  // ---------------------------------------------------------------
  'bookmarkmemo.title': { ko: '메모', en: 'Memo' },
  'bookmarkmemo.placeholder': { ko: '메모를 입력하세요…', en: 'Enter a memo…' },
  'bookmarkmemo.save': { ko: '저장', en: 'Save' },
  'bookmarkmemo.cancel': { ko: '취소', en: 'Cancel' },
  'bookmarkmemo.a11yBackdrop': { ko: '메모 편집 닫기', en: 'Close memo editor' },
  'bookmarkmemo.a11yInput': { ko: '즐겨찾기 메모 입력', en: 'Bookmark memo input' },
  'bookmarkmemo.a11yInputHint': { ko: '최대 {max}자', en: 'Up to {max} characters' },
  'bookmarkmemo.a11yCancel': { ko: '메모 편집 취소', en: 'Cancel memo editing' },
  'bookmarkmemo.a11ySave': { ko: '메모 저장', en: 'Save memo' },

  // ---------------------------------------------------------------
  // BookmarkGridCard (F340) — 북마크 그리드 카드(외래 5분 quick-card).
  //   Bookmarked item title / category / memo TEXT = DATA — NOT translated.
  //   Type-badge labels + memo-dot a11y + open a11y localized here.
  //   F250: badge labels are noun-form classifiers, no action verbs.
  // ---------------------------------------------------------------
  'bookmarkcard.badge.card': { ko: '카드', en: 'Card' },
  'bookmarkcard.badge.score': { ko: '점수', en: 'Score' },
  'bookmarkcard.badge.calc': { ko: '계산기', en: 'Calculator' },
  'bookmarkcard.badge.insurance': { ko: '보험', en: 'Insurance' },
  'bookmarkcard.badge.guideline': { ko: '가이드라인', en: 'Guideline' },
  'bookmarkcard.badge.note': { ko: '노트', en: 'Note' },
  'bookmarkcard.badge.checklist': { ko: '체크', en: 'Checklist' },
  'bookmarkcard.a11yOpen': { ko: '즐겨찾기 열기: {title}', en: 'Open bookmark: {title}' },
  'bookmarkcard.a11yHintEdit': { ko: '길게 누르면 메모 편집', en: 'Long-press to edit memo' },
  'bookmarkcard.a11yHintAdd': { ko: '길게 누르면 메모 추가', en: 'Long-press to add a memo' },
  'bookmarkcard.a11yHasMemo': { ko: '메모 있음', en: 'Has memo' },

  // ---------------------------------------------------------------
  // NextStepRail — "다음 한 걸음" Wayfinder rail.
  //   NextStep.label / hint (from nextStepMatrix) = navigation DATA —
  //   NOT translated here. Only the rail chrome localized: the
  //   "지금 ·" context prefix, the 5 context labels, "다음 한 걸음"
  //   eyebrow, and the context a11y. F250: all noun-form.
  // ---------------------------------------------------------------
  'nextstep.eyebrow': { ko: '다음 한 걸음', en: 'Next step' },
  'nextstep.nowPrefix': { ko: '📍 지금 · {context}', en: '📍 Now · {context}' },
  'nextstep.a11yContext': { ko: '지금 맥락 {context}', en: 'Current context: {context}' },
  'nextstep.context.oncall': { ko: '당직', en: 'On-call' },
  'nextstep.context.rounds': { ko: '회진', en: 'Rounds' },
  'nextstep.context.opd': { ko: '외래', en: 'OPD' },
  'nextstep.context.study': { ko: '공부', en: 'Study' },
  'nextstep.context.research': { ko: '연구', en: 'Research' },

  // ---------------------------------------------------------------
  // DailyCurationCard (EN02) — 오늘의 5분 가이드라인 카드.
  //   Curated guideline title / society / chapter / oneLineRecommendation
  //   = DATA — NOT translated. Only card chrome localized:
  //   pill, read-estimate, ack / view-full labels, a11y, mini-disclaimer.
  //   F250: "오늘 봤어요 / 전체 보기" are read activities, no action verbs.
  // ---------------------------------------------------------------
  'dailycuration.pill': { ko: '오늘의 5분', en: 'Today’s 5 min' },
  'dailycuration.readMin': { ko: '{min}분', en: '{min} min' },
  'dailycuration.ack': { ko: '✓ 오늘 봤어요', en: '✓ Marked as read' },
  'dailycuration.acked': { ko: '✓ 오늘 이미 봤어요', en: '✓ Already read today' },
  'dailycuration.viewFull': { ko: '전체 보기 →', en: 'View full →' },
  'dailycuration.disclaimer': {
    ko: '교육·참고용 · 진료 판단은 의료진의 책임입니다',
    en: 'Educational reference · clinical judgment rests with the clinician',
  },
  'dailycuration.a11yCard': {
    ko: '오늘의 5분 가이드라인: {title}',
    en: 'Today’s 5-min guideline: {title}',
  },
  'dailycuration.a11yAck': { ko: '오늘 봤어요 표시', en: 'Mark as read today' },
  'dailycuration.a11yAcked': { ko: '오늘 이미 봤어요', en: 'Already read today' },
  'dailycuration.a11yViewFull': {
    ko: '{title} 전체 가이드라인 보기',
    en: 'View full guideline: {title}',
  },

  // ---------------------------------------------------------------
  // ShareSheet (RS01) — bottom-sheet chrome.
  //   Option labels (앱 공유 / 링크 복사 / QR 코드), toasts, a11y.
  //   Shared CONTENT (titleKo, summary, deep-link URL) stays DATA.
  //   F250: noun-form labels only, no action verbs in either locale.
  // ---------------------------------------------------------------
  'sharesheet.option.os.label': { ko: '공유하기', en: 'Share' },
  'sharesheet.option.os.sub': { ko: '카카오·메시지·AirDrop 등', en: 'KakaoTalk · Messages · AirDrop' },
  'sharesheet.option.os.a11y': { ko: '앱으로 공유하기', en: 'Share via app' },
  'sharesheet.option.clipboard.label': { ko: '링크 복사', en: 'Copy link' },
  'sharesheet.option.clipboard.sub': { ko: '클립보드에 딥링크 복사', en: 'Deep link to clipboard' },
  'sharesheet.option.clipboard.a11y': { ko: '링크 클립보드에 복사', en: 'Copy link to clipboard' },
  'sharesheet.option.qr.label': { ko: 'QR 코드', en: 'QR code' },
  'sharesheet.option.qr.sub': { ko: '옆 사람에게 바로 보여주기', en: 'Show to someone nearby' },
  'sharesheet.option.qr.a11y': { ko: 'QR 코드 보기', en: 'View QR code' },
  'sharesheet.toast.copied': { ko: '링크 복사됨', en: 'Link copied' },
  'sharesheet.toast.copyFailed': { ko: '복사 실패 — 다시 시도해주세요', en: 'Copy failed — please try again' },
  'sharesheet.a11y.closeSheet': { ko: '공유 시트 닫기', en: 'Close share sheet' },
  'sharesheet.a11y.close': { ko: '닫기', en: 'Close' },
  'sharesheet.a11y.preview': { ko: '공유할 자료: {title}', en: 'Content to share: {title}' },

  // ---------------------------------------------------------------
  // ShareButton (KR02) — inline/icon share trigger chrome.
  //   Shared CONTENT (shareOpts.title) stays DATA.
  //   F250: noun-form only ("공유" / "Share").
  // ---------------------------------------------------------------
  'sharebutton.label': { ko: '공유', en: 'Share' },
  'sharebutton.labelDone': { ko: '공유됨', en: 'Shared' },
  'sharebutton.a11y.label': { ko: '{title} 공유', en: '{title} share' },
  'sharebutton.a11y.hint': { ko: '카카오톡 등 앱으로 공유', en: 'Share via KakaoTalk and other apps' },

  // ---------------------------------------------------------------
  // FollowupWidget (FU01) — home follow-up reminder chrome.
  //   Follow-up item content (patientLabel, type label) stays DATA.
  //   F250: "확인할 것 / 예정 / 경과" are informational, no action verbs.
  // ---------------------------------------------------------------
  'followup.header': { ko: '오늘 확인할 것', en: 'To check today' },
  'followup.viewAll': { ko: '전체 보기', en: 'View all' },
  'followup.empty': { ko: '오늘은 확인할 것이 없어요', en: 'Nothing to check today' },
  'followup.dueToday': { ko: '오늘 예정', en: 'Due today' },
  'followup.overdueDays': { ko: '{days}일 경과', en: '{days} days overdue' },
  'followup.a11y.row': {
    ko: '{patient} {type} 확인 — {status}',
    en: '{patient} {type} check — {status}',
  },
  'followup.a11y.viewAll': { ko: '팔로업 전체 보기', en: 'View all follow-ups' },
  'followup.more': { ko: '{count}건 더 보기 →', en: '{count} more →' },
  'followup.a11y.more': { ko: '{count}건 더 보기', en: '{count} more' },

  // ---------------------------------------------------------------
  // StudyProgressWidget — home SR study slot chrome.
  //   Progress numbers (dueCount, streak) stay DATA.
  //   F250: 학습 활동만, 명사형 only.
  // ---------------------------------------------------------------
  'studyprogress.header': { ko: '학습 진행', en: 'Study progress' },
  'studyprogress.empty.title': { ko: '아직 학습 카드가 없어요', en: 'No study cards yet' },
  'studyprogress.empty.sub': {
    ko: '오늘의 5분 카드를 담으면 여기에서 진행 상황을 볼 수 있어요',
    en: 'Add today’s 5-min cards to see your progress here',
  },
  'studyprogress.stat.due': { ko: '오늘의 카드', en: 'Cards today' },
  'studyprogress.stat.streak': { ko: '연속 학습', en: 'Study streak' },
  'studyprogress.unit.cards': { ko: '{count}장', en: '{count} cards' },
  'studyprogress.unit.days': { ko: '{count}일', en: '{count} days' },
  'studyprogress.a11y.empty': { ko: '학습 카드 — 학습 화면 열기', en: 'Study cards — open study screen' },
  'studyprogress.a11y.summary': {
    ko: '학습 진행 — 오늘의 카드 {due}장, 연속 학습 {streak}일. 학습 화면 열기',
    en: 'Study progress — {due} cards today, {streak}-day streak. Open study screen',
  },

  // ---------------------------------------------------------------
  // RoundsCheckList — 회진 체크리스트 chrome.
  //   Checklist item content (labelKo) stays DATA (props).
  //   F250: 명사형 only (확인/완료/미완료).
  // ---------------------------------------------------------------
  'roundscheck.header': { ko: '체크리스트', en: 'Checklist' },
  'roundscheck.a11y.item': {
    ko: '{label} {state}, 탭하여 {action} 표시',
    en: '{label} {state}, tap to mark {action}',
  },
  'roundscheck.state.done': { ko: '완료', en: 'done' },
  'roundscheck.state.todo': { ko: '미완료', en: 'not done' },
  'roundscheck.action.done': { ko: '완료', en: 'done' },
  'roundscheck.action.undo': { ko: '취소', en: 'not done' },

  // ---------------------------------------------------------------
  // RoundsTimerDisplay — 회진 타이머 chrome.
  //   Timer values (elapsed, target, counts) stay DATA.
  //   F250: 정보형 only.
  // ---------------------------------------------------------------
  'roundstimer.label.paused': { ko: '정지', en: 'Paused' },
  'roundstimer.target': {
    ko: '목표 {min}분/환자 · 전체 {total}명',
    en: 'Target {min} min/patient · {total} total',
  },
  'roundstimer.btn.resume': { ko: '재시작', en: 'Resume' },
  'roundstimer.btn.pause': { ko: '일시정지', en: 'Pause' },
  'roundstimer.a11y.pill': {
    ko: '회진 타이머 {elapsed}{paused} — 탭하면 상세 표시',
    en: 'Rounds timer {elapsed}{paused} — tap for details',
  },
  'roundstimer.a11y.pausedSuffix': { ko: ' 일시정지 중', en: ' paused' },
  'roundstimer.a11y.resume': { ko: '타이머 재시작', en: 'Resume timer' },
  'roundstimer.a11y.pause': { ko: '타이머 일시정지', en: 'Pause timer' },

  // ---------------------------------------------------------------
  // ReactionBar — 반응 바 chrome.
  //   Reaction counts stay DATA; emoji language-neutral.
  //   F250: 명사형 only.
  // ---------------------------------------------------------------
  'reactionbar.label.heart': { ko: '좋아요', en: 'Like' },
  'reactionbar.label.helpful': { ko: '도움됨', en: 'Helpful' },
  'reactionbar.label.hmm': { ko: '글쎄요', en: 'Not sure' },
  'reactionbar.label.report': { ko: '신고', en: 'Report' },
  'reactionbar.a11y.selectedSuffix': { ko: ' (선택됨)', en: ' (selected)' },
  'reactionbar.alert.report.title': { ko: '게시물 신고', en: 'Report post' },
  'reactionbar.alert.report.body': {
    ko: '이 게시물을 신고하면 숨김 처리되고 검토 대기열에 올라갑니다.',
    en: 'Reporting this post hides it and adds it to the review queue.',
  },
  'reactionbar.alert.cancel': { ko: '취소', en: 'Cancel' },
  'reactionbar.alert.confirm': { ko: '신고', en: 'Report' },

  // ---------------------------------------------------------------
  // ContextChips — 맥락 칩 selector chrome.
  //   Fixed UI set of clinical-context labels (자동/당직/회진/외래/
  //   공부/연구) — localized as chrome, not data-driven.
  //   F250: 명사형 only.
  // ---------------------------------------------------------------
  'contextchips.auto': { ko: '자동', en: 'Auto' },
  'contextchips.oncall': { ko: '당직', en: 'On call' },
  'contextchips.rounds': { ko: '회진', en: 'Rounds' },
  'contextchips.opd': { ko: '외래', en: 'OPD' },
  'contextchips.study': { ko: '공부', en: 'Study' },
  'contextchips.research': { ko: '연구', en: 'Research' },
  'contextchips.a11y.chip': { ko: '{label} 맥락', en: '{label} context' },

  // ---------------------------------------------------------------
  // ShiftStateGlance (SS01) — "내 근무가 곧 홈" 근무 상태 글랜스.
  //   근무 상태 = 본인 근무(PHI 0). F250: 명사형 only(상태·추정).
  // ---------------------------------------------------------------
  'shiftglance.eyebrow': { ko: '오늘 상태', en: 'Today' },
  'shiftglance.state.oncall': { ko: '당직 중', en: 'On call' },
  'shiftglance.state.working': { ko: '근무 중', en: 'On shift' },
  'shiftglance.state.off': { ko: '오프', en: 'Off' },
  'shiftglance.source.manual': { ko: '내가 설정함', en: 'Set by you' },
  'shiftglance.source.auto': { ko: '자동 추정 · 1탭 교정', en: 'Auto · tap to fix' },
  'shiftglance.source.roster': { ko: '당직 일정 기준', en: 'From your call schedule' },
  'shiftglance.a11y.banner': {
    ko: '오늘 근무 상태: {state}, {source}',
    en: 'Today shift: {state}, {source}',
  },
  'shiftglance.a11y.chip': { ko: '{label} 로 설정', en: 'Set to {label}' },
  'shiftglance.nextduty': { ko: '다음 당직 {dday}', en: 'Next call {dday}' },

  // ShiftToolsRail (SS01) — 근무 상태별 도구 레일. F250: 명사형.
  'shifttools.eyebrow': { ko: '근무 상태 도구', en: 'Shift toolkit' },
  'shifttools.a11y.tile': { ko: '{label} 열기', en: 'Open {label}' },

  // ShiftSetupHint (SS01) — 콜드스타트 코칭. F250: 명사형.
  'shiftsetup.text': {
    ko: '근무를 알려주면 글랜스·도구가 자동으로 맞춰져요',
    en: 'Tell us your shift — the glance and tools adapt automatically',
  },
  'shiftsetup.cta': { ko: '당직 일정 추가', en: 'Add call dates' },
  'shiftsetup.paste': { ko: '근무표 붙여넣기', en: 'Paste roster' },
  'shiftsetup.a11y.dismiss': { ko: '안내 닫기', en: 'Dismiss hint' },

  // RosterPasteSheet (R291) — 근무표 붙여넣기 마찰 제거(PG02 도달률). F250 명사형.
  'rosterpaste.eyebrow': { ko: '근무표 붙여넣기', en: 'Paste roster' },
  'rosterpaste.placeholder': { ko: '당직표를 붙여넣어 주세요', en: 'Paste your duty roster' },
  'rosterpaste.found': { ko: '찾은 당직 {count}개', en: '{count} duty dates found' },
  'rosterpaste.byname': { ko: '내 이름 기준', en: 'Matched to your name' },
  'rosterpaste.privacy': {
    ko: '붙여넣은 표는 저장하지 않아요 · 날짜만 기록',
    en: "The pasted text isn't stored — only dates",
  },
  'rosterpaste.confirm': { ko: '{count}개 추가', en: 'Add {count}' },
  'rosterpaste.cancel': { ko: '취소', en: 'Cancel' },
  'rosterpaste.empty': { ko: '날짜를 찾지 못했어요', en: 'No dates found' },
  'rosterpaste.selectall': { ko: '전체 선택', en: 'Select all' },
  'rosterpaste.deselectall': { ko: '전체 해제', en: 'Clear all' },
  'rosterpaste.added': {
    ko: '당직 {count}개가 추가됐어요 · 글랜스가 업데이트됐어요',
    en: 'Added {count} call dates · glance updated',
  },
  'rosterpaste.alreadyadded': {
    ko: '이미 추가된 당직이에요',
    en: 'These call dates are already added',
  },
  'rosterpaste.addfailed': {
    ko: '일정이 가득 차 추가하지 못했어요',
    en: "Schedule is full — couldn't add",
  },

  // OffReviewNudge (R283 연결성) — 오프 날 가이드 변경 리뷰. F250 명사형.
  'offreview.text': {
    ko: '오프네요 · 마지막 방문 뒤 바뀐 가이드 {n}개',
    en: 'Day off — {n} guideline updates since your last visit',
  },
  'offreview.a11y': { ko: '바뀐 가이드 {n}개 보기', en: 'View {n} guideline updates' },

  // PreCallForecast (R285) — 당직 예보 선제 브리핑. F250 명사형.
  'precall.eyebrow': { ko: '당직 예보', en: 'Next call' },
  'precall.title': { ko: '내일 당직이에요', en: 'On call tomorrow' },
  'precall.sub': { ko: '야간 키트 미리 보기', en: 'Night kit preview' },

  // DutyWake (R286) — 당직 항적(post-call descent). F250 명사형.
  'dutywake.eyebrow': { ko: '당직 항적', en: 'Post-call wake' },
  'dutywake.title': { ko: '어제 당직 마무리', en: "Yesterday's duty wrap-up" },
  'dutywake.sub': {
    ko: '남은 기록·인계 정리, 그리고 휴식',
    en: 'Loose call notes, handoff, and rest',
  },

  // ---------------------------------------------------------------
  // SymptomGuidelineCard — 증상 가이드라인 카드 chrome.
  //   Symptom/guideline content (symptomKo, specialty, gid, item
  //   labels) stays DATA (props). F250: 명사형 only.
  // ---------------------------------------------------------------
  'symptomcard.a11y.card': {
    ko: '{symptom} 가이드라인 참고 카드',
    en: '{symptom} guideline reference card',
  },
  'symptomcard.score.a11y': {
    ko: '{name} 점수 참고 정보',
    en: '{name} score reference info',
  },
  'symptomcard.guidelines.a11y.close': {
    ko: '관련 가이드라인 목록 닫기',
    en: 'Close related guidelines list',
  },
  'symptomcard.guidelines.a11y.open': {
    ko: '관련 가이드라인 {count}건 보기',
    en: 'View {count} related guidelines',
  },
  'symptomcard.guidelines.header': {
    ko: '관련 가이드라인 {count}건',
    en: 'Related guidelines: {count}',
  },
  'symptomcard.guideline.a11y.row': {
    ko: '가이드라인 {id} 참고',
    en: 'Guideline {id} reference',
  },
  'symptomcard.guideline.cta': { ko: '참고 →', en: 'Reference →' },
  'symptomcard.guidelines.notice': {
    ko: '메타데이터 + 학회 링크만 제공 — 본문 저장 없음',
    en: 'Metadata + society links only — no full text stored',
  },
  'symptomcard.missed.header': {
    ko: '확인 항목 (놓치기 쉬운) — {checked}/{total}',
    en: 'Check items (easily missed) — {checked}/{total}',
  },
  'symptomcard.missed.allDone': { ko: '모두 확인됨', en: 'All checked' },
  'symptomcard.disclaimer': {
    ko: '참고용 정보 — 임상 판단은 의료진이 직접 수행',
    en: 'Reference info — clinical judgment rests with the clinician',
  },

  // ---------------------------------------------------------------
  // LicenseBadge molecule (라이선스 배지) — fixed UI label set (chrome)
  // ---------------------------------------------------------------
  'licensebadge.publicNuri': { ko: '공공누리', en: 'KOGL (gov public)' },
  'licensebadge.publicNuriCandidate': { ko: '공공누리 (확인 대기)', en: 'KOGL · pending' },
  'licensebadge.publicDomainUsGov': { ko: '미국 연방 공개저작물', en: 'US Gov · public domain' },
  'licensebadge.ccBy': { ko: 'CC BY', en: 'CC BY' },
  'licensebadge.ccByNd': { ko: 'CC BY-ND', en: 'CC BY-ND' },
  'licensebadge.ccByNc': { ko: 'CC BY-NC · 링크만', en: 'CC BY-NC · link only' },
  'licensebadge.ccByNcNd': { ko: 'CC BY-NC-ND · 링크만', en: 'CC BY-NC-ND · link only' },
  'licensebadge.proprietary': { ko: '학회 저작권 · 링크만', en: 'Society © · link only' },
  'licensebadge.unknown': { ko: '라이선스 미확인 · 링크만', en: 'License unverified · link only' },

  // ---------------------------------------------------------------
  // PatientQuickFlags / PatientQuickFlagsSheet (환자 퀵 플래그) —
  // fixed clinical UI noun set (F250-safe), shared across both molecules.
  // ---------------------------------------------------------------
  'patientflags.npo': { ko: '금식', en: 'NPO' },
  'patientflags.contactPrecaution': { ko: '접촉주의', en: 'Contact precaution' },
  'patientflags.dnar': { ko: 'DNR', en: 'DNR' },
  'patientflags.allergy': { ko: '알러지', en: 'Allergy' },
  'patientflags.isolation': { ko: '격리', en: 'Isolation' },
  'patientflags.a11y.pill': { ko: '{label} 플래그', en: '{label} flag' },
  'patientflags.sheet.title': { ko: '빠른 플래그', en: 'Quick flags' },
  'patientflags.sheet.close': { ko: '닫기', en: 'Close' },

  // ---------------------------------------------------------------
  // InGuidelineSearch molecule (가이드라인 내 검색) — search chrome
  // ---------------------------------------------------------------
  'inguidelinesearch.placeholder': { ko: '이 가이드라인 내 검색', en: 'Search within this guideline' },
  'inguidelinesearch.a11y.input': { ko: '가이드라인 본문 내 검색', en: 'Search within guideline body' },
  'inguidelinesearch.a11y.clear': { ko: '검색어 지우기', en: 'Clear search' },
  'inguidelinesearch.a11y.prev': { ko: '이전 일치 항목', en: 'Previous match' },
  'inguidelinesearch.a11y.next': { ko: '다음 일치 항목', en: 'Next match' },
  'inguidelinesearch.iframeNotice': {
    ko: '본문 임베드 모드 — 검색은 학회 페이지에서 직접 이용하세요.',
    en: 'Embedded body mode — search is available on the society page directly.',
  },
  'inguidelinesearch.empty': { ko: '검색 결과 없음', en: 'No matches' },
  'inguidelinesearch.summary': {
    ko: '{matches}개 일치 · {sections}개 섹션',
    en: '{matches} matches · {sections} sections',
  },
  'inguidelinesearch.summaryCurrent': {
    ko: '{matches}개 일치 · {sections}개 섹션 ({current}/{matches})',
    en: '{matches} matches · {sections} sections ({current}/{matches})',
  },

  // ---------------------------------------------------------------
  // CalcCompactRunner molecule (계산기 컴팩트 러너) — runner chrome
  // ---------------------------------------------------------------
  'calccompact.notFound': { ko: '계산기를 찾을 수 없어요.', en: 'Calculator not found.' },
  'calccompact.close': { ko: '닫기', en: 'Close' },
  'calccompact.result': { ko: '결과', en: 'Result' },
  'calccompact.emptyHint': { ko: '값을 입력하면 즉시 계산돼요.', en: 'Enter values to compute instantly.' },
  'calccompact.cancel': { ko: '취소', en: 'Cancel' },
  'calccompact.insert': { ko: '메모에 삽입', en: 'Insert into note' },
  'calccompact.a11y.numberInput': { ko: '{label} 숫자 입력', en: '{label} number input' },

  // ---------------------------------------------------------------
  // 시험 정조준 (ExamPrepHubCard) — Round 302
  // 저작권 0: 사용자 본인 학습 메타데이터만(준비도·카드수·D-day).
  // PHI 0. SaMD 비접촉. F250: 명사형, 액션 동사 없음.
  // 플레이스홀더({pct}/{n}/{dday})는 호출자가 .replace() 로 치환
  // (t() 는 자동 보간 없음 — 기존 패턴 동일).
  // ---------------------------------------------------------------
  'examprep.eyebrow': { ko: '시험 정조준', en: 'Exam targeting' },
  'examprep.setExam': { ko: '목표시험을 설정해 주세요', en: 'Set your target exam' },
  'examprep.setExamCta': { ko: '목표시험 설정', en: 'Set target exam' },
  'examprep.readiness': { ko: '준비도 {pct}%', en: 'Readiness {pct}%' },
  'examprep.atRisk': { ko: '시험 전 위험 {n}장', en: '{n} at risk before exam' },
  'examprep.todayOne': { ko: '오늘의 정조준 한 장', en: "Today's targeted card" },
  'examprep.todayDone': { ko: '오늘 정조준 복습 완료', en: "Today's review done" },
  'examprep.a11y': {
    ko: '시험 정조준: {dday}, 준비도 {pct}%, 오늘 {n}장',
    en: 'Exam targeting: {dday}, readiness {pct}%, {n} today',
  },

  // ---------------------------------------------------------------
  // 회독 진도 (ReviewPassesCard) — Round 302
  // 저작권 0: 과목명(공개 구조) + 사용자 본인 회독 횟수만. 시험/문항 본문 0. PHI 0.
  // SaMD 비접촉. F250: 명사형, 액션 동사 없음.
  // 플레이스홀더({n}/{done}/{total}/{pct}/{subject})는 호출자가 .replace() 로 치환.
  // ---------------------------------------------------------------
  'reviewpass.eyebrow': { ko: '회독 진도', en: 'Review passes' },
  'reviewpass.total': { ko: '전체 {n}회독', en: '{n} full passes' },
  'reviewpass.started': {
    ko: '{done}/{total} 과목 시작 ({pct}%)',
    en: '{done}/{total} subjects started ({pct}%)',
  },
  'reviewpass.incA11y': { ko: '{subject} 회독 늘리기', en: 'Increase {subject} passes' },
  'reviewpass.decA11y': { ko: '{subject} 회독 줄이기', en: 'Decrease {subject} passes' },

  // ---------------------------------------------------------------
  // 준비도 분석 (ExamAnalysisCard) — Round 312
  // 시간축(준비도/위험) + 과목축(전체회독/병목)을 묶어 *행동 우선순위* 제시.
  // 저작권 0: 회독 횟수 + 스케줄 메타만. PHI 0. SaMD 비접촉(재배열 신호, 진단 X). F250: 명사형.
  // ---------------------------------------------------------------
  'examanalysis.eyebrow': { ko: '준비도 분석', en: 'Readiness analysis' },
  'examanalysis.readiness': { ko: '준비도 {pct}%', en: 'Readiness {pct}%' },
  'examanalysis.fullPasses': { ko: '전체 {n}회독', en: '{n} full passes' },
  'examanalysis.atRisk': { ko: '시험 전 위험 {n}장', en: '{n} at risk before exam' },
  'examanalysis.weakHeading': { ko: '먼저 볼 약점 과목', en: 'Weak subjects to review first' },
  'examanalysis.weakEmpty': { ko: '회독이 고르게 진행 중', en: 'Passes are progressing evenly' },
  'examanalysis.weakA11y': { ko: '{subject} 개념 도감 열기', en: 'Open {subject} concept atlas' },

  // ---------------------------------------------------------------
  // examPrep 스크린 i18n (wrong-notes·exam-target·concept-atlas) — Round 321
  // 화면 chrome(헤더·라벨·버튼·placeholder·안내) ko/en. 과목/분과 라벨은 데이터(택소노미)라 미포함.
  // 저작권 0: 본인 노트·공개 시험/과목명. PHI 0. SaMD 비접촉. F250: 명사형.
  // ---------------------------------------------------------------
  'wrongnote.title': { ko: '오답노트', en: 'Wrong notes' },
  'wrongnote.eyebrow': { ko: '오답노트 → 복습 카드', en: 'Wrong note → review card' },
  'wrongnote.frontLabel': { ko: '틀린 개념·질문', en: 'Missed concept·question' },
  'wrongnote.frontPlaceholder': { ko: '무엇을 틀렸나요? (본인 작성)', en: 'What did you miss? (your own note)' },
  'wrongnote.frontA11y': { ko: '틀린 개념 입력', en: 'Enter missed concept' },
  'wrongnote.backLabel': { ko: '정답·핵심 정리', en: 'Answer·key point' },
  'wrongnote.backPlaceholder': { ko: '핵심을 한 줄로 (본인 작성)', en: 'Key point in one line (your own note)' },
  'wrongnote.backA11y': { ko: '정답 핵심 정리 입력', en: 'Enter answer key point' },
  'wrongnote.save': { ko: '복습 카드로 저장', en: 'Save as review card' },
  'wrongnote.savedHint': {
    ko: '저장하면 시험 정조준 복습에 자동 등록 — 보관함이 아니라 복습 단위.',
    en: 'Saved notes auto-enter exam-targeted review — a review unit, not an archive.',
  },
  'wrongnote.listHeading': { ko: '내 오답노트 카드', en: 'My wrong-note cards' },
  'wrongnote.empty': { ko: '아직 오답노트가 없어요. 첫 노트를 적어 보세요.', en: 'No wrong notes yet. Write your first.' },
  'wrongnote.badge': { ko: '복습 등록됨', en: 'In review' },

  'examtarget.title': { ko: '목표시험 설정', en: 'Set target exam' },
  'examtarget.eyebrow': { ko: '시험 정조준 기준점', en: 'Exam targeting anchor' },
  'examtarget.typeLabel': { ko: '시험종류', en: 'Exam type' },
  'examtarget.dateLabel': { ko: '시험 날짜', en: 'Exam date' },
  'examtarget.yearA11y': { ko: '연도', en: 'Year' },
  'examtarget.monthA11y': { ko: '월', en: 'Month' },
  'examtarget.dayA11y': { ko: '일', en: 'Day' },
  'examtarget.hint': {
    ko: '설정하면 학습 화면 시험 정조준 카드에 D-day·준비도가 잡힙니다.',
    en: "Once set, the learn screen's targeting card shows D-day and readiness.",
  },

  'conceptatlas.title': { ko: '개념 도감', en: 'Concept atlas' },
  'conceptatlas.eyebrow': { ko: '과목 → 임상 가이드라인', en: 'Subject → clinical guideline' },
  'conceptatlas.aiExplain': { ko: 'AI 해설', en: 'AI explainer' },
  'conceptatlas.textbook': { ko: '교과서', en: 'Textbook' },
  'conceptatlas.searchA11y': { ko: '{subject} 가이드라인 검색', en: 'Search {subject} guidelines' },
  'conceptatlas.explainA11y': { ko: '{subject} 개념 해설', en: '{subject} concept explainer' },
  'conceptatlas.textbookA11y': { ko: '{subject} 교과서', en: '{subject} textbook' },
  'conceptatlas.subSearchA11y': { ko: '{q} 검색', en: 'Search {q}' },

  // ---------------------------------------------------------------
  // 가이드라인 복습 (guideline-review) — Round 324
  // examPrep 오답노트 패턴을 가이드라인에 포팅: 북마크 메모 → FSRS 복습 카드.
  // 저작권 0: 제목(메타)+본인 메모만, 가이드라인 본문 0. PHI 0. SaMD 비접촉. F250.
  // ---------------------------------------------------------------
  'glreview.title': { ko: '가이드라인 복습', en: 'Guideline review' },
  'glreview.eyebrow': { ko: '북마크 메모 → 복습 카드', en: 'Bookmark memo → review card' },
  'glreview.candidatesHeading': { ko: '메모 단 가이드라인', en: 'Guidelines with memos' },
  'glreview.empty': {
    ko: '가이드라인에 메모를 남기면 여기서 복습 카드로 만들 수 있어요.',
    en: 'Add a memo to a guideline bookmark to turn it into a review card.',
  },
  'glreview.push': { ko: '복습 카드로', en: 'To review' },
  'glreview.pushAll': { ko: '메모 전부 복습 카드로', en: 'All memos to review' },
  'glreview.pushA11y': { ko: '{title} 복습 카드로', en: 'Add {title} to review' },
  'glreview.inReview': { ko: '복습 등록됨', en: 'In review' },
  'glreview.reviewHeading': { ko: '등록된 복습 카드', en: 'Registered review cards' },
  'glreview.reviewEmpty': { ko: '아직 복습 카드가 없어요.', en: 'No review cards yet.' },
  'glreview.hint': {
    ko: '북마크 메모가 곧 복습 단위 — 찾은 가이드라인을 잊지 않게.',
    en: 'A bookmark memo becomes a review unit — so you never lose what you found.',
  },
  'glreview.entry': { ko: '가이드라인 복습', en: 'Guideline review' },

  // ---------------------------------------------------------------
  // 가이드라인 회독 진도 (GuidelineAccessCard) — Round 325
  // 자동 신호: 북마크 열람 횟수(accessCount)+신선도 → 자주 봤는데 오래 안 본 = 복습 우선(stale).
  // 저작권 0: 제목(메타)+열람 횟수/시각만. PHI 0. SaMD 비접촉. F250.
  // ---------------------------------------------------------------
  'glaccess.eyebrow': { ko: '가이드라인 회독', en: 'Guideline reviews' },
  'glaccess.summary': { ko: '{n}개 · 총 {total}회 열람', en: '{n} guidelines · {total} views' },
  'glaccess.stale': { ko: '복습 우선 {n}', en: '{n} to refresh' },
  'glaccess.staleBadge': { ko: '오래됨', en: 'Stale' },
  'glaccess.rowMeta': { ko: '{c}회 · {d}일 전', en: '{c}× · {d}d ago' },
  'glaccess.empty': {
    ko: '가이드라인을 북마크하고 열어보면 회독 진도가 잡혀요.',
    en: 'Bookmark and open guidelines to track review progress.',
  },

  // ---------------------------------------------------------------
  // 통합 복습 글랜스 (ReviewBreakdownGlance) — Round 328
  // 오늘 due 카드를 출처별로 분해 — 시험 정조준·오답·가이드라인·임상점수가 한 큐에.
  // 저작권 0(메타 카운트). PHI 0. SaMD 비접촉. F250.
  // ---------------------------------------------------------------
  'reviewbreakdown.eyebrow': { ko: '오늘 복습', en: "Today's review" },
  'reviewbreakdown.total': { ko: '복습 {n}장', en: '{n} cards' },
  'reviewbreakdown.empty': { ko: '오늘 복습할 카드가 없어요', en: 'No cards due today' },
  'reviewbreakdown.cta': { ko: '복습 시작', en: 'Start review' },
  // 출처 짧은 라벨(글랜스 칩)
  'srcshort.examWrong': { ko: '시험 오답', en: 'Exam wrong' },
  'srcshort.guidelineReview': { ko: '가이드라인 복습', en: 'Guideline review' },
  'srcshort.guideline': { ko: '진료지침', en: 'Guideline' },
  'srcshort.score': { ko: '임상점수', en: 'Score' },
  'srcshort.calc': { ko: '계산기', en: 'Calculator' },
  'srcshort.score-case': { ko: '케이스', en: 'Case' },
  'srcshort.note': { ko: '노트', en: 'Note' },

  // ---------------------------------------------------------------
  // 가이드라인 약점 분석 (guideline-review) — Round 330
  // 복습했지만 예측 회상률 낮은 가이드라인 = 외웠다 잊음(R325 회독=안 열어봄과 별개 축).
  // 저작권 0(제목 메타+FSRS 상태). PHI 0. SaMD 비접촉(학습 신호). F250.
  // ---------------------------------------------------------------
  'glweak.heading': { ko: '잘 안 외워지는 가이드라인', en: "Guidelines you're forgetting" },
  'glweak.recall': { ko: '회상률 {pct}%', en: '{pct}% recall' },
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
