/**
 * CT01 — 임상 팁 스크린
 *
 * 완전 오프라인 — bundled seed data 사용. 백엔드 호출 없음.
 * F250: 모든 임상 내용 정보형/명사형. 액션 동사 (처방/투여/시행/권고) 없음.
 * F120: DisclaimerFooter 하단 고정.
 */

import {
  BookOpen,
  ChevronLeft,
  MessageCircle,
  PenLine,
  ThumbsUp,
  Users,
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
import { ShareButton } from '@/ui/atoms/ShareButton';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { InlineSearchBar } from '@/ui/molecules/InlineSearchBar';
import { buildSharePayload } from '@/lib/sharing';
import { useSettingsStore } from '@/stores/settings';
import { useClinicalTipsStore, type SpecialtyFilter, type CategoryFilter } from '@/stores/clinicalTips';
import {
  CATEGORY_META,
  CLINICAL_TIPS,
  TIP_SPECIALTY_META,
  TIP_SPECIALTY_ORDER,
  type ClinicalTip,
  type TipCategory,
} from '@/data/clinicalTips';
import {
  DEPARTMENTS,
  ROLE_LABELS,
  ROLE_ORDER,
  matchesDepartment,
} from '@/data/communityDepartments';
import type { Segment } from '@/stores/auth';

// ---------------------------------------------------------------------------
// Category visual config
// ---------------------------------------------------------------------------

const CATEGORY_STYLE: Record<
  TipCategory,
  { badgeBg: string; badgeText: string; borderAccent: string; dotBg: string }
> = {
  pearl: {
    badgeBg: '#F0FDF4',
    badgeText: '#16A34A',
    borderAccent: '#86EFAC',
    dotBg: '#22C55E',
  },
  pitfall: {
    badgeBg: '#FFFBEB',
    badgeText: '#D97706',
    borderAccent: '#FDE68A',
    dotBg: '#F59E0B',
  },
  protocol: {
    badgeBg: '#EFF6FF',
    badgeText: '#2563EB',
    borderAccent: '#BFDBFE',
    dotBg: '#60A5FA',
  },
  efficiency: {
    badgeBg: '#FAF5FF',
    badgeText: '#7C3AED',
    borderAccent: '#DDD6FE',
    dotBg: '#A78BFA',
  },
};

// ---------------------------------------------------------------------------
// Tip card component
// ---------------------------------------------------------------------------

interface TipCardProps {
  tip: ClinicalTip;
  helpful: boolean;
  helpfulCount: number;
  onToggleHelpful: (id: string) => void;
  /** Issue #8 — routes into the community so users can discuss this tip. */
  onComment: (tip: ClinicalTip) => void;
}

// RS01: build share payload from a ClinicalTip
function buildTipSharePayload(tip: ClinicalTip) {
  return buildSharePayload(
    'tip',
    tip.id,
    tip.title,
    `${tip.specialtyKo} · ${CATEGORY_META[tip.category].ko}`,
  );
}

function TipCard({ tip, helpful, helpfulCount, onToggleHelpful, onComment }: TipCardProps) {
  const cs = CATEGORY_STYLE[tip.category];
  const cm = CATEGORY_META[tip.category];

  return (
    <View
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        marginBottom: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 2,
      }}
      accessibilityRole="none"
      accessibilityLabel={`${tip.title}, ${cm.ko}`}
    >
      {/* Left accent bar */}
      <View
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: 3,
          backgroundColor: cs.dotBg,
        }}
      />

      {/* Card body */}
      <View style={{ paddingLeft: 16, paddingRight: 16, paddingTop: 14, paddingBottom: 12 }}>
        {/* Category badge row */}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 6 }}>
          <View
            style={{
              backgroundColor: cs.badgeBg,
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 999,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <View
              style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: cs.dotBg }}
            />
            <Text
              style={{
                fontSize: 10,
                fontWeight: '800',
                color: cs.badgeText,
                letterSpacing: 0.4,
              }}
            >
              {cm.ko}
            </Text>
          </View>

          <Text style={{ fontSize: 10, fontWeight: '700', color: '#9CA3AF' }}>
            {tip.specialtyKo}
          </Text>
        </View>

        {/* Title */}
        <Text
          style={{
            fontSize: 15,
            fontWeight: '700',
            color: '#111827',
            lineHeight: 21,
            marginBottom: 8,
          }}
        >
          {tip.title}
        </Text>

        {/* Body */}
        <Text
          style={{
            fontSize: 13,
            color: '#4B5563',
            lineHeight: 20,
            marginBottom: 10,
          }}
        >
          {tip.body}
        </Text>

        {/* Related guideline keywords */}
        {tip.relatedGuidelineKeywords.length > 0 ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginBottom: 12 }}>
            {tip.relatedGuidelineKeywords.map((kw) => (
              <View
                key={kw}
                style={{
                  backgroundColor: '#F3F4F6',
                  borderRadius: 6,
                  paddingHorizontal: 7,
                  paddingVertical: 3,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 3,
                }}
                accessibilityLabel={`관련 키워드: ${kw}`}
              >
                <BookOpen size={9} color="#6B7280" strokeWidth={2} />
                <Text style={{ fontSize: 10, color: '#6B7280', fontWeight: '600' }}>{kw}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {/* Footer row */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTopWidth: 1,
            borderTopColor: '#F3F4F6',
            paddingTop: 10,
          }}
        >
          {/* Author + evidence level */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
            <Text
              style={{ fontSize: 11, color: '#6B7280', fontWeight: '600' }}
              numberOfLines={1}
            >
              {tip.authorAlias}
            </Text>
            <View
              style={{
                backgroundColor: '#F3F4F6',
                borderRadius: 4,
                paddingHorizontal: 6,
                paddingVertical: 2,
              }}
            >
              <Text
                style={{ fontSize: 9, color: '#9CA3AF', fontWeight: '700', letterSpacing: 0.3 }}
              >
                {tip.evidenceLevelKo}
              </Text>
            </View>
          </View>

          {/* Share button — RS01 */}
          <ShareButton
            payload={buildTipSharePayload(tip)}
            size="sm"
            variant="icon"
          />

          {/* 댓글 — Issue #8: bridge into the community to discuss this tip */}
          <Pressable
            onPress={() => onComment(tip)}
            accessibilityRole="button"
            accessibilityLabel="커뮤니티에서 이 팁 의견 보기"
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              paddingHorizontal: 10,
              paddingVertical: 6,
              borderRadius: 999,
              backgroundColor: pressed ? '#F3F4F6' : 'transparent',
              borderWidth: 1,
              borderColor: '#E5E7EB',
            })}
          >
            <MessageCircle size={12} color="#0F7575" strokeWidth={2.2} />
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#0F7575' }}>
              댓글
            </Text>
          </Pressable>

          {/* Helpful button */}
          <Pressable
            onPress={() => onToggleHelpful(tip.id)}
            accessibilityRole="button"
            accessibilityLabel={`도움됨 ${helpful ? '취소' : '표시'}, 현재 ${helpfulCount}명`}
            accessibilityState={{ selected: helpful }}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              paddingHorizontal: 10,
              paddingVertical: 6,
              borderRadius: 999,
              backgroundColor: helpful ? '#ECFDF5' : pressed ? '#F3F4F6' : 'transparent',
              borderWidth: 1,
              borderColor: helpful ? '#6EE7B7' : '#E5E7EB',
            })}
          >
            <ThumbsUp
              size={12}
              color={helpful ? '#059669' : '#9CA3AF'}
              strokeWidth={2.2}
              fill={helpful ? '#059669' : 'none'}
            />
            <Text
              style={{
                fontSize: 12,
                fontWeight: '700',
                color: helpful ? '#059669' : '#9CA3AF',
              }}
            >
              {helpfulCount}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Specialty filter pill
