import { useRouter } from 'expo-router';
import { CheckSquare, Square } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuthStore } from '@/stores/auth';
import type { Segment } from '@/stores/auth';
import { useOnboardingStore } from '@/stores/onboarding';
import { useSettingsStore } from '@/stores/settings';
import { seedSegmentDeck } from '@/features/sr/segmentAutoGen';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

/**
 * Onboarding — 3-step fullscreen modal (F004 / F120 / F121 gate).
 *
 * Step 1: Medical disclaimer + 3 mandatory consents (면책 / Privacy / Terms)
 * Step 2: Segment selection (9 segments)
 * Step 3: Personalised welcome + CTA
 *
 * Guards:
 * - gestureEnabled: false in _layout.tsx (cannot swipe-dismiss)
 * - No back-navigation exposed at any step
 * - "동의하고 시작" disabled until all 3 consents checked
 * - "계속하기" disabled until segment picked
 * - F120 disclaimer footer visible on every step
 */

// --- Types ---

type Step = 1 | 2 | 3;

// --- Data ---

const SEGMENT_META: Record<
  Segment,
  { labelKo: string; labelEn: string; emoji: string }
> = {
  student: { labelKo: '본과생', labelEn: 'Medical student', emoji: '📚' },
  intern: { labelKo: '인턴', labelEn: 'Intern', emoji: '🩺' },
  r1: { labelKo: 'R1', labelEn: 'R1 Resident', emoji: '🏥' },
  r2: { labelKo: 'R2', labelEn: 'R2 Resident', emoji: '🏥' },
  r3: { labelKo: 'R3', labelEn: 'R3 Resident', emoji: '🏥' },
  r4: { labelKo: 'R4', labelEn: 'R4 Resident', emoji: '🏥' },
  fellow: { labelKo: 'Fellow', labelEn: 'Fellow', emoji: '🔬' },
  attending: { labelKo: '전문의/교수', labelEn: 'Attending', emoji: '👨‍⚕️' },
  researcher: { labelKo: '연구자', labelEn: 'Researcher', emoji: '🧪' },
  private: { labelKo: '개원의', labelEn: 'Private practitioner', emoji: '🏥' },
};

const ALL_SEGMENTS: Segment[] = [
  'student', 'intern', 'r1', 'r2', 'r3', 'r4', 'fellow', 'attending', 'researcher', 'private',
];

/**
 * Round 128 — Per-segment 3-bullet capability list. KO + EN per Rule B
 * persona library (the segment list spans student → researcher).
 *
 * F250 — even EN copy must avoid action verbs (`prescribe`, `administer`,
 * `we recommend`, `you should`, `diagnose`). The EN translations below stick
 * to "look up", "open", "see", "track".
 */
