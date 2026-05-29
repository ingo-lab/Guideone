import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import {
  AlertTriangle,
  Bell,
  BookOpen,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Compass,
  FileEdit,
  FileText,
  FlaskConical,
  GitCompare,
  GraduationCap,
  HeartPulse,
  Lightbulb,
  Moon,
  Newspaper,
  Pill,
  Receipt,
  Shield,
  Stethoscope,
  Users,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { t } from '@/i18n/strings';
import { fetchCards, type CardDto, type GuidelineDto } from '@/lib/api';
import { useGuidelineAlertsStore } from '@/stores/guidelineAlerts';
import { useSettingsStore } from '@/stores/settings';
import { InlineSearchBar } from '@/ui/molecules/InlineSearchBar';
import { SubTabBar, type SubTab } from '@/ui/molecules/SubTabBar';

const REC_TONES: Record<string, { dot: string; text: string; bg: string; label: string }> = {
  'Class I': { dot: 'bg-rec-classI', text: 'text-rec-classI', bg: 'bg-rec-classI/10', label: 'Class I · 권고' },
  'Class IIa': { dot: 'bg-rec-classIIa', text: 'text-rec-classIIa', bg: 'bg-rec-classIIa/15', label: 'Class IIa · 타당' },
  'Class IIb': { dot: 'bg-rec-classIIb', text: 'text-rec-classIIb', bg: 'bg-rec-classIIb/15', label: 'Class IIb · 고려' },
  'Class III': { dot: 'bg-rec-classIII', text: 'text-rec-classIII', bg: 'bg-rec-classIII/10', label: 'Class III · 비권고' },
};

const CARD_TYPE_META: Record<string, { labelKo: string; Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }> }> = {
  diagnosis: { labelKo: '진단', Icon: Stethoscope },
  treatment: { labelKo: '치료', Icon: HeartPulse },
  drug: { labelKo: '약', Icon: Pill },
  caution: { labelKo: '주의', Icon: AlertTriangle },
};

