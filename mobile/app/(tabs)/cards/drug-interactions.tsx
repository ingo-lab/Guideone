/**
 * DR06 — 약물 상호작용 퀵체크 스크린
 *
 * 완전 오프라인 — bundled seed data 사용. 백엔드 호출 없음.
 * F250: 모든 임상 내용 정보형/명사형. 액션 동사 (처방/투여/시행/권고) 없음.
 * F120: DisclaimerFooter 하단 고정.
 */

import {
  AlertTriangle,
  ChevronLeft,
  FlaskConical,
  Search,
  X,
} from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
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

import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { useSettingsStore } from '@/stores/settings';
import { useDrugInteractionsStore } from '@/stores/drugInteractions';
import {
  searchDrugs,
  getDrugById,
  type SeverityLevel,
  type Drug,
  type DrugInteraction,
} from '@/data/drugInteractions';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const SEVERITY_CONFIG: Record<
  SeverityLevel,
  { bg: string; text: string; border: string; labelKo: string }
> = {
  severe: {
    bg: 'bg-danger-50',
    text: 'text-danger-600',
    border: 'border-danger-200',
    labelKo: '심각',
  },
  moderate: {
    bg: 'bg-warning-50',
    text: 'text-warning-600',
    border: 'border-warning-200',
    labelKo: '중등도',
  },
  mild: {
    bg: 'bg-bg-secondary',
    text: 'text-fg-secondary',
    border: 'border-bg-tertiary',
    labelKo: '경미',
  },
};

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

interface DrugChipProps {
  drug: Drug;
  onRemove: (id: string) => void;
}

function DrugChip({ drug, onRemove }: DrugChipProps) {
  return (
    <View
      className="flex-row items-center bg-accent-50 dark:bg-accent-900/20 border border-accent-200 dark:border-accent-700 rounded-full px-3 py-1.5 mr-2 mb-2"
      accessibilityLabel={`${drug.nameKo} 선택됨`}
    >
      <Text className="text-accent-700 dark:text-accent-300 text-sm font-semibold mr-1.5">
        {drug.nameKo}
      </Text>
      <Pressable
        onPress={() => onRemove(drug.id)}
        accessibilityRole="button"
        accessibilityLabel={`${drug.nameKo} 제거`}
        hitSlop={8}
      >
        <X size={14} color="#059669" strokeWidth={2.5} />
      </Pressable>
    </View>
  );
}

interface SearchResultRowProps {
  drug: Drug;
  isSelected: boolean;
  onToggle: (id: string) => void;
}

function SearchResultRow({ drug, isSelected, onToggle }: SearchResultRowProps) {
  return (
    <Pressable
      onPress={() => onToggle(drug.id)}
      accessibilityRole="button"
      accessibilityLabel={`${drug.nameKo}${isSelected ? ', 선택됨' : ''}`}
      className={`flex-row items-center px-4 py-3 border-b border-bg-tertiary dark:border-bg-d-tertiary active:bg-bg-secondary dark:active:bg-bg-d-elevated ${
        isSelected ? 'bg-accent-50 dark:bg-accent-900/10' : 'bg-white dark:bg-bg-d-secondary'
      }`}
    >
      <View className="flex-1">
        <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold">
          {drug.nameKo}
        </Text>
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
          {drug.nameEn} · {drug.classKo}
        </Text>
      </View>
      {isSelected ? (
        <View className="w-5 h-5 rounded-full bg-accent-500 items-center justify-center">
          <X size={11} color="#fff" strokeWidth={3} />
        </View>
      ) : (
        <View className="w-5 h-5 rounded-full border-2 border-bg-tertiary dark:border-bg-d-tertiary" />
      )}
    </Pressable>
  );
}

interface InteractionCardProps {
  interaction: DrugInteraction;
  drugAName: string;
  drugBName: string;
}