const SEGMENT_CAPABILITIES: Record<Segment, { ko: string[]; en: string[] }> = {
  student: {
    ko: [
      '임상실습 케이스 → 가이드라인 30초 연결',
      '학습 카드로 전환 + Anki export',
      'KMLE 출제 패턴 확인 (콘텐츠 추가 예정)',
    ],
    en: [
      'Clerkship case → guideline in 30 seconds',
      'Convert to study cards + Anki export',
      'KMLE pattern reference (more content coming)',
    ],
  },
  intern: {
    ko: [
      '새벽 당직 — 가이드라인 빠른 검색',
      '약 보험 코드 + 자기부담률 즉시 확인',
      '관련 점수 계산기 (Wells, qSOFA …)',
    ],
    en: [
      'Night shift — quick guideline lookup',
      'Drug insurance code + copay at a glance',
      'Linked score calculators (Wells, qSOFA …)',
    ],
  },
  r1: {
    ko: [
      '전공 분야 가이드라인 빠른 접근',
      '약 보험 코드 + 자기부담률 즉시 확인',
      '관련 점수 계산기 연동',
    ],
    en: [
      'Quick access to specialty guidelines',
      'Drug insurance code + copay at a glance',
      'Linked score calculators',
    ],
  },
  r2: {
    ko: [
      '전공 분야 가이드라인 빠른 접근',
      '약 보험 코드 + 자기부담률 즉시 확인',
      '가이드라인 개정 알림 (Phase 2)',
    ],
    en: [
      'Quick access to specialty guidelines',
      'Drug insurance code + copay at a glance',
      'Guideline update alerts (Phase 2)',
    ],
  },
  r3: {
    ko: [
      '전공 분야 가이드라인 최신 개정 추적',
      '보험 심사 기준 참고',
      '후배 교육용 카드 공유 (Phase 3)',
    ],
    en: [
      'Track latest revisions in your specialty',
      'Insurance review criteria reference',
      'Share teaching cards with juniors (Phase 3)',
    ],
  },
  r4: {
    ko: [
      '전공 분야 가이드라인 최신 개정 추적',
      '보험 심사 기준 참고',
      '후배 교육용 카드 공유 (Phase 3)',
    ],
    en: [
      'Track latest revisions in your specialty',
      'Insurance review criteria reference',
      'Share teaching cards with juniors (Phase 3)',
    ],
  },
  fellow: {
    ko: [
      '전공 분야 가이드라인 빠른 접근',
      '최신 개정 사항 알림 구독 (Phase 2)',
      '가이드라인 갭 기반 연구 힌트 (Phase 4)',
    ],
    en: [
      'Quick access to specialty guidelines',
      'Subscribe to revision alerts (Phase 2)',
      'Research hints from guideline gaps (Phase 4)',
    ],
  },
  attending: {
    ko: [
      '가이드라인 개정 자동 알림 (Phase 2)',
      '변경점 diff + 후배 교육 링크',
      '보험 심사 기준 + 고시 참고',
    ],
    en: [
      'Automatic guideline revision alerts (Phase 2)',
      'Change diffs + teaching links for juniors',
      'Insurance criteria + notification reference',
    ],
  },
  researcher: {
    ko: [
      '가이드라인 갭 → 연구 기회 시각화 (Phase 4)',
      '한/영 통합 검색 + 필터',
      '가이드라인 인용 + 출처 추적',
    ],
    en: [
      'Guideline gaps → research opportunity view (Phase 4)',
      'Korean / English unified search + filters',
      'Guideline citations + source tracking',
    ],
  },
  private: {
    ko: [
      '외래 5분 카드 — 가이드라인 핵심 요점 빠른 참고',
      '약 보험 급여 코드 + 자기부담률 즉시 확인',
      '만성질환 팔로업 체크리스트 (고혈압·당뇨·이상지질혈증 등)',
    ],
    en: [
      '5-min outpatient cards — quick guideline reference',
      'Drug insurance codes + copay at a glance',
      'Chronic disease follow-up checklists (HTN, DM, dyslipidemia…)',
    ],
  },
};

// Time-aware greeting prefix per segment
function buildWelcomeGreeting(segment: Segment, lang: 'ko' | 'en'): string {
  const h = new Date().getHours();
  const timeKo =
    h >= 23 || h < 6
      ? '새벽에도'
      : h < 12
      ? '좋은 아침이에요,'
      : h < 18
      ? '좋은 오후예요,'
      : '수고 많으셨어요,';

  const labelKo = SEGMENT_META[segment].labelKo;
  const labelEn = SEGMENT_META[segment].labelEn;

  if (lang === 'en') {
    return `Welcome, ${labelEn}!`;
  }

  return `${timeKo} ${labelKo}님!`;
}

function buildWelcomeSub(segment: Segment, lang: 'ko' | 'en'): string {
  if (lang === 'en') {
    return 'GuideOne is ready. Here\'s what it can do for you:';
  }

  const map: Partial<Record<Segment, string>> = {
    student: '좋은 진료 학습 되시길 바랍니다.',
    intern: '당직 중 빠른 답변, GuideOne이 함께합니다.',
    attending: '더 나은 진료를 위해 GuideOne이 함께합니다.',
    researcher: '연구 아이디어를 GuideOne으로 발전시켜보세요.',
    private: '외래 진료에 GuideOne이 함께합니다.',
  };

  return map[segment] ?? 'GuideOne이 함께합니다.';
}

