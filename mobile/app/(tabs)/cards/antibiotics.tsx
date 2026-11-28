/**
 * Round 196 — DR03 경험적 항생제 가이드 스크린
 *
 * 완전 오프라인 — bundled seed data 사용. 백엔드 호출 없음.
 * F250: 모든 임상 내용 정보형/명사형. 액션 동사 (처방/투여/시행/권고) 없음.
 * F120: DisclaimerFooter 하단 고정.
 */

import {
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  FlaskConical,
  Search,
  Shield,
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
import { useSettingsStore } from '@/stores/settings';
import {
  EMPIRIC_ANTIBIOTICS,
  INFECTION_CATEGORY_META,
  INFECTION_CATEGORY_ORDER,
  type AntibioticRegimen,
  type InfectionCategory,
  type InfectionSiteGuide,
  type InfectionSeverity,
} from '@/data/empiricAntibiotics';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const F250_DISCLAIMER =
  '참고용 · 개별 환자의 감수성 결과 및 병원 항생제 감수성 현황(antibiogram) 확인 필요';

const SEVERITY_STYLE: Record<
  InfectionSeverity,
  { bg: string; text: string; dot: string; labelKo: string }
> = {
  mild: {
    bg: '#F0FDF4',
    text: '#16A34A',
    dot: '#22C55E',
    labelKo: '경증',
  },
  moderate: {
    bg: '#FFFBEB',
    text: '#D97706',
    dot: '#F59E0B',
    labelKo: '중등증',
  },
  severe: {
    bg: '#FEF2F2',
    text: '#DC2626',
    dot: '#EF4444',
    labelKo: '중증',
  },
};

// ---------------------------------------------------------------------------
// Drug row sub-component
// ---------------------------------------------------------------------------

interface DrugRowProps {
  regimen: AntibioticRegimen;
  isFirst: boolean;
}

function DrugRow({ regimen, isFirst }: DrugRowProps) {
  return (
    <View
      style={{
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderTopWidth: isFirst ? 0 : 1,
        borderTopColor: '#F3F4F6',
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
        {/* Route badge */}
        <View
          style={{
            backgroundColor: '#EFF6FF',
            paddingHorizontal: 6,
            paddingVertical: 2,
            borderRadius: 4,
            marginTop: 1,
          }}
        >
          <Text style={{ fontSize: 10, fontWeight: '700', color: '#2563EB' }}>
            {regimen.routeKo}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: '#111827' }}>
              {regimen.drugNameKo}
            </Text>
            <Text style={{ fontSize: 11, color: '#9CA3AF' }}>
              {regimen.drugNameEn}
            </Text>
          </View>
          <Text style={{ fontSize: 12, color: '#374151', marginTop: 2, fontWeight: '600' }}>
            참고 용량: {regimen.doseReference}
          </Text>
          <Text style={{ fontSize: 11, color: '#6B7280', marginTop: 1 }}>
            기간 참고: {regimen.durationReference}
          </Text>
          {regimen.notes ? (
            <Text style={{ fontSize: 11, color: '#6B7280', marginTop: 3, lineHeight: 16 }}>
              {regimen.notes}
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Regimen section sub-component
// ---------------------------------------------------------------------------

interface RegimenSectionProps {
  title: string;
  regimens: AntibioticRegimen[];
  accentColor: string;
  bgColor: string;
}

function RegimenSection({ title, regimens, accentColor, bgColor }: RegimenSectionProps) {
  if (regimens.length === 0) return null;
  return (
    <View style={{ marginTop: 8 }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 12,
          paddingBottom: 6,
          gap: 6,
        }}
      >
        <View style={{ width: 3, height: 12, borderRadius: 2, backgroundColor: accentColor }} />
        <Text style={{ fontSize: 11, fontWeight: '800', color: accentColor, letterSpacing: 0.3 }}>
          {title}
        </Text>
      </View>
      <View
        style={{
          backgroundColor: bgColor,
          borderRadius: 8,
          marginHorizontal: 12,
          overflow: 'hidden',
        }}
      >
        {regimens.map((r, i) => (
          <DrugRow key={r.id} regimen={r} isFirst={i === 0} />
        ))}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Infection site card component
// ---------------------------------------------------------------------------

interface InfectionCardProps {
  guide: InfectionSiteGuide;
  isExpanded: boolean;
  onToggle: (id: string) => void;
}

function InfectionCard({ guide, isExpanded, onToggle }: InfectionCardProps) {
  const sev = SEVERITY_STYLE[guide.severity];

  return (
    <View
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        marginBottom: 10,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 3,
        elevation: 2,
      }}
      accessibilityRole="none"
    >
      {/* Header — tap to expand */}
      <Pressable
        onPress={() => onToggle(guide.id)}
        accessibilityRole="button"
        accessibilityLabel={`${guide.siteKo}, ${sev.labelKo}. ${isExpanded ? '접기' : '펼치기'}`}
        style={({ pressed }) => ({
          paddingHorizontal: 14,
          paddingVertical: 12,
          backgroundColor: pressed ? '#F9FAFB' : '#FFFFFF',
          flexDirection: 'row',
          alignItems: 'flex-start',
        })}
      >
        {/* Shield icon */}
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            backgroundColor: '#F0FDF4',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 10,
            marginTop: 1,
          }}
        >
          <Shield size={15} color="#16A34A" strokeWidth={2} />
        </View>

        <View style={{ flex: 1 }}>
          {/* Category + severity badges */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              marginBottom: 5,
              flexWrap: 'wrap',
            }}
          >
            <View
              style={{
                backgroundColor: '#F3F4F6',
                paddingHorizontal: 7,
                paddingVertical: 2,
                borderRadius: 4,
              }}
            >
              <Text style={{ fontSize: 10, fontWeight: '700', color: '#6B7280' }}>
                {guide.categoryKo}
              </Text>
            </View>
            <View
              style={{
                backgroundColor: sev.bg,
                paddingHorizontal: 7,
                paddingVertical: 2,
                borderRadius: 4,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <View
                style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: sev.dot }}
              />
              <Text style={{ fontSize: 10, fontWeight: '800', color: sev.text }}>
                {sev.labelKo}
              </Text>
            </View>
          </View>

          {/* Site name */}
          <Text style={{ fontSize: 14, fontWeight: '700', color: '#111827', lineHeight: 20 }}>
            {guide.siteKo}
          </Text>
          <Text style={{ fontSize: 11, color: '#9CA3AF', marginTop: 1 }}>
            {guide.siteEn}
          </Text>
        </View>

        {/* Chevron */}
        <View style={{ marginLeft: 6, marginTop: 4 }}>
          {isExpanded
            ? <ChevronUp size={16} color="#9CA3AF" strokeWidth={2} />
            : <ChevronDown size={16} color="#9CA3AF" strokeWidth={2} />}
        </View>
      </Pressable>

      {/* Expanded content */}
      {isExpanded ? (
        <View
          style={{
            borderTopWidth: 1,
            borderTopColor: '#F3F4F6',
            paddingBottom: 12,
          }}
        >
          {/* Notes */}
          {guide.notes ? (
            <View style={{ paddingHorizontal: 14, paddingTop: 10 }}>
              <Text style={{ fontSize: 12, color: '#6B7280', lineHeight: 18 }}>
                {guide.notes}
              </Text>
            </View>
          ) : null}

          {/* First line */}
          <RegimenSection
            title="1차 선택 참고"
            regimens={guide.firstLine}
            accentColor="#059669"
            bgColor="#F0FDF4"
          />

          {/* Alternative */}
          <RegimenSection
            title="대안 약물 참고"
            regimens={guide.alternative}
            accentColor="#D97706"
            bgColor="#FFFBEB"
          />

          {/* Source citation */}
          <View
            style={{
              marginTop: 10,
              marginHorizontal: 12,
              padding: 8,
              backgroundColor: '#F9FAFB',
              borderRadius: 6,
              flexDirection: 'row',
              alignItems: 'flex-start',
              gap: 6,
            }}
          >
            <FlaskConical size={12} color="#9CA3AF" strokeWidth={2} />
            <Text style={{ fontSize: 11, color: '#9CA3AF', flex: 1, lineHeight: 16 }}>
              참고 출처: {guide.sourceReference}
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

type CategoryFilter = 'all' | InfectionCategory;

export default function AntibioticsScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);

  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [query, setQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  // Category pills
  const categoryPills: Array<{ key: CategoryFilter; labelKo: string }> = useMemo(() => [
    { key: 'all', labelKo: '전체' },
    ...INFECTION_CATEGORY_ORDER.map((c) => ({
      key: c as CategoryFilter,
      labelKo: INFECTION_CATEGORY_META[c].labelKo,
    })),
  ], []);

  // Filtered guides
  const filtered = useMemo(() => {
    let result = EMPIRIC_ANTIBIOTICS;

    if (activeCategory !== 'all') {
      result = result.filter((g) => g.category === activeCategory);
    }

    const q = query.trim().toLowerCase();
    if (q) {
      result = result.filter((g) => {
        const haystack = [
          g.siteKo,
          g.siteEn,
          g.categoryKo,
          g.notes,
          ...g.firstLine.map((r) => `${r.drugNameKo} ${r.drugNameEn}`),
          ...g.alternative.map((r) => `${r.drugNameKo} ${r.drugNameEn}`),
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      });
    }

    return result;
  }, [activeCategory, query]);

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

  const clearSearch = useCallback(() => {
    setQuery('');
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
      <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4 }}>
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="뒤로 가기"
              style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 14, gap: 4 }}
            >
              <ChevronLeft size={18} color="#6B7280" strokeWidth={2.2} />
              <Text style={{ fontSize: 13, color: '#6B7280', fontWeight: '600' }}>
                카드 목록
              </Text>
            </Pressable>

            <Eyebrow>감염 가이드</Eyebrow>
            <Text
              style={{
                fontSize: 26,
                fontWeight: '800',
                color: '#111827',
                letterSpacing: -0.5,
                marginTop: 4,
                lineHeight: 32,
              }}
              accessibilityRole="header"
            >
              경험적 항생제 참고
            </Text>
            <Text style={{ fontSize: 13, color: '#6B7280', marginTop: 4, lineHeight: 18 }}>
              {EMPIRIC_ANTIBIOTICS.length}개 감염 부위 · 7개 카테고리
            </Text>
          </View>

          {/* Search bar */}
          <View
            style={{
              marginHorizontal: 20,
              marginTop: 12,
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#FFFFFF',
              borderRadius: 10,
              borderWidth: 1,
              borderColor: '#E5E7EB',
              paddingHorizontal: 12,
              paddingVertical: 8,
              gap: 8,
            }}
          >
            <Search size={16} color="#9CA3AF" strokeWidth={2} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="감염 부위 또는 약물명 검색..."
              placeholderTextColor={fg.tertiary}
              style={{
                flex: 1,
                fontSize: 14,
                color: '#111827',
                paddingVertical: 0,
              }}
              accessibilityLabel="감염 부위 검색"
              returnKeyType="search"
            />
            {query.length > 0 ? (
              <Pressable
                onPress={clearSearch}
                accessibilityRole="button"
                accessibilityLabel="검색 초기화"
              >
                <X size={14} color="#9CA3AF" strokeWidth={2} />
              </Pressable>
            ) : null}
          </View>

          {/* Category pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 12,
              paddingBottom: 4,
              gap: 8,
            }}
          >
            {categoryPills.map((pill) => {
              const isActive = activeCategory === pill.key;
              return (
                <Pressable
                  key={pill.key}
                  onPress={() => setActiveCategory(pill.key)}
                  accessibilityRole="button"
                  accessibilityLabel={`${pill.labelKo} 필터`}
                  accessibilityState={{ selected: isActive }}
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 7,
                    borderRadius: 20,
                    backgroundColor: isActive ? '#059669' : '#FFFFFF',
                    borderWidth: 1,
                    borderColor: isActive ? '#059669' : '#E5E7EB',
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '700',
                      color: isActive ? '#FFFFFF' : '#374151',
                    }}
                  >
                    {pill.labelKo}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Results count */}
          <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 }}>
            <Text style={{ fontSize: 11, color: '#9CA3AF', fontWeight: '600' }}>
              {filtered.length}개 결과
            </Text>
          </View>

          {/* Cards */}
          <View style={{ paddingHorizontal: 16, paddingTop: 4 }}>
            {filtered.length === 0 ? (
              <View style={{ alignItems: 'center', paddingTop: 48 }}>
                <Text style={{ fontSize: 15, fontWeight: '700', color: '#374151' }}>
                  검색 결과 없음
                </Text>
                <Text style={{ fontSize: 13, color: '#9CA3AF', marginTop: 6 }}>
                  다른 검색어나 카테고리를 선택해보세요.
                </Text>
              </View>
            ) : (
              filtered.map((guide) => (
                <InfectionCard
                  key={guide.id}
                  guide={guide}
                  isExpanded={expandedIds.has(guide.id)}
                  onToggle={toggleExpand}
                />
              ))
            )}
          </View>

          {/* Extra disclaimer note */}
          <View
            style={{
              marginHorizontal: 16,
              marginTop: 8,
              padding: 12,
              backgroundColor: '#FFF7ED',
              borderRadius: 10,
              borderWidth: 1,
              borderColor: '#FED7AA',
            }}
          >
            <Text
              style={{ fontSize: 11, color: '#92400E', lineHeight: 17, textAlign: 'center' }}
            >
              {F250_DISCLAIMER}
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      <DisclaimerFooter lang={lang === 'en' ? 'en' : 'ko'} />
    </View>
  );
}
