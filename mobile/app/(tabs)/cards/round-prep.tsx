/**
 * DR08 — 교수 라운드 프렙 스크린 (Professor Round Prep)
 *
 * 완전 오프라인 — bundled seed data 사용. 백엔드 호출 없음.
 * F250: 모든 임상 내용 정보형/명사형. 액션 동사 없음.
 * F120: 하단 면책 고정.
 */

import {
  BookOpen,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Clock,
  GraduationCap,
  Heart,
  RotateCcw,
  Square,
} from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import {
  ROUND_PREP_TEMPLATES,
  getTemplatesBySpecialty,
  type RoundPrepTemplate,
  type RoundPrepItem,
  type PrepCategory,
} from '@/data/roundPrep';
import { useRoundPrepStore } from '@/stores/roundPrep';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const SPECIALTY_FILTERS: { key: string; labelKo: string }[] = [
  { key: 'all', labelKo: '전체' },
  { key: 'im', labelKo: '내과' },
  { key: 'sx', labelKo: '외과' },
  { key: 'er', labelKo: '응급' },
  { key: 'peds', labelKo: '소아과' },
  { key: 'obgy', labelKo: '산부인과' },
  { key: 'psych', labelKo: '정신건강' },
  { key: 'neuro', labelKo: '신경과' },
  { key: 'ortho', labelKo: '정형외과' },
];

const CATEGORY_FILTERS: { key: PrepCategory | 'all'; labelKo: string }[] = [
  { key: 'all', labelKo: '전체' },
  { key: 'general', labelKo: '일반' },
  { key: 'post-op', labelKo: '수술 후' },
  { key: 'icu', labelKo: 'ICU' },
  { key: 'condition-specific', labelKo: '질환별' },
];

const PRIORITY_CONFIG: Record<
  RoundPrepItem['priority'],
  { dotColor: string; labelKo: string; order: number }
> = {
  essential: { dotColor: 'bg-danger-500', labelKo: '필수', order: 0 },
  recommended: { dotColor: 'bg-accent-500', labelKo: '권장', order: 1 },
  'nice-to-have': { dotColor: 'bg-fg-tertiary', labelKo: '참고', order: 2 },
};

const CATEGORY_BADGE: Record<PrepCategory, { bgClass: string; textClass: string; labelKo: string }> = {
  general: { bgClass: 'bg-accent-50', textClass: 'text-accent-700', labelKo: '일반' },
  'post-op': { bgClass: 'bg-orange-50', textClass: 'text-orange-700', labelKo: '수술 후' },
  icu: { bgClass: 'bg-danger-50', textClass: 'text-danger-700', labelKo: 'ICU' },
  'condition-specific': { bgClass: 'bg-purple-50', textClass: 'text-purple-700', labelKo: '질환별' },
};

const SPECIALTY_BADGE: Record<string, string> = {
  im: '내과',
  sx: '외과',
  er: '응급',
  peds: '소아과',
  obgy: '산부인과',
  psych: '정신건강',
  neuro: '신경과',
  ortho: '정형외과',
};

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

interface FilterPillProps {
  label: string;
  isActive: boolean;
  onPress: () => void;
}

