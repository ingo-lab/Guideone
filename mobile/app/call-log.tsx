/**
 * /call-log — "당직 콜 지진계" 화면 (idea-collider #3).
 *
 * 당직 중 받은 콜·호출을 본인이 1-tap 으로 남기고, 부담 패턴을 시각화:
 *   - 오늘 콜 총계 · 24시간 히트맵(바쁜 시간대 막대) · 사유별 · 병동별 · 7일 추세
 *   - 빠른 기록(quick-logger): 카테고리 칩 1-tap → 현재 시각으로 즉시 기록
 *     (선택 병동/심각도는 비차단 보조 선택). FAB 로도 펼침.
 *   - "내보내기"(Share + 순수 text builder), 비우기, 빈 상태, 면책.
 *
 * ⚠️ @/stores/oncall(당직 로스터)과 다름. 여기 기록은 "내가 받은 콜".
 *
 * PHI 0: 카테고리(enum) / 비-PHI 병동 라벨 / 시간 / 선택 심각도만. 환자 식별자 X.
 * F250: 모든 라벨 명사형("당직 콜 기록", "사유별", "바쁜 시간대"). 액션 동사 없음.
 *
 * 루프 안전: `events` 셀렉터는 log/remove/clear 시점에만 새 배열 참조 → 안정적.
 */

import { Stack } from 'expo-router';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Building2,
  ChevronLeft,
  Clock,
  Layers,
  Plus,
  Share2,
  Trash2,
  X,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Share, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  busiestHours,
  CALL_CATEGORIES,
  countByCategory,
  countByHour,
  countByWard,
  dailyTrend,
  eventsInLastDays,
  type CallSeverity,
} from '@/features/callLog/aggregate';
import { buildCallLogText } from '@/features/callLog/exportText';
import { t } from '@/i18n/strings';
import { useSafeBack } from '@/lib/useSafeBack';
import { ICON_HIT_SLOP } from '@/theme/spacing';
import { useCallLogStore } from '@/stores/callLog';
import type { Lang } from '@/stores/settings';
import { useSettingsStore } from '@/stores/settings';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

const TREND_DAYS = 7;
const TOP_HOURS = 5;
const BRAND = '#0F7575';

/** 빠른 기록의 비-PHI 병동 칩 후보(짧은 라벨). 저장 키 = 표시 라벨(데이터 값). */
const WARD_PRESETS = ['ER', 'ICU', '병동', '외래', '수술실'] as const;

/**
 * 심각도 칩 정의. value 는 store 에 저장되는 enum, labelKey 는 i18n 표시 키.
 * 색은 디자인 토큰 hex.
 */
const SEVERITY_OPTIONS: { value: CallSeverity; labelKey: string; color: string }[] = [
  { value: 'low', labelKey: 'calllog.severityLow', color: '#8B95A1' },
  { value: 'med', labelKey: 'calllog.severityMed', color: '#D97706' },
  { value: 'high', labelKey: 'calllog.severityHigh', color: '#DC2626' },
];

