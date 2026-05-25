/**
 * CP01 — 케이스 발표 템플릿 스크린
 *
 * 의국회의(department conference) 케이스 발표 준비용 구조화된 체크리스트.
 * 완전 오프라인 — bundled seed data 사용. 백엔드 호출 없음.
 *
 * F250: 모든 임상 내용 정보형/명사형. 액션 동사 없음.
 * F120: DisclaimerFooter 하단 고정.
 */

import { useRouter } from 'expo-router';
import {
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  FileText,
  Square,
  RotateCcw,
} from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CASE_PRESENTATION_TEMPLATES } from '@/data/casePresentationTemplates';
import type {
  CasePresentationItem,
  CasePresentationSection,
  CasePresentationTemplate,
} from '@/data/casePresentationTemplates';
import { useSettingsStore } from '@/stores/settings';
import { useCasePresentationStore } from '@/stores/casePresentation';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

// ---------------------------------------------------------------------------
// Template pill
// ---------------------------------------------------------------------------

interface TemplatePillProps {
  template: CasePresentationTemplate;
  isActive: boolean;
  onPress: () => void;
}

function TemplatePill({ template, isActive, onPress }: TemplatePillProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
      accessibilityLabel={`${template.nameKo} 케이스 발표 템플릿`}
      style={({ pressed }) => ({
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderRadius: 999,
        backgroundColor: isActive ? '#0F7575' : pressed ? '#F3F4F6' : '#FFFFFF',
        borderWidth: 1.5,
        borderColor: isActive ? '#0F7575' : '#E5E7EB',
        marginRight: 8,
      })}
    >
      <Text
        style={{
          fontSize: 13,
          fontWeight: '700',
          color: isActive ? '#FFFFFF' : '#374151',
        }}
      >
        {template.nameKo}
      </Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Checklist item row
// ---------------------------------------------------------------------------

interface CheckItemRowProps {
  item: CasePresentationItem;
  checked: boolean;
  onToggle: (itemId: string) => void;
  isLast: boolean;
}

function CheckItemRow({ item, checked, onToggle, isLast }: CheckItemRowProps) {
  return (
    <Pressable
      onPress={() => onToggle(item.id)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={`${item.labelKo}${item.required ? ', 필수 항목' : ''}`}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: pressed ? '#F9FAFB' : '#FFFFFF',
        borderBottomWidth: isLast ? 0 : 1,
        borderBottomColor: '#F3F4F6',
        gap: 12,
      })}
    >
      {/* Checkbox icon */}
      <View style={{ marginTop: 1 }}>
        {checked ? (
          <CheckSquare size={18} color="#0F7575" strokeWidth={2} />
        ) : (
          <Square size={18} color="#D1D5DB" strokeWidth={2} />
        )}
      </View>

      {/* Label + hint */}
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <Text
            style={{
              fontSize: 14,
              fontWeight: '600',
              color: checked ? '#9CA3AF' : '#111827',
              textDecorationLine: checked ? 'line-through' : 'none',
              lineHeight: 20,
            }}
          >
            {item.labelKo}
          </Text>
          {item.required ? (
            <View
              style={{
                backgroundColor: '#FEF3C7',
                borderRadius: 4,
                paddingHorizontal: 5,
                paddingVertical: 1,
              }}
            >
              <Text style={{ fontSize: 9, fontWeight: '800', color: '#D97706', letterSpacing: 0.3 }}>
                필수
              </Text>
            </View>
          ) : null}
        </View>
        {item.hint ? (
          <Text
            style={{
              fontSize: 12,
              color: '#9CA3AF',
              marginTop: 2,
              lineHeight: 17,
            }}
            numberOfLines={2}
          >
            {item.hint}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Section accordion
// ---------------------------------------------------------------------------

interface SectionAccordionProps {
  section: CasePresentationSection;
  checkedItems: Record<string, boolean>;
  onToggleItem: (itemId: string) => void;
}

function SectionAccordion({ section, checkedItems, onToggleItem }: SectionAccordionProps) {
  const [expanded, setExpanded] = useState(true);

  const checkedCount = useMemo(
    () => section.items.filter((it) => checkedItems[it.id]).length,
    [section.items, checkedItems],
  );
  const allChecked = checkedCount === section.items.length;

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
        elevation: 1,
      }}
    >
      {/* Section header */}
      <Pressable
        onPress={() => setExpanded((v) => !v)}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={`${section.sectionKo} 섹션, ${checkedCount}/${section.items.length} 항목 완료`}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 16,
          paddingVertical: 13,
          backgroundColor: pressed ? '#F9FAFB' : '#FAFAFA',
          borderBottomWidth: expanded ? 1 : 0,
          borderBottomColor: '#F3F4F6',
          gap: 10,
        })}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 14,
              fontWeight: '700',
              color: allChecked ? '#9CA3AF' : '#111827',
            }}
          >
            {section.sectionKo}
          </Text>
          <Text style={{ fontSize: 11, color: '#9CA3AF', marginTop: 1 }}>
            {section.sectionEn}
          </Text>
        </View>

        {/* Progress badge */}
        <View
          style={{
            backgroundColor: allChecked ? '#ECFDF5' : checkedCount > 0 ? '#EFF6FF' : '#F3F4F6',
            borderRadius: 999,
            paddingHorizontal: 8,
            paddingVertical: 3,
            minWidth: 42,
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              fontSize: 11,
              fontWeight: '800',
              color: allChecked ? '#059669' : checkedCount > 0 ? '#2563EB' : '#9CA3AF',
            }}
          >
            {checkedCount}/{section.items.length}
          </Text>
        </View>

        {expanded ? (
          <ChevronUp size={16} color="#9CA3AF" strokeWidth={2.2} />
        ) : (
          <ChevronDown size={16} color="#9CA3AF" strokeWidth={2.2} />
        )}
      </Pressable>

      {/* Items */}
      {expanded
        ? section.items.map((item, idx) => (
            <CheckItemRow
              key={item.id}
              item={item}
              checked={Boolean(checkedItems[item.id])}
              onToggle={onToggleItem}
              isLast={idx === section.items.length - 1}
            />
          ))
        : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Progress bar
// ---------------------------------------------------------------------------

interface ProgressBarProps {
  checked: number;
  total: number;
}

function ProgressBar({ checked, total }: ProgressBarProps) {
  const pct = total > 0 ? (checked / total) * 100 : 0;
  const done = checked === total && total > 0;

  return (
    <View
      style={{
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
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
        <Text style={{ fontSize: 13, fontWeight: '700', color: done ? '#059669' : '#374151' }}>
          {done ? '모든 항목 확인 완료' : `${checked}/${total} 항목 확인됨`}
        </Text>
        <Text style={{ fontSize: 12, fontWeight: '800', color: done ? '#059669' : '#6B7280' }}>
          {Math.round(pct)}%
        </Text>
      </View>

      <View
        style={{
          height: 6,
          backgroundColor: '#F3F4F6',
          borderRadius: 999,
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            height: '100%',
            width: `${pct}%` as `${number}%`,
            backgroundColor: done ? '#059669' : '#0F7575',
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

export default function CasePresentationScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);

  const {
    selectedTemplateId,
    checkedItems,
    toggleItem,
    resetAll,
    selectTemplate,
    getProgress,
    getCurrentTemplate,
  } = useCasePresentationStore();

  const template = getCurrentTemplate();
  const progress = useMemo(
    () => getProgress(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [getProgress, checkedItems, selectedTemplateId],
  );

  const handleToggleItem = useCallback(
    (itemId: string) => {
      toggleItem(itemId);
    },
    [toggleItem],
  );

  const handleSelectTemplate = useCallback(
    (id: string) => {
      selectTemplate(id);
    },
    [selectTemplate],
  );

  const hasAnyChecked = Object.values(checkedItems).some(Boolean);

  return (
    <View style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
      <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 140 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Header ────────────────────────────────────────────────────── */}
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
              <Text style={{ fontSize: 14, color: '#0F7575', fontWeight: '600' }}>카드</Text>
            </Pressable>

            {/* Title row */}
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  backgroundColor: '#F0FDFA',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: 2,
                }}
              >
                <FileText size={20} color="#0F7575" strokeWidth={2} />
              </View>

              <View style={{ flex: 1 }}>
                <Eyebrow color="#0F7575">케이스 발표</Eyebrow>
                <Text
                  style={{
                    fontSize: 24,
                    fontWeight: '800',
                    color: '#111827',
                    lineHeight: 30,
                    marginBottom: 4,
                  }}
                >
                  의국회의 발표 준비
                </Text>
                <Text style={{ fontSize: 13, color: '#6B7280', lineHeight: 18 }}>
                  빠뜨리는 항목 없도록 구조화된 체크리스트 · 완전 오프라인
                </Text>
              </View>
            </View>
          </View>

          {/* ── Template selector ─────────────────────────────────────────── */}
          <View style={{ paddingTop: 14, paddingBottom: 4 }}>
            <Text
              style={{
                fontSize: 11,
                fontWeight: '700',
                color: '#9CA3AF',
                letterSpacing: 0.8,
                textTransform: 'uppercase',
                paddingHorizontal: 20,
                marginBottom: 10,
              }}
            >
              발표 유형 선택
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 4 }}
            >
              {CASE_PRESENTATION_TEMPLATES.map((t) => (
                <TemplatePill
                  key={t.id}
                  template={t}
                  isActive={selectedTemplateId === t.id}
                  onPress={() => handleSelectTemplate(t.id)}
                />
              ))}
            </ScrollView>
          </View>

          {/* ── Template info strip ───────────────────────────────────────── */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 20,
              paddingVertical: 10,
            }}
          >
            <Text style={{ fontSize: 12, color: '#9CA3AF', fontWeight: '600' }}>
              {template.nameKo} · {template.sections.length}개 섹션 · {progress.total}개 항목
            </Text>

            {hasAnyChecked ? (
              <Pressable
                onPress={resetAll}
                accessibilityRole="button"
                accessibilityLabel="모든 체크 초기화"
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                  opacity: pressed ? 0.6 : 1,
                  paddingVertical: 4,
                  paddingHorizontal: 8,
                  borderRadius: 8,
                  backgroundColor: '#FEF2F2',
                })}
              >
                <RotateCcw size={12} color="#DC2626" strokeWidth={2.5} />
                <Text style={{ fontSize: 12, color: '#DC2626', fontWeight: '700' }}>초기화</Text>
              </Pressable>
            ) : null}
          </View>

          {/* ── Section accordions ────────────────────────────────────────── */}
          <View style={{ paddingHorizontal: 16 }}>
            {template.sections.map((section) => (
              <SectionAccordion
                key={section.id}
                section={section}
                checkedItems={checkedItems}
                onToggleItem={handleToggleItem}
              />
            ))}
          </View>
        </ScrollView>

        {/* ── Progress bar (above disclaimer) ──────────────────────────── */}
        <View style={{ position: 'absolute', bottom: 44, left: 0, right: 0 }}>
          <ProgressBar checked={progress.checked} total={progress.total} />
        </View>
      </SafeAreaView>

      {/* ── Sticky disclaimer ─────────────────────────────────────────────── */}
      <DisclaimerFooter lang={lang} />
    </View>
  );
}
