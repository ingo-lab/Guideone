/**
 * MS02 — 의무기록 작성 가이드 스크린 (Medical Record Writing Guide)
 *
 * 대상: 임상실습 본과 3·4학년 — 매일 의무기록을 작성하지만 형식을 정식으로
 * 배우지 못한 학생. 주석 템플릿 5종 + 의학 약어 사전 40종 제공.
 *
 * 완전 오프라인 — bundled seed data 사용. 백엔드 호출 없음.
 * F250: 모든 내용은 기록의 "형식" 설명. 액션 동사 (처방/투여/권고/시행/처치) 없음.
 * F120: DisclaimerFooter 하단 고정.
 * PHI 없음 — 예시는 가상·비식별 ("김OO", "환자 A").
 */

import {
  AlertTriangle,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Search,
  Star,
  X,
} from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { useSettingsStore } from '@/stores/settings';
import {
  MEDICAL_ABBREVIATIONS,
  RECORD_TEMPLATES,
  searchAbbreviations,
  type MedicalAbbreviation,
  type RecordTemplate,
  type RecordType,
} from '@/data/medicalRecords';
import { useMedicalRecordsStore } from '@/stores/medicalRecords';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

type MainTab = 'templates' | 'abbrevs';

const TYPE_FILTERS: { key: RecordType | 'all'; labelKo: string }[] = [
  { key: 'all', labelKo: '전체' },
  { key: 'soap', labelKo: 'SOAP' },
  { key: 'hp', labelKo: 'H&P' },
  { key: 'progress', labelKo: '경과기록' },
  { key: 'admission', labelKo: '입원기록' },
  { key: 'discharge', labelKo: '퇴원요약' },
];

type AbbrevCategory = MedicalAbbreviation['category'];

const CATEGORY_FILTERS: { key: AbbrevCategory | 'all'; labelKo: string }[] = [
  { key: 'all', labelKo: '전체' },
  { key: 'general', labelKo: '일반' },
  { key: 'exam', labelKo: '진찰' },
  { key: 'lab', labelKo: '검사' },
  { key: 'plan', labelKo: '계획' },
  { key: 'time', labelKo: '시간' },
];

// ---------------------------------------------------------------------------
// Template card sub-component
// ---------------------------------------------------------------------------

