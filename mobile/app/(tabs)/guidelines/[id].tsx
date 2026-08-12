import { useQuery } from '@tanstack/react-query';
import * as Linking from 'expo-linking';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Archive,
  AlertTriangle,
  Bell,
  BellOff,
  BookOpen,
  BookMarked,
  ChevronLeft,
  ExternalLink,
  FileText,
  GraduationCap,
  GitCompareArrows,
  Microscope,
  Paperclip,
  Search,
  Stethoscope,
  Users,
  Workflow,
} from 'lucide-react-native';
import { BookmarkButton } from '@/ui/molecules/BookmarkButton';
import { ShareButton } from '@/ui/molecules/ShareButton';
import { ICON_HIT_SLOP } from '@/theme/spacing';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchCards, type GuidelineIndexEntry } from '@/lib/api';
import { useGuidelinesIndex } from '@/lib/queries/useGuidelinesIndex';
import {
  clinicalTrialsUrl,
  koreaMedUrl,
  pubmedSearchUrl,
  scholarUrl,
} from '@/lib/research';
import { findSiblings, buildCompareUrl } from '@/lib/compare/sameTopic';
import { useResponsive } from '@/lib/useResponsive';
import { useNotificationsStore } from '@/stores/notifications';
import { useSettingsStore } from '@/stores/settings';
import { ResponsiveContainer } from '@/ui/atoms/ResponsiveContainer';
import { CaddieCard } from '@/ui/molecules/CaddieCard';
import { CommunityNotes } from '@/ui/molecules/CommunityNotes';
import { GuidelineCommunitySection } from '@/ui/molecules/GuidelineCommunitySection';
import { GuidelineAssets } from '@/ui/molecules/GuidelineAssets';
import { GuidelineReader } from '@/ui/molecules/GuidelineReader';
import { PubMedList } from '@/ui/molecules/PubMedList';
import { ReadingModeToggle, ReadingModeChip } from '@/ui/molecules/ReadingModeToggle';
import { SiblingSheet } from '@/ui/molecules/SiblingSheet';

