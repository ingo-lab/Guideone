/**
 * Round 170 — SymptomGuidelineCard
 *
 * 증상별 가이드라인 + 확인 항목 (missed items) 카드.
 *
 * Props:
 *   symptom          — SymptomEntry from symptomGuidelineMap.ts
 *   onScorePress     — score chip 탭 시 (ScorePanel 진입)
 *   onGuidelinePress — guideline row 탭 시 (외부 deep link / 검색)
 *
 * Layout:
 *   - 증상 chip + specialty 색상 accent bar
 *   - "관련 가이드라인 N건" expandable
 *   - "확인 항목 (놓치기 쉬운) K개" checkbox list (F250 명사형)
 *   - 관련 score chips (R165 ScorePanel 진입점)
 *
 * F120: DisclaimerFooter 는 screen 레벨에서 처리.
 * F250: 모든 레이블 명사형. 액션 동사 절대 X.
 */

import { BookOpen, CheckSquare, ChevronDown, ChevronUp, Square } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Fonts } from '@/constants/theme';
import { getClinicalScore } from '@/data/clinicalScores';
import {
  SPECIALTY_COLOR,
  type SymptomEntry,
} from '@/data/symptomGuidelineMap';
import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface SymptomGuidelineCardProps {
  symptom: SymptomEntry;
  onScorePress?: (scoreId: string) => void;
  onGuidelinePress?: (guidelineId: string) => void;
}

// ---------------------------------------------------------------------------
// MissedItemRow sub-component
// ---------------------------------------------------------------------------

interface MissedItemRowProps {
  id: string;
  labelKo: string;
  rationale?: string;
  checked: boolean;
  onToggle: () => void;
}

