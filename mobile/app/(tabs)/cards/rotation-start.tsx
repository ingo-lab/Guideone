/**
 * Round 196 — DR02 로테이션 퀵스타트 화면
 *
 * 새 과 첫날 생존 가이드 — 9개 분과별 체크리스트.
 * F250: 액션 동사 없음. F120: DisclaimerFooter 포함.
 */

import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import {
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Compass,
  X,
} from 'lucide-react-native';
import { useCallback, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ROTATION_DEPT_ORDER,
  ROTATION_QUICK_STARTS,
  getRotationByCode,
  type ItemPriority,
  type RotationSection,
} from '@/data/rotationQuickStart';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { useRotationProgressStore } from '@/stores/rotationProgress';

// ---------------------------------------------------------------------------
// Priority styling
// ---------------------------------------------------------------------------

const PRIORITY_DOT: Record<ItemPriority, string> = {
  'must-know': '#10B981',
  'helpful': '#F59E0B',
  'nice-to-know': '#6B7280',
};

const PRIORITY_LABEL: Record<ItemPriority, string> = {
  'must-know': '필수',
  'helpful': '유용',
  'nice-to-know': '참고',
};

// ---------------------------------------------------------------------------
// AccordionSection
// ---------------------------------------------------------------------------

interface AccordionSectionProps {
  section: RotationSection;
  defaultOpen: boolean;
}