const COPY = {
  ko: {
    notFoundTitle: '가이드라인을 찾지 못했어요',
    notFoundBody: '다른 가이드라인을 선택해보세요.',
    back: '돌아가기',
    metaBadgeIntl: '해외',
    metaBadgeKr: '한국',
    sectionOriginal: '원문 (앱 내 뷰어)',
    sectionOriginalDesc: '메타데이터 + 한 줄 요약 + 본문 stub. 본문은 ingest 라운드에서 채워집니다.',
    openOfficial: '학회 공식 페이지 열기',
    openOfficialPdf: 'PDF 열기',
    readerLoadingBody: '본문 가져오는 중…',
    readerBodySource: '본문 출처',
    readerPocBadge: 'PoC',
    readerSectionPending: '본문 ingestion 대기 중 — 학회 페이지를 임베드합니다',
    readerSectionForbidden: '본문 ingest 대기 — 메타데이터만 표시',
    readerIframeFallback: '임베드가 차단되면 우측 버튼으로 새 창에서 열기',
    readerShowInapp: '앱 안에서 보기',
    readerShowExternal: '외부에서 보기',
    sectionVisualization: '치료 단계 시각화',
    sectionVisualizationPlaceholder:
      '이 가이드라인의 단계별 시각화 카드는 준비 중입니다. 임상 검수 후 카드 탭에 등재됩니다.',
    sectionVisualizationCta: 'STEMI 카드 예시 보기',
    sectionResearch: '관련 임상 연구',
    sectionResearchDesc: 'PubMed 최근 5년 논문 (Impact Factor 표시) + 외부 DB 바로가기',
    sectionPubmedInline: '최신 논문 (PubMed)',
    pubmedSeeMore: 'PubMed 에서 더 보기',
    pubmedLoading: 'PubMed 에서 검색 중…',
    pubmedError: 'PubMed 에 닿지 못했어요',
    pubmedEmpty: '관련 논문이 없습니다',
    impactFactor: 'IF',
    pubmed: 'PubMed (NCBI)',
    pubmedDesc: '최근 5년 우선',
    ctgov: 'ClinicalTrials.gov',
    ctgovDesc: '진행/등록 중 임상시험',
    koreamed: 'KMbase / KoreaMed',
    koreamedDesc: '한국 의학 논문 DB',
    scholar: 'Google Scholar',
    scholarDesc: '광범위 검색',
    sectionMeta: '가이드라인 정보',
    metaSpecialty: '분과',
    metaPubYear: '발행 연도',
    metaVersion: '버전',
    metaSociety: '발행 학회',
    metaIcd: '관련 ICD-10 코드',
    metaKeywords: '키워드',
    sectionLicense: '저작권 안내',
    licenseBody:
      '본 앱은 spec §1.1 link-only 모드 — 가이드라인 본문은 저장하지 않으며, 학회 공식 페이지에서 열람합니다. 라이선스가 공공누리/CC BY 로 확정된 가이드라인만 본문 임베드를 검토합니다.',
    cantOpenAlertTitle: '열 수 없음',
    cantOpenAlertBody: '브라우저에서 열어주세요',
    loading: '불러오는 중…',
    disclaimer: '교육·참고용 · 진료 판단은 의료진의 책임입니다',
  },
  en: {
    notFoundTitle: 'Guideline not found',
    notFoundBody: 'Try a different guideline.',
    back: 'Back',
    metaBadgeIntl: 'Intl',
    metaBadgeKr: 'Korea',
    sectionOriginal: 'In-app viewer',
    sectionOriginalDesc:
      'Metadata + one-line summary + body stub. Real body filled in by ingest rounds.',
    openOfficial: 'Open society page',
    openOfficialPdf: 'Open PDF',
    readerLoadingBody: 'Fetching body…',
    readerBodySource: 'Body source',
    readerPocBadge: 'PoC',
    readerSectionPending: 'Body ingestion pending — embedding society page',
    readerSectionForbidden: 'License restricts in-app body — embedding society page',
    readerIframeFallback: "If the embed is blocked, open in a new tab from the button",
    readerShowInapp: 'Show in-app',
    readerShowExternal: 'Show external',
    sectionVisualization: 'Treatment-step visualization',
    sectionVisualizationPlaceholder:
      'A step-by-step visual card for this guideline is in progress. Once peer-reviewed it will appear in the Cards tab.',
    sectionVisualizationCta: 'See STEMI card example',
    sectionResearch: 'Related clinical research',
    sectionResearchDesc:
      'Recent PubMed papers (with impact factor) + external DB shortcuts',
    sectionPubmedInline: 'Latest papers (PubMed)',
    pubmedSeeMore: 'See more on PubMed',
    pubmedLoading: 'Searching PubMed…',
    pubmedError: "Couldn't reach PubMed",
    pubmedEmpty: 'No related papers',
    impactFactor: 'IF',
    pubmed: 'PubMed (NCBI)',
    pubmedDesc: 'Last 5 years prioritized',
    ctgov: 'ClinicalTrials.gov',
    ctgovDesc: 'Recruiting / active trials',
    koreamed: 'KMbase / KoreaMed',
    koreamedDesc: 'Korean medical literature DB',
    scholar: 'Google Scholar',
    scholarDesc: 'Broad search',
    sectionMeta: 'Guideline metadata',
    metaSpecialty: 'Specialty',
    metaPubYear: 'Published',
    metaVersion: 'Version',
    metaSociety: 'Society',
    metaIcd: 'Related ICD-10',
    metaKeywords: 'Keywords',
    sectionLicense: 'Copyright notice',
    licenseBody:
      'This app runs in spec §1.1 link-only mode — guideline bodies are not stored. We embed the body only after a license is verified as KOGL or CC BY.',
    cantOpenAlertTitle: "Can't open",
    cantOpenAlertBody: 'Please open in a browser',
    loading: 'Loading…',
    disclaimer: 'Educational reference · clinical judgment remains with the clinician',
  },
} as const;

