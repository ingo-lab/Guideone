import { Stack, useRouter } from 'expo-router';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  GitCompareArrows,
  Star,
  Trash2,
} from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useBookmarksStore } from '@/stores/bookmarks';
import { useComparisonsStore } from '@/stores/comparisons';
import { buildCompareUrl } from '@/lib/compare/sameTopic';
import { ICON_HIT_SLOP } from '@/theme/spacing';
import { EmptyState } from '@/ui/atoms/EmptyState';

const REC_DOT: Record<string, string> = {
  'Class I': 'bg-rec-classI',
  'Class IIa': 'bg-rec-classIIa',
  'Class IIb': 'bg-rec-classIIb',
  'Class III': 'bg-rec-classIII',
};

type Tab = 'cards' | 'comparisons';

export default function BookmarksScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('cards');

  const items = useBookmarksStore((s) => s.list());
  const toggle = useBookmarksStore((s) => s.toggle);

  const comparisons = useComparisonsStore((s) => s.list());
  const removeComparison = useComparisonsStore((s) => s.remove);

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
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
          <Text className="text-fg-primary text-base font-extrabold ml-1">즐겨찾기</Text>
          <View className="flex-1" />
          {activeTab === 'cards' && items.length > 0 ? (
            <View className="bg-bg-secondary px-2.5 py-1 rounded-full mr-3">
              <Text className="text-fg-secondary text-2xs font-bold">{items.length}개</Text>
            </View>
          ) : null}
          {activeTab === 'comparisons' && comparisons.length > 0 ? (
            <View className="bg-bg-secondary px-2.5 py-1 rounded-full mr-3">
              <Text className="text-fg-secondary text-2xs font-bold">{comparisons.length}개</Text>
            </View>
          ) : null}
        </View>

        {/* Tab strip */}
        <View className="flex-row border-b border-bg-tertiary mx-5 mb-1">
          <Pressable
            onPress={() => setActiveTab('cards')}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'cards' }}
            accessibilityLabel="카드 즐겨찾기 탭"
            style={{
              flex: 1,
              paddingVertical: 10,
              alignItems: 'center',
              borderBottomWidth: activeTab === 'cards' ? 2 : 0,
              borderBottomColor: '#0F7575',
            }}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: activeTab === 'cards' ? '800' : '500',
                color: activeTab === 'cards' ? '#0F7575' : '#6B7280',
              }}
            >
              카드
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setActiveTab('comparisons')}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'comparisons' }}
            accessibilityLabel="비교 즐겨찾기 탭"
            style={{
              flex: 1,
              paddingVertical: 10,
              alignItems: 'center',
              flexDirection: 'row',
              justifyContent: 'center',
              gap: 6,
              borderBottomWidth: activeTab === 'comparisons' ? 2 : 0,
              borderBottomColor: '#0F7575',
            }}
          >
            <GitCompareArrows
              size={13}
              color={activeTab === 'comparisons' ? '#0F7575' : '#6B7280'}
              strokeWidth={2.4}
            />
            <Text
              style={{
                fontSize: 13,
                fontWeight: activeTab === 'comparisons' ? '800' : '500',
                color: activeTab === 'comparisons' ? '#0F7575' : '#6B7280',
              }}
            >
              비교
              {comparisons.length > 0 ? ` (${comparisons.length})` : ''}
            </Text>
          </Pressable>
        </View>

        {/* Cards tab */}
        {activeTab === 'cards' ? (
          <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
            {items.length === 0 ? (
              <EmptyState
                icon={Star}
                title="아직 즐겨찾기가 없어요"
                body="가이드라인 상세에서 ☆ 를 눌러 추가하면 여기서 빠르게 다시 볼 수 있어요."
                ctaLabel="가이드라인 보러가기"
                onCta={() => router.replace('/(tabs)/guidelines' as never)}
              />
            ) : (
              <View className="px-5 pt-2">
                <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                  {items.map((item, i) => {
                    const dot = item.recommendation ? REC_DOT[item.recommendation] : 'bg-fg-tertiary';
                    return (
                      <Pressable
                        key={item.cardId}
                        onPress={() => router.push(`/(tabs)/cards/${item.cardId}`)}
                        className={`px-4 py-3.5 flex-row items-center active:bg-bg-secondary ${
                          i < items.length - 1 ? 'border-b border-bg-tertiary' : ''
                        }`}
                      >
                        <View className={`w-2 h-2 rounded-full ${dot} mt-1.5 mr-3`} />
                        <View className="flex-1 mr-2">
                          <Text className="text-fg-primary text-base font-semibold" numberOfLines={1}>
                            {item.titleKo}
                          </Text>
                          <Text className="text-fg-tertiary text-xs mt-0.5" numberOfLines={1}>
                            {item.guidelineTitleKo}
                            {item.recommendation ? ` · ${item.recommendation}` : ''}
                          </Text>
                        </View>
                        <Pressable
                          onPress={(e) => {
                            e.stopPropagation();
                            toggle({
                              cardId: item.cardId,
                              titleKo: item.titleKo,
                              guidelineTitleKo: item.guidelineTitleKo,
                              societyCode: item.societyCode,
                              recommendation: item.recommendation,
                              reviewedAt: item.reviewedAt,
                            });
                          }}
                          className="p-2 mr-1 active:opacity-60"
                        >
                          <Bookmark size={18} color="#10B981" strokeWidth={2} fill="#10B981" />
                        </Pressable>
                        <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}
          </ScrollView>
        ) : null}

        {/* Comparisons tab */}
        {activeTab === 'comparisons' ? (
          <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
            {comparisons.length === 0 ? (
              <EmptyState
                icon={GitCompareArrows}
                title="저장된 비교가 없어요"
                body="가이드라인 상세에서 '다른 학회와 비교'를 눌러 비교 후 저장하면 여기서 빠르게 다시 볼 수 있어요."
                ctaLabel="가이드라인 보러가기"
                onCta={() => router.replace('/(tabs)/guidelines' as never)}
              />
            ) : (
              <View className="px-5 pt-2">
                <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                  {comparisons.map((comp, i) => (
                    <Pressable
                      key={comp.key}
                      onPress={() => router.push(buildCompareUrl(comp.ids) as never)}
                      accessibilityRole="link"
                      accessibilityLabel={`비교 열기: ${comp.titles.join(' vs ')}`}
                      className={`px-4 py-3.5 flex-row items-center active:bg-bg-secondary ${
                        i < comparisons.length - 1 ? 'border-b border-bg-tertiary' : ''
                      }`}
                    >
                      <View
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 18,
                          backgroundColor: '#E6F4F4',
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginRight: 12,
                          flexShrink: 0,
                        }}
                      >
                        <GitCompareArrows size={16} color="#0F7575" strokeWidth={2.4} />
                      </View>
                      <View className="flex-1 mr-2">
                        <Text className="text-fg-primary text-sm font-semibold" numberOfLines={1}>
                          {comp.titles.join(' vs ')}
                        </Text>
                        <Text className="text-fg-tertiary text-xs mt-0.5">
                          {comp.ids.length}개 가이드라인 비교 · {new Date(comp.savedAt).toLocaleDateString('ko-KR')}
                        </Text>
                      </View>
                      <Pressable
                        onPress={(e) => {
                          e.stopPropagation();
                          removeComparison(comp.key);
                        }}
                        accessibilityRole="button"
                        accessibilityLabel="비교 삭제"
                        className="p-2 mr-1 active:opacity-60"
                      >
                        <Trash2 size={16} color="#EF4444" strokeWidth={2.2} />
                      </Pressable>
                      <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
                    </Pressable>
                  ))}
                </View>
              </View>
            )}
          </ScrollView>
        ) : null}

      </SafeAreaView>

      <View className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-bg-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}