interface TemplateCardProps {
  template: RecordTemplate;
  isExpanded: boolean;
  isFavorite: boolean;
  onToggle: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

function TemplateCard({
  template,
  isExpanded,
  isFavorite,
  onToggle,
  onToggleFavorite,
}: TemplateCardProps) {
  return (
    <View className="bg-white dark:bg-bg-d-secondary border border-border-default dark:border-bg-d-tertiary rounded-2xl mb-3 overflow-hidden shadow-sm">
      {/* Header — tap to expand */}
      <Pressable
        onPress={() => onToggle(template.id)}
        accessibilityRole="button"
        accessibilityLabel={`${template.titleKo}. ${isExpanded ? '접기' : '펼치기'}`}
        className="px-4 py-3.5 flex-row items-start active:bg-bg-secondary dark:active:bg-bg-d-tertiary"
      >
        <View className="flex-1 mr-2">
          <Text className="text-fg-primary dark:text-fg-d-primary text-base font-bold leading-5">
            {template.titleKo}
          </Text>
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-1 leading-4">
            {template.whenToUseKo}
          </Text>
        </View>

        {/* Favorite star */}
        <Pressable
          onPress={() => onToggleFavorite(template.id)}
          accessibilityRole="button"
          accessibilityLabel={isFavorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}
          accessibilityState={{ selected: isFavorite }}
          hitSlop={8}
          className="mr-1 mt-0.5"
        >
          <Star
            size={18}
            color={isFavorite ? '#F59E0B' : '#8B95A1'}
            fill={isFavorite ? '#F59E0B' : 'transparent'}
            strokeWidth={2}
          />
        </Pressable>

        <View className="mt-0.5">
          {isExpanded ? (
            <ChevronUp size={18} color="#8B95A1" strokeWidth={2} />
          ) : (
            <ChevronDown size={18} color="#8B95A1" strokeWidth={2} />
          )}
        </View>
      </Pressable>

      {/* Expanded content */}
      {isExpanded ? (
        <View className="border-t border-border-default dark:border-bg-d-tertiary px-4 pt-3 pb-4">
          {template.sections.map((section) => (
            <View key={section.id} className="mb-4">
              {/* Section label */}
              <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-extrabold leading-5">
                {section.labelKo}
              </Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-1 leading-4">
                {section.descriptionKo}
              </Text>

              {/* Example block (monospace-style on muted surface) */}
              <View className="bg-bg-secondary dark:bg-bg-d-tertiary rounded-lg px-3 py-2.5 mt-2">
                <Eyebrow>가상 예시</Eyebrow>
                <Text className="text-fg-primary dark:text-fg-d-primary text-xs mt-1 leading-5 font-mono">
                  {section.exampleKo}
                </Text>
              </View>

              {/* Tips */}
              <View className="mt-2">
                {section.tipsKo.map((tip, i) => (
                  <View key={i} className="flex-row items-start mt-1">
                    <Text className="text-accent-500 text-xs font-bold mr-1.5 mt-0.5">
                      •
                    </Text>
                    <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs flex-1 leading-4">
                      {tip}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ))}

          {/* Common mistakes */}
          <View className="bg-accent-50 dark:bg-bg-d-tertiary rounded-lg px-3 py-3 mt-1">
            <View className="flex-row items-center mb-2">
              <AlertTriangle size={13} color="#D97706" strokeWidth={2} />
              <Text className="text-fg-primary dark:text-fg-d-primary text-xs font-extrabold ml-1.5">
                흔한 실수
              </Text>
            </View>
            {template.commonMistakesKo.map((mistake, i) => (
              <View key={i} className="flex-row items-start mt-1">
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mr-1.5 mt-0.5">
                  {i + 1}.
                </Text>
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs flex-1 leading-4">
                  {mistake}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Abbreviation row sub-component
// ---------------------------------------------------------------------------

interface AbbrevRowProps {
  item: MedicalAbbreviation;
  isFavorite: boolean;
  isLast: boolean;
  onToggleFavorite: (abbr: string) => void;
}

function AbbrevRow({ item, isFavorite, isLast, onToggleFavorite }: AbbrevRowProps) {
  return (
    <View
      className={`px-4 py-3 flex-row items-center ${
        !isLast ? 'border-b border-border-default dark:border-bg-d-tertiary' : ''
      }`}
    >
      <View className="flex-1 mr-2">
        <View className="flex-row items-center flex-wrap gap-x-2">
          <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-extrabold font-mono">
            {item.abbr}
          </Text>
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs">
            {item.fullForm}
          </Text>
        </View>
        <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-0.5 leading-4">
          {item.meaningKo}
        </Text>
      </View>

      <Pressable
        onPress={() => onToggleFavorite(item.abbr)}
        accessibilityRole="button"
        accessibilityLabel={`${item.abbr} ${isFavorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}`}
        accessibilityState={{ selected: isFavorite }}
        hitSlop={8}
      >
        <Star
          size={16}
          color={isFavorite ? '#F59E0B' : '#8B95A1'}
          fill={isFavorite ? '#F59E0B' : 'transparent'}
          strokeWidth={2}
        />
      </Pressable>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Pill component
// ---------------------------------------------------------------------------

interface FilterPillProps {
  labelKo: string;
  isActive: boolean;
  onPress: () => void;
}

function FilterPill({ labelKo, isActive, onPress }: FilterPillProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${labelKo} 필터`}
      accessibilityState={{ selected: isActive }}
      className={`px-3.5 py-1.5 rounded-full border ${
        isActive
          ? 'bg-accent-500 border-accent-500'
          : 'bg-white dark:bg-bg-d-secondary border-border-default dark:border-bg-d-tertiary'
      }`}
    >
      <Text
        className={`text-xs font-bold ${
          isActive ? 'text-white' : 'text-fg-secondary dark:text-fg-d-secondary'
        }`}
      >
        {labelKo}
      </Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function MedicalRecordsScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);

  const [mainTab, setMainTab] = useState<MainTab>('templates');

  // Templates tab state
  const [typeFilter, setTypeFilter] = useState<RecordType | 'all'>('all');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  // Abbreviations tab state
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<AbbrevCategory | 'all'>('all');

  // Store — favorites
  const favoriteTemplates = useMedicalRecordsStore((s) => s.favoriteTemplates);
  const favoriteAbbrevs = useMedicalRecordsStore((s) => s.favoriteAbbrevs);
  const addFavoriteTemplate = useMedicalRecordsStore((s) => s.addFavoriteTemplate);
  const removeFavoriteTemplate = useMedicalRecordsStore((s) => s.removeFavoriteTemplate);
  const toggleAbbrevFavorite = useMedicalRecordsStore((s) => s.toggleAbbrevFavorite);

  const filteredTemplates = useMemo(() => {
    if (typeFilter === 'all') return RECORD_TEMPLATES;
    return RECORD_TEMPLATES.filter((t) => t.type === typeFilter);
  }, [typeFilter]);

  const filteredAbbrevs = useMemo(() => {
    let result = searchAbbreviations(query);
    if (categoryFilter !== 'all') {
      result = result.filter((a) => a.category === categoryFilter);
    }
    return result;
  }, [query, categoryFilter]);

  const toggleExpand = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleToggleTemplateFavorite = useCallback(
    (id: string) => {
      if (favoriteTemplates.includes(id)) {
        removeFavoriteTemplate(id);
      } else {
        addFavoriteTemplate(id);
      }
    },
    [favoriteTemplates, addFavoriteTemplate, removeFavoriteTemplate],
  );

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
        <ScrollView
          contentContainerClassName="pb-28"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View className="px-5 pt-4 pb-1">
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="뒤로 가기"
              className="flex-row items-center mb-3.5 gap-1"
            >
              <ChevronLeft size={18} color="#8B95A1" strokeWidth={2.2} />
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm font-semibold">
                카드 목록
              </Text>
            </Pressable>

            <Eyebrow>임상실습 가이드</Eyebrow>
            <Text
              className="text-fg-primary dark:text-fg-d-primary text-3xl font-extrabold tracking-tight mt-1 leading-9"
              accessibilityRole="header"
            >
              의무기록 작성 가이드
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-1.5 leading-5">
              {RECORD_TEMPLATES.length}개 템플릿 · 약어 {MEDICAL_ABBREVIATIONS.length}개
            </Text>
          </View>

          {/* Main tab toggle */}
          <View className="px-5 pt-3">
            <View className="flex-row bg-bg-secondary dark:bg-bg-d-tertiary rounded-xl p-1">
              {(
                [
                  { key: 'templates', labelKo: '기록 템플릿' },
                  { key: 'abbrevs', labelKo: '약어 사전' },
                ] as { key: MainTab; labelKo: string }[]
              ).map((tab) => {
                const isActive = mainTab === tab.key;
                return (
                  <Pressable
                    key={tab.key}
                    onPress={() => setMainTab(tab.key)}
                    accessibilityRole="tab"
                    accessibilityLabel={tab.labelKo}
                    accessibilityState={{ selected: isActive }}
                    className={`flex-1 py-2 rounded-lg items-center ${
                      isActive ? 'bg-white dark:bg-bg-d-secondary shadow-sm' : ''
                    }`}
                  >
                    <Text
                      className={`text-sm font-bold ${
                        isActive
                          ? 'text-fg-primary dark:text-fg-d-primary'
                          : 'text-fg-secondary dark:text-fg-d-secondary'
                      }`}
                    >
                      {tab.labelKo}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* ── Templates tab ─────────────────────────────────────────────── */}
          {mainTab === 'templates' ? (
            <>
              {/* Type filter pills */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerClassName="px-5 pt-3 pb-1 gap-2"
              >
                {TYPE_FILTERS.map((f) => (
                  <FilterPill
                    key={f.key}
                    labelKo={f.labelKo}
                    isActive={typeFilter === f.key}
                    onPress={() => setTypeFilter(f.key)}
                  />
                ))}
              </ScrollView>

              {/* Template cards */}
              <View className="px-4 pt-3">
                {filteredTemplates.map((template) => (
                  <TemplateCard
                    key={template.id}
                    template={template}
                    isExpanded={expandedIds.has(template.id)}
                    isFavorite={favoriteTemplates.includes(template.id)}
                    onToggle={toggleExpand}
                    onToggleFavorite={handleToggleTemplateFavorite}
                  />
                ))}
              </View>
            </>
          ) : null}

          {/* ── Abbreviations tab ─────────────────────────────────────────── */}
          {mainTab === 'abbrevs' ? (
            <>
              {/* Search bar */}
              <View className="mx-5 mt-3 flex-row items-center bg-white dark:bg-bg-d-secondary border border-border-default dark:border-bg-d-tertiary rounded-xl px-3 py-2 gap-2">
                <Search size={16} color="#8B95A1" strokeWidth={2} />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="약어 또는 의미 검색..."
                  placeholderTextColor={fg.tertiary}
                  className="flex-1 text-fg-primary dark:text-fg-d-primary text-sm py-0"
                  accessibilityLabel="약어 검색"
                  returnKeyType="search"
                />
                {query.length > 0 ? (
                  <Pressable
                    onPress={() => setQuery('')}
                    accessibilityRole="button"
                    accessibilityLabel="검색 초기화"
                    hitSlop={8}
                  >
                    <X size={14} color="#8B95A1" strokeWidth={2} />
                  </Pressable>
                ) : null}
              </View>

              {/* Category filter pills */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerClassName="px-5 pt-3 pb-1 gap-2"
              >
                {CATEGORY_FILTERS.map((f) => (
                  <FilterPill
                    key={f.key}
                    labelKo={f.labelKo}
                    isActive={categoryFilter === f.key}
                    onPress={() => setCategoryFilter(f.key)}
                  />
                ))}
              </ScrollView>

              {/* Result count */}
              <View className="px-5 pt-2 pb-1">
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-semibold">
                  {filteredAbbrevs.length}개 결과
                </Text>
              </View>

              {/* Abbreviation list */}
              <View className="px-4 pt-1">
                {filteredAbbrevs.length === 0 ? (
                  <View className="items-center pt-12">
                    <Text className="text-fg-primary dark:text-fg-d-primary text-base font-bold">
                      검색 결과 없음
                    </Text>
                    <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2">
                      다른 검색어나 카테고리를 선택해보세요.
                    </Text>
                  </View>
                ) : (
                  <View className="bg-white dark:bg-bg-d-secondary border border-border-default dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                    {filteredAbbrevs.map((item, i) => (
                      <AbbrevRow
                        key={item.abbr}
                        item={item}
                        isFavorite={favoriteAbbrevs.includes(item.abbr)}
                        isLast={i === filteredAbbrevs.length - 1}
                        onToggleFavorite={toggleAbbrevFavorite}
                      />
                    ))}
                  </View>
                )}
              </View>
            </>
          ) : null}
        </ScrollView>
      </SafeAreaView>

      <DisclaimerFooter lang={lang === 'en' ? 'en' : 'ko'} />
    </View>
  );
}