export default function GuidelineDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const lang = useSettingsStore((s) => s.lang);
  const isEn = lang === 'en';
  const t = isEn ? COPY.en : COPY.ko;
  const { isWide } = useResponsive();

  // Pattern C — reading mode state
  const bodyReadingMode = useSettingsStore((s) => s.bodyReadingMode);
  const readingFontScale = useSettingsStore((s) => s.readingFontScale);
  const isReading = bodyReadingMode === 'reading';
  // F102 — global font scale preference (0.9–1.3)
  const globalFontScale = useSettingsStore((s) => s.fontScale);
  // Pattern F — algorithm flowchart entry button gates on the same flag as
  // Pattern E (AI summary). Shared opt-in.
  const aiSummaryEnabled = useSettingsStore((s) => s.aiSummaryEnabled);

  const guidelinesQ = useGuidelinesIndex();

  // Pattern G — fetch cards to compute relatedCardCount for this guideline
  const cardsQ = useQuery({
    queryKey: ['cards'],
    queryFn: fetchCards,
    staleTime: 10 * 60_000,
  });

  const relatedCardCount = useMemo(() => {
    if (!id || !cardsQ.data) return 0;
    return cardsQ.data.cards.filter((c) => c.guideline_id === id).length;
  }, [cardsQ.data, id]);

  // Pattern B — sibling sheet state
  const [siblingSheetOpen, setSiblingSheetOpen] = useState(false);

  const isSubscribed = useNotificationsStore((s) => (id ? s.isSubscribed(id) : false));
  const toggleSubscription = useNotificationsStore((s) => s.toggle);

  const guideline: GuidelineIndexEntry | undefined = useMemo(() => {
    if (!guidelinesQ.data) return undefined;
    return guidelinesQ.data.guidelines.find((g) => g.id === id);
  }, [guidelinesQ.data, id]);

  // Pattern B — sibling detection; depends on guideline being defined
  const siblings = useMemo(() => {
    if (!guidelinesQ.data || !guideline) return [];
    return findSiblings(guideline, guidelinesQ.data.guidelines);
  }, [guidelinesQ.data, guideline]);

  const isPdf = guideline?.official_url?.toLowerCase().endsWith('.pdf') ?? false;
  const region = (guideline?.region ?? 'kr') as 'kr' | 'us' | 'eu' | 'jp' | 'global';
  const isKr = region === 'kr';
  const REGION_BADGE: Record<typeof region, { ko: string; en: string; emoji: string }> = {
    kr: { ko: '한국', en: 'Korea', emoji: '🇰🇷' },
    us: { ko: '미국', en: 'US', emoji: '🇺🇸' },
    eu: { ko: '유럽', en: 'Europe', emoji: '🇪🇺' },
    jp: { ko: '일본', en: 'Japan', emoji: '🇯🇵' },
    global: { ko: '글로벌', en: 'Global', emoji: '🌍' },
  };
  const regionMeta = REGION_BADGE[region];

  function titleOf(g: GuidelineIndexEntry): string {
    return isEn ? g.title_en ?? g.title_ko : g.title_ko;
  }
  function societyOf(g: GuidelineIndexEntry): string {
    return isEn ? g.society.name_en || g.society.name_ko : g.society.name_ko;
  }

  async function openExternal(url: string) {
    if (await Linking.canOpenURL(url)) {
      await Linking.openURL(url);
    } else {
      Alert.alert(t.cantOpenAlertTitle, `${t.cantOpenAlertBody}:\n${url}`);
    }
  }

  // Loading
  if (guidelinesQ.isLoading) {
    return (
      <View className="flex-1 bg-bg-primary items-center justify-center">
        <ActivityIndicator color="#10B981" />
        <Text className="text-fg-tertiary text-sm mt-3">{t.loading}</Text>
      </View>
    );
  }

  // Not found / error
  if (!guideline) {
    return (
      <View className="flex-1 bg-bg-primary">
        <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel={t.back}
              className="p-3 active:opacity-60"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
          </View>
          <View className="px-5 pt-12 items-center">
            <View className="w-16 h-16 rounded-full bg-warning/10 items-center justify-center mb-5">
              <AlertTriangle size={28} color="#F59E0B" strokeWidth={2} />
            </View>
            <Text className="text-fg-primary text-xl font-extrabold tracking-tight text-center">
              {t.notFoundTitle}
            </Text>
            <Text className="text-fg-secondary text-sm mt-2 text-center leading-5">
              {t.notFoundBody}
            </Text>
            <Text className="text-fg-tertiary text-2xs mt-3 text-center font-mono">
              ID: {id ?? 'unknown'}
            </Text>
            {/* Round 32: 발견 안 됨 fallback — 카탈로그 + 검색으로 안내 */}
            <View className="flex-row gap-2 mt-6">
              <Pressable
                onPress={() => router.push('/(tabs)/guidelines' as never)}
                className="bg-accent-500 rounded-full px-4 py-2.5 active:opacity-90"
              >
                <Text className="text-white text-xs font-extrabold">전체 카탈로그</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/search' as never)}
                className="bg-white border border-bg-tertiary rounded-full px-4 py-2.5 active:bg-bg-secondary"
              >
                <Text className="text-fg-secondary text-xs font-extrabold">검색</Text>
              </Pressable>
            </View>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const title = titleOf(guideline);
  const society = societyOf(guideline);
  const researchQuery = guideline.title_en ?? guideline.title_ko;
  const researchKeywords = guideline.keywords_ko ?? [];

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        {/* Pattern C: Reading mode chip — animated, only visible when active */}
        {isReading ? <ReadingModeChip /> : null}

        <ResponsiveContainer>
        <ScrollView
          contentContainerClassName="pb-32"
          showsVerticalScrollIndicator={false}
        >
          {/* Back button + subscribe toggle */}
          <View className="flex-row items-center px-2 pt-1 pb-2">
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel={t.back}
              hitSlop={ICON_HIT_SLOP}
              className="p-3 active:opacity-60"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <View className="flex-1" />
            <Pressable
              onPress={() => id && toggleSubscription(id)}
              accessibilityRole="switch"
              accessibilityState={{ checked: isSubscribed }}
              accessibilityLabel={isSubscribed ? '개정 알림 켜짐' : '개정 알림 받기'}
              className={`mr-2 px-3 py-1.5 rounded-full flex-row items-center active:opacity-70 ${
                isSubscribed ? 'bg-brand-50 border border-brand-100' : 'bg-bg-secondary border border-bg-tertiary'
              }`}
            >
              {isSubscribed ? (
                <Bell size={14} color="#0F7575" strokeWidth={2.4} fill="#0F7575" />
              ) : (
                <BellOff size={14} color="#4E5968" strokeWidth={2.2} />
              )}
              <Text
                className={`text-2xs font-extrabold ml-1.5 ${
                  isSubscribed ? 'text-brand-700' : 'text-fg-secondary'
                }`}
              >
                {isSubscribed ? '알림 켜짐' : '알림 받기'}
              </Text>
            </Pressable>
            {guideline ? (
              <>
                <ShareButton
                  shareOpts={{
                    type: 'guideline',
                    id: guideline.id,
                    title,
                    societyName: society,
                    publicationYear: guideline.publication_year,
                  }}
                  size="sm"
                />
                <BookmarkButton
                  targetType="guideline"
                  targetId={guideline.id}
                  titleSnapshot={title}
                  categorySnapshot={society}
                  size="sm"
                />
              </>
            ) : null}
          </View>

          {/* Hero — hidden in reading mode to maximise body space */}
          {!isReading ? (
            <View className="px-5 pt-2 pb-6">
              <View className="flex-row items-center gap-2 flex-wrap mb-3">
                <View
                  className={`px-2.5 py-1 rounded-full flex-row items-center ${
                    isKr ? 'bg-brand-50' : 'bg-accent-50'
                  }`}
                >
                  <Text className="text-sm mr-1">{regionMeta.emoji}</Text>
                  <Text
                    className={`text-2xs font-extrabold tracking-widest uppercase ${
                      isKr ? 'text-brand-700' : 'text-accent-700'
                    }`}
                  >
                    {isEn ? regionMeta.en : regionMeta.ko}
                  </Text>
                </View>
                <Text className="text-fg-tertiary text-2xs font-bold tabular-nums">
                  {guideline.publication_year}
                </Text>
              </View>
              <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8 mb-2">
                {title}
              </Text>
              <Text className="text-fg-secondary text-sm leading-5">{society}</Text>
            </View>
          ) : (
            /* Compact header in reading mode — just title */
            <View className="px-5 pt-2 pb-3">
              <Text className="text-fg-primary text-base font-extrabold tracking-tight" numberOfLines={1}>
                {title}
              </Text>
            </View>
          )}

          {/* 캐디 카드 — 이 진단에서 자주 여는 도구 (navigation only, SaMD/F250 safe).
              Keys on title + keywords (non-PHI clinical terms). Hidden in reading
              mode and when no tool matches. */}
          {!isReading ? (
            <View className="px-1 pb-2">
              <CaddieCard
                diagnosis={`${guideline.title_ko} ${(guideline.keywords_ko ?? []).join(' ')}`}
              />
            </View>
          ) : null}

          {/* Wide layout: 60/40 two-column split. Left = viewer body. Right = sidebar.
           * Pattern C: in reading mode, single full-width column only.
           */}
          <View style={
            !isReading && isWide
              ? { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 20, gap: 20 }
              : undefined
          }>

          {/* LEFT / full-width column: viewer + archive + ancillary refs + visualization */}
          <View style={!isReading && isWide ? { flex: 6 } : undefined}>

          {/* Section 1: In-app viewer (Tier 1 body or iframe of society page) */}
          {/*
           * Pattern C — reading mode:
           *   - section header (label + desc) is hidden
           *   - body width clamped to 720px centred
           *   - readingFontScale forwarded to GuidelineReader → BodySections
           */}
          <View
            className={!isReading && isWide ? 'mb-5' : !isReading ? 'mx-5 mb-5' : 'mx-5 mb-5'}
            style={
              isReading
                ? {
                    maxWidth: 720,
                    alignSelf: 'center',
                    width: '100%',
                    paddingTop: 12,
                  }
                : undefined
            }
          >
            {!isReading ? (
              <>
                <View className="flex-row items-center mb-2">
                  <FileText size={14} color="#8B95A1" strokeWidth={2.4} />
                  <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                    {t.sectionOriginal}
                  </Text>
                </View>
                <Text className="text-fg-secondary text-xs leading-5 mb-3">
                  {t.sectionOriginalDesc}
                </Text>
              </>
            ) : null}
            <GuidelineReader
              guidelineId={guideline.id}
              fallbackUrl={guideline.official_url}
              readingFontScale={isReading ? readingFontScale : 1.0}
              globalFontScale={globalFontScale}
              copy={{
                loadingBody: t.readerLoadingBody,
                bodySource: t.readerBodySource,
                pocBadge: t.readerPocBadge,
                sectionPending: t.readerSectionPending,
                sectionForbidden: t.readerSectionForbidden,
                iframeFallback: t.readerIframeFallback,
                openExternal: isPdf ? t.openOfficialPdf : t.openOfficial,
                showInapp: t.readerShowInapp,
                showExternal: t.readerShowExternal,
              }}
              quickRefNav={!isReading ? {
                relatedCardCount,
                onNavigateToCards: () => router.push('/(tabs)/cards' as never),
                onNavigateToCalc: () => router.push('/(tabs)/explore' as never),
                onNavigateToInsurance: () => router.push('/(tabs)/insurance' as never),
                // Body is already visible — no-op; future: scroll to section
                onScrollToBody: () => undefined,
              } : undefined}
            />
          </View>

          {/* Pattern F — Algorithm flowchart entry (LLM-generated, opt-in via aiSummaryEnabled) */}
          {!isReading && aiSummaryEnabled && id ? (
            <View className={isWide ? 'mb-4' : 'mx-5 mb-4'}>
              <Pressable
                onPress={() => router.push(`/algorithm/${id}` as never)}
                accessibilityRole="link"
                accessibilityLabel="알고리듬 보기 — AI 가 의사결정 단계를 플로우차트로 시각화"
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  paddingVertical: 11,
                  paddingHorizontal: 16,
                  borderRadius: 12,
                  borderWidth: 1.5,
                  borderStyle: 'dashed',
                  borderColor: pressed ? '#0B7285' : '#A7F3D0',
                  backgroundColor: pressed ? '#D1FAE5' : '#ECFDF5',
                })}
              >
                <Workflow size={15} color="#0B7285" strokeWidth={2.4} />
                <Text style={{ color: '#0B7285', fontSize: 13, fontWeight: '700' }}>
                  🌳 알고리듬 보기 (AI 생성)
                </Text>
                <View
                  style={{
                    backgroundColor: '#0B7285',
                    borderRadius: 10,
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                  }}
                >
                  <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '800' }}>
                    베타
                  </Text>
                </View>
              </Pressable>
            </View>
          ) : null}

          {/* Pattern B — Compare button: shown when there are sibling candidates */}
          {!isReading && siblings.length > 0 ? (
            <View className={isWide ? 'mb-4' : 'mx-5 mb-4'}>
              <Pressable
                onPress={() => setSiblingSheetOpen(true)}
                accessibilityRole="button"
                accessibilityLabel={`다른 학회와 비교 (${siblings.length}개 후보)`}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  paddingVertical: 11,
                  paddingHorizontal: 16,
                  borderRadius: 12,
                  borderWidth: 1.5,
                  borderStyle: 'dashed',
                  borderColor: pressed ? '#0F7575' : '#99D6D6',
                  backgroundColor: pressed ? '#E6F4F4' : '#FAFFFE',
                })}
              >
                <GitCompareArrows size={15} color="#0F7575" strokeWidth={2.4} />
                <Text style={{ color: '#0F7575', fontSize: 13, fontWeight: '700' }}>
                  다른 학회와 비교
                </Text>
                <View
                  style={{
                    backgroundColor: '#0F7575',
                    borderRadius: 10,
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                  }}
                >
                  <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '800' }}>
                    {siblings.length}
                  </Text>
                </View>
              </Pressable>
            </View>
          ) : null}

          {/* Round 39 — Section 1.5: 아카이브 (이전 버전) — hidden in reading mode */}
          {!isReading && guideline.previous_versions && guideline.previous_versions.length > 0 ? (
            <View className={isWide ? 'mb-5' : 'mx-5 mb-5'}>
              <View className="flex-row items-center mb-2">
                <Archive size={14} color="#8B95A1" strokeWidth={2.4} />
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                  {isEn ? 'Archive (older versions)' : '아카이브 (이전 버전)'}
                </Text>
                <Text className="text-fg-tertiary text-2xs ml-2">·</Text>
                <Text className="text-fg-tertiary text-2xs ml-2 tabular-nums">
                  {guideline.previous_versions.length}
                </Text>
              </View>
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden">
                {guideline.previous_versions.map((pv, i, arr) => (
                  <Pressable
                    key={`${pv.version}-${pv.year}`}
                    onPress={() => openExternal(pv.url)}
                    accessibilityRole="link"
                    accessibilityLabel={`${pv.version} ${pv.year}`}
                    className={`px-4 py-3 flex-row items-center active:bg-bg-secondary ${
                      i !== arr.length - 1 ? 'border-b border-bg-tertiary' : ''
                    }`}
                  >
                    <View className="w-8 h-8 rounded-full bg-bg-secondary items-center justify-center mr-3">
                      <Archive size={14} color="#4E5968" strokeWidth={2.2} />
                    </View>
                    <View className="flex-1 mr-2">
                      <Text className="text-fg-primary text-sm font-bold">
                        {pv.version}
                      </Text>
                      <Text className="text-fg-tertiary text-2xs mt-0.5 tabular-nums">
                        {pv.year}
                      </Text>
                    </View>
                    <ExternalLink size={14} color="#8B95A1" strokeWidth={2.2} />
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {/* Round 39 — Section 1.6: 관련 참고자료 — hidden in reading mode */}
          {!isReading && guideline.ancillary_refs && guideline.ancillary_refs.length > 0 ? (
            <View className={isWide ? 'mb-5' : 'mx-5 mb-5'}>
              <View className="flex-row items-center mb-2">
                <BookMarked size={14} color="#8B95A1" strokeWidth={2.4} />
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                  {isEn ? 'Related references' : '관련 참고자료'}
                </Text>
                <Text className="text-fg-tertiary text-2xs ml-2">·</Text>
                <Text className="text-fg-tertiary text-2xs ml-2 tabular-nums">
                  {guideline.ancillary_refs.length}
                </Text>
              </View>
              <Text className="text-fg-secondary text-xs leading-5 mb-3">
                {isEn
                  ? 'Handbooks, pocket cards, position statements, protocols from the same society.'
                  : '같은 학회의 핸드북·포켓 카드·권고문·프로토콜 등 보조 자료.'}
              </Text>
              {(() => {
                const KIND_LABEL: Record<string, { ko: string; en: string }> = {
                  handbook: { ko: '핸드북', en: 'Handbook' },
                  protocol: { ko: '프로토콜', en: 'Protocol' },
                  position: { ko: '권고문', en: 'Position' },
                  special_report: { ko: '특별보고서', en: 'Special report' },
                  pocket_card: { ko: '포켓 카드', en: 'Pocket card' },
                };
                const grouped = new Map<string, typeof guideline.ancillary_refs>();
                for (const r of guideline.ancillary_refs!) {
                  if (!grouped.has(r.kind)) grouped.set(r.kind, []);
                  grouped.get(r.kind)!.push(r);
                }
                const order = ['handbook', 'pocket_card', 'protocol', 'position', 'special_report'];
                const groupKeys = order.filter((k) => grouped.has(k));
                return (
                  <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden">
                    {groupKeys.map((kind, gi) => {
                      const list = grouped.get(kind)!;
                      const label = KIND_LABEL[kind] ?? { ko: kind, en: kind };
                      return (
                        <View
                          key={kind}
                          className={gi !== groupKeys.length - 1 ? 'border-b border-bg-tertiary' : ''}
                        >
                          <View className="px-4 pt-3 pb-1.5 bg-bg-secondary/40">
                            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase">
                              {isEn ? label.en : label.ko}
                            </Text>
                          </View>
                          {list.map((r, i) => {
                            const refTitle = isEn ? r.title_en ?? r.title_ko : r.title_ko;
                            return (
                              <Pressable
                                key={`${r.kind}-${i}-${r.url}`}
                                onPress={() => openExternal(r.url)}
                                accessibilityRole="link"
                                accessibilityLabel={refTitle}
                                className={`px-4 py-3 flex-row items-center active:bg-bg-secondary ${
                                  i !== list.length - 1 ? 'border-b border-bg-tertiary' : ''
                                }`}
                              >
                                <View className="w-8 h-8 rounded-full bg-brand-50 items-center justify-center mr-3">
                                  <BookMarked size={14} color="#0F7575" strokeWidth={2.2} />
                                </View>
                                <View className="flex-1 mr-2">
                                  <Text className="text-fg-primary text-sm font-semibold" numberOfLines={2}>
                                    {refTitle}
                                  </Text>
                                  {r.year ? (
                                    <Text className="text-fg-tertiary text-2xs mt-0.5 tabular-nums">
                                      {r.year}
                                    </Text>
                                  ) : null}
                                </View>
                                <ExternalLink size={14} color="#8B95A1" strokeWidth={2.2} />
                              </Pressable>
                            );
                          })}
                        </View>
                      );
                    })}
                  </View>
                );
              })()}
            </View>
          ) : null}

          {/* Section 2: Treatment-step visualization — hidden in reading mode */}
          {!isReading ? (
            <View className={isWide ? 'mb-5' : 'mx-5 mb-5'}>
              <View className="flex-row items-center mb-2">
                <Workflow size={14} color="#8B95A1" strokeWidth={2.4} />
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                  {t.sectionVisualization}
                </Text>
              </View>
              <View className="bg-bg-secondary rounded-2xl p-5 border border-bg-tertiary">
                <View className="flex-row items-start">
                  <View className="w-9 h-9 rounded-full bg-brand-50 items-center justify-center mr-3 mt-0.5">
                    <Stethoscope size={16} color="#0F7575" strokeWidth={2.2} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-fg-primary text-sm font-bold leading-5">
                      {t.sectionVisualizationPlaceholder}
                    </Text>
                    <Pressable
                      onPress={() => router.push('/(tabs)/cards')}
                      className="self-start mt-3 px-3 py-1.5 rounded-full bg-white border border-bg-tertiary active:opacity-80"
                    >
                      <Text className="text-fg-secondary text-xs font-bold">
                        {t.sectionVisualizationCta}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            </View>
          ) : null}

          </View>{/* end LEFT col */}

          {/* RIGHT sidebar col: community notes + assets + research + metadata
           * Pattern C: entire sidebar is hidden while reading mode is active.
           */}
          {!isReading ? (
          <View style={isWide ? { flex: 4 } : undefined}>

          {/* Section 2.4: 의국 노하우 (Round 25) */}
          <View className={isWide ? 'mb-5' : 'mx-5 mb-5'}>
            <View className="flex-row items-center mb-2">
              <Users size={14} color="#8B95A1" strokeWidth={2.4} />
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                의국 노하우
              </Text>
            </View>
            <CommunityNotes guidelineId={guideline.id} />
          </View>

          {/* Section 2.4b: CM01 동료 토론 + HP05 원내 적용 메모 (Round 334/335) */}
          <View className={isWide ? 'mb-5' : 'mx-5 mb-5'} testID="guideline-community-section">
            <View className="flex-row items-center mb-2">
              <Users size={14} color="#8B95A1" strokeWidth={2.4} />
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                동료 토론 · 원내 메모
              </Text>
            </View>
            <GuidelineCommunitySection
              guidelineId={guideline.id}
              pointKey={null}
              deepLink={guideline.official_url}
              societyLabel={guideline.society.name_ko}
            />
          </View>

          {/* Section 2.5: 관련 자료 (Round 23) — PDF / fact sheet / drive */}
          <View className={isWide ? 'mb-5' : 'mx-5 mb-5'}>
            <View className="flex-row items-center mb-2">
              <Paperclip size={14} color="#8B95A1" strokeWidth={2.4} />
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                관련 자료
              </Text>
            </View>
            <Text className="text-fg-secondary text-xs leading-5 mb-3">
              학회 페이지에서 자동 수집된 PDF · fact sheet · 알고리즘 · 드라이브 링크.
            </Text>
            <GuidelineAssets guidelineId={guideline.id} />
          </View>

          {/* Section 3: Related clinical research */}
          <View className={isWide ? 'mb-5' : 'mx-5 mb-5'}>
            <View className="flex-row items-center mb-2">
              <Microscope size={14} color="#8B95A1" strokeWidth={2.4} />
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                {t.sectionResearch}
              </Text>
            </View>
            <Text className="text-fg-secondary text-xs leading-5 mb-3">
              {t.sectionResearchDesc}
            </Text>

            {/* Inline PubMed result list (easyPubMedicine-style w/ impact factor) */}
            <Text className="text-fg-secondary text-2xs font-extrabold tracking-widest uppercase mb-2">
              {t.sectionPubmedInline}
            </Text>
            <View className="mb-4">
              <PubMedList
                query={researchQuery}
                retmax={6}
                recentYears={5}
                pubmedSearchHref={pubmedSearchUrl({
                  query: researchQuery,
                  keywords: researchKeywords,
                  recentYears: 5,
                })}
                copy={{
                  loading: t.pubmedLoading,
                  error: t.pubmedError,
                  empty: t.pubmedEmpty,
                  seeMore: t.pubmedSeeMore,
                  impactFactor: t.impactFactor,
                }}
              />
            </View>

            <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden">
              {[
                {
                  key: 'pubmed',
                  label: t.pubmed,
                  desc: t.pubmedDesc,
                  Icon: Search,
                  iconBg: 'bg-info/10',
                  iconColor: '#2563EB',
                  url: pubmedSearchUrl({
                    query: researchQuery,
                    keywords: researchKeywords,
                    recentYears: 5,
                  }),
                },
                {
                  key: 'ctgov',
                  label: t.ctgov,
                  desc: t.ctgovDesc,
                  Icon: Microscope,
                  iconBg: 'bg-rec-classI/10',
                  iconColor: '#16A34A',
                  url: clinicalTrialsUrl({
                    query: researchQuery,
                    keywords: researchKeywords,
                  }),
                },
                {
                  key: 'koreamed',
                  label: t.koreamed,
                  desc: t.koreamedDesc,
                  Icon: GraduationCap,
                  iconBg: 'bg-brand-50',
                  iconColor: '#0F7575',
                  url: koreaMedUrl({
                    query: guideline.title_ko,
                    keywords: researchKeywords,
                  }),
                },
                {
                  key: 'scholar',
                  label: t.scholar,
                  desc: t.scholarDesc,
                  Icon: BookOpen,
                  iconBg: 'bg-bg-secondary',
                  iconColor: '#4E5968',
                  url: scholarUrl({
                    query: researchQuery,
                    keywords: researchKeywords,
                  }),
                },
              ].map((item, i, arr) => (
                <Pressable
                  key={item.key}
                  onPress={() => openExternal(item.url)}
                  accessibilityRole="link"
                  className={`px-4 py-3.5 flex-row items-center active:bg-bg-secondary ${
                    i !== arr.length - 1 ? 'border-b border-bg-tertiary' : ''
                  }`}
                >
                  <View
                    className={`w-9 h-9 rounded-full items-center justify-center mr-3 ${item.iconBg}`}
                  >
                    <item.Icon size={16} color={item.iconColor} strokeWidth={2.2} />
                  </View>
                  <View className="flex-1 mr-2">
                    <Text className="text-fg-primary text-sm font-bold">{item.label}</Text>
                    <Text className="text-fg-tertiary text-2xs mt-0.5">{item.desc}</Text>
                  </View>
                  <ExternalLink size={14} color="#8B95A1" strokeWidth={2.2} />
                </Pressable>
              ))}
            </View>
          </View>

          {/* Section 4: Metadata facts */}
          <View className={isWide ? 'mb-5' : 'mx-5 mb-5'}>
            <View className="flex-row items-center mb-2">
              <BookOpen size={14} color="#8B95A1" strokeWidth={2.4} />
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                {t.sectionMeta}
              </Text>
            </View>
            <View className="bg-white border border-bg-tertiary rounded-2xl p-4">
              <MetaRow label={t.metaSociety} value={society} />
              <MetaRow
                label={t.metaSpecialty}
                value={isEn ? guideline.specialty : guideline.specialty_ko}
              />
              <MetaRow label={t.metaPubYear} value={String(guideline.publication_year)} />
              <MetaRow label={t.metaVersion} value={guideline.version} />
              {guideline.icd10_codes && guideline.icd10_codes.length > 0 ? (
                <MetaRow label={t.metaIcd} value={guideline.icd10_codes.join(' · ')} />
              ) : null}
              {guideline.keywords_ko && guideline.keywords_ko.length > 0 ? (
                <MetaRow
                  label={t.metaKeywords}
                  value={guideline.keywords_ko.slice(0, 8).join(' · ')}
                  isLast
                />
              ) : null}
            </View>
          </View>

          {/* Round 22: Copyright notice section removed — open-mode personal app. */}
          </View>
          ) : null}{/* end !isReading sidebar guard */}

          </View>{/* end 2-col wrapper */}
        </ScrollView>
        </ResponsiveContainer>
      </SafeAreaView>

      {/* Pattern C — Reading mode toggle FAB (floating, bottom-right) */}
      <ReadingModeToggle />

      {/* Round 49b — StickyBottomCTA 제거.
         GuidelineReader 안에 이미 "학회 공식 페이지 열기" 버튼이 inline
         배치되어 sticky 가 화면에 *같은 버튼* 을 두 번 노출 → 사용자
         불만 "계속 홈페이지 링크를 보여주네". 사용자 입력 후 재배치
         예정 — 일단 disclaimer footer 만 유지. */}
      <View className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-bg-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">{t.disclaimer}</Text>
      </View>

      {/* Pattern B — Sibling comparison sheet */}
      {id ? (
        <SiblingSheet
          currentId={id}
          siblings={siblings}
          isVisible={siblingSheetOpen}
          onClose={() => setSiblingSheetOpen(false)}
          onCompare={(ids) => {
            router.push(buildCompareUrl(ids) as never);
          }}
        />
      ) : null}
    </View>
  );
}

function MetaRow({
  label,
  value,
  isLast = false,
}: {
  label: string;
  value: string;
  isLast?: boolean;
}) {
  return (
    <View
      className={`flex-row items-start py-2 ${
        !isLast ? 'border-b border-bg-tertiary' : ''
      }`}
    >
      <Text className="text-fg-tertiary text-xs font-bold w-24">{label}</Text>
      <Text className="text-fg-primary text-sm flex-1 leading-5">{value}</Text>
    </View>
  );
}