// --- Sub-components ---

interface ProgressDotsProps {
  step: Step;
}

function ProgressDots({ step }: ProgressDotsProps) {
  return (
    <View
      className="flex-row gap-2 items-center justify-center py-4"
      accessibilityRole="progressbar"
      accessibilityLabel={`${step}단계 / 3단계`}
      accessibilityValue={{ min: 1, max: 3, now: step }}
    >
      {([1, 2, 3] as Step[]).map((s) => (
        <View
          key={s}
          className={`rounded-full ${
            s === step
              ? 'w-5 h-2 bg-accent-500'
              : 'w-2 h-2 bg-fg-tertiary dark:bg-fg-d-tertiary opacity-40'
          }`}
        />
      ))}
    </View>
  );
}

interface CheckRowProps {
  checked: boolean;
  onToggle: () => void;
  /** Text shown before the inline link (e.g. empty for Korean honorific-trailing layout). */
  label: string;
  /** Text shown after the inline link (e.g. "에 동의합니다"). */
  trailingLabel?: string;
  linkHref?: '/legal/privacy' | '/legal/terms';
  linkLabel?: string;
}

function CheckRow({
  checked,
  onToggle,
  label,
  trailingLabel,
  linkHref,
  linkLabel,
}: CheckRowProps) {
  const router = useRouter();
  const a11yLabel =
    [label, linkLabel, trailingLabel].filter(Boolean).join(' ').trim();

  return (
    <Pressable
      onPress={onToggle}
      className="flex-row items-start gap-3 py-2 active:opacity-70"
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={a11yLabel}
    >
      <View className="mt-0.5">
        {checked ? (
          <CheckSquare size={22} color="#10B981" strokeWidth={2} />
        ) : (
          <Square size={22} color="#8B95A1" strokeWidth={2} />
        )}
      </View>
      <View className="flex-1 flex-row flex-wrap items-center">
        {label ? (
          <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold leading-6">
            {label}
          </Text>
        ) : null}
        {linkHref && linkLabel ? (
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              router.push(
                linkHref === '/legal/privacy'
                  ? { pathname: '/legal/[type]', params: { type: 'privacy' } }
                  : { pathname: '/legal/[type]', params: { type: 'terms' } },
              );
            }}
            accessibilityRole="link"
            accessibilityLabel={linkLabel + ' 전체 내용 보기'}
          >
            <Text className={`text-accent-600 text-sm font-bold underline ${label ? 'ml-1' : ''}`}>
              {linkLabel}
            </Text>
          </Pressable>
        ) : null}
        {trailingLabel ? (
          <Text className="text-fg-primary text-sm font-semibold leading-6 ml-1">
            {trailingLabel}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

// --- Step 1: Disclaimer ---

interface Step1Props {
  lang: 'ko' | 'en';
  onToggleLang: () => void;
  consent: { disclaimer: boolean; privacy: boolean; terms: boolean };
  onToggle: (key: 'disclaimer' | 'privacy' | 'terms') => void;
  onNext: () => void;
  onGuestMode: () => void;
}

function Step1Disclaimer({ lang, onToggleLang, consent, onToggle, onNext, onGuestMode }: Step1Props) {
  const allChecked = consent.disclaimer && consent.privacy && consent.terms;

  const t = {
    title: lang === 'ko' ? '시작하기 전에' : 'Before you start',
    intro:
      lang === 'ko'
        ? '본 앱은 학회 가이드라인을 학습·참고용으로\n요약·인용하는 도구입니다.'
        : 'This app summarizes and cites clinical guidelines\nfor educational and reference use.',
    disclaimerTitle: lang === 'ko' ? '본 앱은' : 'This app is',
    disclaimerItems:
      lang === 'ko'
        ? ['의료기기가 아닙니다', '진단·치료 결정 도구가 아닙니다', '모든 진료 판단은 의료진의 책임입니다']
        : ['Not a medical device', 'Not a diagnostic or treatment decision tool', 'All clinical decisions remain the responsibility of the clinician'],
    usageTitle: lang === 'ko' ? '사용 시 주의' : 'Usage notes',
    usageItems:
      lang === 'ko'
        ? [
            '환자 정보 입력 시 자동 익명화 처리되나 개인정보 입력은 권장하지 않습니다',
            '가이드라인은 자주 변경됩니다. 카드 하단의 검수일 확인 필요',
            '보험 정보는 참고용이며, 정확한 처리는 원무과/심평원 확인',
          ]
        : [
            'Patient identifiers are auto-masked when entered, but PHI input is discouraged',
            'Guidelines change often — always check the review date at the bottom of each card',
            'Insurance info is reference-only; confirm billing with hospital admin or HIRA',
          ],
    agreeDisclaimer: lang === 'ko' ? '위 내용을 이해했습니다' : 'I understand the above',
    agreePrivacy: lang === 'ko' ? '에 동의합니다' : 'I agree to the',
    agreeTerms: lang === 'ko' ? '에 동의합니다' : 'I agree to the',
    privacyLabel: 'Privacy Policy',
    termsLabel: 'Terms of Service',
    ctaButton: lang === 'ko' ? '동의하고 시작' : 'Agree and start',
    guestButton: lang === 'ko' ? '먼저 둘러보기' : 'Browse first',
    langToggleLabel: lang === 'ko' ? 'Switch to English' : '한국어로 보기',
  };

  return (
    <>
      <ScrollView
        contentContainerClassName="px-5 pb-36"
        showsVerticalScrollIndicator={false}
      >
        {/* Language toggle */}
        <View className="flex-row justify-end pt-2 pb-1">
          <Pressable
            onPress={onToggleLang}
            className="px-3 py-1.5 rounded-full border border-bg-tertiary dark:border-bg-d-tertiary bg-white dark:bg-bg-d-secondary active:bg-bg-secondary dark:active:bg-bg-d-elevated"
            accessibilityRole="button"
            accessibilityLabel={t.langToggleLabel}
          >
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs font-bold">
              {lang === 'ko' ? 'English' : '한국어'}
            </Text>
          </Pressable>
        </View>

        {/* App logo row */}
        <View className="items-center mt-4 mb-6">
          <View className="w-14 h-14 rounded-2xl bg-brand-500 items-center justify-center mb-3 shadow-sm">
            <Text className="text-white text-2xl font-extrabold">G</Text>
          </View>
          <Text className="text-fg-primary dark:text-fg-d-primary text-3xl font-extrabold tracking-tight">
            {t.title}
          </Text>
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 text-center leading-5">
            {t.intro}
          </Text>
        </View>

        {/* Disclaimer bullets */}
        <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl p-5 shadow-sm mb-4">
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-3">
            {t.disclaimerTitle}
          </Text>
          {t.disclaimerItems.map((item, i) => (
            <View key={i} className="flex-row items-start gap-2 mb-2">
              <View className="w-1.5 h-1.5 rounded-full bg-fg-tertiary dark:bg-fg-d-tertiary mt-2 shrink-0" />
              <Text className="text-fg-primary dark:text-fg-d-primary text-sm leading-6 flex-1">{item}</Text>
            </View>
          ))}
        </View>

        {/* Usage notes */}
        <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl p-5 shadow-sm mb-6">
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-3">
            {t.usageTitle}
          </Text>
          {t.usageItems.map((item, i) => (
            <View key={i} className="flex-row items-start gap-2 mb-2">
              <View className="w-1.5 h-1.5 rounded-full bg-fg-tertiary dark:bg-fg-d-tertiary mt-2 shrink-0" />
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm leading-6 flex-1">{item}</Text>
            </View>
          ))}
        </View>

        {/* Consent checkboxes */}
        <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-5 py-3 shadow-sm mb-6">
          <CheckRow
            checked={consent.disclaimer}
            onToggle={() => onToggle('disclaimer')}
            label={t.agreeDisclaimer}
          />
          <View className="h-px bg-bg-tertiary dark:bg-bg-d-tertiary my-1" />
          <CheckRow
            checked={consent.privacy}
            onToggle={() => onToggle('privacy')}
            label={lang === 'en' ? t.agreePrivacy : ''}
            trailingLabel={lang === 'ko' ? t.agreePrivacy : ''}
            linkHref="/legal/privacy"
            linkLabel={t.privacyLabel}
          />
          <View className="h-px bg-bg-tertiary dark:bg-bg-d-tertiary my-1" />
          <CheckRow
            checked={consent.terms}
            onToggle={() => onToggle('terms')}
            label={lang === 'en' ? t.agreeTerms : ''}
            trailingLabel={lang === 'ko' ? t.agreeTerms : ''}
            linkHref="/legal/terms"
            linkLabel={t.termsLabel}
          />
        </View>
      </ScrollView>

      {/* Sticky CTA — pushed up enough for DisclaimerFooter (≈32 px) +
          the guest link row (≈40 px) + margin (≈8 px) = ~80 px from bottom */}
      <View className="absolute bottom-20 left-0 right-0 px-5">
        <Pressable
          onPress={allChecked ? onNext : undefined}
          disabled={!allChecked}
          className={`rounded-2xl py-4 items-center shadow-sm ${
            allChecked ? 'bg-accent-500 active:bg-accent-600' : 'bg-bg-tertiary'
          }`}
          accessibilityRole="button"
          accessibilityLabel={t.ctaButton}
          accessibilityState={{ disabled: !allChecked }}
        >
          <Text
            className={`text-base font-bold ${
              allChecked ? 'text-white' : 'text-fg-tertiary'
            }`}
          >
            {t.ctaButton}
          </Text>
        </Pressable>

        {/* Guest mode shortcut — below primary CTA, above DisclaimerFooter */}
        <Pressable
          onPress={onGuestMode}
          className="mt-3 py-2 items-center active:opacity-60"
          accessibilityRole="button"
          accessibilityLabel={t.guestButton}
          accessibilityHint={
            lang === 'ko'
              ? '가입 없이 계산기와 가이드라인을 먼저 체험합니다'
              : 'Try calculators and guidelines without signing up'
          }
        >
          <Text className="text-slate-500 text-sm underline">{t.guestButton}</Text>
        </Pressable>
      </View>
    </>
  );
}

// --- Step 2: Segment selection ---

interface Step2Props {
  lang: 'ko' | 'en';
  selectedSegment: Segment | null;
  onSelectSegment: (s: Segment) => void;
  onNext: () => void;
}

function Step2Segment({ lang, selectedSegment, onSelectSegment, onNext }: Step2Props) {
  const title = lang === 'ko' ? '본인 역할을 선택해주세요' : 'Choose your role';
  const sub =
    lang === 'ko'
      ? 'Segment 에 맞게 화면과 콘텐츠를 보여드립니다.'
      : 'We tailor the app experience to your role.';
  const ctaLabel = lang === 'ko' ? '계속하기' : 'Continue';

  return (
    <>
      <ScrollView
        contentContainerClassName="px-5 pb-36"
        showsVerticalScrollIndicator={false}
      >
        <View className="mt-6 mb-8">
          <Text className="text-fg-primary dark:text-fg-d-primary text-3xl font-extrabold tracking-tight">
            {title}
          </Text>
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 leading-5">{sub}</Text>
        </View>

        {/* 2-column card grid */}
        <View className="flex-row flex-wrap gap-3">
          {ALL_SEGMENTS.map((seg) => {
            const meta = SEGMENT_META[seg];
            const isSelected = selectedSegment === seg;
            return (
              <Pressable
                key={seg}
                onPress={() => onSelectSegment(seg)}
                className={`flex-1 min-w-[44%] rounded-2xl p-4 border shadow-sm items-center ${
                  isSelected
                    ? 'bg-accent-50 dark:bg-accent-950 border-accent-500'
                    : 'bg-white dark:bg-bg-d-secondary border-bg-tertiary dark:border-bg-d-tertiary active:bg-bg-secondary dark:active:bg-bg-d-elevated'
                }`}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={
                  lang === 'ko'
                    ? `${meta.labelKo} 선택`
                    : `Select ${meta.labelEn}`
                }
              >
                <Text className="text-3xl mb-2">{meta.emoji}</Text>
                <Text
                  className={`text-sm font-bold text-center ${
                    isSelected ? 'text-accent-700 dark:text-accent-400' : 'text-fg-primary dark:text-fg-d-primary'
                  }`}
                >
                  {lang === 'ko' ? meta.labelKo : meta.labelEn}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* Sticky CTA */}
      <View className="absolute bottom-12 left-0 right-0 px-5">
        <Pressable
          onPress={selectedSegment ? onNext : undefined}
          disabled={!selectedSegment}
          className={`rounded-2xl py-4 items-center shadow-sm ${
            selectedSegment ? 'bg-accent-500 active:bg-accent-600' : 'bg-bg-tertiary'
          }`}
          accessibilityRole="button"
          accessibilityLabel={ctaLabel}
          accessibilityState={{ disabled: !selectedSegment }}
        >
          <Text
            className={`text-base font-bold ${
              selectedSegment ? 'text-white' : 'text-fg-tertiary'
            }`}
          >
            {ctaLabel}
          </Text>
        </Pressable>
      </View>
    </>
  );
}

// --- Step 3: Welcome ---

interface Step3Props {
  lang: 'ko' | 'en';
  segment: Segment;
  onFinish: () => void;
}

function Step3Welcome({ lang, segment, onFinish }: Step3Props) {
  const greeting = buildWelcomeGreeting(segment, lang);
  const sub = buildWelcomeSub(segment, lang);
  const capabilities = SEGMENT_CAPABILITIES[segment][lang];
  const ctaLabel = lang === 'ko' ? '시작하기' : 'Get started';

  return (
    <>
      <ScrollView
        contentContainerClassName="px-5 pb-36"
        showsVerticalScrollIndicator={false}
      >
        {/* Hero greeting */}
        <View className="mt-6 mb-8">
          <Text className="text-fg-primary dark:text-fg-d-primary text-3xl font-extrabold tracking-tight leading-tight">
            {greeting}
          </Text>
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-base mt-2 leading-6">{sub}</Text>
        </View>

        {/* Capability list */}
        <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl p-5 shadow-sm mb-6">
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-4">
            {lang === 'ko' ? '이 앱이 해드릴 수 있는 것' : 'What this app can do for you'}
          </Text>
          {capabilities.map((item, i) => (
            <View
              key={i}
              className={`flex-row items-start gap-3 ${i > 0 ? 'mt-4 pt-4 border-t border-bg-tertiary dark:border-bg-d-tertiary' : ''}`}
            >
              <View className="w-6 h-6 rounded-full bg-accent-50 dark:bg-accent-950 items-center justify-center shrink-0 mt-0.5">
                <Text className="text-accent-600 dark:text-accent-400 text-2xs font-extrabold">{i + 1}</Text>
              </View>
              <Text className="text-fg-primary dark:text-fg-d-primary text-sm leading-6 flex-1">{item}</Text>
            </View>
          ))}
        </View>

        {/* Segment badge */}
        <View className="flex-row items-center justify-center mb-4">
          <View className="bg-brand-50 border border-brand-100 px-4 py-2 rounded-full flex-row items-center gap-2">
            <Text className="text-brand-600 text-2xl">{SEGMENT_META[segment].emoji}</Text>
            <Text className="text-brand-700 text-sm font-bold">
              {lang === 'ko' ? SEGMENT_META[segment].labelKo : SEGMENT_META[segment].labelEn}
            </Text>
          </View>
        </View>

        {/* Beta note — R194 UX audit: replaced legacy "Phase 0" copy after
            Supabase wiring shipped in R190. Sets honest beta expectations
            without exposing internal phase naming to users. */}
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs text-center px-4">
          {lang === 'ko'
            ? '베타 · 회원가입 또는 게스트로 시작 · 신장내과 베타 진행 중'
            : 'Beta · Sign up or continue as guest · Nephrology beta in progress'}
        </Text>
      </ScrollView>

      {/* Sticky CTA */}
      <View className="absolute bottom-12 left-0 right-0 px-5">
        <Pressable
          onPress={onFinish}
          className="bg-accent-500 active:bg-accent-600 rounded-2xl py-4 items-center shadow-sm"
          accessibilityRole="button"
          accessibilityLabel={ctaLabel}
        >
          <Text className="text-white text-base font-bold">{ctaLabel}</Text>
        </Pressable>
      </View>
    </>
  );
}

// --- Root component ---

export default function OnboardingScreen() {
  const router = useRouter();
  const onboardedAt = useOnboardingStore((s) => s.onboardedAt);
  const markOnboarded = useOnboardingStore((s) => s.markOnboarded);
  const enterGuestMode = useOnboardingStore((s) => s.enterGuestMode);
  const signInMock = useAuthStore((s) => s.signInMock);
  const persistLang = useSettingsStore((s) => s.setLang);

  // Local lang state — toggling on this screen no longer mutates the global
  // settingsStore mid-flow (would permanently flip app language if the user
  // abandons onboarding). Persisted only on Step 3 finish.
  const [lang, setLang] = useState<'ko' | 'en'>(
    () => useSettingsStore.getState().lang,
  );
  const [step, setStep] = useState<Step>(1);
  const [consent, setConsent] = useState({
    disclaimer: false,
    privacy: false,
    terms: false,
  });
  const [selectedSegment, setSelectedSegment] = useState<Segment | null>(null);

  // Re-onboarding guard — if the user lands on /onboarding via direct URL
  // after completion (or while already in guest mode), bounce to (tabs).
  // Guest users who tap "가입하기" from GuestBanner arrive here intentionally;
  // exitGuestMode is called by the banner before navigating, so isGuest will
  // be false by the time this effect sees it.
  const isGuest = useOnboardingStore((s) => s.isGuest);
  useEffect(() => {
    if (onboardedAt || isGuest) {
      router.replace('/(tabs)');
    }
  }, [onboardedAt, isGuest, router]);

  function toggleConsent(key: 'disclaimer' | 'privacy' | 'terms') {
    setConsent((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function handleGuestMode() {
    enterGuestMode();
    router.replace('/(tabs)');
  }

  function handleStep1Next() {
    setStep(2);
  }

  function handleStep2Next() {
    setStep(3);
  }

  function handleFinish() {
    if (!selectedSegment) {
      // Should be unreachable — Step 3 only renders when selectedSegment != null.
      // Surface explicitly rather than silently default.
      if (__DEV__) {
        throw new Error('handleFinish called without selectedSegment');
      }
      return;
    }
    // Order matters: persist all state BEFORE navigating, so the index gate
    // sees the new onboardedAt on the next render. Zustand setters are sync
    // but persist middleware writes to AsyncStorage async — that's fine since
    // the index gate now waits for hydration.
    persistLang(lang); // commit chosen language to global settingsStore
    markOnboarded();
    signInMock({ email: 'demo@local', segment: selectedSegment });
    // F090 — seed KMLE-priority SR deck for student segment
    seedSegmentDeck(selectedSegment);
    router.replace('/(tabs)');
  }

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Progress dots */}
        <ProgressDots step={step} />

        {/* Step content */}
        {step === 1 && (
          <Step1Disclaimer
            lang={lang}
            onToggleLang={() => setLang(lang === 'ko' ? 'en' : 'ko')}
            consent={consent}
            onToggle={toggleConsent}
            onNext={handleStep1Next}
            onGuestMode={handleGuestMode}
          />
        )}
        {step === 2 && (
          <Step2Segment
            lang={lang}
            selectedSegment={selectedSegment}
            onSelectSegment={setSelectedSegment}
            onNext={handleStep2Next}
          />
        )}
        {step === 3 && selectedSegment !== null && (
          <Step3Welcome
            lang={lang}
            segment={selectedSegment}
            onFinish={handleFinish}
          />
        )}
      </SafeAreaView>

      {/* F120: sticky disclaimer footer on every step */}
      <DisclaimerFooter lang={lang} />
    </View>
  );
}