function AccordionSection({ section, defaultOpen }: AccordionSectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  const toggle = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    setOpen((v) => !v);
  }, []);

  return (
    <View className="mb-2">
      <Pressable
        onPress={toggle}
        accessibilityRole="button"
        accessibilityLabel={`${section.titleKo} 섹션 ${open ? '닫기' : '열기'}`}
        accessibilityState={{ expanded: open }}
        className="flex-row items-center px-4 py-3.5 bg-white dark:bg-bg-d-secondary rounded-2xl border border-bg-tertiary dark:border-bg-d-tertiary active:opacity-80 shadow-sm"
        style={{ minHeight: 52 }}
      >
        <Text
          className="flex-1 text-fg-primary dark:text-fg-d-primary text-base font-bold"
          accessibilityRole="header"
        >
          {section.titleKo}
        </Text>
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mr-2">
          {section.items.length}개
        </Text>
        {open ? (
          <ChevronUp size={18} color="#8B95A1" strokeWidth={2.2} />
        ) : (
          <ChevronDown size={18} color="#8B95A1" strokeWidth={2.2} />
        )}
      </Pressable>

      {open ? (
        <View className="mt-1 bg-white dark:bg-bg-d-secondary rounded-2xl border border-bg-tertiary dark:border-bg-d-tertiary overflow-hidden shadow-sm">
          {section.items.map((it, idx) => (
            <View
              key={it.id}
              className={`px-4 py-3 flex-row items-start ${
                idx < section.items.length - 1
                  ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary'
                  : ''
              }`}
              accessibilityRole="text"
              accessibilityLabel={`${PRIORITY_LABEL[it.priority]}: ${it.text}`}
            >
              <View
                className="w-2 h-2 rounded-full mt-1.5 mr-3 flex-shrink-0"
                style={{ backgroundColor: PRIORITY_DOT[it.priority] }}
              />
              <Text className="flex-1 text-fg-primary dark:text-fg-d-primary text-sm leading-5">
                {it.text}
              </Text>
              {it.relatedFeatureId ? (
                <View className="ml-2 bg-accent-50 dark:bg-accent-900/20 rounded-full px-2 py-0.5 flex-shrink-0">
                  <Text className="text-accent-700 dark:text-accent-300 text-2xs font-bold">
                    {it.relatedFeatureId.toUpperCase()}
                  </Text>
                </View>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main Screen
// ---------------------------------------------------------------------------

export default function RotationStartScreen() {
  const router = useRouter();
  const { markCompleted, isCompleted, recordView } = useRotationProgressStore();
  const [selectedDept, setSelectedDept] = useState(ROTATION_DEPT_ORDER[0]);
  const [toastVisible, setToastVisible] = useState(false);

  const guide = getRotationByCode(selectedDept);

  const handleDeptSelect = useCallback(
    (code: string) => {
      Haptics.selectionAsync().catch(() => undefined);
      setSelectedDept(code);
      recordView(code);
    },
    [recordView],
  );

  const handleComplete = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    markCompleted(selectedDept);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 2500);
  }, [markCompleted, selectedDept]);

  const completed = isCompleted(selectedDept);

  if (!guide) {
    return (
      <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary items-center justify-center px-8">
        <Text className="text-fg-primary dark:text-fg-d-primary text-base font-bold text-center">
          가이드 데이터를 불러올 수 없습니다
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
        <ScrollView
          contentContainerClassName="pb-36"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View className="px-5 pt-4 pb-2">
            <View className="flex-row items-center mb-3">
              <Pressable
                onPress={() => router.back()}
                accessibilityRole="button"
                accessibilityLabel="뒤로 가기"
                className="w-10 h-10 items-center justify-center mr-3 rounded-full bg-bg-secondary dark:bg-bg-d-tertiary active:opacity-70"
              >
                <X size={20} color="#8B95A1" strokeWidth={2.2} />
              </Pressable>
              <View className="flex-row items-center flex-1">
                <Compass size={22} color="#10B981" strokeWidth={2} />
                <Text className="text-fg-primary dark:text-fg-d-primary text-xl font-extrabold ml-2">
                  로테이션 퀵스타트
                </Text>
              </View>
            </View>
            <Eyebrow color="#8B95A1">로테이션 퀵스타트</Eyebrow>
            <Text className="text-fg-primary dark:text-fg-d-primary text-2xl font-extrabold tracking-tight leading-7">
              새 과 첫날 가이드
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 leading-5">
              분과를 선택하고 첫날부터 핵심 사항을 파악하세요.
            </Text>
          </View>

          {/* Department selector */}
          <View className="px-5 mt-3 mb-4">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2 pb-1"
            >
              {ROTATION_DEPT_ORDER.map((code) => {
                const g = ROTATION_QUICK_STARTS.find((r) => r.departmentCode === code);
                if (!g) return null;
                const selected = selectedDept === code;
                const done = isCompleted(code);
                return (
                  <Pressable
                    key={code}
                    onPress={() => handleDeptSelect(code)}
                    accessibilityRole="button"
                    accessibilityLabel={`${g.departmentNameKo}${done ? ' 완료' : ''}`}
                    accessibilityState={{ selected }}
                    className={`rounded-full border flex-row items-center gap-1.5 px-4 ${
                      selected
                        ? 'bg-accent-500 border-accent-400'
                        : done
                        ? 'bg-accent-50 dark:bg-accent-900/20 border-accent-200 dark:border-accent-800'
                        : 'bg-white dark:bg-bg-d-secondary border-bg-tertiary dark:border-bg-d-tertiary active:bg-bg-secondary'
                    }`}
                    style={{ minHeight: 40, justifyContent: 'center' }}
                  >
                    {done ? (
                      <CheckCircle
                        size={12}
                        color={selected ? '#fff' : '#10B981'}
                        strokeWidth={2.5}
                      />
                    ) : null}
                    <Text
                      className={`text-sm font-bold ${
                        selected
                          ? 'text-white'
                          : done
                          ? 'text-accent-700 dark:text-accent-300'
                          : 'text-fg-primary dark:text-fg-d-primary'
                      }`}
                    >
                      {g.departmentNameKo}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Priority legend */}
          <View className="px-5 mb-4 flex-row items-center gap-4 flex-wrap">
            {(Object.entries(PRIORITY_DOT) as [ItemPriority, string][]).map(
              ([priority, color]) => (
                <View key={priority} className="flex-row items-center gap-1.5">
                  <View className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs">
                    {PRIORITY_LABEL[priority]}
                  </Text>
                </View>
              ),
            )}
          </View>

          {/* Sections */}
          <View className="px-5">
            {guide.sections.map((section, idx) => (
              <AccordionSection
                key={section.id}
                section={section}
                defaultOpen={idx === 0}
              />
            ))}
          </View>

          {/* Complete button */}
          <View className="px-5 mt-5">
            {completed ? (
              <View className="flex-row items-center justify-center rounded-2xl border border-accent-200 dark:border-accent-800 bg-accent-50 dark:bg-accent-900/20 px-5 py-4 gap-2">
                <CheckCircle size={18} color="#10B981" strokeWidth={2.2} />
                <Text className="text-accent-700 dark:text-accent-300 text-base font-extrabold">
                  {guide.departmentNameKo} 퀵스타트 완료
                </Text>
              </View>
            ) : (
              <Pressable
                onPress={handleComplete}
                accessibilityRole="button"
                accessibilityLabel={`${guide.departmentNameKo} 로테이션 퀵스타트 완료 표시`}
                className="bg-accent-500 rounded-2xl items-center justify-center active:bg-accent-600"
                style={{ minHeight: 56 }}
              >
                <Text className="text-white text-base font-extrabold">
                  {guide.departmentNameKo} 로테이션 시작 완료 표시
                </Text>
              </Pressable>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Toast notification */}
      {toastVisible ? (
        <View
          className="absolute bottom-20 rounded-2xl bg-gray-900 dark:bg-gray-800 px-5 py-3 shadow-lg"
          style={{ alignSelf: 'center' }}
          accessibilityLiveRegion="polite"
          accessibilityLabel="완료 표시 저장됨"
        >
          <Text className="text-white text-sm font-bold text-center">
            완료 표시 저장됨
          </Text>
        </View>
      ) : null}

      {/* Disclaimer footer */}
      <View
        className="absolute bottom-0 left-0 right-0 bg-white/95 dark:bg-bg-d-secondary/95 border-t border-bg-tertiary dark:border-bg-d-tertiary px-5 pt-2.5 pb-3"
        accessibilityLabel="교육·참고용 · 진료 판단은 의료진의 책임입니다"
        accessibilityRole="text"
      >
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}
