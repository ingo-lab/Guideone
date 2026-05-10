import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import {
  Activity,
  AlertCircle,
  Archive,
  Baby,
  Beaker,
  BookOpen,
  Bone,
  Brain,
  Calculator,
  Droplets,
  Ear,
  ExternalLink,
  Eye,
  FlaskConical,
  GraduationCap,
  Hand,
  Heart,
  HeartHandshake,
  HeartPulse,
  Microscope,
  Pill,
  Scissors,
  ScrollText,
  ShieldCheck,
  Siren,
  Stethoscope,
  TestTube,
  Users,
  Wind,
  WifiOff,
  X,
} from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { type GuidelineIndexEntry } from '@/lib/api';
import { BUNDLED_GUIDELINES_COUNT } from '@/data/bundledGuidelines';
import {
  BUNDLED_INSURANCE,
  filterInsurance,
  groupInsuranceByCategory,
  type BundledInsuranceCard,
} from '@/data/bundledInsurance';
import { ALL_MOCK_CASES, type MockCase } from '@/data/mockCases';
import { ALL_TEXTBOOK_CHAPTERS, TEXTBOOKS, type TextbookChapter } from '@/data/textbookIndex';
import { ALL_SCORE_DEFS } from '@/features/score/registry';
import { DOSING_REGISTRY, searchDrugs, type DrugEntry } from '@/features/dosing/registry';
import { t as i18n } from '@/i18n/strings';
import { useGuidelinesIndex } from '@/lib/queries/useGuidelinesIndex';
import { useUnifiedSearch } from '@/lib/queries/useUnifiedSearch';
import { useResponsive } from '@/lib/useResponsive';
import { useAuthStore } from '@/stores/auth';
import { useGuidelinesFilterStore } from '@/stores/guidelinesFilter';
import { useHospitalConfigStore } from '@/stores/hospitalConfig';
import { useHospitalProtocolsStore } from '@/stores/hospitalProtocols';
import { useSettingsStore } from '@/stores/settings';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { ResponsiveContainer } from '@/ui/atoms/ResponsiveContainer';
import { GuidelineRow } from '@/ui/molecules/GuidelineRow';
import { InlineSearchBar } from '@/ui/molecules/InlineSearchBar';
import { SubTabBar, type SubTab } from '@/ui/molecules/SubTabBar';
import { TypeFilterBar, type ContentType } from '@/ui/molecules/TypeFilterBar';

interface SpecialtyMeta {
  key: string;
  labelKo: string;
  labelEn: string;
  Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
}

const SPECIALTIES: SpecialtyMeta[] = [
  // ── 내과 계열 ─────────────────────────────────────────────────────────────
  { key: 'cardiology', labelKo: '순환기', labelEn: 'Cardiology', Icon: HeartPulse },
  { key: 'pulmonology', labelKo: '호흡기', labelEn: 'Pulmonology', Icon: Wind },
  { key: 'gastroenterology', labelKo: '소화기', labelEn: 'Gastroenterology', Icon: Activity },
  { key: 'nephrology', labelKo: '신장', labelEn: 'Nephrology', Icon: Droplets },
  { key: 'endocrinology', labelKo: '내분비', labelEn: 'Endocrinology', Icon: FlaskConical },
  { key: 'infectious_disease', labelKo: '감염', labelEn: 'Infectious Disease', Icon: ShieldCheck },
  { key: 'hematology_oncology', labelKo: '혈액종양', labelEn: 'Hematology-Oncology', Icon: TestTube },
  { key: 'rheumatology', labelKo: '류마티스', labelEn: 'Rheumatology', Icon: Hand },
  { key: 'neurology', labelKo: '신경과', labelEn: 'Neurology', Icon: Brain },
  { key: 'psychiatry', labelKo: '정신건강', labelEn: 'Psychiatry', Icon: HeartHandshake },
  { key: 'dermatology', labelKo: '피부과', labelEn: 'Dermatology', Icon: Beaker },
  { key: 'ophthalmology', labelKo: '안과', labelEn: 'Ophthalmology', Icon: Eye },
  { key: 'ent', labelKo: '이비인후과', labelEn: 'ENT', Icon: Ear },
  { key: 'urology', labelKo: '비뇨의학', labelEn: 'Urology', Icon: Microscope },
  // ── 외과 계열 ─────────────────────────────────────────────────────────────
  { key: 'general_surgery', labelKo: '일반외과', labelEn: 'General Surgery', Icon: Scissors },
  { key: 'orthopedics', labelKo: '정형외과', labelEn: 'Orthopedics', Icon: Bone },
  { key: 'cardiac_surgery', labelKo: '흉부외과', labelEn: 'Cardiac Surgery', Icon: Heart },
  { key: 'neurosurgery', labelKo: '신경외과', labelEn: 'Neurosurgery', Icon: Brain },
  // ── 응급·중환자 ───────────────────────────────────────────────────────────
  { key: 'emergency', labelKo: '응급의학', labelEn: 'Emergency', Icon: Siren },
  { key: 'critical_care', labelKo: '중환자', labelEn: 'Critical Care', Icon: AlertCircle },
  // ── 특수 분과 ─────────────────────────────────────────────────────────────
  { key: 'obstetrics_gynecology', labelKo: '산부인과', labelEn: 'OB/GYN', Icon: Baby },
  { key: 'pediatrics', labelKo: '소아청소년', labelEn: 'Pediatrics', Icon: Baby },
  { key: 'family_medicine', labelKo: '가정의학', labelEn: 'Family Medicine', Icon: Users },
  { key: 'preventive_medicine', labelKo: '예방의학', labelEn: 'Preventive Medicine', Icon: Stethoscope },
];

