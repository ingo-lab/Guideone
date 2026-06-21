/**
 * MS01 — 신체 진찰 가이드 스크린 (Physical Examination Guide)
 *
 * 본과 3학년 임상 실습 시작 학생용 — 계통별 진찰 단계 체크리스트 + 참고 정상 소견.
 *
 * 완전 오프라인 — bundled seed data 사용. 백엔드 호출 없음.
 * F250: 모든 임상 내용 정보형/명사형. 액션 동사 (처방/투여/시행/권고/처치) 없음.
 * F120: DisclaimerFooter 하단 고정.
 */

import {
  AlertTriangle,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Clock,
  Heart,
  Lightbulb,
  RotateCcw,
  Search,
  Square,
  Stethoscope,
  X,
} from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import {
  PHYSICAL_EXAM_GUIDES,
  EXAM_SYSTEM_ORDER,
  EXAM_SYSTEM_META,
  EXAM_TECHNIQUE_META,
  getGuidesBySystem,
  searchGuides,
  type ExamGuide,
  type ExamStep,
  type ExamSystem,
  type ExamTechnique,
} from '@/data/physicalExam';
import { usePhysicalExamStore } from '@/stores/physicalExam';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

type SystemFilter = 'all' | ExamSystem;

const SYSTEM_FILTERS: { key: SystemFilter; labelKo: string }[] = [
  { key: 'all', labelKo: '전체' },
  ...EXAM_SYSTEM_ORDER.map((s) => ({ key: s as SystemFilter, labelKo: EXAM_SYSTEM_META[s].labelKo })),
];

/** 단계 표시 순서 — 진찰 술기 순서. */
const TECHNIQUE_ORDER: ExamTechnique[] = [
  'inspection',
  'palpation',
  'percussion',
  'auscultation',
  'special',
];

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
      accessibilityLabel={`${label} 필터`}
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
  checked: number;
  total: number;
}

function ProgressBar({ checked, total }: ProgressBarProps) {
  const pct = total > 0 ? Math.round((checked / total) * 100) : 0;
  return (
    <View className="mt-2">
      <View className="flex-row items-center justify-between mb-1">
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">
          {checked}/{total} 항목
        </Text>
        <Text className="text-accent-600 text-2xs font-bold">{pct}%</Text>
      </View>
      <View className="h-1.5 bg-bg-secondary dark:bg-bg-d-tertiary rounded-full overflow-hidden">
        <View className="h-full bg-accent-500 rounded-full" style={{ width: `${pct}%` }} />
      </View>
    </View>
  );
}

interface StepRowProps {
  step: ExamStep;
  isChecked: boolean;
  onToggle: () => void;
}

