/**
 * CP02 — 저널클럽 논문 비평 체크리스트 스크린
 *
 * 완전 오프라인 — bundled seed data 사용. 백엔드 호출 없음.
 * F250: 모든 임상 내용 정보형/명사형. 액션 동사 (처방/투여/시행/권고) 없음.
 * F120: DisclaimerFooter 하단 고정.
 */

import {
  BarChart2,
  BookOpen,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Eye,
  FileText,
  RefreshCw,
  Shuffle,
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
import { useSettingsStore } from '@/stores/settings';
import { useJournalClubStore } from '@/stores/journalClub';
import {
  JOURNAL_CLUB_CHECKLISTS,
  getCategoriesForChecklist,
  type AppraisalQuestion,
  type JournalClubChecklist,
} from '@/data/journalClubChecklists';

// ---------------------------------------------------------------------------
// Study type icon resolver
// ---------------------------------------------------------------------------

type LucideIconComponent = React.ComponentType<{
  size?: number;
  color?: string;
  strokeWidth?: number;
}>;

const STUDY_TYPE_ICONS: Record<string, LucideIconComponent> = {
  Shuffle: Shuffle,
  Eye: Eye,
  BarChart2: BarChart2,
  FileText: FileText,
};

// Design token colors per study type
const STUDY_TYPE_COLORS: Record<
  string,
  { bg: string; activeBg: string; text: string }
> = {
  rct:             { bg: '#EFF6FF', activeBg: '#2563EB', text: '#1D4ED8' },
  observational:   { bg: '#F0FDF4', activeBg: '#16A34A', text: '#15803D' },
  'meta-analysis': { bg: '#FAF5FF', activeBg: '#7C3AED', text: '#6D28D9' },
  'case-report':   { bg: '#FFF7ED', activeBg: '#EA580C', text: '#C2410C' },
};

// ---------------------------------------------------------------------------
// Study type selector card
// ---------------------------------------------------------------------------

interface StudyTypeCardProps {
  checklist: JournalClubChecklist;
  isSelected: boolean;
  onPress: () => void;
}

function StudyTypeCard({ checklist, isSelected, onPress }: StudyTypeCardProps) {
  const IconComponent = STUDY_TYPE_ICONS[checklist.icon] ?? BookOpen;
  const colors = STUDY_TYPE_COLORS[checklist.id] ?? STUDY_TYPE_COLORS.rct;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      accessibilityLabel={`${checklist.studyTypeKo} 체크리스트 선택`}
      style={({ pressed }) => ({
        flex: 1,
        minWidth: '44%',
        backgroundColor: isSelected ? colors.activeBg : pressed ? colors.bg : '#FFFFFF',
        borderRadius: 14,
        borderWidth: isSelected ? 0 : 1.5,
        borderColor: isSelected ? 'transparent' : '#E5E7EB',
        paddingHorizontal: 12,
        paddingVertical: 14,
        alignItems: 'flex-start',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: isSelected ? 3 : 1 },
        shadowOpacity: isSelected ? 0.15 : 0.05,
        shadowRadius: isSelected ? 6 : 3,
        elevation: isSelected ? 4 : 1,
      })}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : colors.bg,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 10,
        }}
      >
        <IconComponent
          size={18}
          color={isSelected ? '#FFFFFF' : colors.text}
          strokeWidth={2}
        />
      </View>
      <Text
        style={{
          fontSize: 12,
          fontWeight: '800',
          color: isSelected ? '#FFFFFF' : '#111827',
          lineHeight: 17,
          marginBottom: 3,
        }}
        numberOfLines={2}
      >
        {checklist.studyTypeKo}
      </Text>
      <Text
        style={{
          fontSize: 10,
          color: isSelected ? 'rgba(255,255,255,0.75)' : '#9CA3AF',
          fontWeight: '600',
        }}
      >
        {checklist.questions.length}개 항목
      </Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Appraisal question row
// ---------------------------------------------------------------------------

interface QuestionRowProps {
  question: AppraisalQuestion;
  isChecked: boolean;
  onToggle: (id: string) => void;
}

