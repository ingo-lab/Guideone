/**
 * GA01 — 가이드라인 업데이트 알림 스크린
 *
 * 내 분과 가이드라인 변경 사항 타임라인.
 * 완전 오프라인 — bundled guidelineChanges.ts seed 사용.
 *
 * F250: summary / scopeTopics 에 액션 동사 없음 (guidelineChanges.ts 에서 이미 보장됨).
 * F120: DisclaimerFooter 하단 고정.
 */

import {
  Bell,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  ExternalLink,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { ShareButton } from '@/ui/atoms/ShareButton';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { buildSharePayload } from '@/lib/sharing';
import { useSettingsStore } from '@/stores/settings';
import { useAuthStore } from '@/stores/auth';
import {
  useGuidelineAlertsStore,
  type AlertSpecialtyFilter,
} from '@/stores/guidelineAlerts';
import {
  getSortedChanges,
  type GuidelineChange,
} from '@/data/guidelineChanges';
import type { DepartmentCode } from '@/data/departmentPresets';

// ---------------------------------------------------------------------------
// Specialty pills config
// ---------------------------------------------------------------------------

const SPECIALTY_PILL_ORDER: DepartmentCode[] = [
  'im',
  'er',
  'sx',
  'peds',
  'anesth',
  'psych',
  'fm',
];

const SPECIALTY_PILL_META: Partial<Record<DepartmentCode, { nameKo: string }>> = {
  er: { nameKo: '응급의학' },
  im: { nameKo: '내과' },
  sx: { nameKo: '외과' },
  peds: { nameKo: '소아과' },
  anesth: { nameKo: '마취과' },
  psych: { nameKo: '정신건강의학' },
  fm: { nameKo: '산부인과' },
  intern: { nameKo: '인턴' },
  student: { nameKo: '의대생' },
  researcher: { nameKo: '연구자' },
  attending: { nameKo: '교수/펠로우' },
};

// ---------------------------------------------------------------------------
// Change type badge logic
// ---------------------------------------------------------------------------

type ChangeTypeBadge = '개정' | '신규' | '폐지';

function inferChangeType(change: GuidelineChange): ChangeTypeBadge {
  const label = change.versionLabel.toLowerCase();
  if (
    label.includes('폐지') ||
    label.includes('withdrawn') ||
    label.includes('retired')
  ) {
    return '폐지';
  }
  if (
    change.summary.includes('새로') ||
    change.summary.includes('신규')
  ) {
    return '신규';
  }
  return '개정';
}

const CHANGE_TYPE_STYLE: Record<
  ChangeTypeBadge,
  { bg: string; text: string; dot: string }
> = {
  개정: { bg: '#EFF6FF', text: '#2563EB', dot: '#60A5FA' },
  신규: { bg: '#F0FDF4', text: '#16A34A', dot: '#22C55E' },
  폐지: { bg: '#FEF2F2', text: '#DC2626', dot: '#F87171' },
};

// ---------------------------------------------------------------------------
// Date formatting
// ---------------------------------------------------------------------------

function formatDateKo(isoDate: string): string {
  try {
    const d = new Date(isoDate);
    return `${d.getFullYear()}년 ${d.getMonth() + 1}월`;
  } catch {
    return isoDate;
  }
}

// ---------------------------------------------------------------------------
// Specialty Pill
// ---------------------------------------------------------------------------

interface SpecialtyPillProps {
  label: string;
  count: number;
  isActive: boolean;
  onPress: () => void;
}

function SpecialtyPill({ label, count, isActive, onPress }: SpecialtyPillProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
      accessibilityLabel={`${label}, ${count}건`}
      style={({ pressed }) => ({
        paddingHorizontal: 13,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: isActive ? '#0F7575' : pressed ? '#F3F4F6' : '#FFFFFF',
        borderWidth: 1.5,
        borderColor: isActive ? '#0F7575' : '#E5E7EB',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
      })}
    >
      <Text
        style={{
          fontSize: 13,
          fontWeight: '700',
          color: isActive ? '#FFFFFF' : '#374151',
        }}
      >
        {label}
      </Text>
      <View
        style={{
          backgroundColor: isActive ? 'rgba(255,255,255,0.25)' : '#F3F4F6',
          borderRadius: 999,
          paddingHorizontal: 5,
          paddingVertical: 1,
          minWidth: 18,
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            fontSize: 10,
            fontWeight: '800',
            color: isActive ? '#FFFFFF' : '#9CA3AF',
          }}
        >
          {count}
        </Text>
      </View>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Change card
// ---------------------------------------------------------------------------

interface ChangeCardProps {
  change: GuidelineChange;
  read: boolean;
  onRead: (id: string) => void;
}

function ChangeCard({ change, read, onRead }: ChangeCardProps) {
  const [expanded, setExpanded] = useState(false);
  const changeType = inferChangeType(change);
  const typeStyle = CHANGE_TYPE_STYLE[changeType];

  const handleToggle = useCallback(() => {
    setExpanded((prev) => !prev);
    if (!read) {
      onRead(change.id);
    }
  }, [read, onRead, change.id]);

  const handleSourceLink = useCallback(() => {
    Linking.openURL(change.sourceUrl).catch(() => {
      // Non-fatal: user's device may not handle URL
    });
  }, [change.sourceUrl]);

  return (
    <Pressable
      onPress={handleToggle}
      accessibilityRole="button"
      accessibilityLabel={`${change.society} ${change.versionLabel}, ${changeType}, ${read ? '열람됨' : '미열람'}`}
      accessibilityState={{ expanded }}
      style={({ pressed }) => ({
        backgroundColor: pressed ? '#F9FAFB' : '#FFFFFF',
        borderRadius: 16,
        marginBottom: 10,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: read ? '#E5E7EB' : '#BBF7D0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: read ? 0.04 : 0.07,
        shadowRadius: 3,
        elevation: read ? 1 : 3,
      })}
    >
      {/* Unread left accent bar */}
      {!read ? (
        <View
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: 3,
            backgroundColor: '#10B981',
          }}
        />
      ) : null}

      <View style={{ padding: 14, paddingLeft: read ? 14 : 17 }}>
        {/* Date + change type + department row */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 8,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              flex: 1,
              flexWrap: 'wrap',
            }}
          >
            {/* Date badge */}
            <View
              style={{
                backgroundColor: '#F3F4F6',
                borderRadius: 6,
                paddingHorizontal: 7,
                paddingVertical: 3,
              }}
            >
              <Text style={{ fontSize: 10, fontWeight: '700', color: '#6B7280' }}>
                {formatDateKo(change.publishedDate)}
              </Text>
            </View>

            {/* Change type badge */}
            <View
              style={{
                backgroundColor: typeStyle.bg,
                borderRadius: 6,
                paddingHorizontal: 7,
                paddingVertical: 3,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <View
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: 3,
                  backgroundColor: typeStyle.dot,
                }}
              />
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: '800',
                  color: typeStyle.text,
                }}
              >
                {changeType}
              </Text>
            </View>

            {/* Department tag */}
            <Text style={{ fontSize: 10, fontWeight: '600', color: '#9CA3AF' }}>
              {change.departmentKo}
            </Text>
          </View>

          {/* Share button — RS01 */}
          <ShareButton
            payload={buildSharePayload(
              'guideline',
              change.id,
              change.versionLabel,
              `${change.society} · ${change.departmentKo}`,
            )}
            size="sm"
            variant="icon"
          />

          {expanded ? (
            <ChevronUp size={14} color="#9CA3AF" strokeWidth={2.2} />
          ) : (
            <ChevronDown size={14} color="#9CA3AF" strokeWidth={2.2} />
          )}
        </View>

        {/* Society label */}
        <Text
          style={{
            fontSize: 11,
            fontWeight: '600',
            color: '#6B7280',
            marginBottom: 4,
          }}
        >
          {change.society}
        </Text>

        {/* Version label (guideline title) */}
        <Text
          style={{
            fontSize: 15,
            fontWeight: '700',
            color: '#111827',
            lineHeight: 21,
            marginBottom: expanded ? 10 : 0,
          }}
        >
          {change.versionLabel}
        </Text>

        {/* Expanded body */}
        {expanded ? (
          <>
            <Text
              style={{
                fontSize: 13,
                color: '#4B5563',
                lineHeight: 20,
                marginBottom: 10,
              }}
            >
              {change.summary}
            </Text>

            {/* Scope topics */}
            {change.scopeTopics.length > 0 ? (
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  gap: 5,
                  marginBottom: 12,
                }}
              >
                {change.scopeTopics.map((topic) => (
                  <View
                    key={topic}
                    style={{
                      backgroundColor: '#F3F4F6',
                      borderRadius: 6,
                      paddingHorizontal: 7,
                      paddingVertical: 3,
                    }}
                    accessibilityLabel={`관련 항목: ${topic}`}
                  >
                    <Text
                      style={{
                        fontSize: 10,
                        color: '#6B7280',
                        fontWeight: '600',
                      }}
                    >
                      {topic}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}

            {/* Source link */}
            <Pressable
              onPress={handleSourceLink}
              accessibilityRole="link"
              accessibilityLabel={`${change.society} 원문 확인`}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
                alignSelf: 'flex-start',
                opacity: pressed ? 0.6 : 1,
              })}
            >
              <Text
                style={{
                  fontSize: 12,
                  color: '#0F7575',
                  fontWeight: '700',
                }}
              >
                원문 확인
              </Text>
              <ExternalLink size={12} color="#0F7575" strokeWidth={2.2} />
            </Pressable>
          </>
        ) : null}
      </View>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Empty state