function MissedItemRow({ labelKo, rationale, checked, onToggle }: MissedItemRowProps) {
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={labelKo}
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingVertical: 6,
        gap: 10,
      }}
    >
      {checked ? (
        <CheckSquare size={18} color="#059669" strokeWidth={2} style={{ marginTop: 1 }} />
      ) : (
        <Square size={18} color="#9CA3AF" strokeWidth={1.8} style={{ marginTop: 1 }} />
      )}
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontFamily: Fonts.sansMedium,
            fontSize: 13,
            color: checked ? '#6B7280' : '#191F28',
            textDecorationLine: checked ? 'line-through' : 'none',
            lineHeight: 18,
          }}
        >
          {labelKo}
        </Text>
        {rationale ? (
          <Text
            style={{
              fontFamily: Fonts.sansRegular,
              fontSize: 11,
              color: '#9CA3AF',
              marginTop: 2,
              lineHeight: 15,
            }}
          >
            {rationale}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function SymptomGuidelineCard({
  symptom,
  onScorePress,
  onGuidelinePress,
}: SymptomGuidelineCardProps) {
  const lang = useSettingsStore((s) => s.lang);
  const [guidelinesExpanded, setGuidelinesExpanded] = useState(false);
  const [checkedItems, setCheckedItems] = useState<ReadonlySet<string>>(new Set());

  const specialtyColor = SPECIALTY_COLOR[symptom.specialty] ?? '#6B7280';
  const checkedCount = checkedItems.size;
  const totalItems = symptom.missedItems.length;
  const scoreIds = symptom.relatedScoreIds ?? [];

  function toggleItem(itemId: string) {
    setCheckedItems((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  }

  return (
    <View
      accessibilityLabel={t(lang, 'symptomcard.a11y.card').replace('{symptom}', symptom.symptomKo)}
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        marginHorizontal: 16,
        marginVertical: 6,
        shadowColor: 'rgba(15,25,40,1)',
        shadowOpacity: 0.06,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
        overflow: 'hidden',
      }}
    >
      {/* Specialty color accent bar */}
      <View style={{ height: 3, backgroundColor: specialtyColor }} />

      <View style={{ padding: 14 }}>
        {/* ---------------------------------------------------------------- */}
        {/* Header: symptom chip + specialty label + score chips             */}
        {/* ---------------------------------------------------------------- */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 6,
            marginBottom: 12,
          }}
        >
          {/* Symptom chip */}
          <View
            style={{
              backgroundColor: specialtyColor + '18',
              borderRadius: 20,
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderWidth: 1,
              borderColor: specialtyColor + '40',
            }}
          >
            <Text
              style={{
                fontFamily: Fonts.sansSemiBold,
                fontSize: 13,
                color: specialtyColor,
              }}
              accessibilityRole="text"
            >
              {symptom.symptomKo}
            </Text>
          </View>

          {/* Specialty label */}
          <Text
            style={{
              fontFamily: Fonts.sansRegular,
              fontSize: 11,
              color: '#9CA3AF',
            }}
          >
            {symptom.specialty}
          </Text>

          <View style={{ flex: 1 }} />

          {/* Score chips */}
          {scoreIds.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 4 }}
            >
              {scoreIds.map((scoreId) => {
                const score = getClinicalScore(scoreId);
                if (!score) return null;
                return (
                  <Pressable
                    key={scoreId}
                    onPress={() => onScorePress?.(scoreId)}
                    accessibilityRole="button"
                    accessibilityLabel={t(lang, 'symptomcard.score.a11y').replace('{name}', score.nameKo)}
                    style={{
                      backgroundColor: '#EEF2FF',
                      borderRadius: 12,
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: Fonts.monoSemiBold,
                        fontSize: 10,
                        color: '#4338CA',
                      }}
                    >
                      {score.nameEn.split(' ')[0]}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}
        </View>

        {/* ---------------------------------------------------------------- */}
        {/* Guidelines expandable section                                    */}
        {/* ---------------------------------------------------------------- */}
        <Pressable
          onPress={() => setGuidelinesExpanded((v) => !v)}
          accessibilityRole="button"
          accessibilityLabel={
            guidelinesExpanded
              ? t(lang, 'symptomcard.guidelines.a11y.close')
              : t(lang, 'symptomcard.guidelines.a11y.open').replace(
                  '{count}',
                  String(symptom.guidelineIds.length),
                )
          }
          accessibilityState={{ expanded: guidelinesExpanded }}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#F9FAFB',
            borderRadius: 10,
            paddingHorizontal: 12,
            paddingVertical: 8,
            marginBottom: 10,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <BookOpen size={14} color="#6B7280" strokeWidth={2} />
            <Text
              style={{
                fontFamily: Fonts.sansSemiBold,
                fontSize: 13,
                color: '#374151',
              }}
            >
              {t(lang, 'symptomcard.guidelines.header').replace(
                '{count}',
                String(symptom.guidelineIds.length),
              )}
            </Text>
          </View>
          {guidelinesExpanded ? (
            <ChevronUp size={16} color="#9CA3AF" strokeWidth={2} />
          ) : (
            <ChevronDown size={16} color="#9CA3AF" strokeWidth={2} />
          )}
        </Pressable>

        {guidelinesExpanded ? (
          <View
            style={{
              backgroundColor: '#F9FAFB',
              borderRadius: 10,
              paddingHorizontal: 12,
              paddingVertical: 8,
              marginBottom: 10,
              gap: 4,
            }}
          >
            {symptom.guidelineIds.map((gid) => (
              <Pressable
                key={gid}
                onPress={() => onGuidelinePress?.(gid)}
                accessibilityRole="button"
                accessibilityLabel={t(lang, 'symptomcard.guideline.a11y.row').replace('{id}', gid)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingVertical: 4,
                  gap: 6,
                }}
              >
                <View
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: specialtyColor,
                    marginTop: 1,
                  }}
                />
                <Text
                  style={{
                    fontFamily: Fonts.monoRegular,
                    fontSize: 12,
                    color: '#4B5563',
                    flex: 1,
                  }}
                  numberOfLines={1}
                >
                  {gid}
                </Text>
                <Text
                  style={{
                    fontFamily: Fonts.sansSemiBold,
                    fontSize: 11,
                    color: '#0891B2',
                  }}
                >
                  {t(lang, 'symptomcard.guideline.cta')}
                </Text>
              </Pressable>
            ))}
            {/* Copyright notice — guideline body not stored */}
            <Text
              style={{
                fontFamily: Fonts.sansRegular,
                fontSize: 10,
                color: '#B0B8C1',
                marginTop: 4,
              }}
            >
              {t(lang, 'symptomcard.guidelines.notice')}
            </Text>
          </View>
        ) : null}

        {/* ---------------------------------------------------------------- */}
        {/* Missed items checkbox list                                       */}
        {/* ---------------------------------------------------------------- */}
        <View>
          {/* Section eyebrow */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 6,
            }}
          >
            <Text
              style={{
                fontFamily: Fonts.displayExtraBold,
                fontSize: 10,
                letterSpacing: 1.4,
                textTransform: 'uppercase',
                color: checkedCount === totalItems && totalItems > 0
                  ? '#059669'
                  : '#EA580C',
              }}
              accessibilityRole="text"
            >
              {t(lang, 'symptomcard.missed.header')
                .replace('{checked}', String(checkedCount))
                .replace('{total}', String(totalItems))}
            </Text>
            {checkedCount === totalItems && totalItems > 0 ? (
              <Text
                style={{
                  fontFamily: Fonts.sansSemiBold,
                  fontSize: 11,
                  color: '#059669',
                }}
              >
                {t(lang, 'symptomcard.missed.allDone')}
              </Text>
            ) : null}
          </View>

          {/* Checkbox rows */}
          {symptom.missedItems.map((item) => (
            <MissedItemRow
              key={item.id}
              id={item.id}
              labelKo={item.labelKo}
              rationale={item.rationale}
              checked={checkedItems.has(item.id)}
              onToggle={() => toggleItem(item.id)}
            />
          ))}

          {/* Informational disclaimer — F250 */}
          <Text
            style={{
              fontFamily: Fonts.sansRegular,
              fontSize: 10,
              color: '#B0B8C1',
              marginTop: 8,
              lineHeight: 14,
            }}
          >
            {t(lang, 'symptomcard.disclaimer')}
          </Text>
        </View>
      </View>
    </View>
  );
}
