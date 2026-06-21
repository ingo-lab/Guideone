/**
 * Round 192 — NS01 당직 서바이벌 키트 스크린
 *
 * 완전 오프라인 — bundled data 사용. 백엔드 호출 없음.
 * F250: 모든 체크리스트 항목 정보형/명사형 (데이터에서 보장됨).
 */

import { useRouter } from 'expo-router';
import {
  AlertTriangle,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Moon,
  Pill,
  Search,
  Stethoscope,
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

import { t } from '@/i18n/strings';
import {
  NIGHT_SHIFT_PROTOCOLS,
  NIGHT_SHIFT_SPECIALTIES,
  SPECIALTY_ORDER,
  type NightShiftProtocol,
  type NightShiftSpecialty,
  type ProtocolUrgency,
} from '@/data/nightShiftKit';
import { buildSharePayload } from '@/lib/sharing';
import { useSettingsStore } from '@/stores/settings';
import { ShareButton } from '@/ui/atoms/ShareButton';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const URGENCY_META: Record<
  ProtocolUrgency,
  { label: string }
> = {
  critical: { label: '긴급' },
  high:     { label: '높음' },
  moderate: { label: '보통' },
};

const URGENCY_COLORS: Record<
  ProtocolUrgency,
  { bg: string; border: string; barColor: string; badgeBg: string; badgeText: string; dotBg: string }
> = {
  critical: {
    bg: '#FEF2F2',
    border: '#FECACA',
    barColor: '#EF4444',
    badgeBg: '#FEF2F2',
    badgeText: '#DC2626',
    dotBg: '#EF4444',
  },
  high: {
    bg: '#FFFBEB',
    border: '#FDE68A',
    barColor: '#F59E0B',
    badgeBg: '#FFFBEB',
    badgeText: '#D97706',
    dotBg: '#F59E0B',
  },
  moderate: {
    bg: '#EFF6FF',
    border: '#BFDBFE',
    barColor: '#60A5FA',
    badgeBg: '#EFF6FF',
    badgeText: '#2563EB',
    dotBg: '#60A5FA',
  },
};

// ---------------------------------------------------------------------------
// Protocol card component
// ---------------------------------------------------------------------------

interface ProtocolCardProps {
  protocol: NightShiftProtocol;
  onScorePress: (scoreId: string) => void;
  onDrugPress: (drugId: string) => void;
}

function ProtocolCard({ protocol, onScorePress, onDrugPress }: ProtocolCardProps) {
  const [expanded, setExpanded] = useState(false);
  const uc = URGENCY_COLORS[protocol.urgency];
  const um = URGENCY_META[protocol.urgency];

  const toggleExpand = useCallback(() => {
    setExpanded((prev) => !prev);
  }, []);

  return (
    <View
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        marginBottom: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: uc.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
        elevation: 2,
      }}
      accessibilityRole="none"
      accessibilityLabel={`${protocol.title} 프로토콜, 긴급도: ${um.label}`}
    >
      {/* Card header — tappable */}
      <Pressable
        onPress={toggleExpand}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={`${protocol.title} ${expanded ? '접기' : '펼치기'}`}
        style={({ pressed }) => ({
          backgroundColor: pressed ? uc.bg : '#FFFFFF',
          padding: 16,
        })}
      >
        <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
          {/* Left urgency bar */}
          <View
            style={{
              width: 4,
              borderRadius: 2,
              backgroundColor: uc.barColor,
              marginRight: 12,
              alignSelf: 'stretch',
              minHeight: 44,
            }}
          />

          <View style={{ flex: 1 }}>
            {/* Urgency badge */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 7,
                gap: 6,
              }}
            >
              <View
                style={{
                  backgroundColor: uc.badgeBg,
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                  borderRadius: 999,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <AlertTriangle size={10} color={uc.badgeText} strokeWidth={2.5} />
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: '800',
                    color: uc.badgeText,
                    letterSpacing: 0.5,
                  }}
                >
                  {um.label}
                </Text>
              </View>
            </View>

            {/* Title */}
            <Text
              style={{
                fontSize: 17,
                fontWeight: '700',
                color: '#111827',
                lineHeight: 22,
                marginBottom: 3,
              }}
            >
              {protocol.title}
            </Text>
            <Text style={{ fontSize: 12, color: '#6B7280', marginBottom: 6 }}>
              {protocol.titleEn}
            </Text>

            {/* When */}
            <Text
              style={{
                fontSize: 13,
                color: '#4B5563',
                lineHeight: 18,
              }}
              numberOfLines={expanded ? undefined : 2}
            >
              {protocol.when}
            </Text>
          </View>

          {/* Share button — RS01 */}
          <ShareButton
            payload={buildSharePayload(
              'protocol',
              protocol.id,
              protocol.title,
              `${URGENCY_META[protocol.urgency].label} · ${protocol.titleEn}`,
            )}
            size="sm"
            variant="icon"
          />

          {/* Chevron */}
          <View style={{ marginLeft: 8, paddingTop: 4 }}>
            {expanded ? (
              <ChevronUp size={18} color="#9CA3AF" strokeWidth={2.2} />
            ) : (
              <ChevronDown size={18} color="#9CA3AF" strokeWidth={2.2} />
            )}
          </View>
        </View>
      </Pressable>

      {/* Expanded body */}
      {expanded ? (
        <View style={{ backgroundColor: uc.bg, paddingHorizontal: 16, paddingBottom: 16 }}>
          <View style={{ height: 1, backgroundColor: uc.border, marginBottom: 14 }} />

          {/* Checklist */}
          <Text
            style={{
              fontSize: 10,
              fontWeight: '800',
              color: '#6B7280',
              letterSpacing: 1.2,
              textTransform: 'uppercase',
              marginBottom: 10,
            }}
          >
            초기 대응 참고 목록
          </Text>

          {protocol.checklist.map((item, idx) => (
            <View
              key={idx}
              style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 }}
            >
              <View
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 10,
                  backgroundColor: '#FFFFFF',
                  borderWidth: 1.5,
                  borderColor: uc.border,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 10,
                  marginTop: 1,
                  flexShrink: 0,
                }}
              >
                <Text style={{ fontSize: 9, fontWeight: '800', color: '#9CA3AF' }}>
                  {idx + 1}
                </Text>
              </View>
              <Text style={{ flex: 1, fontSize: 13, color: '#374151', lineHeight: 19 }}>
                {item}
              </Text>
            </View>
          ))}

          {/* Tips */}
          {protocol.tips.length > 0 ? (
            <View style={{ marginTop: 12 }}>
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: '800',
                  color: '#6B7280',
                  letterSpacing: 1.2,
                  textTransform: 'uppercase',
                  marginBottom: 8,
                }}
              >
                실용 팁
              </Text>
              {protocol.tips.map((tip, idx) => (
                <View
                  key={idx}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'flex-start',
                    marginBottom: 6,
                    backgroundColor: '#FFFFFF',
                    borderRadius: 8,
                    padding: 10,
                    borderWidth: 1,
                    borderColor: uc.border,
                  }}
                >
                  <Text style={{ fontSize: 13, marginRight: 6 }}>💡</Text>
                  <Text style={{ flex: 1, fontSize: 12, color: '#374151', lineHeight: 17 }}>
                    {tip}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}

          {/* Related scores */}
          {protocol.relatedScoreIds.length > 0 ? (
            <View style={{ marginTop: 12 }}>
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: '800',
                  color: '#6B7280',
                  letterSpacing: 1.2,
                  textTransform: 'uppercase',
                  marginBottom: 8,
                }}
              >
                관련 점수 참고
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {protocol.relatedScoreIds.map((scoreId) => (
                  <Pressable
                    key={scoreId}
                    onPress={() => onScorePress(scoreId)}
                    accessibilityRole="button"
                    accessibilityLabel={`${scoreId} 점수 계산기 참고`}
                    style={({ pressed }) => ({
                      backgroundColor: pressed ? '#E0F2FE' : '#FFFFFF',
                      borderRadius: 8,
                      paddingHorizontal: 10,
                      paddingVertical: 7,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 4,
                      borderWidth: 1,
                      borderColor: '#BAE6FD',
                    })}
                  >
                    <Stethoscope size={12} color="#0284C7" strokeWidth={2.2} />
                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#0284C7' }}>
                      {scoreId}
                    </Text>
                    <ChevronRight size={10} color="#7DD3FC" strokeWidth={2.5} />
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {/* Related drugs */}
          {protocol.relatedDrugIds.length > 0 ? (
            <View style={{ marginTop: 12 }}>
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: '800',
                  color: '#6B7280',
                  letterSpacing: 1.2,
                  textTransform: 'uppercase',
                  marginBottom: 8,
                }}
              >
                관련 약물 참고
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {protocol.relatedDrugIds.map((drugId) => (
                  <Pressable
                    key={drugId}
                    onPress={() => onDrugPress(drugId)}
                    accessibilityRole="button"
                    accessibilityLabel={`${drugId} 약물 용량 참고`}
                    style={({ pressed }) => ({
                      backgroundColor: pressed ? '#F0FDF4' : '#FFFFFF',
                      borderRadius: 8,
                      paddingHorizontal: 10,
                      paddingVertical: 7,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 4,
                      borderWidth: 1,
                      borderColor: '#BBF7D0',
                    })}
                  >
                    <Pill size={12} color="#16A34A" strokeWidth={2.2} />
                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#16A34A' }}>
                      {drugId}
                    </Text>
                    <ChevronRight size={10} color="#86EFAC" strokeWidth={2.5} />
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {/* Related guideline keywords */}
          {protocol.relatedGuidelineKeywords.length > 0 ? (
            <View style={{ marginTop: 12 }}>
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: '800',
                  color: '#6B7280',
                  letterSpacing: 1.2,
                  textTransform: 'uppercase',
                  marginBottom: 8,
                }}
              >
                관련 가이드라인 키워드
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {protocol.relatedGuidelineKeywords.map((kw) => (
                  <View
                    key={kw}
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: 6,
                      paddingHorizontal: 8,
                      paddingVertical: 4,
                      borderWidth: 1,
                      borderColor: '#E5E7EB',
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <BookOpen size={10} color="#9CA3AF" strokeWidth={2} />
                    <Text style={{ fontSize: 11, color: '#6B7280', fontWeight: '600' }}>
                      {kw}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function NightShiftScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);

  const [selectedSpecialty, setSelectedSpecialty] = useState<NightShiftSpecialty>('im');
  const [query, setQuery] = useState('');

  const filteredProtocols = useMemo(() => {
    const base = NIGHT_SHIFT_PROTOCOLS.filter((p) => p.specialty === selectedSpecialty);
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter((p) => {
      const haystack = [
        p.title,
        p.titleEn,
        p.when,
        ...p.checklist,
        ...p.relatedGuidelineKeywords,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [selectedSpecialty, query]);

  const handleScorePress = useCallback(
    (scoreId: string) => {
      router.push(`/calc/${scoreId}` as any);
    },
    [router],
  );

  const handleDrugPress = useCallback(
    (drugId: string) => {
      router.push(`/calc/drug/${drugId}` as any);
    },
    [router],
  );

  const currentSpecialtyMeta = NIGHT_SHIFT_SPECIALTIES[selectedSpecialty];
  const criticalCount = filteredProtocols.filter((p) => p.urgency === 'critical').length;

  return (
    <View style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
      <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Hero */}
          <View
            style={{
              backgroundColor: '#0F172A',
              paddingHorizontal: 20,
              paddingTop: 20,
              paddingBottom: 24,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 6,
                gap: 6,
              }}
            >
              <Moon size={14} color="#94A3B8" strokeWidth={2} />
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: '800',
                  color: '#94A3B8',
                  letterSpacing: 1.8,
                  textTransform: 'uppercase',
                }}
              >
                당직 서바이벌 키트
              </Text>
            </View>
            <Text
              style={{
                fontSize: 26,
                fontWeight: '800',
                color: '#F8FAFC',
                lineHeight: 32,
                marginBottom: 8,
              }}
            >
              {t(lang, 'nightShift.title')}
            </Text>
            <Text
              style={{
                fontSize: 13,
                color: '#94A3B8',
                lineHeight: 18,
                marginBottom: 16,
              }}
            >
              분과별 첫 당직 프로토콜 퀵레퍼런스 · 오프라인 완전 지원
            </Text>

            {/* Stats row */}
            <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
              <View
                style={{
                  backgroundColor: '#1E293B',
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Text style={{ fontSize: 17, fontWeight: '800', color: '#F1F5F9' }}>45</Text>
                <Text style={{ fontSize: 11, color: '#94A3B8', fontWeight: '600' }}>프로토콜</Text>
              </View>
              <View
                style={{
                  backgroundColor: '#1E293B',
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Text style={{ fontSize: 17, fontWeight: '800', color: '#F1F5F9' }}>9</Text>
                <Text style={{ fontSize: 11, color: '#94A3B8', fontWeight: '600' }}>분과</Text>
              </View>
              <View
                style={{
                  backgroundColor: '#3B0F0F',
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <View
                  style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#EF4444' }}
                />
                <Text style={{ fontSize: 11, color: '#FCA5A5', fontWeight: '600' }}>
                  완전 오프라인
                </Text>
              </View>
            </View>
          </View>

          {/* Search bar */}
          <View style={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4 }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: '#FFFFFF',
                borderRadius: 12,
                paddingHorizontal: 12,
                paddingVertical: 10,
                borderWidth: 1,
                borderColor: '#E5E7EB',
                gap: 8,
              }}
            >
              <Search size={16} color="#9CA3AF" strokeWidth={2} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="프로토콜 검색 (예: 흉통, 발열, 출혈)"
                placeholderTextColor={fg.tertiary}
                style={{ flex: 1, fontSize: 14, color: '#111827' }}
                accessibilityLabel="프로토콜 검색"
                returnKeyType="search"
              />
            </View>
          </View>

          {/* Specialty pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12, gap: 8 }}
          >
            {SPECIALTY_ORDER.map((key) => {
              const meta = NIGHT_SHIFT_SPECIALTIES[key];
              const isActive = selectedSpecialty === key;
              const count = NIGHT_SHIFT_PROTOCOLS.filter((p) => p.specialty === key).length;
              return (
                <Pressable
                  key={key}
                  onPress={() => setSelectedSpecialty(key)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isActive }}
                  accessibilityLabel={`${meta.nameKo} 분과, ${count}개 프로토콜`}
                  style={({ pressed }) => ({
                    paddingHorizontal: 13,
                    paddingVertical: 9,
                    borderRadius: 999,
                    backgroundColor: isActive ? '#0F172A' : pressed ? '#F3F4F6' : '#FFFFFF',
                    borderWidth: 1.5,
                    borderColor: isActive ? '#0F172A' : '#E5E7EB',
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 5,
                  })}
                >
                  <Text style={{ fontSize: 14 }}>{meta.emoji}</Text>
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: '700',
                      color: isActive ? '#FFFFFF' : '#374151',
                    }}
                  >
                    {meta.nameKo}
                  </Text>
                  <View
                    style={{
                      backgroundColor: isActive ? '#334155' : '#F3F4F6',
                      borderRadius: 999,
                      paddingHorizontal: 5,
                      paddingVertical: 1,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 10,
                        fontWeight: '800',
                        color: isActive ? '#CBD5E1' : '#9CA3AF',
                      }}
                    >
                      {count}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Section header */}
          <View
            style={{
              paddingHorizontal: 20,
              paddingBottom: 12,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <View>
              <Text
                style={{ fontSize: 20, fontWeight: '800', color: '#111827', lineHeight: 26 }}
              >
                {currentSpecialtyMeta.emoji} {currentSpecialtyMeta.nameKo}
              </Text>
              <Text style={{ fontSize: 12, color: '#6B7280', marginTop: 2 }}>
                {currentSpecialtyMeta.nameEn}
              </Text>
            </View>
            {criticalCount > 0 ? (
              <View
                style={{
                  backgroundColor: '#FEF2F2',
                  borderRadius: 8,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <View
                  style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#EF4444' }}
                />
                <Text style={{ fontSize: 11, fontWeight: '700', color: '#DC2626' }}>
                  긴급 {criticalCount}건
                </Text>
              </View>
            ) : null}
          </View>

          {/* Protocol cards */}
          <View style={{ paddingHorizontal: 16 }}>
            {filteredProtocols.length === 0 ? (
              <View style={{ alignItems: 'center', paddingTop: 40, paddingBottom: 20 }}>
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: '700',
                    color: '#374151',
                    marginBottom: 8,
                  }}
                >
                  검색 결과 없음
                </Text>
                <Text
                  style={{ fontSize: 13, color: '#9CA3AF', textAlign: 'center', lineHeight: 18 }}
                >
                  다른 키워드로 검색하거나{'\n'}분과를 변경해보세요
                </Text>
              </View>
            ) : (
              filteredProtocols.map((protocol) => (
                <ProtocolCard
                  key={protocol.id}
                  protocol={protocol}
                  onScorePress={handleScorePress}
                  onDrugPress={handleDrugPress}
                />
              ))
            )}
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Sticky disclaimer */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: 'rgba(255,255,255,0.97)',
          borderTopWidth: 1,
          borderTopColor: '#E5E7EB',
          paddingHorizontal: 20,
          paddingTop: 10,
          paddingBottom: 12,
        }}
      >
        <Text
          style={{ fontSize: 11, color: '#9CA3AF', textAlign: 'center', lineHeight: 15 }}
        >
          {t(lang, 'disclaimer.short')}
        </Text>
      </View>
    </View>
  );
}