// ---------------------------------------------------------------------------
// Specialty alias map
// ---------------------------------------------------------------------------
// The guidelines-index.json was populated with inconsistent specialty keys
// (e.g. "obgyn", "hematology", "surgery", "preventive").
// Map each legacy/alias key → canonical SPECIALTIES key so counts and filters
// still work without touching the JSON.
const SPECIALTY_ALIAS: Record<string, string> = {
  // OB/GYN variants
  obgyn: 'obstetrics_gynecology',
  obstetrics: 'obstetrics_gynecology',
  'reproductive-endocrinology': 'obstetrics_gynecology',
  // Hematology variants
  hematology: 'hematology_oncology',
  oncology: 'hematology_oncology',
  'oncology-breast': 'hematology_oncology',
  transfusion: 'hematology_oncology',
  'hematology-transplant': 'hematology_oncology',
  'radiation-oncology': 'hematology_oncology',
  // Surgery variants
  surgery: 'general_surgery',
  'thoracic-surgery': 'cardiac_surgery',
  cardiothoracic: 'cardiac_surgery',
  'plastic-surgery': 'general_surgery',
  // Neurology variants
  'neurology-stroke': 'neurology',
  // Preventive variants
  preventive: 'preventive_medicine',
  // Primary care / family medicine variants
  primary_care: 'family_medicine',
  'primary-care': 'family_medicine',
  'family-medicine': 'family_medicine',
  // GI / hepatology variants
  hepatology: 'gastroenterology',
  'gastroenterology-ibd': 'gastroenterology',
  'pediatrics-gi': 'pediatrics',
  // ENT / otolaryngology variants
  otolaryngology: 'ent',
  // Infectious disease variants
  'infectious-disease': 'infectious_disease',
  infection_control: 'infectious_disease',
  // Critical care variants
  'critical-care': 'critical_care',
  anesthesia: 'critical_care',
  anesthesiology: 'critical_care',
  // Urology-oncology variant
  'urology-onc': 'urology',
  // Allergy / immunology variants
  allergy: 'rheumatology',
  'allergy-immunology': 'rheumatology',
  // Nephrology / transplant variants
  transplant: 'nephrology',
  // Radiology / other → keep as-is (will appear ungrouped)
  // Geriatrics → family_medicine
  geriatrics: 'family_medicine',
  // Rehab / pain → orthopedics (closest match)
  rehabilitation: 'orthopedics',
  pain: 'orthopedics',
  // Nutrition → gastroenterology
  nutrition: 'gastroenterology',
  // Misc
  기타: 'general_surgery',
};

/** Resolves a raw specialty key from the JSON to the canonical SPECIALTIES key. */
function resolveSpecialty(raw: string): string {
  return SPECIALTY_ALIAS[raw] ?? raw;
}

type RegionKey = 'all' | 'kr' | 'us' | 'eu' | 'jp' | 'global';

interface RegionMeta {
  key: RegionKey;
  labelKo: string;
  labelEn: string;
  emoji: string;
}

// Round 33+: 한국 / 미국 / 유럽 / 일본 / 글로벌 5분리
const REGIONS: RegionMeta[] = [
  { key: 'all', labelKo: '전체', labelEn: 'All', emoji: '🌐' },
  { key: 'kr', labelKo: '한국', labelEn: 'Korea', emoji: '🇰🇷' },
  { key: 'us', labelKo: '미국', labelEn: 'US', emoji: '🇺🇸' },
  { key: 'eu', labelKo: '유럽', labelEn: 'Europe', emoji: '🇪🇺' },
  { key: 'jp', labelKo: '일본', labelEn: 'Japan', emoji: '🇯🇵' },
  { key: 'global', labelKo: '글로벌', labelEn: 'Global', emoji: '🌍' },
];

// O(1) region lookup — replaces per-row REGIONS.find() (was O(n*r) total).
const REGION_BY_KEY: Record<string, RegionMeta | undefined> = REGIONS.reduce(
  (acc, r) => ({ ...acc, [r.key]: r }),
  {} as Record<string, RegionMeta | undefined>,
);

const COPY = {
  ko: {
    eyebrow: '가이드라인',
    heroPrefix: '임상 가이드라인',
    heroSuffix: '개',
    subtitle: '🇰🇷 한국 · 🇺🇸 미국 · 🇪🇺 유럽 · 🇯🇵 일본 · 🌍 글로벌 — 분과/지역/검색으로 빠르게.',
    loading: '불러오는 중…',
    errorTitle: '데이터 로드 실패',
    errorBody: '잠시 후 다시 시도해주세요.',
    retry: '다시 시도',
    emptyTitle: '표시할 가이드라인 없음',
    emptyBody: '다른 분과 또는 지역 필터로 시도해보세요.',
    noUrlAlertTitle: '링크 없음',
    noUrlAlertBody: '학회 공식 URL 이 등록되지 않았어요.',
    cantOpenAlertTitle: '열 수 없음',
    cantOpenAlertBody: '브라우저에서 열어주세요',
    countSuffix: '개',
    licenseTitle: '저작권 · 본문 정책',
    licenseBody:
      '본 카탈로그는 가이드라인의 메타데이터와 학회 공식 URL 만 표시. 본문은 학회 사이트에서 직접 열람 (spec §1.1 link-only).',
    disclaimer: '교육·참고용 · 진료 판단은 의료진의 책임입니다',
  },
  en: {
    eyebrow: 'Guidelines',
    heroPrefix: 'Clinical guidelines',
    heroSuffix: '',
    subtitle: 'KR · US · EU · JP · Global — filter by specialty, region, search.',
    loading: 'Loading…',
    errorTitle: 'Load failed',
    errorBody: 'Please try again in a moment.',
    retry: 'Retry',
    emptyTitle: 'No guidelines to show',
    emptyBody: 'Try a different specialty or region filter.',
    noUrlAlertTitle: 'No link',
    noUrlAlertBody: 'No official society URL registered.',
    cantOpenAlertTitle: "Can't open",
    cantOpenAlertBody: 'Please open in a browser',
    countSuffix: '',
    licenseTitle: 'Copyright · body policy',
    licenseBody:
      'This catalog shows only metadata and the society URL. Read the full text on the society site (spec §1.1 link-only).',
    disclaimer: 'Educational reference · clinical judgment remains with the clinician',
  },
} as const;