export default function CallLogScreen() {
  const onBack = useSafeBack();
  const lang = useSettingsStore((s) => s.lang);
  // 루프 안전: primitive 배열 참조 / 안정 메서드.
  const events = useCallLogStore((s) => s.events);
  const log = useCallLogStore((s) => s.log);
  const clear = useCallLogStore((s) => s.clear);

  // 빠른 기록 패널 펼침 + 보조 선택 상태.
  const [loggerOpen, setLoggerOpen] = useState(false);
  const [ward, setWard] = useState<string | undefined>(undefined);
  const [severity, setSeverity] = useState<CallSeverity | undefined>(undefined);

  const total = events.length;
  const now = Date.now();

  const todayCount = useMemo(() => eventsInLastDays(events, 1, now).length, [events, now]);
  const byCategory = useMemo(() => countByCategory(events), [events]);
  const byWard = useMemo(() => countByWard(events), [events]);
  const hourBins = useMemo(() => countByHour(events), [events]);
  const peakHours = useMemo(() => busiestHours(events, TOP_HOURS), [events]);
  const trend = useMemo(() => dailyTrend(events, TREND_DAYS, now), [events, now]);

  const maxCat = byCategory.length > 0 ? byCategory[0].count : 0;
  const maxWard = byWard.length > 0 ? byWard[0].count : 0;
  const maxHour = hourBins.reduce((m, b) => Math.max(m, b.count), 0);
  const maxTrend = trend.reduce((m, b) => Math.max(m, b.count), 0);

  function onQuickLog(category: string) {
    log(category, { ward, severity });
    // 기록 후 보조 선택은 유지(연속 기록 편의). 패널은 열린 채 둠.
  }

  function onExport() {
    const text = buildCallLogText(events, Date.now());
    Share.share({ message: text, title: t(lang, 'calllog.title') }).catch(() => {
      Alert.alert(t(lang, 'calllog.exportFailTitle'), t(lang, 'calllog.shareUnsupported'));
    });
  }

  function onClear() {
    Alert.alert(t(lang, 'calllog.clearTitle'), t(lang, 'calllog.clearBody'), [
      { text: t(lang, 'common.cancel'), style: 'cancel' },
      { text: t(lang, 'calllog.clear'), style: 'destructive', onPress: clear },
    ]);
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary">
        {/* Header */}
        <View className="flex-row items-center px-2 pt-1 pb-2">
          <Pressable
            onPress={onBack}
            hitSlop={ICON_HIT_SLOP}
            className="p-3 active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'a11y.back')}
          >
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <Text className="text-fg-primary text-base font-extrabold ml-1">{t(lang, 'calllog.title')}</Text>
          <View className="flex-1" />
          {total > 0 ? (
            <>
              <Pressable
                onPress={onExport}
                hitSlop={ICON_HIT_SLOP}
                className="p-3 active:opacity-60"
                accessibilityRole="button"
                accessibilityLabel={t(lang, 'calllog.export')}
              >
                <Share2 size={20} color="#4E5968" strokeWidth={2.2} />
              </Pressable>
              <Pressable
                onPress={onClear}
                hitSlop={ICON_HIT_SLOP}
                className="p-3 active:opacity-60"
                accessibilityRole="button"
                accessibilityLabel={t(lang, 'calllog.clear')}
              >
                <Trash2 size={20} color="#8B95A1" strokeWidth={2.2} />
              </Pressable>
            </>
          ) : null}
        </View>

        <ScrollView contentContainerClassName="pb-28" showsVerticalScrollIndicator={false}>
          {/* Title block */}
          <View className="px-5 pt-1 pb-2">
            <View className="flex-row items-center mb-2">
              <Activity size={12} color={BRAND} strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                {t(lang, 'calllog.eyebrow')}
              </Text>
            </View>
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8">
              {t(lang, 'calllog.title')}
            </Text>
            <Text className="text-fg-secondary text-sm mt-1.5 leading-5">
              {t(lang, 'calllog.subtitle')}
            </Text>
          </View>

          {/* Quick-logger (always available) */}
          <QuickLogger
            lang={lang}
            open={loggerOpen}
            onToggle={() => setLoggerOpen((v) => !v)}
            ward={ward}
            severity={severity}
            onSelectWard={(w) => setWard((cur) => (cur === w ? undefined : w))}
            onSelectSeverity={(s) => setSeverity((cur) => (cur === s ? undefined : s))}
            onLog={onQuickLog}
          />

          {total === 0 ? (
            <View className="mx-5 mt-6 bg-bg-secondary rounded-2xl p-8 items-center">
              <BarChart3 size={28} color="#8B95A1" strokeWidth={1.8} />
              <Text className="text-fg-secondary text-sm font-bold mt-3">{t(lang, 'calllog.emptyTitle')}</Text>
              <Text className="text-fg-tertiary text-2xs mt-2 text-center leading-5">
                {t(lang, 'calllog.emptyBody1')}
              </Text>
              <Text className="text-fg-tertiary text-2xs mt-1.5 text-center leading-5">
                {t(lang, 'calllog.emptyBody2')}
              </Text>
            </View>
          ) : (
            <>
              {/* Total stat cards (오늘 / 누적) */}
              <View className="mx-5 mt-4 flex-row gap-3">
                <View
                  className="flex-1 bg-brand-500 rounded-2xl px-5 py-4"
                  accessible
                  accessibilityLiveRegion="polite"
                  accessibilityLabel={t(lang, 'calllog.a11yTodayCount').replace('{count}', String(todayCount))}
                >
                  <Text className="text-brand-100 text-2xs font-bold tracking-wide uppercase">{t(lang, 'calllog.statToday')}</Text>
                  <Text className="text-white text-4xl font-extrabold tabular-nums mt-1">
                    {todayCount}
                    <Text className="text-brand-100 text-base font-bold"> {t(lang, 'calllog.unitCall')}</Text>
                  </Text>
                </View>
                <View className="flex-1 bg-bg-secondary rounded-2xl px-5 py-4">
                  <Text className="text-fg-tertiary text-2xs font-bold tracking-wide uppercase">{t(lang, 'calllog.statTotal')}</Text>
                  <Text className="text-fg-primary text-4xl font-extrabold tabular-nums mt-1">
                    {total}
                    <Text className="text-fg-tertiary text-base font-bold"> {t(lang, 'calllog.unitCall')}</Text>
                  </Text>
                </View>
              </View>

              {/* 24시간 히트맵 (시간대별 막대) */}
              <View className="mt-7 px-5">
                <View className="flex-row items-center mb-3">
                  <Clock size={13} color={BRAND} strokeWidth={2.2} />
                  <View className="ml-1.5">
                    <Eyebrow color={BRAND}>{t(lang, 'calllog.hourly')}</Eyebrow>
                  </View>
                </View>
                <View className="bg-white border border-bg-tertiary rounded-2xl px-3 py-4 shadow-sm">
                  <View className="flex-row items-end justify-between" style={{ height: 72 }}>
                    {hourBins.map((b) => {
                      const ratio = maxHour > 0 ? b.count / maxHour : 0;
                      const barHeight = Math.max(b.count > 0 ? 4 : 2, Math.round(ratio * 56));
                      return (
                        <View key={b.hour} className="items-center" style={{ flex: 1 }}>
                          <View
                            style={{
                              width: '64%',
                              height: barHeight,
                              borderRadius: 2,
                              backgroundColor: b.count > 0 ? BRAND : '#E5E8EB',
                            }}
                          />
                        </View>
                      );
                    })}
                  </View>
                  {/* 시간 눈금 라벨 */}
                  <View className="flex-row justify-between mt-1.5">
                    {['0', '6', '12', '18', '23'].map((h) => (
                      <Text key={h} className="text-fg-tertiary text-2xs tabular-nums">
                        {t(lang, 'calllog.hourTick').replace('{h}', h)}
                      </Text>
                    ))}
                  </View>
                </View>
                {peakHours.length > 0 ? (
                  <View className="flex-row flex-wrap gap-2 mt-3">
                    {peakHours.map((p) => (
                      <View
                        key={p.hour}
                        className="bg-brand-50 border border-brand-100 rounded-full px-3 py-1.5 flex-row items-center"
                      >
                        <Text className="text-brand-700 text-2xs font-extrabold tabular-nums">
                          {t(lang, 'calllog.peakHour').replace('{h}', String(p.hour).padStart(2, '0'))}
                        </Text>
                        <Text className="text-brand-700 text-2xs font-bold ml-1.5 tabular-nums">
                          {t(lang, 'calllog.peakCount').replace('{count}', String(p.count))}
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>

              {/* 최근 7일 추세 */}
              <View className="mt-7 px-5">
                <View className="flex-row items-center mb-3">
                  <BarChart3 size={13} color="#10B981" strokeWidth={2.2} />
                  <View className="ml-1.5">
                    <Eyebrow color={BRAND}>{t(lang, 'calllog.trend7d')}</Eyebrow>
                  </View>
                </View>
                <View className="bg-white border border-bg-tertiary rounded-2xl px-4 py-4 shadow-sm">
                  <View className="flex-row items-end justify-between" style={{ height: 88 }}>
                    {trend.map((b) => {
                      const ratio = maxTrend > 0 ? b.count / maxTrend : 0;
                      const barHeight = Math.max(4, Math.round(ratio * 64));
                      const dayLabel = b.date.slice(5).replace('-', '/');
                      return (
                        <View key={b.date} className="items-center flex-1">
                          <Text className="text-fg-tertiary text-2xs tabular-nums mb-1">
                            {b.count > 0 ? b.count : ''}
                          </Text>
                          <View
                            style={{
                              width: 16,
                              height: barHeight,
                              borderRadius: 5,
                              backgroundColor: b.count > 0 ? '#10B981' : '#E5E8EB',
                            }}
                          />
                          <Text className="text-fg-tertiary text-2xs tabular-nums mt-1.5">
                            {dayLabel}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                </View>
              </View>

              {/* 사유별 집계 */}
              <View className="mt-7 px-5">
                <View className="flex-row items-center mb-3">
                  <Layers size={13} color={BRAND} strokeWidth={2.2} />
                  <View className="ml-1.5">
                    <Eyebrow color={BRAND}>{t(lang, 'calllog.byCategory')}</Eyebrow>
                  </View>
                </View>
                <View className="bg-white border border-bg-tertiary rounded-2xl px-4 py-2 shadow-sm">
                  {byCategory.map((c, i) => {
                    const ratio = maxCat > 0 ? c.count / maxCat : 0;
                    return (
                      <View
                        key={c.category}
                        className={`py-3 ${i !== byCategory.length - 1 ? 'border-b border-bg-tertiary' : ''}`}
                      >
                        <View className="flex-row items-center justify-between mb-1.5">
                          <Text className="text-fg-primary text-sm font-bold" numberOfLines={1}>
                            {c.category}
                          </Text>
                          <Text className="text-fg-secondary text-sm font-extrabold tabular-nums ml-2">
                            {c.count}
                          </Text>
                        </View>
                        <View className="h-2 rounded-full bg-bg-secondary overflow-hidden">
                          <View
                            style={{
                              width: `${Math.max(6, Math.round(ratio * 100))}%`,
                              height: '100%',
                              borderRadius: 999,
                              backgroundColor: BRAND,
                            }}
                          />
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>

              {/* 병동별 집계 (ward 기록이 있을 때만) */}
              {byWard.length > 0 ? (
                <View className="mt-7 px-5">
                  <View className="flex-row items-center mb-3">
                    <Building2 size={13} color={BRAND} strokeWidth={2.2} />
                    <View className="ml-1.5">
                      <Eyebrow color={BRAND}>{t(lang, 'calllog.byWard')}</Eyebrow>
                    </View>
                  </View>
                  <View className="bg-white border border-bg-tertiary rounded-2xl px-4 py-2 shadow-sm">
                    {byWard.map((w, i) => {
                      const ratio = maxWard > 0 ? w.count / maxWard : 0;
                      return (
                        <View
                          key={w.ward}
                          className={`py-3 ${i !== byWard.length - 1 ? 'border-b border-bg-tertiary' : ''}`}
                        >
                          <View className="flex-row items-center justify-between mb-1.5">
                            <Text className="text-fg-primary text-sm font-bold" numberOfLines={1}>
                              {w.ward}
                            </Text>
                            <Text className="text-fg-secondary text-sm font-extrabold tabular-nums ml-2">
                              {w.count}
                            </Text>
                          </View>
                          <View className="h-2 rounded-full bg-bg-secondary overflow-hidden">
                            <View
                              style={{
                                width: `${Math.max(6, Math.round(ratio * 100))}%`,
                                height: '100%',
                                borderRadius: 999,
                                backgroundColor: '#0369A1',
                              }}
                            />
                          </View>
                        </View>
                      );
                    })}
                  </View>
                </View>
              ) : null}

              {/* 내보내기 */}
              <View className="mt-7 px-5">
                <Pressable
                  onPress={onExport}
                  accessibilityRole="button"
                  accessibilityLabel={t(lang, 'calllog.export')}
                  className="bg-brand-500 rounded-2xl py-4 flex-row items-center justify-center active:opacity-80"
                >
                  <Share2 size={16} color="#FFFFFF" strokeWidth={2.4} />
                  <Text className="text-white text-base font-extrabold ml-2">{t(lang, 'calllog.export')}</Text>
                </Pressable>
              </View>

              {/* Disclaimer */}
              <View className="mt-6 mx-5 bg-bg-secondary rounded-2xl p-4">
                <Text className="text-fg-tertiary text-2xs leading-5">
                  {t(lang, 'calllog.disclaimer')}
                </Text>
              </View>
            </>
          )}
          <DisclaimerFooter lang={lang} />
        </ScrollView>

        {/* FAB — 빠른 기록 펼침/접기 (≤1 tap 도달) */}
        <Pressable
          onPress={() => setLoggerOpen((v) => !v)}
          accessibilityRole="button"
          accessibilityLabel={loggerOpen ? t(lang, 'calllog.quickLogCollapseA11y') : t(lang, 'calllog.quickLogExpand')}
          className="absolute right-5 bottom-6 w-14 h-14 rounded-full bg-brand-500 items-center justify-center shadow-lg active:opacity-80"
          style={{ elevation: 4 }}
        >
          {loggerOpen ? (
            <X size={26} color="#FFFFFF" strokeWidth={2.6} />
          ) : (
            <Plus size={28} color="#FFFFFF" strokeWidth={2.6} />
          )}
        </Pressable>
      </SafeAreaView>
    </View>
  );
}

/* ──────────────────────────────────────────────────────────────────────── */

interface QuickLoggerProps {
  lang: Lang;
  open: boolean;
  onToggle: () => void;
  ward?: string;
  severity?: CallSeverity;
  onSelectWard: (ward: string) => void;
  onSelectSeverity: (severity: CallSeverity) => void;
  onLog: (category: string) => void;
}

/**
 * QuickLogger — 사유 카테고리 칩 1-tap = 즉시 기록(현재 시각).
 * 선택 병동/심각도는 비차단 보조 행. 펼침 헤더로 접기/펼치기.
 */
function QuickLogger({
  lang,
  open,
  onToggle,
  ward,
  severity,
  onSelectWard,
  onSelectSeverity,
  onLog,
}: QuickLoggerProps) {
  return (
    <View className="mx-5 mt-2 bg-white border border-brand-100 rounded-2xl overflow-hidden shadow-sm">
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={open ? t(lang, 'calllog.quickLogCollapseA11y') : t(lang, 'calllog.quickLogExpand')}
        className="px-4 py-3 flex-row items-center active:opacity-70"
      >
        <View className="w-7 h-7 rounded-lg bg-brand-50 items-center justify-center mr-2.5">
          <Plus size={16} color={BRAND} strokeWidth={2.6} />
        </View>
        <Text className="text-fg-primary text-sm font-extrabold flex-1">{t(lang, 'calllog.quickLog')}</Text>
        <Text className="text-fg-tertiary text-2xs">{open ? t(lang, 'calllog.quickLogCollapse') : t(lang, 'calllog.quickLogHint')}</Text>
      </Pressable>

      {open ? (
        <View className="px-4 pb-4 pt-1 border-t border-bg-tertiary">
          {/* 사유 카테고리 칩 — 1-tap = 즉시 기록 */}
          <Text className="text-fg-tertiary text-2xs font-bold mt-3 mb-2">{t(lang, 'calllog.reasonLabel')}</Text>
          <View className="flex-row flex-wrap gap-2">
            {CALL_CATEGORIES.map((cat) => (
              <Pressable
                key={cat}
                onPress={() => onLog(cat)}
                hitSlop={ICON_HIT_SLOP}
                accessibilityRole="button"
                accessibilityLabel={t(lang, 'calllog.reasonChipA11y').replace('{cat}', cat)}
                className="bg-brand-500 rounded-full px-3.5 py-2 active:opacity-75"
              >
                <Text className="text-white text-sm font-bold">{cat}</Text>
              </Pressable>
            ))}
          </View>

          {/* 보조: 병동 (선택, 비-PHI 라벨) */}
          <Text className="text-fg-tertiary text-2xs font-bold mt-4 mb-2">{t(lang, 'calllog.wardLabel')}</Text>
          <View className="flex-row flex-wrap gap-2">
            {WARD_PRESETS.map((w) => {
              const active = ward === w;
              return (
                <Pressable
                  key={w}
                  onPress={() => onSelectWard(w)}
                  hitSlop={{ top: 11, bottom: 11, left: 6, right: 6 }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={t(lang, 'calllog.wardChipA11y').replace('{ward}', w)}
                  className={`rounded-full px-3 py-1.5 border ${
                    active ? 'bg-brand-50 border-brand-300' : 'bg-bg-secondary border-bg-tertiary'
                  } active:opacity-70`}
                >
                  <Text
                    className={`text-2xs font-bold ${active ? 'text-brand-700' : 'text-fg-secondary'}`}
                  >
                    {w}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* 보조: 심각도 (선택) */}
          <Text className="text-fg-tertiary text-2xs font-bold mt-4 mb-2">{t(lang, 'calllog.severityLabel')}</Text>
          <View className="flex-row gap-2">
            {SEVERITY_OPTIONS.map((s) => {
              const active = severity === s.value;
              const severityLabel = t(lang, s.labelKey);
              return (
                <Pressable
                  key={s.value}
                  onPress={() => onSelectSeverity(s.value)}
                  hitSlop={{ top: 8, bottom: 8, left: 0, right: 0 }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={t(lang, 'calllog.severityChipA11y').replace('{label}', severityLabel)}
                  className="flex-1 rounded-xl py-2 items-center border active:opacity-70"
                  style={{
                    backgroundColor: active ? `${s.color}1A` : '#F2F4F6',
                    borderColor: active ? s.color : '#E5E8EB',
                  }}
                >
                  <View className="flex-row items-center">
                    {s.value === 'high' ? (
                      <AlertTriangle size={11} color={s.color} strokeWidth={2.4} />
                    ) : null}
                    <Text
                      className="text-2xs font-bold ml-1"
                      style={{ color: active ? s.color : '#4E5968' }}
                    >
                      {severityLabel}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <Text className="text-fg-tertiary text-2xs mt-3 leading-4">
            {t(lang, 'calllog.quickLogFootnote')}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