// ---------------------------------------------------------------------------

interface SpecialtyPillProps {
  label: string;
  count: number;
  isActive: boolean;
  onPress: () => void;
  accessibilityLabel: string;
}

function SpecialtyPill({ label, count, isActive, onPress, accessibilityLabel }: SpecialtyPillProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
      accessibilityLabel={accessibilityLabel}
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
// Category filter pill
// ---------------------------------------------------------------------------

interface CategoryPillProps {
  label: string;
  isActive: boolean;
  onPress: () => void;
  category: TipCategory | 'all';
}

function CategoryPill({ label, isActive, onPress, category }: CategoryPillProps) {
  const cs = category !== 'all' ? CATEGORY_STYLE[category] : null;
  const activeBg = cs ? cs.badgeBg : '#F0FDF4';
  const activeText = cs ? cs.badgeText : '#16A34A';
  const activeBorder = cs ? cs.borderAccent : '#86EFAC';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
      accessibilityLabel={`${label} 카테고리 필터`}
      style={({ pressed }) => ({
        paddingHorizontal: 11,
        paddingVertical: 6,
        borderRadius: 999,
        backgroundColor: isActive ? activeBg : pressed ? '#F9FAFB' : '#FFFFFF',
        borderWidth: 1.5,
        borderColor: isActive ? activeBorder : '#E5E7EB',
      })}
    >
      <Text
        style={{
          fontSize: 12,
          fontWeight: '700',
          color: isActive ? activeText : '#6B7280',
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Empty state
// ---------------------------------------------------------------------------

function EmptyState() {
  return (
    <View
      style={{ alignItems: 'center', paddingTop: 48, paddingBottom: 24, paddingHorizontal: 32 }}
    >
      <Text style={{ fontSize: 28, marginBottom: 12 }}>🔍</Text>
      <Text
        style={{
          fontSize: 15,
          fontWeight: '700',
          color: '#374151',
          marginBottom: 8,
          textAlign: 'center',
        }}
      >
        해당 조건의 팁 없음
      </Text>
      <Text
        style={{ fontSize: 13, color: '#9CA3AF', textAlign: 'center', lineHeight: 19 }}
      >
        다른 분과나 카테고리로{'\n'}검색해보세요.
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function ClinicalTipsScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);

  const {
    specialtyFilter,
    categoryFilter,
    searchQuery,
    helpfulVotes,
    setSpecialtyFilter,
    setCategoryFilter,
    setSearchQuery,
    toggleHelpful,
    isHelpful,
    getHelpfulCount,
    getFilteredTips,
  } = useClinicalTipsStore();

  // Issue #8 — 과(department) filter overlaid on the tips surface. Local state
  // (transient, like the existing pills). 'all' = 전체. Filters the curated
  // tips list by matching specialtyKo via the shared matchesDepartment helper.
  const [activeDepartment, setActiveDepartment] = useState<'all' | string>('all');

  const filteredTips = useMemo(
    () =>
      getFilteredTips().filter((tip) =>
        matchesDepartment(activeDepartment, tip.specialtyKo),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [specialtyFilter, categoryFilter, searchQuery, helpfulVotes, activeDepartment],
  );

  // Issue #8 — bridge handlers into the community surface.
  const goWriteCommunity = useCallback(() => {
    // Preset the composer to the clinical-note category (compose reads ?category=).
    router.push('/(tabs)/community/compose?category=note');
  }, [router]);

  const handleComment = useCallback(
    (_tip: ClinicalTip) => {
      // Lowest-risk wiring: open the community feed where comment/reply threads
      // live. The feed's 과/직업 filters let the user scope to the same topic.
      router.push('/(tabs)/community');
    },
    [router],
  );

  const specialtyCounts = useMemo(() => {
    const counts: Record<string, number> = { all: CLINICAL_TIPS.length };
    for (const tip of CLINICAL_TIPS) {
      counts[tip.specialty] = (counts[tip.specialty] ?? 0) + 1;
    }
    return counts;
  }, []);

  const handleToggleHelpful = useCallback(
    (tipId: string) => {
      toggleHelpful(tipId);
    },
    [toggleHelpful],
  );

  const hasActiveFilters =
    specialtyFilter !== 'all' ||
    categoryFilter !== 'all' ||
    activeDepartment !== 'all' ||
    searchQuery.trim().length > 0;

  const clearFilters = useCallback(() => {
    setSpecialtyFilter('all');
    setCategoryFilter('all');
    setActiveDepartment('all');
    setSearchQuery('');
  }, [setSpecialtyFilter, setCategoryFilter, setSearchQuery]);

  return (
    <View style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
      <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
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
              <Text style={{ fontSize: 14, color: '#0F7575', fontWeight: '600' }}>뒤로</Text>
            </Pressable>

            <Eyebrow color="#0F7575">임상 팁</Eyebrow>

            <Text
              style={{
                fontSize: 26,
                fontWeight: '800',
                color: '#111827',
                lineHeight: 33,
                marginBottom: 6,
              }}
            >
              동료 의사들의{'\n'}진료 참고 팁
            </Text>

            <Text
              style={{ fontSize: 13, color: '#6B7280', lineHeight: 18, marginBottom: 16 }}
            >
              9개 분과 · {CLINICAL_TIPS.length}개 팁 · 커뮤니티 연결
            </Text>

            {/* Issue #8 — community bridge CTAs: 글쓰기 + 커뮤니티 보기 */}
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
              <Pressable
                onPress={goWriteCommunity}
                accessibilityRole="button"
                accessibilityLabel="커뮤니티에 글쓰기"
                style={({ pressed }) => ({
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  paddingVertical: 11,
                  borderRadius: 12,
                  backgroundColor: '#0F7575',
                  opacity: pressed ? 0.85 : 1,
                })}
              >
                <PenLine size={15} color="#FFFFFF" strokeWidth={2.2} />
                <Text style={{ fontSize: 13, fontWeight: '800', color: '#FFFFFF' }}>
                  글쓰기
                </Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/(tabs)/community')}
                accessibilityRole="button"
                accessibilityLabel="커뮤니티 피드 보기"
                style={({ pressed }) => ({
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  paddingVertical: 11,
                  borderRadius: 12,
                  backgroundColor: pressed ? '#F3F4F6' : '#FFFFFF',
                  borderWidth: 1.5,
                  borderColor: '#0F7575',
                })}
              >
                <Users size={15} color="#0F7575" strokeWidth={2.2} />
                <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F7575' }}>
                  커뮤니티
                </Text>
              </Pressable>
            </View>

            {/* Category stats badges */}
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              {(['pearl', 'pitfall', 'protocol', 'efficiency'] as TipCategory[]).map((cat) => {
                const cm = CATEGORY_META[cat];
                const cs = CATEGORY_STYLE[cat];
                const cnt = CLINICAL_TIPS.filter((t) => t.category === cat).length;
                return (
                  <View
                    key={cat}
                    style={{
                      backgroundColor: cs.badgeBg,
                      borderRadius: 8,
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 5,
                    }}
                  >
                    <View
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: cs.dotBg,
                      }}
                    />
                    <Text style={{ fontSize: 11, fontWeight: '700', color: cs.badgeText }}>
                      {cm.ko} {cnt}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>

          {/* ── Search ──────────────────────────────────────────────────── */}
          <View style={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 2 }}>
            <InlineSearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="팁 검색 (예: troponin, 탈수, NIHSS)"
              accessibilityLabel="임상 팁 검색"
            />
          </View>

          {/* ── Specialty filter pills ───────────────────────────────────── */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12, gap: 8 }}
          >
            <SpecialtyPill
              label="전체"
              count={specialtyCounts.all ?? 0}
              isActive={specialtyFilter === 'all'}
              onPress={() => setSpecialtyFilter('all')}
              accessibilityLabel={`전체 분과, ${specialtyCounts.all ?? 0}개 팁`}
            />
            {TIP_SPECIALTY_ORDER.map((key) => {
              const meta = TIP_SPECIALTY_META[key];
              const count = specialtyCounts[key] ?? 0;
              return (
                <SpecialtyPill
                  key={key}
                  label={meta.nameKo}
                  count={count}
                  isActive={specialtyFilter === key}
                  onPress={() => setSpecialtyFilter(key as SpecialtyFilter)}
                  accessibilityLabel={`${meta.nameKo} 분과, ${count}개 팁`}
                />
              );
            })}
          </ScrollView>

          {/* ── Category filter pills ────────────────────────────────────── */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 12, gap: 7 }}
          >
            <CategoryPill
              label="전체"
              isActive={categoryFilter === 'all'}
              onPress={() => setCategoryFilter('all')}
              category="all"
            />
            {(['pearl', 'pitfall', 'protocol', 'efficiency'] as TipCategory[]).map((cat) => (
              <CategoryPill
                key={cat}
                label={CATEGORY_META[cat].ko}
                isActive={categoryFilter === cat}
                onPress={() => setCategoryFilter(cat as CategoryFilter)}
                category={cat}
              />
            ))}
          </ScrollView>

          {/* ── 과(department) filter pills — Issue #8 ────────────────────── */}
          <View style={{ paddingHorizontal: 20, paddingBottom: 4 }}>
            <Text style={{ fontSize: 10, fontWeight: '800', color: '#9CA3AF', letterSpacing: 0.6, textTransform: 'uppercase' }}>
              분과
            </Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 12, gap: 7 }}
          >
            <CategoryPill
              label="전체"
              isActive={activeDepartment === 'all'}
              onPress={() => setActiveDepartment('all')}
              category="all"
            />
            {DEPARTMENTS.map((d) => (
              <CategoryPill
                key={d}
                label={d}
                isActive={activeDepartment === d}
                onPress={() => setActiveDepartment(activeDepartment === d ? 'all' : d)}
                category="all"
              />
            ))}
          </ScrollView>

          {/* ── 직업(role) bridge pills — Issue #8 ─────────────────────────── */}
          <View style={{ paddingHorizontal: 20, paddingBottom: 4 }}>
            <Text style={{ fontSize: 10, fontWeight: '800', color: '#9CA3AF', letterSpacing: 0.6, textTransform: 'uppercase' }}>
              직업 · 커뮤니티에서 보기
            </Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 12, gap: 7 }}
          >
            {ROLE_ORDER.map((role: Segment) => (
              <Pressable
                key={role}
                onPress={() => router.push('/(tabs)/community')}
                accessibilityRole="button"
                accessibilityLabel={`${ROLE_LABELS[role]} 커뮤니티 글 보기`}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                  paddingHorizontal: 11,
                  paddingVertical: 6,
                  borderRadius: 999,
                  backgroundColor: pressed ? '#F0FDFA' : '#FFFFFF',
                  borderWidth: 1.5,
                  borderColor: '#E5E7EB',
                })}
              >
                <Users size={11} color="#0F7575" strokeWidth={2.2} />
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#374151' }}>
                  {ROLE_LABELS[role]}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* ── Results header ───────────────────────────────────────────── */}
          <View
            style={{
              paddingHorizontal: 20,
              paddingBottom: 10,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Text style={{ fontSize: 12, color: '#9CA3AF', fontWeight: '600' }}>
              {filteredTips.length}개 팁
            </Text>
            {hasActiveFilters ? (
              <Pressable
                onPress={clearFilters}
                accessibilityRole="button"
                accessibilityLabel="모든 필터 초기화"
                style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
              >
                <Text style={{ fontSize: 12, color: '#0F7575', fontWeight: '700' }}>
                  필터 초기화
                </Text>
              </Pressable>
            ) : null}
          </View>

          {/* ── Tip cards ───────────────────────────────────────────────── */}
          <View style={{ paddingHorizontal: 16 }}>
            {filteredTips.length === 0 ? (
              <EmptyState />
            ) : (
              filteredTips.map((tip) => (
                <TipCard
                  key={tip.id}
                  tip={tip}
                  helpful={isHelpful(tip.id)}
                  helpfulCount={getHelpfulCount(tip)}
                  onToggleHelpful={handleToggleHelpful}
                  onComment={handleComment}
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
