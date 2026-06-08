/**
 * /logbook — "내 활동" 자동 수련 로그북 화면 (Round 215).
 *
 * 사용자가 점수·계산기·용량 참고 도구를 열 때마다 passive 로 쌓인 활동 기록을
 * 분과별 / 도구별 집계 + 최근 7일 추세로 요약. 수동 입력·로그 버튼 없음.
 *
 * PHI 0: 도구 code / 카테고리 / 타임스탬프만. 환자 식별자·계산 입력/결과 X.
 * F250: 모든 라벨 명사형("내 활동", "분과별 집계", "최근 7일", "내보내기").
 *
 * 루프 안전: `entries` 셀렉터는 record/clear 시점에만 새 배열 참조 → 안정적.
 */

import { Stack } from 'expo-router';
import { Activity, BarChart3, ChevronLeft, Layers, Share2, Trash2 } from 'lucide-react-native';
import { useMemo } from 'react';
import { Alert, Pressable, ScrollView, Share, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  countByCategory,
  countByTool,
  dailyTrend,
} from '@/features/logbook/aggregate';
import { displayNameForCode } from '@/features/logbook/categoryForCode';
import { buildLogbookText } from '@/features/logbook/exportText';
import { useSafeBack } from '@/lib/useSafeBack';
import { ICON_HIT_SLOP } from '@/theme/spacing';
import { useLogbookStore } from '@/stores/logbook';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

const TREND_DAYS = 7;
const TOP_TOOLS = 8;