export default function CardsTab() {
  const router = useRouter();
  const [active, setActive] = useState<string>('all');
  const [query, setQuery] = useState<string>('');
  const cardsQ = useQuery({ queryKey: ['cards'], queryFn: fetchCards });
  const lang = useSettingsStore((s) => s.lang);
  const alertsUnreadCount = useGuidelineAlertsStore((s) => s.getUnreadCount());

  const allRaw = cardsQ.data?.cards ?? [];
  // Apply search across title (ko/en) + linked drugs/scores + recommendation
  const all = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allRaw;
    return allRaw.filter((c) => {
      const haystack = [
        c.title_ko,
        c.title_en,
        c.recommendation,
        c.evidence_level,
        ...(c.linked_drugs ?? []),
        ...(c.linked_scores ?? []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [allRaw, query]);
  const guidelines: GuidelineDto[] = cardsQ.data?.guidelines ?? (cardsQ.data?.guideline ? [cardsQ.data.guideline] : []);
  const guidelineById = useMemo(() => {
    const m = new Map<string, GuidelineDto>();
    for (const g of guidelines) m.set(g.id, g);
    return m;
  }, [guidelines]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: all.length };
    for (const card of all) c[card.card_type] = (c[card.card_type] ?? 0) + 1;
    return c;
  }, [all]);

  const subTabs: SubTab[] = [
    { key: 'all', labelKo: '전체', count: counts.all },
    ...Object.entries(CARD_TYPE_META).map(([key, m]) => ({
      key,
      labelKo: m.labelKo,
      count: counts[key] ?? 0,
    })),
  ];

  const filtered = useMemo(() => {
    if (active === 'all') return all;
    return all.filter((c) => c.card_type === active);
  }, [all, active]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => a.order_idx - b.order_idx);
  }, [filtered]);

  /** Group filtered+sorted cards by guideline for display. */
  const groupedByGuideline = useMemo(() => {
    const groups = new Map<string, CardDto[]>();
    for (const card of sorted) {
      const gid = card.guideline_id ?? guidelines[0]?.id ?? '__unknown__';
      if (!groups.has(gid)) groups.set(gid, []);
      groups.get(gid)!.push(card);
    }
    return groups;
  }, [sorted, guidelines]);

  function renderRow(card: CardDto, isLast: boolean) {
    const tone = card.recommendation ? REC_TONES[card.recommendation] : null;
    const meta = CARD_TYPE_META[card.card_type];
    const Icon = meta?.Icon ?? Stethoscope;
    return (
      <Pressable
        key={card.id}
        onPress={() => router.push(`/(tabs)/cards/${card.id}`)}
        accessibilityRole="button"
        accessibilityLabel={`${card.title_ko}, ${card.recommendation ?? ''} ${meta?.labelKo ?? ''}`}
        className={`px-4 py-3.5 flex-row items-start active:bg-bg-secondary dark:active:bg-bg-d-elevated ${
          !isLast ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary' : ''
        }`}
      >
        <View className="w-9 h-9 rounded-full bg-bg-secondary dark:bg-bg-d-tertiary items-center justify-center mr-3 mt-0.5">
          <Icon size={16} color="#4E5968" strokeWidth={2} />
        </View>
        <View className="flex-1 mr-2">
          <View className="flex-row items-center gap-2 mb-1 flex-wrap">
            {tone ? (
              <View className={`${tone.bg} px-2 py-0.5 rounded-md flex-row items-center`}>
                <View className={`w-1.5 h-1.5 rounded-full ${tone.dot} mr-1.5`} />
                <Text className={`${tone.text} text-2xs font-extrabold tracking-wide`}>
                  {tone.label}
                </Text>
              </View>
            ) : (
              <View className="bg-bg-secondary dark:bg-bg-d-tertiary px-2 py-0.5 rounded-md">
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-2xs font-bold">{meta?.labelKo ?? card.card_type}</Text>
              </View>
            )}
            {card.evidence_level ? (
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold">
                {card.evidence_level.replace('Level ', '근거 ')}
              </Text>
            ) : null}
          </View>
          <Text className="text-fg-primary dark:text-fg-d-primary text-base font-semibold leading-5" numberOfLines={2}>
            {card.title_ko}
          </Text>
          {card.title_en ? (
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-0.5" numberOfLines={1}>
              {card.title_en}
            </Text>
          ) : null}
        </View>
        <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
      </Pressable>
    );
  }

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="bg-bg-primary dark:bg-bg-d-primary flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          {/* Hero */}
          <View className="px-5 pt-4 pb-2">
            <View className="bg-accent-50 self-start px-2.5 py-1 rounded-full mb-3">
              <Text className="text-accent-700 text-2xs font-extrabold tracking-widest uppercase">
                {t(lang, 'cards.heroEyebrow')}
              </Text>
            </View>
            <Text className="text-fg-primary dark:text-fg-d-primary text-3xl font-extrabold tracking-tight leading-9">
              {t(lang, 'cards.heroTitle').replace('{count}', String(counts.all || '…'))}
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 leading-5">
              {guidelines.length > 0
                ? t(lang, 'cards.heroSubtitle').replace('{count}', String(guidelines.length))
                : t(lang, 'cards.heroSubtitleEmpty')}
            </Text>
          </View>

          {/* DR01 — 당직 모드 navigation card (visually distinct: dark bg, top position) */}
          <View className="px-5 pt-4">
            <Pressable
              onPress={() => router.push('/(tabs)/cards/night-mode')}
              accessibilityRole="button"
              accessibilityLabel="당직 모드 — 응급 약물·핵심 프로토콜·시니어 연락 기준 참고"
              className="bg-gray-900 rounded-2xl px-4 py-4 flex-row items-center active:opacity-90"
            >
              <View className="w-10 h-10 rounded-full bg-violet-600 items-center justify-center mr-3">
                <Moon size={18} color="#fff" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-white text-sm font-extrabold leading-5">
                  당직 모드
                </Text>
                <Text className="text-gray-400 text-xs mt-0.5">
                  응급 약물 · 핵심 프로토콜 · 시니어 연락 기준
                </Text>
              </View>
              <ChevronRight size={16} color="#6B7280" strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* DR02 — 로테이션 퀵스타트 navigation card */}
          <View className="px-5 pt-3">
            <Pressable
              onPress={() => router.push('/(tabs)/cards/rotation-start')}
              accessibilityRole="button"
              accessibilityLabel="로테이션 퀵스타트 — 새 과 첫날 생존 가이드 9개 분과"
              className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 flex-row items-center active:opacity-80 shadow-sm"
            >
              <View className="w-10 h-10 rounded-full bg-accent-50 items-center justify-center mr-3">
                <Compass size={18} color="#10B981" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold leading-5">
                  로테이션 퀵스타트
                </Text>
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-0.5">
                  새 과 첫날 생존 가이드 · 9개 분과
                </Text>
              </View>
              <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* PP01 — 이번 주 논문 navigation card */}
          <View className="px-5 pt-3">
            <Pressable
              onPress={() => router.push('/(tabs)/cards/papers')}
              accessibilityRole="button"
              accessibilityLabel="이번 주 논문 — 내 분과 최신 PubMed 문헌"
              className="bg-accent-50 dark:bg-accent-900/20 rounded-2xl px-4 py-4 flex-row items-center active:opacity-80"
            >
              <View className="w-10 h-10 rounded-full bg-accent-500 items-center justify-center mr-3">
                <Newspaper size={18} color="#fff" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold leading-5">
                  이번 주 논문
                </Text>
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-0.5">
                  내 분과 최신 PubMed 문헌 자동 수집
                </Text>
              </View>
              <ChevronRight size={16} color="#10B981" strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* GA01 — 가이드라인 알림 navigation card */}
          <View className="px-5 pt-3">
            <Pressable
              onPress={() => router.push('/(tabs)/cards/guideline-alerts')}
              accessibilityRole="button"
              accessibilityLabel={`가이드라인 알림 — 내 분과 최신 가이드라인 변경 사항${alertsUnreadCount > 0 ? `, 미열람 ${alertsUnreadCount}건` : ''}`}
              className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 flex-row items-center active:opacity-80 shadow-sm"
            >
              <View className="w-10 h-10 rounded-full bg-accent-50 items-center justify-center mr-3">
                <Bell size={18} color="#059669" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold leading-5">
                  가이드라인 알림
                </Text>
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-0.5">
                  내 분과 최신 가이드라인 변경 사항
                </Text>
              </View>
              {alertsUnreadCount > 0 ? (
                <View
                  className="bg-accent-500 rounded-full px-2 py-0.5 mr-2"
                  accessibilityLabel={`미열람 ${alertsUnreadCount}건`}
                >
                  <Text className="text-white text-2xs font-extrabold">
                    {alertsUnreadCount}
                  </Text>
                </View>
              ) : null}
              <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* DR10 — 가이드라인 변경 비교 navigation card */}
          <View className="px-5 pt-3">
            <Pressable
              onPress={() => router.push('/(tabs)/cards/guideline-changes')}
              accessibilityRole="button"
              accessibilityLabel="가이드라인 변경 비교 — 버전 간 핵심 변경사항"
              className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 flex-row items-center active:opacity-80 shadow-sm"
            >
              <View className="w-10 h-10 rounded-full bg-accent-50 items-center justify-center mr-3">
                <GitCompare size={18} color="#059669" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold leading-5">
                  가이드라인 변경 비교
                </Text>
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-0.5">
                  버전 간 핵심 변경사항
                </Text>
              </View>
              <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* CT01 — 임상 팁 navigation card */}
          <View className="px-5 pt-3">
            <Pressable
              onPress={() => router.push('/(tabs)/cards/tips')}
              accessibilityRole="button"
              accessibilityLabel="임상 팁 — 동료 의사들의 진료 참고 팁 30개"
              className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 flex-row items-center active:opacity-80 shadow-sm"
            >
              <View className="w-10 h-10 rounded-full bg-accent-50 items-center justify-center mr-3">
                <Lightbulb size={18} color="#16A34A" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold leading-5">
                  임상 팁
                </Text>
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-0.5">
                  동료 의사들의 진료 참고 팁 · 9개 분과
                </Text>
              </View>
              <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* CP02 — 저널클럽 논문 비평 체크리스트 navigation card */}
          <View className="px-5 pt-3">
            <Pressable
              onPress={() => router.push('/(tabs)/cards/journal-club')}
              accessibilityRole="button"
              accessibilityLabel="저널클럽 — RCT·관찰·메타분석·증례 논문 비평 체크리스트"
              className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 flex-row items-center active:opacity-80 shadow-sm"
            >
              <View className="w-10 h-10 rounded-full bg-bg-secondary dark:bg-bg-d-tertiary items-center justify-center mr-3">
                <BookOpen size={18} color="#2563EB" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold leading-5">
                  저널클럽
                </Text>
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-0.5">
                  RCT · 관찰 · 메타분석 · 증례 논문 비평 가이드
                </Text>
              </View>
              <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* CP01 — 케이스 발표 navigation card */}
          <View className="px-5 pt-3">
            <Pressable
              onPress={() => router.push('/(tabs)/cards/case-presentation')}
              accessibilityRole="button"
              accessibilityLabel="케이스 발표 — 의국회의 발표 준비 체크리스트"
              className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 flex-row items-center active:opacity-80 shadow-sm"
            >
              <View className="w-10 h-10 rounded-full bg-bg-secondary dark:bg-bg-d-tertiary items-center justify-center mr-3">
                <FileText size={18} color="#0F7575" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold leading-5">
                  케이스 발표
                </Text>
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-0.5">
                  의국회의 발표 준비 · 4개 발표 유형
                </Text>
              </View>
              <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* DR03 — 경험적 항생제 가이드 navigation card */}
          <View className="px-5 pt-3">
            <Pressable
              onPress={() => router.push('/(tabs)/cards/antibiotics')}
              accessibilityRole="button"
              accessibilityLabel="경험적 항생제 참고 — 20개 감염 부위 × 7개 카테고리"
              className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 flex-row items-center active:opacity-80 shadow-sm"
            >
              <View className="w-10 h-10 rounded-full bg-bg-secondary dark:bg-bg-d-tertiary items-center justify-center mr-3">
                <Shield size={18} color="#059669" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold leading-5">
                  경험적 항생제 참고
                </Text>
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-0.5">
                  20개 감염 부위 · 7개 카테고리 · 항생제 스펙트럼
                </Text>
              </View>
              <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* DR04 — 인수인계 체크리스트 navigation card */}
          <View className="px-5 pt-3">
            <Pressable
              onPress={() => router.push('/(tabs)/cards/handoff')}
              accessibilityRole="button"
              accessibilityLabel="인수인계 체크리스트 — SBAR · I-PASS · 외과 수술 후"
              className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 flex-row items-center active:opacity-80 shadow-sm"
            >
              <View className="w-10 h-10 rounded-full bg-bg-secondary dark:bg-bg-d-tertiary items-center justify-center mr-3">
                <ClipboardCheck size={18} color="#7C3AED" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold leading-5">
                  인수인계 체크리스트
                </Text>
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-0.5">
                  SBAR · I-PASS · 외과 수술 후 — 3개 템플릿
                </Text>
              </View>
              <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* DR05 — 환자 설명 카드 navigation card */}
          <View className="px-5 pt-3">
            <Pressable
              onPress={() => router.push('/(tabs)/cards/patient-explain')}
              accessibilityRole="button"
              accessibilityLabel="환자 설명 카드 — 쉬운 한국어로 설명하기"
              className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 flex-row items-center active:opacity-80 shadow-sm"
            >
              <View className="w-10 h-10 rounded-full bg-accent-50 items-center justify-center mr-3">
                <Users size={18} color="#10B981" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold leading-5">
                  환자 설명 카드
                </Text>
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-0.5">
                  쉬운 한국어로 설명하기 · 질환·시술·약물·생활
                </Text>
              </View>
              <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* DR06 — 약물 상호작용 퀵체크 navigation card */}
          <View className="px-5 pt-3">
            <Pressable
              onPress={() => router.push('/(tabs)/cards/drug-interactions')}
              accessibilityRole="button"
              accessibilityLabel="약물 상호작용 — 다제약물 상호작용 참고"
              className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 flex-row items-center active:opacity-80 shadow-sm"
            >
              <View className="w-10 h-10 rounded-full bg-accent-50 items-center justify-center mr-3">
                <FlaskConical size={18} color="#10B981" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold leading-5">
                  약물 상호작용
                </Text>
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-0.5">
                  다제약물 상호작용 참고 · 45개 주요 조합
                </Text>
              </View>
              <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* DR07 — 수가코드 검색 navigation card */}
          <View className="px-5 pt-3">
            <Pressable
              onPress={() => router.push('/(tabs)/cards/fee-codes')}
              accessibilityRole="button"
              accessibilityLabel="수가코드 검색 — HIRA 수가 코드 빠른 검색"
              className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 flex-row items-center active:opacity-80 shadow-sm"
            >
              <View className="w-10 h-10 rounded-full bg-accent-50 items-center justify-center mr-3">
                <Receipt size={18} color="#10B981" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold leading-5">
                  수가코드 검색
                </Text>
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-0.5">
                  HIRA 수가 코드 빠른 검색 · 50개 항목
                </Text>
              </View>
              <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* DR08 — 교수 라운드 프렙 navigation card */}
          <View className="px-5 pt-3">
            <Pressable
              onPress={() => router.push('/(tabs)/cards/round-prep')}
              accessibilityRole="button"
              accessibilityLabel="교수 라운드 프렙 — 회진 준비 체크리스트"
              className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 flex-row items-center active:opacity-80 shadow-sm"
            >
              <View className="w-10 h-10 rounded-full bg-accent-50 items-center justify-center mr-3">
                <GraduationCap size={18} color="#10B981" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold leading-5">
                  교수 라운드 프렙
                </Text>
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-0.5">
                  회진 준비 체크리스트 · 12개 분과별 템플릿
                </Text>
              </View>
              <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* MS02 — 의무기록 작성 가이드 navigation card */}
          <View className="px-5 pt-3">
            <Pressable
              onPress={() => router.push('/(tabs)/cards/medical-records')}
              accessibilityRole="button"
              accessibilityLabel="의무기록 작성 가이드 — SOAP·H&P 템플릿 + 약어"
              className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 flex-row items-center active:opacity-80 shadow-sm"
            >
              <View className="w-10 h-10 rounded-full bg-accent-50 items-center justify-center mr-3">
                <FileEdit size={18} color="#10B981" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold leading-5">
                  의무기록 작성 가이드
                </Text>
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-0.5">
                  SOAP·H&P 템플릿 + 약어
                </Text>
              </View>
              <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* MS01 — 신체 진찰 가이드 navigation card */}
          <View className="px-5 pt-3">
            <Pressable
              onPress={() => router.push('/(tabs)/cards/physical-exam')}
              accessibilityRole="button"
              accessibilityLabel="신체 진찰 가이드 — 계통별 진찰 단계 참고"
              className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 flex-row items-center active:opacity-80 shadow-sm"
            >
              <View className="w-10 h-10 rounded-full bg-accent-50 items-center justify-center mr-3">
                <Stethoscope size={18} color="#10B981" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold leading-5">
                  신체 진찰 가이드
                </Text>
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-0.5">
                  계통별 진찰 단계 참고
                </Text>
              </View>
              <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* MS03 — OSCE/CPX 준비 navigation card */}
          <View className="px-5 pt-3">
            <Pressable
              onPress={() => router.push('/(tabs)/cards/osce')}
              accessibilityRole="button"
              accessibilityLabel="OSCE/CPX 준비 — 임상 술기 스테이션 체크리스트"
              className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 flex-row items-center active:opacity-80 shadow-sm"
            >
              <View className="w-10 h-10 rounded-full bg-accent-50 items-center justify-center mr-3">
                <ClipboardList size={18} color="#10B981" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold leading-5">
                  OSCE/CPX 준비
                </Text>
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-0.5">
                  임상 술기 스테이션 체크리스트
                </Text>
              </View>
              <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* Inline search bar */}
          <View className="px-5 pt-3">
            <InlineSearchBar
              value={query}
              onChange={setQuery}
              placeholder={t(lang, 'cards.searchPlaceholder')}
              accessibilityLabel={t(lang, 'cards.searchA11y')}
            />
          </View>

          {/* Sub-tabs by card_type */}
          <View className="pt-3 pb-1">
            <SubTabBar tabs={subTabs} active={active} onChange={setActive} hideZeroCounts />
          </View>

          {/* Loading */}
          {cardsQ.isLoading ? (
            <View className="items-center pt-12">
              <ActivityIndicator color="#10B981" />
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-3">{t(lang, 'cards.loading')}</Text>
            </View>
          ) : null}

          {/* Error */}
          {cardsQ.isError ? (
            <View className="items-center pt-12 px-8">
              <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold">{t(lang, 'cards.errorTitle')}</Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 text-center leading-5">
                {t(lang, 'cards.errorBody')}
              </Text>
              <Pressable
                onPress={() => cardsQ.refetch()}
                className="bg-accent-500 rounded-full px-5 py-3 mt-5 active:opacity-90"
              >
                <Text className="text-white text-sm font-extrabold">다시 시도</Text>
              </Pressable>
            </View>
          ) : null}

          {/* Empty */}
          {cardsQ.data && filtered.length === 0 ? (
            <View className="items-center pt-12 px-8">
              <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold">해당 유형의 카드 없음</Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 text-center leading-5">
                다른 sub-tab 으로 시도해보세요.
              </Text>
            </View>
          ) : null}

          {/* Cards list — grouped by guideline */}
          {sorted.length > 0 ? (
            <View className="mt-2">
              {[...groupedByGuideline.entries()].map(([gid, cards]) => {
                const g = guidelineById.get(gid);
                if (!g) return null;
                return (
                  <View key={gid} className="mt-5 px-5">
                    <View className="flex-row items-center mb-3">
                      <Stethoscope size={14} color="#8B95A1" strokeWidth={2.2} />
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5" numberOfLines={1}>
                        {g.society.name_ko} · {g.version}
                      </Text>
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs ml-2">·</Text>
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs ml-2 tabular-nums">
                        {cards.length}장
                      </Text>
                    </View>
                    <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold mb-2.5" numberOfLines={2}>
                      {g.title_ko}
                    </Text>
                    <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                      {cards.map((c, i) => renderRow(c, i === cards.length - 1))}
                    </View>
                  </View>
                );
              })}
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>

      {/* Sticky disclaimer */}
      <View className="absolute bottom-0 left-0 right-0 bg-white/95 dark:bg-bg-d-secondary/95 border-t border-bg-tertiary dark:border-bg-d-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}