// ── Non-guideline type list views (Round 134) ─────────────────────────────────

// Shared empty-state component used by all 4 type views
function TypeEmptyState({ message }: { message: string }) {
  return (
    <View className="items-center pt-16 px-8">
      <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm text-center leading-5">
        {message}
      </Text>
    </View>
  );
}

// ── ScoresTypeView ─────────────────────────────────────────────────────────────
function ScoresTypeView({ query, router: nav }: { query: string; router: ReturnType<typeof useRouter> }) {
  const filtered = useMemo(() => {
    if (!query.trim()) return ALL_SCORE_DEFS;
    const q = query.toLowerCase().trim();
    return ALL_SCORE_DEFS.filter(
      (s) =>
        s.nameKo.toLowerCase().includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.categoryKo.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q),
    );
  }, [query]);

  // Group by categoryKo
  const grouped = useMemo(() => {
    const map = new Map<string, typeof ALL_SCORE_DEFS>();
    for (const s of filtered) {
      if (!map.has(s.categoryKo)) map.set(s.categoryKo, []);
      map.get(s.categoryKo)!.push(s);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b, 'ko'));
  }, [filtered]);

  if (filtered.length === 0) {
    return <TypeEmptyState message={`"${query}" 와 일치하는 점수 계산기가 없습니다.`} />;
  }

  return (
    <View className="px-5 mt-3">
      {grouped.map(([cat, items]) => (
        <View key={cat} className="mb-5">
          <View className="flex-row items-center mb-2">
            <Eyebrow color="#B45309" className="mb-0">{cat}</Eyebrow>
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs ml-2 tabular-nums">
              {items.length}개
            </Text>
          </View>
          <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
            {items.map((score, idx) => (
              <Pressable
                key={score.code}
                onPress={() => nav.push(`/scores/${score.code}` as Parameters<typeof nav.push>[0])}
                accessibilityRole="button"
                accessibilityLabel={`${score.nameKo} 점수 계산기`}
                className={`px-4 py-3 flex-row items-center active:bg-bg-secondary ${
                  idx < items.length - 1 ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary' : ''
                }`}
              >
                <View className="w-8 h-8 rounded-lg bg-amber-100 items-center justify-center mr-3">
                  <Calculator size={16} color="#B45309" strokeWidth={2.2} />
                </View>
                <View className="flex-1">
                  <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold">
                    {score.nameKo}
                  </Text>
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
                    {score.nameEn}
                  </Text>
                </View>
                <Text className="text-fg-tertiary text-xs">›</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

// ── InsuranceTypeView ──────────────────────────────────────────────────────────
function InsuranceTypeView({ query, router: nav }: { query: string; router: ReturnType<typeof useRouter> }) {
  const filtered = useMemo(() => filterInsurance(query), [query]);
  const grouped = useMemo(() => groupInsuranceByCategory(filtered), [filtered]);

  if (filtered.length === 0) {
    return <TypeEmptyState message={`"${query}" 와 일치하는 보험 항목이 없습니다.`} />;
  }

  return (
    <View className="px-5 mt-3">
      {grouped.map(({ category, items }) => (
        <View key={category} className="mb-5">
          <View className="flex-row items-center mb-2">
            <Eyebrow color="#059669" className="mb-0">{category}</Eyebrow>
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs ml-2 tabular-nums">
              {items.length}개
            </Text>
          </View>
          <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
            {items.map((card: BundledInsuranceCard, idx: number) => {
              const isCovered = card.coverage_class === '급여';
              return (
                <Pressable
                  key={card.id}
                  onPress={() =>
                    nav.push(`/(tabs)/insurance/${card.id}` as Parameters<typeof nav.push>[0])
                  }
                  accessibilityRole="button"
                  accessibilityLabel={`${card.name_ko} 보험 정보`}
                  className={`px-4 py-3 flex-row items-center active:bg-bg-secondary ${
                    idx < items.length - 1 ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary' : ''
                  }`}
                >
                  <View className="w-8 h-8 rounded-lg bg-emerald-100 items-center justify-center mr-3">
                    <Pill size={16} color="#059669" strokeWidth={2.2} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold">
                      {card.name_ko}
                    </Text>
                    {card.name_en ? (
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
                        {card.name_en}
                      </Text>
                    ) : null}
                  </View>
                  <View
                    className={`px-2 py-0.5 rounded-md mr-2 ${
                      isCovered ? 'bg-emerald-50 border border-emerald-200' : 'bg-red-50 border border-red-200'
                    }`}
                  >
                    <Text
                      className={`text-2xs font-bold ${isCovered ? 'text-emerald-700' : 'text-red-700'}`}
                    >
                      {card.coverage_class}
                    </Text>
                  </View>
                  <Text className="text-fg-tertiary text-xs">›</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}

// ── DrugsTypeView ──────────────────────────────────────────────────────────────
function DrugsTypeView({ query, router: nav }: { query: string; router: ReturnType<typeof useRouter> }) {
  const filtered = useMemo(() => searchDrugs(query), [query]);

  // Group by drugClass
  const grouped = useMemo(() => {
    const map = new Map<string, DrugEntry[]>();
    for (const d of filtered) {
      if (!map.has(d.drugClass)) map.set(d.drugClass, []);
      map.get(d.drugClass)!.push(d);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b, 'ko'));
  }, [filtered]);

  if (filtered.length === 0) {
    return <TypeEmptyState message={`"${query}" 와 일치하는 약물이 없습니다.`} />;
  }

  return (
    <View className="px-5 mt-3">
      {grouped.map(([drugClass, items]) => (
        <View key={drugClass} className="mb-5">
          <View className="flex-row items-center mb-2">
            <Eyebrow color="#7C3AED" className="mb-0">{drugClass}</Eyebrow>
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs ml-2 tabular-nums">
              {items.length}개
            </Text>
          </View>
          <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
            {items.map((drug: DrugEntry, idx: number) => (
              <Pressable
                key={drug.id}
                onPress={() =>
                  nav.push(`/calc/dosing?drug=${drug.id}` as Parameters<typeof nav.push>[0])
                }
                accessibilityRole="button"
                accessibilityLabel={`${drug.nameKo} 약물 참고 정보`}
                className={`px-4 py-3 flex-row items-center active:bg-bg-secondary ${
                  idx < items.length - 1 ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary' : ''
                }`}
              >
                <View className="w-8 h-8 rounded-lg bg-violet-100 items-center justify-center mr-3">
                  <Pill size={16} color="#7C3AED" strokeWidth={2.2} />
                </View>
                <View className="flex-1">
                  <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold">
                    {drug.nameKo}
                  </Text>
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
                    {drug.nameEn}
                  </Text>
                </View>
                {drug.indications[0] ? (
                  <View className="bg-violet-50 border border-violet-200 rounded-md px-2 py-0.5 mr-2 max-w-[100px]">
                    <Text className="text-violet-700 text-2xs font-bold" numberOfLines={1}>
                      {drug.indications[0]}
                    </Text>
                  </View>
                ) : null}
                <Text className="text-fg-tertiary text-xs">›</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

// ── LearningTypeView ───────────────────────────────────────────────────────────
function LearningTypeView({ query, router: nav }: { query: string; router: ReturnType<typeof useRouter> }) {
  const filteredCases = useMemo(() => {
    if (!query.trim()) return ALL_MOCK_CASES;
    const q = query.toLowerCase().trim();
    return ALL_MOCK_CASES.filter(
      (c: MockCase) =>
        c.titleKo.toLowerCase().includes(q) ||
        c.titleEn.toLowerCase().includes(q) ||
        c.specialty.toLowerCase().includes(q) ||
        c.presentation.chiefComplaint.toLowerCase().includes(q),
    );
  }, [query]);

  const filteredChapters = useMemo(() => {
    if (!query.trim()) return ALL_TEXTBOOK_CHAPTERS;
    const q = query.toLowerCase().trim();
    return ALL_TEXTBOOK_CHAPTERS.filter(
      (ch: TextbookChapter) =>
        ch.titleKo.toLowerCase().includes(q) ||
        ch.titleEn.toLowerCase().includes(q) ||
        ch.topics.some((t) => t.toLowerCase().includes(q)),
    );
  }, [query]);

  const hasAny = filteredCases.length > 0 || filteredChapters.length > 0;

  if (!hasAny) {
    return <TypeEmptyState message={`"${query}" 와 일치하는 학습 콘텐츠가 없습니다.`} />;
  }

  return (
    <View className="px-5 mt-3">
      {/* Mock cases section */}
      {filteredCases.length > 0 ? (
        <View className="mb-5">
          <View className="flex-row items-center mb-2">
            <GraduationCap size={12} color="#0F7575" strokeWidth={2.4} />
            <Eyebrow color="#0B5C5C" className="mb-0 ml-1.5">
              모의 환자 케이스
            </Eyebrow>
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs ml-2 tabular-nums">
              {filteredCases.length}건
            </Text>
          </View>
          <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
            {filteredCases.map((c: MockCase, idx: number) => (
              <Pressable
                key={c.id}
                onPress={() =>
                  nav.push(`/learn/case/${c.id}` as Parameters<typeof nav.push>[0])
                }
                accessibilityRole="button"
                accessibilityLabel={`${c.titleKo} 학습 케이스`}
                className={`px-4 py-3 flex-row items-center active:bg-bg-secondary ${
                  idx < filteredCases.length - 1
                    ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary'
                    : ''
                }`}
              >
                <View className="w-8 h-8 rounded-lg bg-teal-100 items-center justify-center mr-3">
                  <GraduationCap size={16} color="#0F7575" strokeWidth={2.2} />
                </View>
                <View className="flex-1">
                  <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold">
                    {c.titleKo}
                  </Text>
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5" numberOfLines={1}>
                    {c.presentation.chiefComplaint}
                  </Text>
                </View>
                <View className="bg-teal-50 border border-teal-200 rounded-md px-2 py-0.5 mr-2">
                  <Text className="text-teal-700 text-2xs font-bold">{c.difficulty}</Text>
                </View>
                <Text className="text-fg-tertiary text-xs">›</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      {/* Textbook chapters section */}
      {filteredChapters.length > 0 ? (
        <View className="mb-5">
          <View className="flex-row items-center mb-2">
            <BookOpen size={12} color="#0F7575" strokeWidth={2.4} />
            <Eyebrow color="#0B5C5C" className="mb-0 ml-1.5">
              교과서 챕터
            </Eyebrow>
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs ml-2 tabular-nums">
              {filteredChapters.length}건
            </Text>
          </View>
          <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
            {filteredChapters.map((ch: TextbookChapter, idx: number) => {
              const book = TEXTBOOKS.find((tb) => tb.id === ch.textbookId);
              return (
                <Pressable
                  key={`${ch.textbookId}-${ch.chapterNumber}`}
                  onPress={() =>
                    nav.push(
                      `/learn/textbook?chapter=${ch.textbookId}_${ch.chapterNumber}` as Parameters<typeof nav.push>[0],
                    )
                  }
                  accessibilityRole="button"
                  accessibilityLabel={`${ch.titleKo} 교과서 챕터`}
                  className={`px-4 py-3 flex-row items-center active:bg-bg-secondary ${
                    idx < filteredChapters.length - 1
                      ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary'
                      : ''
                  }`}
                >
                  <View className="w-8 h-8 rounded-lg bg-teal-100 items-center justify-center mr-3">
                    <BookOpen size={16} color="#0F7575" strokeWidth={2.2} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold">
                      {ch.titleKo}
                    </Text>
                    {book ? (
                      <Text
                        className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5"
                        numberOfLines={1}
                      >
                        {book.titleKo} Ch.{ch.chapterNumber}
                        {ch.pageRange ? ` · ${ch.pageRange}` : ''}
                      </Text>
                    ) : null}
                  </View>
                  <Text className="text-fg-tertiary text-xs">›</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}
    </View>
  );
}

export default function GuidelinesTab() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const isEn = lang === 'en';
  const t = isEn ? COPY.en : COPY.ko;
  const { isTablet, isWide, columns } = useResponsive();

  // ── Filter state ──────────────────────────────────────────────────────────
  // Round 116: new primary axis = ContentType (유형).
  // Secondary axes (region + specialty) are preserved unchanged.
  //
  // BUG-GL02-A + BUG-GL02-B (Round 124 fix): activeType is now sourced from
  // useGuidelinesFilterStore (Zustand + secureStorage persist) so it:
  //   (a) defaults to '가이드라인' per acceptance bullet 1, and
  //   (b) survives tab blur/focus via expo-router tab stack navigation.
  const activeType = useGuidelinesFilterStore((s) => s.activeType);
  const setActiveType = useGuidelinesFilterStore((s) => s.setActiveType);
  const protocolBannerDismissed = useGuidelinesFilterStore((s) => s.protocolBannerDismissed);
  const dismissProtocolBanner = useGuidelinesFilterStore((s) => s.dismissProtocolBanner);

  // Round 142 — protocol discovery banner (대학병원 모드 시)
  const hospitalSelection = useHospitalConfigStore((s) => s.selection);
  const isHospitalMode =
    hospitalSelection.mode === '대학병원' && !!hospitalSelection.hospitalCode;
  const protocolCount = useHospitalProtocolsStore((s) =>
    hospitalSelection.hospitalCode
      ? s.listForHospital(hospitalSelection.hospitalCode).length
      : 0,
  );
  const showProtocolBanner = isHospitalMode && !protocolBannerDismissed;

  const [activeRegion, setActiveRegion] = useState<RegionKey>('all');
  const [activeSpecialty, setActiveSpecialty] = useState<string>('all');
  const [query, setQuery] = useState<string>('');
  // Round 39: 최신만 / 아카이브 포함. Default = 최신만.
  const [includeArchived, setIncludeArchived] = useState<boolean>(false);

  const guidelinesQ = useGuidelinesIndex();

  // Unified search — fires when user has typed >= 3 chars.
  // Network-first with offline fallback (source='fallback' when offline).
  const unifiedSearchQ = useUnifiedSearch(query, activeType, query.trim().length > 2);

  // Round 121: track data source for offline catalog badge.
  const dataSource = guidelinesQ.data?.source ?? null;

  const allRawUnfiltered = guidelinesQ.data?.guidelines ?? [];
  // Round 39: drop archived rows unless toggle is on.
  const allRaw = useMemo(
    () =>
      includeArchived
        ? allRawUnfiltered
        : allRawUnfiltered.filter((g) => g.version_status !== 'archived'),
    [allRawUnfiltered, includeArchived],
  );

  // Search filter applied first — title (ko/en) + society + keywords + ICD
  const all = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allRaw;
    return allRaw.filter((g) => {
      const haystack = [
        g.title_ko,
        g.title_en,
        g.society?.name_ko,
        g.society?.name_en,
        g.specialty,
        g.specialty_ko,
        ...(g.keywords_ko ?? []),
        ...(g.icd10_codes ?? []),
        String(g.publication_year ?? ''),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [allRaw, query]);

  // ── Region-filtered base set (everything below honors this) ────────
  const regionFiltered = useMemo(() => {
    if (activeRegion === 'all') return all;
    return all.filter((g) => (g.region ?? 'kr') === activeRegion);
  }, [all, activeRegion]);

  // ── Counts (Round 33+: 5분리) ──────────────────────────────────────
  const regionCounts = useMemo(() => {
    const c = { all: all.length, kr: 0, us: 0, eu: 0, jp: 0, global: 0 } as Record<RegionKey, number>;
    for (const g of all) {
      const r = (g.region ?? 'kr') as RegionKey;
      if (r in c) c[r] += 1;
    }
    return c;
  }, [all]);

  const specialtyCounts = useMemo(() => {
    const c: Record<string, number> = { all: regionFiltered.length };
    for (const g of regionFiltered) {
      const key = resolveSpecialty(g.specialty);
      c[key] = (c[key] ?? 0) + 1;
    }
    return c;
  }, [regionFiltered]);

  const subTabs: SubTab[] = [
    { key: 'all', labelKo: isEn ? 'All' : '전체', count: specialtyCounts.all },
    ...SPECIALTIES.map((s) => ({
      key: s.key,
      labelKo: isEn ? s.labelEn : s.labelKo,
      count: specialtyCounts[s.key] ?? 0,
    })),
  ];

  const filtered = useMemo(() => {
    if (activeSpecialty === 'all') return regionFiltered;
    return regionFiltered.filter((g) => resolveSpecialty(g.specialty) === activeSpecialty);
  }, [regionFiltered, activeSpecialty]);

  // User's preferred specialty (Round 27) — used to surface those
  // guidelines first when 'all' specialty is selected.
  const userSpecialty = useAuthStore((s) => s.user?.specialty || '');

  // Within each specialty, sort: user-specialty match → priority desc → year desc
  const sortedFiltered = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const aMine = userSpecialty && resolveSpecialty(a.specialty) === userSpecialty ? 1 : 0;
      const bMine = userSpecialty && resolveSpecialty(b.specialty) === userSpecialty ? 1 : 0;
      if (aMine !== bMine) return bMine - aMine;
      const p = (b.priority ?? 0) - (a.priority ?? 0);
      if (p !== 0) return p;
      return b.publication_year - a.publication_year;
    });
  }, [filtered, userSpecialty]);

  // Split out user's specialty for a dedicated top section in 'all' view
  const myGuidelines = useMemo(() => {
    if (!userSpecialty || activeSpecialty !== 'all') return [];
    return sortedFiltered.filter((g) => resolveSpecialty(g.specialty) === userSpecialty);
  }, [sortedFiltered, userSpecialty, activeSpecialty]);

  // When showing 'all' specialty, group by resolved specialty for visual structure
  const groupedAll = useMemo(() => {
    if (activeSpecialty !== 'all') return null;
    const groups = new Map<string, GuidelineIndexEntry[]>();
    for (const g of sortedFiltered) {
      const key = resolveSpecialty(g.specialty);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(g);
    }
    return groups;
  }, [activeSpecialty, sortedFiltered]);

  function titleOf(g: GuidelineIndexEntry): string {
    if (isEn) return g.title_en ?? g.title_ko;
    return g.title_ko;
  }

  function societyOf(g: GuidelineIndexEntry): string {
    if (isEn) return g.society.name_en || g.society.name_ko;
    return g.society.name_ko;
  }

  function specialtyLabelOf(spec: SpecialtyMeta): string {
    return isEn ? spec.labelEn : spec.labelKo;
  }

  // Stable handler: lets memoized GuidelineRow skip re-renders when only
  // unrelated state (e.g. search query) changes.
  const openDetail = useCallback(
    (g: GuidelineIndexEntry) => {
      // Push to nested stack — keeps the bottom tab bar visible during transition.
      router.push(`/(tabs)/guidelines/${g.id}`);
    },
    [router],
  );

  function renderRow(g: GuidelineIndexEntry, isLast: boolean) {
    const region = (g.region ?? 'kr') as RegionKey;
    return (
      <GuidelineRow
        key={g.id}
        guideline={g}
        isLast={isLast}
        isEn={isEn}
        regionMeta={REGION_BY_KEY[region]}
        title={titleOf(g)}
        society={societyOf(g)}
        onPress={openDetail}
      />
    );
  }

  // Heading scale: h1 grows on wider screens
  const _headingClass = isWide ? 'text-4xl' : isTablet ? 'text-3xl' : 'text-2xl';

  // ── Whether we're in guideline-catalog mode ────────────────────────────────
  const isGuidelineMode = activeType === '전체' || activeType === '가이드라인';

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="bg-bg-primary dark:bg-bg-d-primary flex-1">
        <ResponsiveContainer>
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          {/* Compact breadcrumb header — Round 28: hero 제거, 공간 절약 */}
          <View className="px-5 pt-3 pb-2 flex-row items-center justify-between">
            <View className="flex-row items-center flex-wrap">
              <Eyebrow color="#0B5C5C" className="mb-0">
                {t.eyebrow}
              </Eyebrow>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mx-1.5">›</Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-2xs font-bold">
                {activeType !== '전체' ? activeType : (REGIONS.find((r) => r.key === activeRegion)?.labelKo ?? '전체')}
              </Text>
              {isGuidelineMode && activeSpecialty !== 'all' ? (
                <>
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mx-1.5">›</Text>
                  <Text className="text-fg-secondary dark:text-fg-d-secondary text-2xs font-bold">
                    {SPECIALTIES.find((s) => s.key === activeSpecialty)?.labelKo ?? activeSpecialty}
                  </Text>
                </>
              ) : null}
            </View>
            {isGuidelineMode ? (
              <Text className="text-accent-600 text-2xs font-extrabold tabular-nums">
                {sortedFiltered.length}건
              </Text>
            ) : null}
          </View>

          {/* Round 121: cache catalog badge — shown when data came from
              the bundled JSON (fresh install + backend offline).
              Round 127: "캐시된 카탈로그" replaces "오프라인 카탈로그" — softened per persona friction #1. */}
          {dataSource === 'bundled' ? (
            <View className="px-5 pb-1.5">
              <Text
                className="text-fg-tertiary dark:text-fg-d-tertiary text-xs"
                accessibilityLabel={`캐시된 카탈로그 ${BUNDLED_GUIDELINES_COUNT}건`}
              >
                {isEn
                  ? `Cached catalog · ${BUNDLED_GUIDELINES_COUNT} entries`
                  : `캐시된 카탈로그 · ${BUNDLED_GUIDELINES_COUNT}건`}
              </Text>
            </View>
          ) : null}

          {/* Inline search bar */}
          <View className="px-5">
            <InlineSearchBar
              value={query}
              onChange={setQuery}
              placeholder={i18n(lang, 'guidelines.searchPlaceholder')}
              accessibilityLabel={i18n(lang, 'guidelines.searchPlaceholder')}
            />
          </View>

          {/* Round 116: 유형 (type) filter pill row — TOP of screen, above specialty */}
          <TypeFilterBar active={activeType} onChange={setActiveType} />

          {/* Round 142 — 의국 프로토콜 discovery banner (dismissible, 대학병원 모드 시) */}
          {showProtocolBanner ? (
            <Pressable
              onPress={() => router.push('/profile/protocols' as never)}
              className="mx-5 mt-3 bg-brand-50 border border-brand-200 rounded-2xl px-4 py-3 flex-row items-center active:opacity-80"
              accessibilityRole="button"
              accessibilityLabel="의국 프로토콜로 이동"
            >
              <View
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 9,
                  backgroundColor: '#E6F4F4',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 10,
                  flexShrink: 0,
                }}
              >
                <ScrollText size={15} color="#0F7575" strokeWidth={2.2} />
              </View>
              <View className="flex-1">
                <Text className="text-brand-700 text-xs font-bold leading-4">
                  우리 의국 프로토콜은 어디에?
                </Text>
                <Text className="text-brand-600 text-2xs mt-0.5">
                  의국 프로토콜{protocolCount > 0 ? ` · ${protocolCount}개` : ''} →
                </Text>
              </View>
              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  dismissProtocolBanner();
                }}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityRole="button"
                accessibilityLabel="배너 닫기"
                className="p-1 active:opacity-60"
              >
                <X size={15} color="#0F7575" strokeWidth={2.2} />
              </Pressable>
            </Pressable>
          ) : null}

          {/* ── Unified backend search results — shown when query >= 3 chars ── */}
          {query.trim().length > 2 && unifiedSearchQ.data && unifiedSearchQ.data.results.length > 0 ? (
            <View className="px-5 pt-3 pb-1">
              <View className="flex-row items-center mb-2">
                <Eyebrow color="#0B5C5C" className="mb-0">통합 검색 결과</Eyebrow>
                {/* Round 127: "캐시 결과" label replaces bare WifiOff icon */}
                {unifiedSearchQ.data.source === 'fallback' ? (
                  <View className="flex-row items-center ml-2 bg-amber-50 border border-amber-200 rounded-md px-1.5 py-0.5">
                    <WifiOff size={10} color="#92400E" strokeWidth={2.2} />
                    <Text className="text-amber-800 text-2xs font-extrabold ml-1">캐시 결과</Text>
                  </View>
                ) : null}
                <Text className="text-fg-tertiary text-2xs ml-2 tabular-nums">
                  {unifiedSearchQ.data.total}건
                </Text>
              </View>
              <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                {unifiedSearchQ.data.results.slice(0, 6).map((r, i, arr) => {
                  const typeLabel: Record<string, string> = {
                    guideline: '가이드라인',
                    score: '점수',
                    insurance: '보험',
                    drug: '약물',
                    learning: '학습',
                  };
                  const isExternal = typeof r.href === 'string' && r.href.startsWith('http');
                  return (
                    <Pressable
                      key={`unified-gl:${r.id}`}
                      onPress={async () => {
                        if (!r.href) return;
                        if (isExternal) {
                          if (await Linking.canOpenURL(r.href)) await Linking.openURL(r.href);
                        } else {
                          router.push(r.href as Parameters<typeof router.push>[0]);
                        }
                      }}
                      className={`px-4 py-3 flex-row items-center active:bg-bg-secondary ${
                        i < arr.length - 1
                          ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary'
                          : ''
                      }`}
                      accessibilityRole={isExternal ? 'link' : 'button'}
                      accessibilityLabel={`${r.title_ko}${r.society ? `, ${r.society}` : ''}`}
                    >
                      <View className="flex-1 mr-2">
                        <View className="flex-row items-center gap-2 mb-0.5 flex-wrap">
                          <View className="bg-brand-50 px-2 py-0.5 rounded-md">
                            <Text className="text-brand-700 text-2xs font-bold">
                              {typeLabel[r.type] ?? r.type}
                            </Text>
                          </View>
                          {r.society ? (
                            <Text className="text-brand-700 text-2xs font-semibold">{r.society}</Text>
                          ) : null}
                          {r.year ? (
                            <Text className="text-fg-tertiary text-2xs">{r.year}</Text>
                          ) : null}
                        </View>
                        <Text
                          className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold"
                          numberOfLines={2}
                        >
                          {r.title_ko}
                        </Text>
                        {r.subtitle ? (
                          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5" numberOfLines={1}>
                            {r.subtitle}
                          </Text>
                        ) : null}
                      </View>
                      {isExternal ? (
                        <ExternalLink size={14} color="#8B95A1" strokeWidth={2} />
                      ) : (
                        <Text className="text-fg-tertiary text-xs">›</Text>
                      )}
                    </Pressable>
                  );
                })}
              </View>
              {/* F120 disclaimer */}
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-1.5 px-1 leading-4">
                {unifiedSearchQ.data.disclaimer}
              </Text>
            </View>
          ) : null}

          {/* ── Non-guideline type lists (Round 134) ── */}
          {activeType === '점수' ? (
            <ScoresTypeView query={query} router={router} />
          ) : activeType === '보험' ? (
            <InsuranceTypeView query={query} router={router} />
          ) : activeType === '약물' ? (
            <DrugsTypeView query={query} router={router} />
          ) : activeType === '학습' ? (
            <LearningTypeView query={query} router={router} />
          ) : null}

          {/* ── Guideline catalog (전체 or 가이드라인 type) ── */}
          {isGuidelineMode ? (
            <>
              {/* Round 39: 최신만 / 아카이브 포함 toggle */}
              <View className="px-5 pt-2 flex-row items-center">
                <View className="flex-row bg-bg-secondary dark:bg-bg-d-secondary rounded-full p-0.5 border border-bg-tertiary dark:border-bg-d-tertiary">
                  {[
                    { key: false, ko: '최신만', en: 'Latest only' },
                    { key: true, ko: '아카이브 포함', en: 'Include archive' },
                  ].map((opt) => {
                    const isActive = includeArchived === opt.key;
                    return (
                      <Pressable
                        key={String(opt.key)}
                        onPress={() => setIncludeArchived(opt.key)}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: isActive }}
                        className={`px-3 py-1 rounded-full flex-row items-center active:opacity-80 ${
                          isActive ? 'bg-white dark:bg-bg-d-elevated' : ''
                        }`}
                      >
                        {opt.key ? (
                          <Archive
                            size={11}
                            color={isActive ? '#0F7575' : '#8B95A1'}
                            strokeWidth={2.4}
                          />
                        ) : null}
                        <Text
                          className={`text-2xs font-extrabold ${opt.key ? 'ml-1' : ''} ${
                            isActive ? 'text-brand-700' : 'text-fg-tertiary dark:text-fg-d-tertiary'
                          }`}
                        >
                          {isEn ? opt.en : opt.ko}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Region pill row (Round 33+: horizontal scroll, 6 pills) */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerClassName="pt-3 pb-1 px-5 gap-2"
              >
                {REGIONS.map((r) => {
                  const isActive = activeRegion === r.key;
                  const count = regionCounts[r.key] ?? 0;
                  return (
                    <Pressable
                      key={r.key}
                      onPress={() => {
                        setActiveRegion(r.key);
                        setActiveSpecialty('all');
                      }}
                      accessibilityRole="tab"
                      accessibilityState={{ selected: isActive }}
                      className={`px-3.5 py-1.5 rounded-full flex-row items-center active:opacity-80 ${
                        isActive ? 'bg-accent-600' : 'bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary'
                      }`}
                    >
                      <Text className="text-base mr-1">{r.emoji}</Text>
                      <Text
                        className={`text-xs font-extrabold ${
                          isActive ? 'text-white' : 'text-fg-secondary dark:text-fg-d-secondary'
                        }`}
                      >
                        {isEn ? r.labelEn : r.labelKo}
                      </Text>
                      <Text
                        className={`text-2xs font-bold ml-1.5 tabular-nums ${
                          isActive ? 'text-white/80' : 'text-fg-tertiary dark:text-fg-d-tertiary'
                        }`}
                      >
                        {count}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              {/* Specialty sub-tabs (secondary axis) */}
              <View className="pt-3 pb-1">
                <SubTabBar
                  tabs={subTabs}
                  active={activeSpecialty}
                  onChange={setActiveSpecialty}
                  hideZeroCounts
                />
              </View>

              {/* Loading */}
              {guidelinesQ.isLoading ? (
                <View className="items-center pt-12">
                  <ActivityIndicator color="#10B981" />
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-3">{t.loading}</Text>
                </View>
              ) : null}

              {/* Error */}
              {guidelinesQ.isError ? (
                <View className="items-center pt-12 px-8">
                  <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold">{t.errorTitle}</Text>
                  <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 text-center leading-5">
                    {t.errorBody}
                  </Text>
                  <Pressable
                    onPress={() => guidelinesQ.refetch()}
                    className="bg-accent-500 rounded-full px-5 py-3 mt-5 active:opacity-90"
                  >
                    <Text className="text-white text-sm font-extrabold">{t.retry}</Text>
                  </Pressable>
                </View>
              ) : null}

              {/* Empty */}
              {guidelinesQ.data && filtered.length === 0 ? (
                <View className="items-center pt-12 px-8">
                  <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold">{t.emptyTitle}</Text>
                  <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 text-center leading-5">
                    {t.emptyBody}
                  </Text>
                </View>
              ) : null}

              {/* Round 31: 내 분과 우선 섹션 — user.specialty 설정됐을 때만 */}
              {myGuidelines.length > 0 && activeSpecialty === 'all' && !query.trim() ? (
                <View className="mt-4 px-5">
                  <View className="flex-row items-center justify-between mb-3">
                    <View className="flex-row items-center">
                      <Text className="text-2xl mr-2">⭐</Text>
                      <Eyebrow color="#047857" className="mb-0">
                        내 분과
                      </Eyebrow>
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs ml-2">·</Text>
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs ml-2 tabular-nums">
                        {myGuidelines.length}
                        {t.countSuffix}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => router.push('/profile/specialty')}
                      className="active:opacity-60"
                    >
                      <Text className="text-accent-600 text-2xs font-bold">분과 변경</Text>
                    </Pressable>
                  </View>
                  <View className="bg-accent-50 border border-accent-200 rounded-2xl overflow-hidden">
                    {myGuidelines.slice(0, 8).map((g, i) =>
                      renderRow(g, i === Math.min(myGuidelines.length, 8) - 1),
                    )}
                  </View>
                </View>
              ) : null}

              {/* Content — grouped if 'all', flat if specialty selected */}
              {groupedAll ? (
                // 'all' view: group by specialty
                // On tablet/wide: render specialty groups side-by-side in a flex-wrap grid
                <View
                  className="px-5 mt-2"
                  style={
                    columns > 1
                      ? { flexDirection: 'row', flexWrap: 'wrap', gap: 16 }
                      : undefined
                  }
                >
                  {SPECIALTIES.filter((s) => groupedAll.has(s.key)).map((spec) => {
                    const list = groupedAll.get(spec.key)!;
                    return (
                      <View
                        key={spec.key}
                        className="mt-4"
                        style={
                          columns >= 3
                            ? ({ flexBasis: 'calc(33.33% - 11px)' as unknown as number, flexShrink: 1, flexGrow: 1 } as object)
                            : columns === 2
                            ? ({ flexBasis: 'calc(50% - 8px)' as unknown as number, flexShrink: 1, flexGrow: 1 } as object)
                            : { width: '100%' }
                        }
                      >
                        <View className="flex-row items-center mb-3">
                          <spec.Icon size={14} color="#8B95A1" strokeWidth={2.2} />
                          <Eyebrow className="ml-1.5 mb-0">
                            {specialtyLabelOf(spec)}
                          </Eyebrow>
                          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs ml-2">·</Text>
                          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs ml-2 tabular-nums">
                            {list.length}
                            {t.countSuffix}
                          </Text>
                        </View>
                        <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                          {list.map((g, i) => renderRow(g, i === list.length - 1))}
                        </View>
                      </View>
                    );
                  })}
                </View>
              ) : sortedFiltered.length > 0 ? (
                // single specialty: flat list, rows also split into columns on wider screens
                <View className="mt-4 px-5">
                  {columns > 1 ? (
                    // Split flat list into column chunks
                    <View style={{ flexDirection: 'row', gap: 16, alignItems: 'flex-start' }}>
                      {Array.from({ length: columns }).map((_, colIdx) => {
                        const colItems = sortedFiltered.filter((_, i) => i % columns === colIdx);
                        return (
                          <View
                            key={colIdx}
                            style={{ flex: 1 }}
                            className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm"
                          >
                            {colItems.map((g, i) => renderRow(g, i === colItems.length - 1))}
                          </View>
                        );
                      })}
                    </View>
                  ) : (
                    <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                      {sortedFiltered.map((g, i) => renderRow(g, i === sortedFiltered.length - 1))}
                    </View>
                  )}
                </View>
              ) : null}
            </>
          ) : null}

        </ScrollView>
        </ResponsiveContainer>
      </SafeAreaView>

      {/* Sticky disclaimer */}
      <View className="absolute bottom-0 left-0 right-0 bg-white/95 dark:bg-bg-d-secondary/95 border-t border-bg-tertiary dark:border-bg-d-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs text-center leading-4">{t.disclaimer}</Text>
      </View>
    </View>
  );
}
