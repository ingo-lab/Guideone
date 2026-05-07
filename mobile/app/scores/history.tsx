import { Stack, useRouter } from 'expo-router';
import { Activity, ChevronLeft, Clock, HeartPulse, Trash2, Wind } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { ScoreCalcRecord } from '@/stores/scoreHistory';
import { useScoreHistoryStore } from '@/stores/scoreHistory';
import { ICON_HIT_SLOP } from '@/theme/spacing';
import { EmptyState } from '@/ui/atoms/EmptyState';

// Category filters — '전체' plus the known categoryKo values
type FilterTab = '전체' | '심혈관' | '호흡·중환자' | '신경';

const FILTER_TABS: FilterTab[] = ['전체', '심혈관', '호흡·중환자', '신경'];

const CATEGORY_ICON: Record<string, React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>> = {
  심혈관: HeartPulse,
  '호흡·중환자': Wind,
  신경: Activity,
};

function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60_000);

  if (diffMins < 1) return '방금 전';
  if (diffMins < 60) return `${diffMins}분 전`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}시간 전`;

  return d.toLocaleDateString('ko-KR', {
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ScoreHistoryScreen() {
  const router = useRouter();
  const records = useScoreHistoryStore((s) => s.records);
  const removeRecord = useScoreHistoryStore((s) => s.removeRecord);
  const clearHistory = useScoreHistoryStore((s) => s.clearHistory);

  const [activeFilter, setActiveFilter] = useState<FilterTab>('전체');

  const filtered: ScoreCalcRecord[] =
    activeFilter === '전체' ? records : records.filter((r) => r.categoryKo === activeFilter);

  function handleClearAll() {
    Alert.alert(
      '전체 삭제',
      '계산 기록을 모두 삭제할까요? 되돌릴 수 없습니다.',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '전체 삭제',
          style: 'destructive',
          onPress: clearHistory,
        },
      ],
    );
  }

  function handleDeleteRecord(id: string) {
    Alert.alert(
      '기록 삭제',
      '이 계산 기록을 삭제할까요?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '삭제',
          style: 'destructive',
          onPress: () => removeRecord(id),
        },
      ],
    );
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">

        {/* Header */}
        <View className="flex-row items-center px-2 pt-1 pb-3">
          <Pressable
            onPress={() => router.back()}
            hitSlop={ICON_HIT_SLOP}
            accessibilityRole="button"
            accessibilityLabel="뒤로"
            className="p-3 active:opacity-60"
          >
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <Text className="text-fg-primary text-base font-extrabold ml-1">계산 기록</Text>
          <View className="flex-1" />
          {records.length > 0 ? (
            <>
              <View className="bg-bg-secondary px-2.5 py-1 rounded-full mr-2">
                <Text className="text-fg-secondary text-2xs font-bold">{records.length}개</Text>
              </View>
              <Pressable
                onPress={handleClearAll}
                hitSlop={ICON_HIT_SLOP}
                accessibilityRole="button"
                accessibilityLabel="계산 기록 전체 삭제"
                className="p-3 active:opacity-60"
              >
                <Trash2 size={18} color="#EF4444" strokeWidth={2.2} />
              </Pressable>
            </>
          ) : null}
        </View>

        {/* Filter tabs */}
        <View className="flex-row border-b border-bg-tertiary mx-5 mb-1">
          {FILTER_TABS.map((tab) => {
            const active = activeFilter === tab;
            return (
              <Pressable
                key={tab}
                onPress={() => setActiveFilter(tab)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`${tab} 필터`}
                style={{
                  paddingVertical: 10,
                  paddingHorizontal: 10,
                  alignItems: 'center',
                  borderBottomWidth: active ? 2 : 0,
                  borderBottomColor: '#0F7575',
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: active ? '800' : '500',
                    color: active ? '#0F7575' : '#6B7280',
                  }}
                >
                  {tab}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Record list */}
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          {filtered.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="기록이 없어요"
              body={
                activeFilter === '전체'
                  ? '계산기에서 결과 카드의 저장 버튼을 누르면 여기에 기록됩니다.'
                  : `${activeFilter} 카테고리 기록이 없어요.`
              }
              ctaLabel="점수 계산기로 이동"
              onCta={() => router.back()}
            />
          ) : (
            <View className="px-5 pt-2">
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                {filtered.map((record, i) => {
                  const CategoryIcon = CATEGORY_ICON[record.categoryKo];
                  const isLast = i === filtered.length - 1;
                  return (
                    <View
                      key={record.id}
                      className={`px-4 py-3.5 flex-row items-start ${!isLast ? 'border-b border-bg-tertiary' : ''}`}
                    >
                      {/* Color dot indicating severity */}
                      <View
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: 5,
                          backgroundColor: record.tierColorHex,
                          marginTop: 5,
                          marginRight: 12,
                          flexShrink: 0,
                        }}
                      />

                      {/* Main content */}
                      <View className="flex-1 mr-2">
                        {/* Score name + category badge */}
                        <View className="flex-row items-center gap-2 mb-0.5 flex-wrap">
                          <Text className="text-fg-primary text-base font-semibold" numberOfLines={1}>
                            {record.scoreNameKo}
                          </Text>
                          {CategoryIcon ? (
                            <View className="flex-row items-center bg-bg-secondary px-1.5 py-0.5 rounded-md">
                              <CategoryIcon size={10} color="#8B95A1" strokeWidth={2.2} />
                              <Text className="text-fg-tertiary text-2xs ml-1 font-bold">
                                {record.categoryKo}
                              </Text>
                            </View>
                          ) : null}
                        </View>

                        {/* Score + tier label */}
                        <View className="flex-row items-center mt-0.5">
                          <Text
                            className="font-extrabold tabular-nums text-sm"
                            style={{ color: record.tierColorHex }}
                          >
                            {record.totalScore}점
                          </Text>
                          <Text className="text-fg-tertiary text-xs mx-1.5">·</Text>
                          <Text
                            className="text-xs font-bold"
                            style={{ color: record.tierColorHex }}
                          >
                            {record.tierLabelKo}
                          </Text>
                        </View>

                        {/* Timestamp */}
                        <Text className="text-fg-tertiary text-xs mt-1">
                          {formatTimestamp(record.calculatedAt)}
                        </Text>

                        {/* Optional note */}
                        {record.note ? (
                          <Text
                            className="text-fg-secondary text-xs mt-1.5 leading-4 italic"
                            numberOfLines={2}
                          >
                            메모: {record.note}
                          </Text>
                        ) : null}
                      </View>

                      {/* Delete button */}
                      <Pressable
                        onPress={() => handleDeleteRecord(record.id)}
                        hitSlop={ICON_HIT_SLOP}
                        accessibilityRole="button"
                        accessibilityLabel={`${record.scoreNameKo} 기록 삭제`}
                        className="p-1 active:opacity-60"
                      >
                        <Trash2 size={15} color="#C2C9D6" strokeWidth={2.2} />
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </View>
          )}
        </ScrollView>

      </SafeAreaView>

      {/* Disclaimer bar */}
      <View className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-bg-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}