// ---------------------------------------------------------------------------

function EmptyState({ filter }: { filter: AlertSpecialtyFilter }) {
  const label =
    filter === 'all'
      ? '모든 분과'
      : (SPECIALTY_PILL_META[filter as DepartmentCode]?.nameKo ?? String(filter));
  return (
    <View
      style={{
        alignItems: 'center',
        paddingTop: 48,
        paddingBottom: 24,
        paddingHorizontal: 32,
      }}
    >
      <Bell size={32} color="#D1D5DB" strokeWidth={1.5} />
      <Text
        style={{
          fontSize: 15,
          fontWeight: '700',
          color: '#374151',
          marginTop: 16,
          marginBottom: 8,
          textAlign: 'center',
        }}
      >
        변경 사항 없음
      </Text>
      <Text
        style={{
          fontSize: 13,
          color: '#9CA3AF',
          textAlign: 'center',
          lineHeight: 19,
        }}
      >
        {label}에 해당하는{'\n'}가이드라인 변경 내역이 없습니다.
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function GuidelineAlertsScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const userDepartment = useAuthStore((s) => s.user?.department);

  const {
    specialtyFilter,
    setSpecialtyFilter,
    markRead,
    isRead,
    getUnreadCount,
  } = useGuidelineAlertsStore();

  // Auto-select user's department on mount when filter is still default 'all'
  const [hasAutoSelected, setHasAutoSelected] = useState(false);
  useEffect(() => {
    if (!hasAutoSelected && specialtyFilter === 'all' && userDepartment) {
      setSpecialtyFilter(userDepartment);
      setHasAutoSelected(true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const allChanges = useMemo(() => getSortedChanges(), []);

  const filteredChanges = useMemo(() => {
    if (specialtyFilter === 'all') return allChanges;
    return allChanges.filter((c) => c.department === specialtyFilter);
  }, [allChanges, specialtyFilter]);

  const specialtyCounts = useMemo(() => {
    const counts: Record<string, number> = { all: allChanges.length };
    for (const c of allChanges) {
      counts[c.department] = (counts[c.department] ?? 0) + 1;
    }
    return counts;
  }, [allChanges]);

  const totalUnread = getUnreadCount();
  const filteredUnread = getUnreadCount(specialtyFilter);

  const handleMarkRead = useCallback(
    (id: string) => {
      markRead(id);
    },
    [markRead],
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
      <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 100 }}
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
              <Text style={{ fontSize: 14, color: '#0F7575', fontWeight: '600' }}>
                ClinRef
              </Text>
            </Pressable>

            <Eyebrow color="#0F7575">가이드라인 알림</Eyebrow>

            <Text
              style={{
                fontSize: 26,
                fontWeight: '800',
                color: '#111827',
                lineHeight: 33,
                marginBottom: 6,
              }}
            >
              내 분과 가이드라인{'\n'}변경 사항
            </Text>

            {/* Stats row */}
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}
            >
              <Text style={{ fontSize: 13, color: '#6B7280', lineHeight: 18 }}>
                {allChanges.length}건 · 완전 오프라인
              </Text>
              {totalUnread > 0 ? (
                <View
                  style={{
                    backgroundColor: '#10B981',
                    borderRadius: 999,
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                  }}
                  accessibilityLabel={`미열람 ${totalUnread}건`}
                >
                  <Text style={{ fontSize: 10, fontWeight: '800', color: '#FFFFFF' }}>
                    미열람 {totalUnread}건
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          {/* ── Specialty filter pills ───────────────────────────────────── */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingVertical: 12,
              gap: 8,
            }}
          >
            <SpecialtyPill
              label="전체"
              count={specialtyCounts.all ?? 0}
              isActive={specialtyFilter === 'all'}
              onPress={() => setSpecialtyFilter('all')}
            />
            {SPECIALTY_PILL_ORDER.map((code) => {
              const meta = SPECIALTY_PILL_META[code];
              const count = specialtyCounts[code] ?? 0;
              return (
                <SpecialtyPill
                  key={code}
                  label={meta?.nameKo ?? code}
                  count={count}
                  isActive={specialtyFilter === code}
                  onPress={() => setSpecialtyFilter(code)}
                />
              );
            })}
          </ScrollView>

          {/* ── Results header ───────────────────────────────────────────── */}
          <View
            style={{
              paddingHorizontal: 20,
              paddingBottom: 8,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Text style={{ fontSize: 12, color: '#9CA3AF', fontWeight: '600' }}>
              {filteredChanges.length}건 · 최신순
            </Text>
            {filteredUnread > 0 ? (
              <Text
                style={{ fontSize: 12, color: '#10B981', fontWeight: '700' }}
                accessibilityLabel={`미열람 ${filteredUnread}건`}
              >
                미열람 {filteredUnread}건
              </Text>
            ) : null}
          </View>

          {/* ── Change cards ────────────────────────────────────────────── */}
          <View style={{ paddingHorizontal: 16 }}>
            {filteredChanges.length === 0 ? (
              <EmptyState filter={specialtyFilter} />
            ) : (
              filteredChanges.map((change) => (
                <ChangeCard
                  key={change.id}
                  change={change}
                  read={isRead(change.id)}
                  onRead={handleMarkRead}
                />
              ))
            )}
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* ── Sticky disclaimer ───────────────────────────────────────────── */}
      <DisclaimerFooter lang={lang} />
    </View>
  );
}