function QuestionRow({ question, isChecked, onToggle }: QuestionRowProps) {
  const [tipExpanded, setTipExpanded] = useState(false);

  const handleToggle = useCallback(() => {
    onToggle(question.id);
  }, [onToggle, question.id]);

  const handleExpandTip = useCallback(() => {
    setTipExpanded((v) => !v);
  }, []);

  return (
    <View
      style={{
        backgroundColor: isChecked ? '#F0FDF4' : '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
      }}
    >
      {/* Question row */}
      <Pressable
        onPress={handleToggle}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isChecked }}
        accessibilityLabel={`${question.questionKo}, ${isChecked ? '확인됨' : '미확인'}`}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'flex-start',
          paddingHorizontal: 16,
          paddingTop: 14,
          paddingBottom: tipExpanded ? 6 : 14,
          backgroundColor: pressed ? (isChecked ? '#DCFCE7' : '#F9FAFB') : 'transparent',
        })}
      >
        {/* Checkbox icon */}
        <View style={{ marginRight: 12, marginTop: 1 }}>
          {isChecked ? (
            <CheckSquare size={20} color="#059669" strokeWidth={2} />
          ) : (
            <Square size={20} color="#D1D5DB" strokeWidth={2} />
          )}
        </View>

        {/* Question text */}
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 14,
              fontWeight: isChecked ? '600' : '500',
              color: isChecked ? '#065F46' : '#111827',
              lineHeight: 21,
              textDecorationLine: isChecked ? 'line-through' : 'none',
            }}
          >
            {question.questionKo}
          </Text>
        </View>

        {/* Tip toggle */}
        <Pressable
          onPress={handleExpandTip}
          accessibilityRole="button"
          accessibilityLabel={`${question.questionKo} 팁 ${tipExpanded ? '닫기' : '보기'}`}
          hitSlop={8}
          style={({ pressed }) => ({
            marginLeft: 8,
            marginTop: 1,
            opacity: pressed ? 0.6 : 1,
          })}
        >
          {tipExpanded ? (
            <ChevronUp size={16} color="#9CA3AF" strokeWidth={2.2} />
          ) : (
            <ChevronDown size={16} color="#9CA3AF" strokeWidth={2.2} />
          )}
        </Pressable>
      </Pressable>

      {/* Collapsible tip */}
      {tipExpanded ? (
        <View
          style={{
            marginHorizontal: 16,
            marginBottom: 14,
            marginLeft: 48,
            backgroundColor: '#F8FAFC',
            borderRadius: 10,
            borderWidth: 1,
            borderColor: '#E2E8F0',
            padding: 12,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: 6,
              gap: 5,
            }}
          >
            <BookOpen size={11} color="#64748B" strokeWidth={2} />
            <Text
              style={{
                fontSize: 10,
                fontWeight: '800',
                color: '#64748B',
                letterSpacing: 0.5,
                textTransform: 'uppercase',
              }}
            >
              해석 가이드
            </Text>
          </View>
          <Text
            style={{
              fontSize: 13,
              color: '#374151',
              lineHeight: 20,
              fontWeight: '400',
            }}
          >
            {question.tip}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Category header
// ---------------------------------------------------------------------------

interface CategoryHeaderProps {
  categoryKo: string;
}

function CategoryHeader({ categoryKo }: CategoryHeaderProps) {
  return (
    <View
      style={{
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 8,
        backgroundColor: '#F9FAFB',
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
      }}
    >
      <Text
        style={{
          fontSize: 10,
          fontWeight: '800',
          color: '#6B7280',
          letterSpacing: 1.0,
          textTransform: 'uppercase',
        }}
      >
        {categoryKo}
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Progress bar
// ---------------------------------------------------------------------------

interface ProgressBarProps {
  answered: number;
  total: number;
}

function ProgressBar({ answered, total }: ProgressBarProps) {
  const pct = total > 0 ? (answered / total) * 100 : 0;
  const isComplete = answered === total && total > 0;

  return (
    <View
      style={{
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 8,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 8,
        }}
      >
        <Text
          style={{
            fontSize: 13,
            fontWeight: '700',
            color: isComplete ? '#059669' : '#374151',
          }}
        >
          {isComplete ? '모두 확인됨' : `${answered}/${total} 확인됨`}
        </Text>
        <Text style={{ fontSize: 12, color: '#9CA3AF', fontWeight: '600' }}>
          {Math.round(pct)}%
        </Text>
      </View>
      <View
        style={{
          height: 5,
          backgroundColor: '#F3F4F6',
          borderRadius: 999,
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            height: '100%',
            width: `${pct}%`,
            backgroundColor: isComplete ? '#059669' : '#0F7575',
            borderRadius: 999,
          }}
        />
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function JournalClubScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);

  const {
    selectedChecklistId,
    answeredQuestions,
    selectChecklist,
    toggleQuestion,
    getProgress,
    resetAll,
  } = useJournalClubStore();

  const selectedChecklist = useMemo(
    () =>
      JOURNAL_CLUB_CHECKLISTS.find((c) => c.id === selectedChecklistId) ??
      JOURNAL_CLUB_CHECKLISTS[0],
    [selectedChecklistId],
  );

  const categories = useMemo(
    () => getCategoriesForChecklist(selectedChecklist),
    [selectedChecklist],
  );

  const questionsByCategory = useMemo(() => {
    const map = new Map<string, AppraisalQuestion[]>();
    for (const cat of categories) {
      map.set(
        cat,
        selectedChecklist.questions.filter((q) => q.categoryKo === cat),
      );
    }
    return map;
  }, [selectedChecklist, categories]);

  const { answered, total } = getProgress();

  const handleReset = useCallback(() => {
    resetAll();
  }, [resetAll]);

  return (
    <View style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
      <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
        >
          {/* ── Header ──────────────────────────────────────────────────── */}
          <View
            style={{
              backgroundColor: '#FFFFFF',
              paddingHorizontal: 20,
              paddingTop: 16,
              paddingBottom: 20,
              borderBottomWidth: 1,
              borderBottomColor: '#F3F4F6',
            }}
          >
            {/* Back button */}
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="이전 화면으로 이동"
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
                marginBottom: 14,
                opacity: pressed ? 0.6 : 1,
                alignSelf: 'flex-start',
              })}
            >
              <ChevronLeft size={18} color="#0F7575" strokeWidth={2.5} />
              <Text style={{ fontSize: 14, color: '#0F7575', fontWeight: '600' }}>ClinRef</Text>
            </Pressable>

            <Eyebrow color="#0F7575">저널클럽</Eyebrow>

            <Text
              style={{
                fontSize: 26,
                fontWeight: '800',
                color: '#111827',
                lineHeight: 33,
                marginBottom: 6,
              }}
            >
              논문 비평{'\n'}체크리스트
            </Text>

            <Text
              style={{ fontSize: 13, color: '#6B7280', lineHeight: 18 }}
            >
              4가지 연구 유형 · Critical Appraisal Guide · 완전 오프라인
            </Text>
          </View>

          {/* ── Study type selector ─────────────────────────────────────── */}
          <View style={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 4 }}>
            <Text
              style={{
                fontSize: 11,
                fontWeight: '700',
                color: '#6B7280',
                marginBottom: 12,
                letterSpacing: 0.3,
              }}
            >
              연구 유형 선택
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {JOURNAL_CLUB_CHECKLISTS.map((checklist) => (
                <StudyTypeCard
                  key={checklist.id}
                  checklist={checklist}
                  isSelected={selectedChecklistId === checklist.id}
                  onPress={() => selectChecklist(checklist.id)}
                />
              ))}
            </View>
          </View>

          {/* ── Checklist header ────────────────────────────────────────── */}
          <View
            style={{
              paddingHorizontal: 20,
              paddingTop: 20,
              paddingBottom: 12,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <View>
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: '800',
                  color: '#111827',
                  lineHeight: 21,
                }}
              >
                {selectedChecklist.studyTypeKo}
              </Text>
              <Text
                style={{
                  fontSize: 11,
                  color: '#9CA3AF',
                  fontWeight: '500',
                  marginTop: 2,
                }}
              >
                {selectedChecklist.studyTypeEn} · {total}개 항목
              </Text>
            </View>

            {/* Reset button */}
            <Pressable
              onPress={handleReset}
              accessibilityRole="button"
              accessibilityLabel="현재 체크리스트 초기화"
              disabled={answered === 0}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 5,
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 999,
                backgroundColor: pressed ? '#FEF2F2' : '#F9FAFB',
                borderWidth: 1,
                borderColor: pressed ? '#FECACA' : '#E5E7EB',
                opacity: answered === 0 ? 0.4 : 1,
              })}
            >
              <RefreshCw size={13} color="#EF4444" strokeWidth={2.2} />
              <Text style={{ fontSize: 12, fontWeight: '700', color: '#EF4444' }}>초기화</Text>
            </Pressable>
          </View>

          {/* ── Questions grouped by category ───────────────────────────── */}
          <View
            style={{
              marginHorizontal: 16,
              borderRadius: 16,
              overflow: 'hidden',
              borderWidth: 1,
              borderColor: '#E5E7EB',
              backgroundColor: '#FFFFFF',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 3,
              elevation: 2,
            }}
          >
            {categories.map((cat) => {
              const questions = questionsByCategory.get(cat) ?? [];
              return (
                <View key={cat}>
                  <CategoryHeader categoryKo={cat} />
                  {questions.map((q) => (
                    <QuestionRow
                      key={q.id}
                      question={q}
                      isChecked={Boolean(answeredQuestions[q.id])}
                      onToggle={toggleQuestion}
                    />
                  ))}
                </View>
              );
            })}
          </View>
        </ScrollView>

        {/* ── Progress bar (positioned above disclaimer footer) ───────── */}
        <View style={{ position: 'absolute', bottom: 44, left: 0, right: 0 }}>
          <ProgressBar answered={answered} total={total} />
        </View>
      </SafeAreaView>

      {/* ── Sticky disclaimer ───────────────────────────────────────────── */}
      <DisclaimerFooter lang={lang} />
    </View>
  );
}