function FilterPill({ label, isActive, onPress }: FilterPillProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: isActive }}
      accessibilityLabel={label}
      className={`px-3 py-1.5 rounded-full mr-2 ${
        isActive
          ? 'bg-accent-500'
          : 'bg-bg-secondary dark:bg-bg-d-tertiary border border-bg-tertiary dark:border-bg-d-tertiary'
      } active:opacity-80`}
    >
      <Text
        className={`text-xs font-semibold ${
          isActive ? 'text-white' : 'text-fg-secondary dark:text-fg-d-secondary'
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
}

interface ProgressBarProps {
  completed: number;
  total: number;
}

function ProgressBar({ completed, total }: ProgressBarProps) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  return (
    <View className="mt-2">
      <View className="flex-row items-center justify-between mb-1">
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">
          {completed}/{total} 항목
        </Text>
        <Text className="text-accent-600 text-2xs font-bold">{pct}%</Text>
      </View>
      <View className="h-1.5 bg-bg-secondary dark:bg-bg-d-tertiary rounded-full overflow-hidden">
        <View
          className="h-full bg-accent-500 rounded-full"
          style={{ width: `${pct}%` }}
        />
      </View>
    </View>
  );
}

interface PrepItemRowProps {
  item: RoundPrepItem;
  templateId: string;
  isCompleted: boolean;
  onToggle: () => void;
}

function PrepItemRow({ item, isCompleted, onToggle }: PrepItemRowProps) {
  const pConfig = PRIORITY_CONFIG[item.priority];
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isCompleted }}
      accessibilityLabel={item.text}
      className={`flex-row items-start py-2.5 px-4 active:bg-bg-secondary dark:active:bg-bg-d-elevated ${
        isCompleted ? 'opacity-60' : ''
      }`}
    >
      <View className="flex-row items-center mr-3 mt-0.5">
        {isCompleted ? (
          <CheckSquare size={18} color="#10B981" strokeWidth={2} />
        ) : (
          <Square size={18} color="#8B95A1" strokeWidth={2} />
        )}
      </View>
      <View className="flex-1">
        <Text
          className={`text-sm leading-5 ${
            isCompleted
              ? 'line-through text-fg-tertiary dark:text-fg-d-tertiary'
              : 'text-fg-primary dark:text-fg-d-primary'
          }`}
        >
          {item.text}
        </Text>
        <View className="flex-row items-center mt-1 gap-2 flex-wrap">
          <View className="flex-row items-center">
            <View className={`w-1.5 h-1.5 rounded-full ${pConfig.dotColor} mr-1`} />
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">
              {pConfig.labelKo}
            </Text>
          </View>
          {item.dataSource ? (
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">
              출처: {item.dataSource}
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

interface QuestionCardProps {
  questionKo: string;
  expectedTopics: string[];
  tipKo: string;
}

function QuestionCard({ questionKo, expectedTopics, tipKo }: QuestionCardProps) {
  const [expanded, setExpanded] = useState(false);
  return (
    <View className="mb-2 bg-bg-secondary dark:bg-bg-d-tertiary rounded-xl overflow-hidden">
      <Pressable
        onPress={() => setExpanded((v) => !v)}
        accessibilityRole="button"
        accessibilityLabel={questionKo}
        className="flex-row items-start px-4 py-3 active:opacity-80"
      >
        <BookOpen size={14} color="#8B95A1" strokeWidth={2} style={{ marginTop: 2 }} />
        <Text className="flex-1 text-sm text-fg-primary dark:text-fg-d-primary font-medium leading-5 mx-2">
          {questionKo}
        </Text>
        {expanded ? (
          <ChevronUp size={16} color="#8B95A1" strokeWidth={2} />
        ) : (
          <ChevronDown size={16} color="#8B95A1" strokeWidth={2} />
        )}
      </Pressable>
      {expanded ? (
        <View className="px-4 pb-3">
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs font-semibold mb-1.5">
            관련 주제
          </Text>
          <View className="flex-row flex-wrap gap-1 mb-2">
            {expectedTopics.map((topic) => (
              <View key={topic} className="bg-accent-50 dark:bg-accent-900/20 px-2 py-0.5 rounded-md">
                <Text className="text-accent-700 dark:text-accent-300 text-2xs">{topic}</Text>
              </View>
            ))}
          </View>
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs font-semibold mb-1">
            참고 사항
          </Text>
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs leading-4">
            {tipKo}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

interface TemplateCardProps {
  template: RoundPrepTemplate;
}

function TemplateCard({ template }: TemplateCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [questionsExpanded, setQuestionsExpanded] = useState(false);

  const toggleItem = useRoundPrepStore((s) => s.toggleItem);
  const isItemCompleted = useRoundPrepStore((s) => s.isItemCompleted);
  const getProgress = useRoundPrepStore((s) => s.getProgress);
  const addFavorite = useRoundPrepStore((s) => s.addFavorite);
  const removeFavorite = useRoundPrepStore((s) => s.removeFavorite);
  const isFavorite = useRoundPrepStore((s) => s.isFavorite);
  const resetTemplate = useRoundPrepStore((s) => s.resetTemplate);

  const progress = getProgress(template.id);
  const favorite = isFavorite(template.id);
  const catBadge = CATEGORY_BADGE[template.category];
  const specialtyLabel = SPECIALTY_BADGE[template.specialty] ?? template.specialty;

  const sortedItems = useMemo(
    () =>
      [...template.prepItems].sort(
        (a, b) => PRIORITY_CONFIG[a.priority].order - PRIORITY_CONFIG[b.priority].order,
      ),
    [template.prepItems],
  );

  const handleToggleFavorite = useCallback(() => {
    if (favorite) {
      removeFavorite(template.id);
    } else {
      addFavorite(template.id);
    }
  }, [favorite, template.id, addFavorite, removeFavorite]);

  const handleReset = useCallback(() => {
    resetTemplate(template.id);
  }, [template.id, resetTemplate]);

  return (
    <View className="mb-3 bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
      {/* Header row */}
      <Pressable
        onPress={() => setExpanded((v) => !v)}
        accessibilityRole="button"
        accessibilityLabel={`${template.titleKo} 템플릿 ${expanded ? '닫기' : '열기'}`}
        className="px-4 py-4 active:bg-bg-secondary dark:active:bg-bg-d-elevated"
      >
        <View className="flex-row items-start justify-between">
          <View className="flex-1 mr-3">
            <View className="flex-row items-center gap-2 mb-2 flex-wrap">
              <View className="bg-bg-secondary dark:bg-bg-d-tertiary px-2 py-0.5 rounded-md">
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-2xs font-bold">
                  {specialtyLabel}
                </Text>
              </View>
              <View className={`${catBadge.bgClass} px-2 py-0.5 rounded-md`}>
                <Text className={`${catBadge.textClass} text-2xs font-bold`}>
                  {catBadge.labelKo}
                </Text>
              </View>
              <View className="flex-row items-center ml-auto">
                <Clock size={11} color="#8B95A1" strokeWidth={2} />
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs ml-1">
                  약 {template.timeEstimateMin}분
                </Text>
              </View>
            </View>

            <Text className="text-fg-primary dark:text-fg-d-primary text-base font-bold leading-5">
              {template.titleKo}
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-0.5 leading-4">
              {template.descriptionKo}
            </Text>

            <ProgressBar completed={progress.completed} total={progress.total} />
          </View>

          {expanded ? (
            <ChevronUp size={18} color="#8B95A1" strokeWidth={2} />
          ) : (
            <ChevronDown size={18} color="#8B95A1" strokeWidth={2} />
          )}
        </View>
      </Pressable>

      {expanded ? (
        <View>
          {/* Prep items */}
          <View className="border-t border-bg-tertiary dark:border-bg-d-tertiary">
            <View className="px-4 pt-3 pb-1">
              <Eyebrow>준비 체크리스트</Eyebrow>
            </View>
            {sortedItems.map((item, idx) => (
              <View key={item.id}>
                <PrepItemRow
                  item={item}
                  templateId={template.id}
                  isCompleted={isItemCompleted(template.id, item.id)}
                  onToggle={() => toggleItem(template.id, item.id)}
                />
                {idx < sortedItems.length - 1 ? (
                  <View className="border-b border-bg-tertiary dark:border-bg-d-tertiary mx-4" />
                ) : null}
              </View>
            ))}
          </View>

          {/* Common questions collapsible */}
          <View className="border-t border-bg-tertiary dark:border-bg-d-tertiary px-4 pt-3 pb-2">
            <Pressable
              onPress={() => setQuestionsExpanded((v) => !v)}
              accessibilityRole="button"
              accessibilityLabel={`교수님 빈출 질문 ${questionsExpanded ? '닫기' : '열기'}`}
              className="flex-row items-center justify-between active:opacity-80"
            >
              <Eyebrow>교수님 빈출 질문</Eyebrow>
              <View className="flex-row items-center">
                <View className="bg-accent-50 dark:bg-accent-900/20 px-1.5 py-0.5 rounded-md mr-2">
                  <Text className="text-accent-700 dark:text-accent-300 text-2xs font-bold">
                    {template.commonQuestions.length}개
                  </Text>
                </View>
                {questionsExpanded ? (
                  <ChevronUp size={14} color="#8B95A1" strokeWidth={2} />
                ) : (
                  <ChevronDown size={14} color="#8B95A1" strokeWidth={2} />
                )}
              </View>
            </Pressable>

            {questionsExpanded ? (
              <View className="mt-3">
                {template.commonQuestions.map((q) => (
                  <QuestionCard
                    key={q.id}
                    questionKo={q.questionKo}
                    expectedTopics={q.expectedTopics}
                    tipKo={q.tipKo}
                  />
                ))}
              </View>
            ) : null}
          </View>

          {/* Action bar */}
          <View className="border-t border-bg-tertiary dark:border-bg-d-tertiary px-4 py-3 flex-row items-center justify-between">
            <Pressable
              onPress={handleReset}
              accessibilityRole="button"
              accessibilityLabel="체크리스트 초기화"
              className="flex-row items-center bg-bg-secondary dark:bg-bg-d-tertiary px-3 py-2 rounded-xl active:opacity-70"
            >
              <RotateCcw size={14} color="#8B95A1" strokeWidth={2} />
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs font-semibold ml-1.5">
                초기화
              </Text>
            </Pressable>

            <Pressable
              onPress={handleToggleFavorite}
              accessibilityRole="button"
              accessibilityLabel={favorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}
              className={`flex-row items-center px-3 py-2 rounded-xl active:opacity-70 ${
                favorite
                  ? 'bg-danger-50 dark:bg-danger-900/20'
                  : 'bg-bg-secondary dark:bg-bg-d-tertiary'
              }`}
            >
              <Heart
                size={14}
                color={favorite ? '#EF4444' : '#8B95A1'}
                fill={favorite ? '#EF4444' : 'none'}
                strokeWidth={2}
              />
              <Text
                className={`text-xs font-semibold ml-1.5 ${
                  favorite ? 'text-danger-500' : 'text-fg-secondary dark:text-fg-d-secondary'
                }`}
              >
                {favorite ? '즐겨찾기' : '즐겨찾기 추가'}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function RoundPrepScreen() {
  const router = useRouter();
  const [specialtyFilter, setSpecialtyFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<PrepCategory | 'all'>('all');

  const filteredTemplates = useMemo(() => {
    let result = getTemplatesBySpecialty(specialtyFilter);
    if (categoryFilter !== 'all') {
      result = result.filter((t) => t.category === categoryFilter);
    }
    return result;
  }, [specialtyFilter, categoryFilter]);

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
        <ScrollView contentContainerClassName="pb-28" showsVerticalScrollIndicator={false}>
          {/* Top bar */}
          <View className="flex-row items-center px-4 pt-3 pb-1">
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="뒤로 가기"
              className="w-9 h-9 rounded-full bg-bg-secondary dark:bg-bg-d-tertiary items-center justify-center mr-3 active:opacity-70"
            >
              <ChevronLeft size={20} color="#4E5968" strokeWidth={2.2} />
            </Pressable>
            <View className="flex-1">
              <Text className="text-fg-primary dark:text-fg-d-primary text-lg font-extrabold leading-6">
                교수 라운드 프렙
              </Text>
            </View>
            <View className="bg-accent-50 px-2.5 py-1 rounded-full">
              <Text className="text-accent-700 text-2xs font-extrabold">
                {ROUND_PREP_TEMPLATES.length}개 템플릿
              </Text>
            </View>
          </View>

          {/* Hero */}
          <View className="px-5 pt-2 pb-3">
            <View className="flex-row items-center gap-2 mb-1">
              <GraduationCap size={16} color="#10B981" strokeWidth={2} />
              <Eyebrow>회진 준비 참고 자료</Eyebrow>
            </View>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm leading-5">
              분과별 교수님 회진 준비 체크리스트와 빈출 질문 참고 자료입니다.
            </Text>
          </View>

          {/* Specialty filter pills */}
          <View className="px-5 pb-2">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              분과 선택
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-1 px-1">
              <View className="flex-row pb-1">
                {SPECIALTY_FILTERS.map((f) => (
                  <FilterPill
                    key={f.key}
                    label={f.labelKo}
                    isActive={specialtyFilter === f.key}
                    onPress={() => setSpecialtyFilter(f.key)}
                  />
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Category filter pills */}
          <View className="px-5 pb-3">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              카테고리
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-1 px-1">
              <View className="flex-row pb-1">
                {CATEGORY_FILTERS.map((f) => (
                  <FilterPill
                    key={f.key}
                    label={f.labelKo}
                    isActive={categoryFilter === f.key}
                    onPress={() => setCategoryFilter(f.key)}
                  />
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Empty state */}
          {filteredTemplates.length === 0 ? (
            <View className="items-center pt-12 px-8">
              <GraduationCap size={32} color="#8B95A1" strokeWidth={1.5} />
              <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold mt-4">
                해당 조건의 템플릿 없음
              </Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 text-center leading-5">
                다른 분과 또는 카테고리를 선택해보세요.
              </Text>
            </View>
          ) : null}

          {/* Template cards */}
          <View className="px-5">
            {filteredTemplates.map((template) => (
              <TemplateCard key={template.id} template={template} />
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Sticky disclaimer */}
      <DisclaimerFooter lang="ko" />
    </View>
  );
}
