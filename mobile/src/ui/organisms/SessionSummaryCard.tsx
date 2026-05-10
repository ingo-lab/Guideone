/**
 * Round 114 — Rounds Mode: SessionSummaryCard organism
 *
 * End-of-session summary: patient count, completion rate, time, lookups, memos.
 * Also lists incomplete checklist items with which patient they belong to.
 *
 * F250 compliant.
 * A11Y: section headings via accessibilityRole="header".
 */

import { Clock, Users, BookOpen, FileText, AlertTriangle } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { Fonts } from '@/constants/theme';
import { elapsedMinutes } from '@/features/rounds/lifecycle';
import type { RoundsLookup, RoundsPatient, RoundsSession } from '@/features/rounds/types';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface SessionSummaryCardProps {
  session: RoundsSession;
  patients: RoundsPatient[];
  lookups: RoundsLookup[];
}

// ---------------------------------------------------------------------------
// Stat item
// ---------------------------------------------------------------------------

interface StatRowProps {
  icon: typeof Clock;
  label: string;
  value: string;
  color?: string;
}

function StatRow({ icon: Icon, label, value, color = '#6B7280' }: StatRowProps) {
  return (
    <View className="flex-row items-center py-2.5 border-b border-token-border dark:border-bg-d-tertiary last:border-0">
      <Icon size={18} color={color} strokeWidth={2} />
      <Text className="ml-3 flex-1 text-sm text-fg-secondary dark:text-fg-d-secondary">
        {label}
      </Text>
      {/* Mono font for numeric stat values — tabular alignment */}
      <Text
        className="text-sm text-fg-primary dark:text-fg-d-primary"
        style={{ fontFamily: Fonts.monoSemiBold, fontVariant: ['tabular-nums'] }}
      >
        {value}
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function SessionSummaryCard({
  session,
  patients,
  lookups,
}: SessionSummaryCardProps) {
  const totalPatients = patients.length;
  const donePatients = patients.filter((p) => p.status === 'done').length;
  const completionPct =
    totalPatients > 0 ? Math.round((donePatients / totalPatients) * 100) : 0;

  const totalMinutes = elapsedMinutes(session);
  const timeLabel =
    totalMinutes < 60
      ? `${totalMinutes}분`
      : `${Math.floor(totalMinutes / 60)}시간 ${totalMinutes % 60}분`;

  // Unique lookups count (de-dup by guidelineId)
  const uniqueGuidelineIds = new Set(lookups.map((l) => l.guidelineId));
  const lookupCount = uniqueGuidelineIds.size;

  // Memo count across all patients
  const memoCount = patients.reduce((acc, p) => acc + p.notes.length, 0);

  // Incomplete items per patient
  const incompleteItems: { patientAlias: string; label: string }[] = [];
  patients.forEach((p) => {
    p.checklist
      .filter((item) => !item.checked)
      .forEach((item) => {
        incompleteItems.push({ patientAlias: p.alias, label: item.labelKo });
      });
  });

  return (
    <View>
      {/* Header — brand-600 per design system (session completion = trust state) */}
      <View
        className="items-center py-6"
        style={{ backgroundColor: '#0B5C5C' }}
      >
        <Text
          className="text-white text-2xl font-extrabold"
          accessibilityRole="header"
        >
          회진 완료
        </Text>
        <Text className="text-white/80 text-sm mt-1">
          {new Date(session.startedAt).toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            weekday: 'short',
          })}
        </Text>
      </View>

      {/* Stats */}
      <View className="mx-4 mt-4 bg-token-surface-elevated dark:bg-bg-d-secondary rounded-2xl px-4 shadow-sm">
        <StatRow
          icon={Clock}
          label="소요 시간"
          value={timeLabel}
          color="#10B981"
        />
        <StatRow
          icon={Users}
          label={`총 환자 (완료 ${donePatients}명)`}
          value={`${totalPatients}명 · ${completionPct}%`}
          color="#3B82F6"
        />
        <StatRow
          icon={BookOpen}
          label="조회한 가이드라인"
          value={`${lookupCount}개`}
          color="#8B5CF6"
        />
        <StatRow
          icon={FileText}
          label="작성 메모"
          value={`${memoCount}건`}
          color="#F59E0B"
        />
      </View>

      {/* Incomplete items */}
      {incompleteItems.length > 0 ? (
        <View className="mx-4 mt-4 bg-amber-50 dark:bg-amber-900/20 rounded-2xl px-4 py-3 border border-amber-200 dark:border-amber-800">
          <View className="flex-row items-center mb-2">
            <AlertTriangle size={16} color="#D97706" strokeWidth={2} />
            <Text className="ml-2 text-sm font-bold text-amber-700 dark:text-amber-300" accessibilityRole="header">
              미완 항목 ({incompleteItems.length}건)
            </Text>
          </View>
          {incompleteItems.map((item, idx) => (
            <View key={idx} className="flex-row items-center py-1.5">
              <View className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-2" />
              <Text className="text-sm text-fg-secondary dark:text-fg-d-secondary flex-1">
                {item.patientAlias} — {item.label}
              </Text>
            </View>
          ))}
        </View>
      ) : (
        <View className="mx-4 mt-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl px-4 py-3 border border-emerald-200 dark:border-emerald-800">
          <Text className="text-sm text-emerald-700 dark:text-emerald-300 text-center font-medium">
            모든 체크리스트 완료
          </Text>
        </View>
      )}
    </View>
  );
}