function InteractionCard({ interaction, drugAName, drugBName }: InteractionCardProps) {
  const config = SEVERITY_CONFIG[interaction.severity];
  return (
    <View
      className={`${config.bg} border ${config.border} rounded-2xl p-4 mb-3`}
      accessibilityLabel={`${config.labelKo} 상호작용: ${interaction.descriptionKo}`}
    >
      {/* Header: severity badge + drug pair */}
      <View className="flex-row items-center justify-between mb-2">
        <View className={`${config.bg} border ${config.border} rounded-full px-2.5 py-1`}>
          <Text className={`${config.text} text-2xs font-extrabold tracking-wide`}>
            {config.labelKo}
          </Text>
        </View>
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-medium">
          {drugAName} + {drugBName}
        </Text>
      </View>

      {/* Description */}
      <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold leading-5 mb-2">
        {interaction.descriptionKo}
      </Text>

      {/* Clinical note */}
      <View className="bg-white/60 dark:bg-white/5 rounded-xl px-3 py-2 mb-2">
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-1">
          임상 참고
        </Text>
        <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs leading-4">
          {interaction.clinicalNote}
        </Text>
      </View>

      {/* Reference */}
      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">
        출처: {interaction.referenceKo}
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function DrugInteractionsScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const [searchQuery, setSearchQuery] = useState('');
  const [showResults, setShowResults] = useState(false);

  const {
    selectedDrugs,
    recentChecks,
    addDrug,
    removeDrug,
    clearDrugs,
    getInteractions,
    addRecentCheck,
  } = useDrugInteractionsStore();

  const selectedSet = useMemo(() => new Set(selectedDrugs), [selectedDrugs]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchDrugs(searchQuery).slice(0, 12);
  }, [searchQuery]);

  const interactions = useMemo(() => {
    if (selectedDrugs.length < 2) return [];
    return getInteractions();
  }, [selectedDrugs, getInteractions]);

  const selectedDrugObjects = useMemo(
    () => selectedDrugs.map((id) => getDrugById(id)).filter((d): d is Drug => !!d),
    [selectedDrugs],
  );

  const handleToggleDrug = useCallback(
    (id: string) => {
      if (selectedSet.has(id)) {
        removeDrug(id);
      } else {
        addDrug(id);
      }
      setSearchQuery('');
      setShowResults(false);
    },
    [selectedSet, addDrug, removeDrug],
  );

  const handleCheckInteractions = useCallback(() => {
    if (selectedDrugs.length >= 2) {
      addRecentCheck(selectedDrugs);
    }
  }, [selectedDrugs, addRecentCheck]);

  const handleLoadRecentCheck = useCallback(
    (drugIds: string[]) => {
      clearDrugs();
      drugIds.forEach((id) => addDrug(id));
    },
    [clearDrugs, addDrug],
  );

  const severeCounts = interactions.filter((i) => i.severity === 'severe').length;

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-4 pt-2 pb-3 border-b border-bg-tertiary dark:border-bg-d-tertiary">
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="뒤로 가기"
            hitSlop={8}
            className="mr-3 active:opacity-60"
          >
            <ChevronLeft size={24} color="#4E5968" strokeWidth={2} />
          </Pressable>
          <View className="flex-row items-center flex-1">
            <View className="w-8 h-8 rounded-full bg-accent-50 items-center justify-center mr-2.5">
              <FlaskConical size={16} color="#10B981" strokeWidth={2} />
            </View>
            <View>
              <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold leading-5">
                약물 상호작용
              </Text>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">
                다제약물 상호작용 참고 정보
              </Text>
            </View>
          </View>
          {selectedDrugs.length > 0 ? (
            <Pressable
              onPress={clearDrugs}
              accessibilityRole="button"
              accessibilityLabel="선택 초기화"
              className="active:opacity-60"
            >
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs font-semibold">
                초기화
              </Text>
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          contentContainerClassName="pb-28"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Search bar */}
          <View className="px-4 pt-4">
            <View className="flex-row items-center bg-bg-secondary dark:bg-bg-d-elevated border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-3 py-3">
              <Search size={16} color="#8B95A1" strokeWidth={2} />
              <TextInput
                className="flex-1 text-fg-primary dark:text-fg-d-primary text-sm ml-2.5"
                placeholder="약물 검색 (예: 와파린, Warfarin)"
                placeholderTextColor={fg.tertiary}
                value={searchQuery}
                onChangeText={(text) => {
                  setSearchQuery(text);
                  setShowResults(text.trim().length > 0);
                }}
                onFocus={() => setShowResults(searchQuery.trim().length > 0)}
                accessibilityLabel="약물 검색"
                returnKeyType="search"
                autoCorrect={false}
              />
              {searchQuery.length > 0 ? (
                <Pressable
                  onPress={() => {
                    setSearchQuery('');
                    setShowResults(false);
                  }}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="검색어 지우기"
                >
                  <X size={16} color="#8B95A1" strokeWidth={2} />
                </Pressable>
              ) : null}
            </View>
          </View>

          {/* Search results dropdown */}
          {showResults && searchResults.length > 0 ? (
            <View className="mx-4 mt-1 bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
              {searchResults.map((drug) => (
                <SearchResultRow
                  key={drug.id}
                  drug={drug}
                  isSelected={selectedSet.has(drug.id)}
                  onToggle={handleToggleDrug}
                />
              ))}
            </View>
          ) : null}

          {showResults && searchQuery.trim().length > 0 && searchResults.length === 0 ? (
            <View className="mx-4 mt-1 bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm text-center">
                "{searchQuery}" 검색 결과 없음
              </Text>
            </View>
          ) : null}

          {/* Selected drugs chip bar */}
          {selectedDrugObjects.length > 0 ? (
            <View className="px-4 pt-4">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                선택된 약물 ({selectedDrugObjects.length})
              </Text>
              <View className="flex-row flex-wrap">
                {selectedDrugObjects.map((drug) => (
                  <DrugChip
                    key={drug.id}
                    drug={drug}
                    onRemove={removeDrug}
                  />
                ))}
              </View>
            </View>
          ) : null}

          {/* Check button */}
          <View className="px-4 pt-3">
            <Pressable
              onPress={handleCheckInteractions}
              disabled={selectedDrugs.length < 2}
              accessibilityRole="button"
              accessibilityLabel={
                selectedDrugs.length < 2
                  ? '약물을 2개 이상 선택하세요'
                  : '상호작용 확인'
              }
              className={`rounded-2xl px-4 py-4 items-center ${
                selectedDrugs.length >= 2
                  ? 'bg-accent-500 active:opacity-90'
                  : 'bg-bg-tertiary dark:bg-bg-d-tertiary'
              }`}
            >
              <Text
                className={`text-sm font-extrabold ${
                  selectedDrugs.length >= 2
                    ? 'text-white'
                    : 'text-fg-tertiary dark:text-fg-d-tertiary'
                }`}
              >
                {selectedDrugs.length < 2
                  ? `약물 ${2 - selectedDrugs.length}개 더 선택 필요`
                  : `상호작용 확인 (${selectedDrugs.length}개 약물)`}
              </Text>
            </Pressable>
          </View>

          {/* Interaction results */}
          {selectedDrugs.length >= 2 ? (
            <View className="px-4 pt-5">
              {/* Results header */}
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase">
                  상호작용 정보
                </Text>
                {interactions.length > 0 ? (
                  <View className="flex-row items-center">
                    {severeCounts > 0 ? (
                      <View className="flex-row items-center bg-danger-50 border border-danger-200 rounded-full px-2 py-0.5 mr-2">
                        <AlertTriangle size={11} color="#DC2626" strokeWidth={2.5} />
                        <Text className="text-danger-600 text-2xs font-extrabold ml-1">
                          심각 {severeCounts}건
                        </Text>
                      </View>
                    ) : null}
                    <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">
                      총 {interactions.length}건
                    </Text>
                  </View>
                ) : null}
              </View>

              {/* Interaction cards */}
              {interactions.length > 0 ? (
                interactions.map((interaction) => {
                  const drugA = getDrugById(interaction.drugA);
                  const drugB = getDrugById(interaction.drugB);
                  return (
                    <InteractionCard
                      key={interaction.id}
                      interaction={interaction}
                      drugAName={drugA?.nameKo ?? interaction.drugA}
                      drugBName={drugB?.nameKo ?? interaction.drugB}
                    />
                  );
                })
              ) : (
                <View className="bg-bg-secondary dark:bg-bg-d-elevated border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-6 items-center">
                  <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold mb-1">
                    주요 상호작용 정보 없음
                  </Text>
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs text-center leading-4">
                    선택된 약물 조합에서 주요 상호작용 정보 없음
                  </Text>
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs text-center leading-4 mt-2">
                    목록에 없는 상호작용도 존재할 수 있음 — 추가 확인 참고
                  </Text>
                </View>
              )}

              {/* Extra disclaimer for results section */}
              <View className="bg-warning-50 border border-warning-200 rounded-2xl px-4 py-3 mt-2">
                <Text className="text-warning-700 text-xs leading-4 text-center">
                  이 정보는 참고용이며, 약물 선택은 담당 의사의 판단에 따릅니다.
                  모든 상호작용이 포함되지 않을 수 있습니다.
                </Text>
              </View>
            </View>
          ) : null}

          {/* No selection state */}
          {selectedDrugs.length === 0 && !showResults ? (
            <View className="px-4 pt-6 items-center">
              <View className="w-14 h-14 rounded-full bg-accent-50 items-center justify-center mb-4">
                <FlaskConical size={26} color="#10B981" strokeWidth={1.5} />
              </View>
              <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold mb-1">
                약물 상호작용 참고
              </Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm text-center leading-5">
                위 검색창에서 약물을 선택하세요.{'\n'}
                2개 이상 선택 시 상호작용 정보를 참고할 수 있습니다.
              </Text>
              <View className="bg-warning-50 border border-warning-100 rounded-xl px-4 py-3 mt-4">
                <Text className="text-warning-700 text-xs text-center leading-4">
                  참고 정보 전용 · 임상 판단 대체 불가
                </Text>
              </View>
            </View>
          ) : null}

          {/* Recent checks */}
          {recentChecks.length > 0 ? (
            <View className="px-4 pt-6">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-3">
                최근 확인
              </Text>
              {recentChecks.map((drugIds, index) => {
                const drugs = drugIds
                  .map((id) => getDrugById(id))
                  .filter((d): d is Drug => !!d);
                if (drugs.length === 0) return null;
                return (
                  <Pressable
                    key={index}
                    onPress={() => handleLoadRecentCheck(drugIds)}
                    accessibilityRole="button"
                    accessibilityLabel={`최근 확인: ${drugs.map((d) => d.nameKo).join(', ')}`}
                    className="flex-row items-center bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-xl px-4 py-3 mb-2 active:opacity-70"
                  >
                    <View className="flex-1 flex-row flex-wrap">
                      {drugs.map((drug, i) => (
                        <View key={drug.id} className="flex-row items-center">
                          <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold">
                            {drug.nameKo}
                          </Text>
                          {i < drugs.length - 1 ? (
                            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm mx-1">
                              +
                            </Text>
                          ) : null}
                        </View>
                      ))}
                    </View>
                    <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs ml-2">
                      다시 확인
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>

      {/* Sticky disclaimer footer */}
      <DisclaimerFooter lang={lang} />
    </View>
  );
}