export default function LogbookScreen() {
  const onBack = useSafeBack();
  // 루프 안전: primitive 배열 참조 / 안정 메서드.
  const entries = useLogbookStore((s) => s.entries);
  const clear = useLogbookStore((s) => s.clear);

  const total = entries.length;

  const byCategory = useMemo(() => countByCategory(entries), [entries]);
  const byTool = useMemo(() => countByTool(entries).slice(0, TOP_TOOLS), [entries]);
  const trend = useMemo(() => dailyTrend(entries, TREND_DAYS, Date.now()), [entries]);

  const maxCat = byCategory.length > 0 ? byCategory[0].count : 0;
  const maxTrend = trend.reduce((m, b) => Math.max(m, b.count), 0);

  function onExport() {
    const text = buildLogbookText(entries, Date.now());
    Share.share({ message: text, title: '내 활동' }).catch(() => {
      Alert.alert('내보내기 실패', '이 기기에서는 공유를 지원하지 않습니다.');
    });
  }

  function onClear() {
    Alert.alert('내 활동 비우기', '기록된 활동 집계를 모두 삭제합니다. 되돌릴 수 없습니다.', [
      { text: '취소', style: 'cancel' },
      { text: '비우기', style: 'destructive', onPress: clear },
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
            accessibilityLabel="뒤로"
          >
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <Text className="text-fg-primary text-base font-extrabold ml-1">내 활동</Text>
          <View className="flex-1" />
          {total > 0 ? (
            <>
              <Pressable
                onPress={onExport}
                hitSlop={ICON_HIT_SLOP}
                className="p-3 active:opacity-60"
                accessibilityRole="button"
                accessibilityLabel="내보내기"
              >
                <Share2 size={20} color="#4E5968" strokeWidth={2.2} />
              </Pressable>
              <Pressable
                onPress={onClear}
                hitSlop={ICON_HIT_SLOP}
                className="p-3 active:opacity-60"
                accessibilityRole="button"
                accessibilityLabel="비우기"
              >
                <Trash2 size={20} color="#8B95A1" strokeWidth={2.2} />
              </Pressable>
            </>
          ) : null}
        </View>

        <ScrollView contentContainerClassName="pb-16" showsVerticalScrollIndicator={false}>
          {/* Title block */}
          <View className="px-5 pt-1 pb-2">
            <View className="flex-row items-center mb-2">
              <Activity size={12} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                자동 수련 로그북
              </Text>
            </View>
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8">
              내 활동
            </Text>
            <Text className="text-fg-secondary text-sm mt-1.5 leading-5">
              도구를 열 때마다 자동으로 분과·도구별 집계가 쌓입니다. 수동 입력 없음.
            </Text>
          </View>

          {total === 0 ? (
            <View className="mx-5 mt-8 bg-bg-secondary rounded-2xl p-8 items-center">
              <BarChart3 size={28} color="#8B95A1" strokeWidth={1.8} />
              <Text className="text-fg-secondary text-sm font-bold mt-3">아직 활동 기록이 없습니다</Text>
              <Text className="text-fg-tertiary text-2xs mt-2 text-center leading-5">
                분과·도구별 활동량 자동 집계입니다. 수동 입력 없이 점수·계산기·용량 참고
                도구 사용만으로 채워집니다.
              </Text>
              <Text className="text-fg-tertiary text-2xs mt-1.5 text-center leading-5">
                로테이션 평가·포트폴리오 정리 때 한눈에 활동 근거 자료가 됩니다.
              </Text>
            </View>
          ) : (
            <>
              {/* Total stat card */}
              <View className="mx-5 mt-3 bg-brand-500 rounded-2xl px-5 py-4">
                <Text className="text-brand-100 text-2xs font-bold tracking-wide uppercase">
                  총 활동
                </Text>
                <Text className="text-white text-4xl font-extrabold tabular-nums mt-1">
                  {total}
                  <Text className="text-brand-100 text-base font-bold"> 건</Text>
                </Text>
              </View>

              {/* 최근 7일 추세 */}
              <View className="mt-7 px-5">
                <View className="flex-row items-center mb-3">
                  <BarChart3 size={13} color="#10B981" strokeWidth={2.2} />
                  <View className="ml-1.5">
                    <Eyebrow color="#0F7575">최근 7일</Eyebrow>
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

              {/* 분과별 집계 */}
              <View className="mt-7 px-5">
                <View className="flex-row items-center mb-3">
                  <Layers size={13} color="#0F7575" strokeWidth={2.2} />
                  <View className="ml-1.5">
                    <Eyebrow color="#0F7575">분과별 집계</Eyebrow>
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
                              backgroundColor: '#0F7575',
                            }}
                          />
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>

              {/* 도구별 집계 (상위) */}
              <View className="mt-7 px-5">
                <View className="flex-row items-center mb-3">
                  <Activity size={13} color="#0F7575" strokeWidth={2.2} />
                  <View className="ml-1.5">
                    <Eyebrow color="#0F7575">도구별 집계</Eyebrow>
                  </View>
                </View>
                <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                  {byTool.map((tool, i) => (
                    <View
                      key={tool.toolCode}
                      className={`px-4 py-3.5 flex-row items-center justify-between ${
                        i !== byTool.length - 1 ? 'border-b border-bg-tertiary' : ''
                      }`}
                    >
                      <View className="flex-row items-center flex-1 mr-2">
                        <View
                          style={{
                            width: 22,
                            height: 22,
                            borderRadius: 6,
                            backgroundColor: '#E6F4F4',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginRight: 10,
                          }}
                        >
                          <Text className="text-brand-700 text-2xs font-extrabold tabular-nums">
                            {i + 1}
                          </Text>
                        </View>
                        <Text className="text-fg-primary text-sm font-bold flex-1" numberOfLines={1}>
                          {displayNameForCode(tool.toolCode)}
                        </Text>
                      </View>
                      <Text className="text-fg-secondary text-sm font-extrabold tabular-nums">
                        {tool.count}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* 내보내기 */}
              <View className="mt-7 px-5">
                <Pressable
                  onPress={onExport}
                  accessibilityRole="button"
                  accessibilityLabel="내보내기"
                  className="bg-brand-500 rounded-2xl py-4 flex-row items-center justify-center active:opacity-80"
                >
                  <Share2 size={16} color="#FFFFFF" strokeWidth={2.4} />
                  <Text className="text-white text-base font-extrabold ml-2">내보내기</Text>
                </Pressable>
              </View>

              {/* Disclaimer */}
              <View className="mt-6 mx-5 bg-bg-secondary rounded-2xl p-4">
                <Text className="text-fg-tertiary text-2xs leading-5">
                  본 집계는 앱 도구 사용 횟수의 참고용 요약입니다. 환자 정보·진단·계산 결과는
                  저장되지 않으며, 공식 수련 기록을 대체하지 않습니다.
                </Text>
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