function StepRow({ step, isChecked, onToggle }: StepRowProps) {
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isChecked }}
      accessibilityLabel={step.stepKo}
      className={`flex-row items-start py-2.5 px-4 active:bg-bg-secondary dark:active:bg-bg-d-elevated ${
        isChecked ? 'opacity-60' : ''
      }`}
    >
      <View className="mr-3 mt-0.5">
        {isChecked ? (
          <CheckSquare size={18} color="#10B981" strokeWidth={2} />
        ) : (
          <Square size={18} color="#8B95A1" strokeWidth={2} />
        )}
      </View>
      <View className="flex-1">
        <Text
          className={`text-sm leading-5 ${
            isChecked
              ? 'line-through text-fg-tertiary dark:text-fg-d-tertiary'
              : 'text-fg-primary dark:text-fg-d-primary'
          }`}
        >
          {step.stepKo}
        </Text>
        {step.normalFindingKo ? (
          <View className="flex-row items-start mt-1.5 bg-accent-50 dark:bg-accent-900/20 px-2.5 py-1.5 rounded-lg">
            <Text className="text-accent-700 dark:text-accent-300 text-2xs font-bold mr-1.5">
              참고 소견
            </Text>
            <Text className="flex-1 text-accent-700 dark:text-accent-300 text-2xs leading-4">
              {step.normalFindingKo}
            </Text>
          </View>
        ) : null}
        {step.pearlKo ? (
          <View className="flex-row items-start mt-1.5">
            <Lightbulb size={11} color="#8B95A1" strokeWidth={2} style={{ marginTop: 1 }} />
            <Text className="flex-1 text-fg-tertiary dark:text-fg-d-tertiary text-2xs leading-4 ml-1.5">
              {step.pearlKo}
            </Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

interface TechniqueGroupProps {
  technique: ExamTechnique;
  steps: ExamStep[];
  guideId: string;
}

function TechniqueGroup({ technique, steps, guideId }: TechniqueGroupProps) {
  const toggleStep = usePhysicalExamStore((s) => s.toggleStep);
  const isStepChecked = usePhysicalExamStore((s) => s.isStepChecked);

  if (steps.length === 0) return null;

  return (
    <View className="mt-2">
      {/* Technique chip */}
      <View className="px-4 pb-1 flex-row items-center">
        <View className="bg-bg-secondary dark:bg-bg-d-tertiary px-2.5 py-1 rounded-full">
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-2xs font-extrabold tracking-wide">
            {EXAM_TECHNIQUE_META[technique].labelKo}
          </Text>
        </View>
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs ml-2 tabular-nums">
          {steps.length}항목
        </Text>
      </View>
      {steps.map((step, idx) => (
        <View key={step.id}>
          <StepRow
            step={step}
            isChecked={isStepChecked(guideId, step.id)}
            onToggle={() => toggleStep(guideId, step.id)}
          />
          {idx < steps.length - 1 ? (
            <View className="border-b border-bg-tertiary dark:border-bg-d-tertiary mx-4" />
          ) : null}
        </View>
      ))}
    </View>
  );
}

interface GuideCardProps {
  guide: ExamGuide;
}

function GuideCard({ guide }: GuideCardProps) {
  const [expanded, setExpanded] = useState(false);

  const getProgress = usePhysicalExamStore((s) => s.getProgress);
  const resetGuide = usePhysicalExamStore((s) => s.resetGuide);
  const addFavorite = usePhysicalExamStore((s) => s.addFavorite);
  const removeFavorite = usePhysicalExamStore((s) => s.removeFavorite);
  const isFavorite = usePhysicalExamStore((s) => s.isFavorite);
  // Subscribe to checkedSteps so progress bar re-renders on toggle.
  const checkedSteps = usePhysicalExamStore((s) => s.checkedSteps);

  const progress = useMemo(
    () => getProgress(guide.id),
    [getProgress, guide.id, checkedSteps],
  );
  const favorite = isFavorite(guide.id);

  // Group steps by technique in display order.
  const grouped = useMemo(() => {
    return TECHNIQUE_ORDER.map((technique) => ({
      technique,
      steps: guide.steps.filter((s) => s.technique === technique),
    })).filter((g) => g.steps.length > 0);
  }, [guide.steps]);

  const handleToggleFavorite = useCallback(() => {
    if (favorite) {
      removeFavorite(guide.id);
    } else {
      addFavorite(guide.id);
    }
  }, [favorite, guide.id, addFavorite, removeFavorite]);

  const handleReset = useCallback(() => {
    resetGuide(guide.id);
  }, [guide.id, resetGuide]);

  return (
    <View className="mb-3 bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
      {/* Header */}
      <Pressable
        onPress={() => setExpanded((v) => !v)}
        accessibilityRole="button"
        accessibilityLabel={`${guide.titleKo} ${expanded ? '닫기' : '열기'}`}
        className="px-4 py-4 active:bg-bg-secondary dark:active:bg-bg-d-elevated"
      >
        <View className="flex-row items-start justify-between">
          <View className="flex-1 mr-3">
            <View className="flex-row items-center gap-2 mb-2 flex-wrap">
              <View className="bg-accent-50 dark:bg-accent-900/20 px-2 py-0.5 rounded-md">
                <Text className="text-accent-700 dark:text-accent-300 text-2xs font-bold">
                  {EXAM_SYSTEM_META[guide.system].labelKo}
                </Text>
              </View>
              <View className="flex-row items-center ml-auto">
                <Clock size={11} color="#8B95A1" strokeWidth={2} />
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs ml-1">
                  약 {guide.estimatedMinutes}분
                </Text>
              </View>
            </View>

            <Text className="text-fg-primary dark:text-fg-d-primary text-base font-bold leading-5">
              {guide.titleKo}
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-0.5 leading-4">
              {guide.overviewKo}
            </Text>

            <ProgressBar checked={progress.checked} total={progress.total} />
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
          {/* Positioning */}
          <View className="border-t border-bg-tertiary dark:border-bg-d-tertiary px-4 pt-3 pb-1">
            <Eyebrow>준비 자세</Eyebrow>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs leading-5 -mt-1">
              {guide.positioningKo}
            </Text>
          </View>

          {/* Steps grouped by technique */}
          <View className="border-t border-bg-tertiary dark:border-bg-d-tertiary pt-2 pb-1">
            <View className="px-4 pb-1">
              <Eyebrow>진찰 단계</Eyebrow>
            </View>
            {grouped.map((g) => (
              <TechniqueGroup
                key={g.technique}
                technique={g.technique}
                steps={g.steps}
                guideId={guide.id}
              />
            ))}
          </View>

          {/* Red flags — warning accent (token-based, not raw amber) */}
          <View className="border-t border-bg-tertiary dark:border-bg-d-tertiary px-4 pt-3 pb-1">
            <View className="flex-row items-center mb-2">
              <AlertTriangle size={13} color="#DC2626" strokeWidth={2} />
              <Text className="text-danger-700 dark:text-danger-400 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                주의 관찰 소견
              </Text>
            </View>
            <View className="bg-danger-50 dark:bg-danger-900/20 rounded-xl px-3 py-2.5">
              {guide.redFlagsKo.map((flag, idx) => (
                <View
                  key={`${guide.id}-rf-${idx}`}
                  className={`flex-row items-start ${idx > 0 ? 'mt-1.5' : ''}`}
                >
                  <View className="w-1.5 h-1.5 rounded-full bg-danger-500 mr-2 mt-1.5" />
                  <Text className="flex-1 text-danger-700 dark:text-danger-300 text-xs leading-5">
                    {flag}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Action bar */}
          <View className="border-t border-bg-tertiary dark:border-bg-d-tertiary px-4 py-3 mt-2 flex-row items-center justify-between">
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

export default function PhysicalExamScreen() {
  const router = useRouter();
  const [systemFilter, setSystemFilter] = useState<SystemFilter>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const bySystem = getGuidesBySystem(systemFilter);
    const q = query.trim();
    if (!q) return bySystem;
    const searched = searchGuides(q);
    const searchedIds = new Set(searched.map((g) => g.id));
    return bySystem.filter((g) => searchedIds.has(g.id));
  }, [systemFilter, query]);

  const clearSearch = useCallback(() => setQuery(''), []);

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
        <ScrollView
          contentContainerClassName="pb-28"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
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
                신체 진찰 가이드
              </Text>
            </View>
            <View className="bg-accent-50 px-2.5 py-1 rounded-full">
              <Text className="text-accent-700 text-2xs font-extrabold">
                {PHYSICAL_EXAM_GUIDES.length}개 계통
              </Text>
            </View>
          </View>

          {/* Hero */}
          <View className="px-5 pt-2 pb-3">
            <View className="flex-row items-center gap-2 mb-1">
              <Stethoscope size={16} color="#10B981" strokeWidth={2} />
              <Eyebrow>계통별 진찰 참고 자료</Eyebrow>
            </View>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm leading-5">
              계통별 진찰 단계 체크리스트와 참고 정상 소견 자료입니다.
            </Text>
          </View>

          {/* Search bar */}
          <View className="px-5 pb-1">
            <View className="flex-row items-center bg-bg-secondary dark:bg-bg-d-tertiary rounded-xl px-3 py-2.5">
              <Search size={16} color="#8B95A1" strokeWidth={2} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="진찰 계통 또는 단계 검색..."
                placeholderTextColor={fg.tertiary}
                className="flex-1 text-sm text-fg-primary dark:text-fg-d-primary ml-2"
                style={{ paddingVertical: 0 }}
                accessibilityLabel="진찰 가이드 검색"
                returnKeyType="search"
              />
              {query.length > 0 ? (
                <Pressable
                  onPress={clearSearch}
                  accessibilityRole="button"
                  accessibilityLabel="검색 초기화"
                  hitSlop={8}
                >
                  <X size={14} color="#8B95A1" strokeWidth={2} />
                </Pressable>
              ) : null}
            </View>
          </View>

          {/* System filter pills */}
          <View className="px-5 pt-3 pb-3">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              계통 선택
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-1 px-1">
              <View className="flex-row pb-1">
                {SYSTEM_FILTERS.map((f) => (
                  <FilterPill
                    key={f.key}
                    label={f.labelKo}
                    isActive={systemFilter === f.key}
                    onPress={() => setSystemFilter(f.key)}
                  />
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Empty state */}
          {filtered.length === 0 ? (
            <View className="items-center pt-12 px-8">
              <Stethoscope size={32} color="#8B95A1" strokeWidth={1.5} />
              <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold mt-4">
                해당 조건의 가이드 없음
              </Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 text-center leading-5">
                다른 계통 또는 검색어를 선택해보세요.
              </Text>
            </View>
          ) : null}

          {/* Guide cards */}
          <View className="px-5">
            {filtered.map((guide) => (
              <GuideCard key={guide.id} guide={guide} />
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Sticky disclaimer */}
      <DisclaimerFooter lang="ko" />
    </View>
  );
}
