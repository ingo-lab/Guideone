/**
 * Round 196 — DR04 인수인계 체크리스트 스크린
 *
 * 완전 오프라인 — bundled seed data 사용. 백엔드 호출 없음.
 * F250: 모든 임상 내용 정보형/명사형. 액션 동사 (처방/투여/시행/권고) 없음.
 * F120: DisclaimerFooter 하단 고정.
 */

import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Circle,
  ClipboardCheck,
  RefreshCw,
  ScanLine,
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
import { useHandoffProgressStore } from '@/stores/handoffProgress';
import {
  HANDOFF_TEMPLATES,
  countTotalItems,
  countRequiredItems,
  type HandoffItem,
  type HandoffSection,
  type HandoffTemplate,
} from '@/data/handoffChecklists';

// ---------------------------------------------------------------------------
// Template selector card
// ---------------------------------------------------------------------------

interface TemplateSelectorCardProps {
  template: HandoffTemplate;
  isSelected: boolean;
  onSelect: (id: string) => void;
  progress: { checked: number; total: number };
}

function TemplateSelectorCard({
  template,
  isSelected,
  onSelect,
  progress,
}: TemplateSelectorCardProps) {
  const totalItems = countTotalItems(template);
  const requiredItems = countRequiredItems(template);

  return (
    <Pressable
      onPress={() => onSelect(template.id)}
      accessibilityRole="button"
      accessibilityLabel={`${template.nameKo} 선택`}
      accessibilityState={{ selected: isSelected }}
      style={({ pressed }) => ({
        backgroundColor: isSelected ? '#F0FDF4' : '#FFFFFF',
        borderRadius: 14,
        padding: 14,
        marginBottom: 10,
        borderWidth: isSelected ? 2 : 1,
        borderColor: isSelected ? '#059669' : '#E5E7EB',
        opacity: pressed ? 0.85 : 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 3,
        elevation: 2,
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        {/* Icon */}
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            backgroundColor: isSelected ? '#059669' : '#F3F4F6',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 10,
          }}
        >
          <ClipboardCheck size={18} color={isSelected ? '#FFFFFF' : '#6B7280'} strokeWidth={2} />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontWeight: '800', color: '#111827', lineHeight: 20 }}>
            {template.nameKo}
          </Text>
          <Text style={{ fontSize: 11, color: '#9CA3AF', marginTop: 1 }}>
            {template.nameEn}
          </Text>
          <Text
            style={{ fontSize: 12, color: '#6B7280', marginTop: 6, lineHeight: 17 }}
            numberOfLines={2}
          >
            {template.description}
          </Text>

          {/* Stats row */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
            <View
              style={{
                backgroundColor: '#F3F4F6',
                paddingHorizontal: 7,
                paddingVertical: 2,
                borderRadius: 4,
              }}
            >
              <Text style={{ fontSize: 10, fontWeight: '700', color: '#6B7280' }}>
                총 {totalItems}개
              </Text>
            </View>
            <View
              style={{
                backgroundColor: '#FEF2F2',
                paddingHorizontal: 7,
                paddingVertical: 2,
                borderRadius: 4,
              }}
            >
              <Text style={{ fontSize: 10, fontWeight: '700', color: '#DC2626' }}>
                필수 {requiredItems}개
              </Text>
            </View>
            {isSelected && progress.total > 0 ? (
              <View
                style={{
                  backgroundColor: '#F0FDF4',
                  paddingHorizontal: 7,
                  paddingVertical: 2,
                  borderRadius: 4,
                }}
              >
                <Text style={{ fontSize: 10, fontWeight: '700', color: '#059669' }}>
                  {progress.checked}/{progress.total} 확인됨
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Checklist item
// ---------------------------------------------------------------------------

interface ChecklistItemProps {
  item: HandoffItem;
  isChecked: boolean;
  onToggle: (id: string) => void;
}

function ChecklistItem({ item, isChecked, onToggle }: ChecklistItemProps) {
  const [descExpanded, setDescExpanded] = useState(false);

  return (
    <View
      style={{
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
        paddingHorizontal: 14,
        paddingVertical: 10,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
        {/* Checkbox */}
        <Pressable
          onPress={() => onToggle(item.id)}
          accessibilityRole="checkbox"
          accessibilityLabel={item.labelKo}
          accessibilityState={{ checked: isChecked }}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={{ marginTop: 1 }}
        >
          {isChecked ? (
            <CheckCircle2 size={20} color="#059669" strokeWidth={2} />
          ) : (
            <Circle size={20} color="#D1D5DB" strokeWidth={2} />
          )}
        </Pressable>

        <View style={{ flex: 1 }}>
          {/* Label row */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text
              style={{
                fontSize: 13,
                fontWeight: isChecked ? '600' : '700',
                color: isChecked ? '#9CA3AF' : '#111827',
                flex: 1,
                textDecorationLine: isChecked ? 'line-through' : 'none',
                lineHeight: 19,
              }}
            >
              {item.labelKo}
            </Text>
            {item.required ? (
              <View
                style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#EF4444' }}
                accessibilityLabel="필수 항목"
              />
            ) : null}
          </View>

          {/* Description expandable */}
          <Pressable
            onPress={() => setDescExpanded((v) => !v)}
            accessibilityRole="button"
            accessibilityLabel={descExpanded ? '설명 접기' : '설명 보기'}
            style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 }}
          >
            <Text style={{ fontSize: 11, color: '#9CA3AF', fontWeight: '600' }}>
              {descExpanded ? '설명 접기' : '설명 보기'}
            </Text>
            {descExpanded
              ? <ChevronUp size={11} color="#9CA3AF" strokeWidth={2} />
              : <ChevronDown size={11} color="#9CA3AF" strokeWidth={2} />}
          </Pressable>

          {descExpanded ? (
            <Text
              style={{
                fontSize: 12,
                color: '#6B7280',
                marginTop: 4,
                lineHeight: 18,
                backgroundColor: '#F9FAFB',
                padding: 8,
                borderRadius: 6,
              }}
            >
              {item.descriptionKo}
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Section accordion
// ---------------------------------------------------------------------------

interface SectionAccordionProps {
  section: HandoffSection;
  checkedItems: Record<string, boolean>;
  onToggleItem: (id: string) => void;
  defaultExpanded?: boolean;
}

function SectionAccordion({
  section,
  checkedItems,
  onToggleItem,
  defaultExpanded = false,
}: SectionAccordionProps) {
  const [isOpen, setIsOpen] = useState(defaultExpanded);

  const checkedCount = useMemo(
    () => section.items.filter((item) => checkedItems[item.id]).length,
    [section.items, checkedItems],
  );
  const totalCount = section.items.length;
  const allDone = checkedCount === totalCount;

  return (
    <View
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        marginBottom: 10,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: allDone ? '#BBF7D0' : '#E5E7EB',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 3,
        elevation: 2,
      }}
    >
      {/* Section header */}
      <Pressable
        onPress={() => setIsOpen((v) => !v)}
        accessibilityRole="button"
        accessibilityLabel={`${section.titleKo}. ${checkedCount}/${totalCount} 완료. ${isOpen ? '접기' : '펼치기'}`}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 14,
          paddingVertical: 12,
          backgroundColor: pressed ? '#F9FAFB' : '#FFFFFF',
          gap: 10,
        })}
      >
        {/* Framework letter badge */}
        <View
          style={{
            width: 30,
            height: 30,
            borderRadius: 8,
            backgroundColor: allDone ? '#059669' : '#F3F4F6',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: '800',
              color: allDone ? '#FFFFFF' : '#6B7280',
            }}
          >
            {section.framework.length <= 4
              ? section.framework
              : section.framework.slice(0, 4)}
          </Text>
        </View>

        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: '#111827', lineHeight: 19 }}>
            {section.titleKo}
          </Text>
          <Text style={{ fontSize: 11, color: '#9CA3AF', marginTop: 1 }}>
            {checkedCount}/{totalCount} 확인됨
          </Text>
        </View>

        {isOpen
          ? <ChevronUp size={16} color="#9CA3AF" strokeWidth={2} />
          : <ChevronDown size={16} color="#9CA3AF" strokeWidth={2} />}
      </Pressable>

      {/* Items */}
      {isOpen
        ? section.items.map((item) => (
            <ChecklistItem
              key={item.id}
              item={item}
              isChecked={!!checkedItems[item.id]}
              onToggle={onToggleItem}
            />
          ))
        : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Progress bar component
// ---------------------------------------------------------------------------

interface ProgressBarProps {
  checked: number;
  total: number;
}

function ProgressBar({ checked, total }: ProgressBarProps) {
  const pct = total > 0 ? Math.round((checked / total) * 100) : 0;

  return (
    <View
      style={{
        marginHorizontal: 20,
        marginBottom: 12,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
      }}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: total, now: checked, text: `${checked}/${total} 확인됨` }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
        <Text style={{ fontSize: 12, fontWeight: '700', color: '#374151' }}>
          인수인계 진행
        </Text>
        <Text style={{ fontSize: 12, fontWeight: '800', color: '#059669' }}>
          {checked}/{total} 확인됨
        </Text>
      </View>

      {/* Bar track */}
      <View
        style={{
          height: 6,
          borderRadius: 3,
          backgroundColor: '#F3F4F6',
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            height: '100%',
            width: `${pct}%`,
            borderRadius: 3,
            backgroundColor: pct === 100 ? '#059669' : '#10B981',
          }}
        />
      </View>

      {pct === 100 ? (
        <Text
          style={{
            fontSize: 11,
            color: '#059669',
            fontWeight: '700',
            marginTop: 6,
            textAlign: 'center',
          }}
        >
          모든 항목 확인 완료
        </Text>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function HandoffScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);

  const selectedTemplateId = useHandoffProgressStore((s) => s.selectedTemplateId);
  const checkedItems = useHandoffProgressStore((s) => s.checkedItems);
  const selectTemplate = useHandoffProgressStore((s) => s.selectTemplate);
  const toggleItem = useHandoffProgressStore((s) => s.toggleItem);
  const resetAll = useHandoffProgressStore((s) => s.resetAll);
  const getProgress = useHandoffProgressStore((s) => s.getProgress);

  const selectedTemplate = useMemo(
    () => HANDOFF_TEMPLATES.find((t) => t.id === selectedTemplateId) ?? null,
    [selectedTemplateId],
  );

  const progress = useMemo(
    () => getProgress(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [getProgress, checkedItems],
  );

  const handleReset = useCallback(() => {
    resetAll();
  }, [resetAll]);

  return (
    <View style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
      <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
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

            <Eyebrow>인수인계</Eyebrow>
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
              구조화된 인수인계 체크리스트
            </Text>
            <Text style={{ fontSize: 13, color: '#6B7280', marginTop: 4, lineHeight: 18 }}>
              SBAR · I-PASS · 외과 수술 후 — 3개 템플릿
            </Text>
          </View>

          {/* Template selector */}
          <View style={{ paddingHorizontal: 20, paddingTop: 16 }}>
            <Text
              style={{
                fontSize: 11,
                fontWeight: '800',
                color: '#9CA3AF',
                letterSpacing: 0.8,
                textTransform: 'uppercase',
                marginBottom: 10,
              }}
            >
              템플릿 선택
            </Text>
            {HANDOFF_TEMPLATES.map((template) => {
              const isSelected = template.id === selectedTemplateId;
              const tprogress = isSelected ? progress : { checked: 0, total: 0 };
              return (
                <TemplateSelectorCard
                  key={template.id}
                  template={template}
                  isSelected={isSelected}
                  onSelect={selectTemplate}
                  progress={tprogress}
                />
              );
            })}
          </View>

          {/* Checklist area */}
          {selectedTemplate ? (
            <>
              {/* Progress bar */}
              <ProgressBar checked={progress.checked} total={progress.total} />

              {/* 집중 리더 진입 — 한 단계씩 크게 보기 (hands-free 읽기 보조) */}
              <Pressable
                onPress={() =>
                  router.push(
                    `/checklist-reader?source=handoff&id=${encodeURIComponent(
                      selectedTemplate.id,
                    )}&title=${encodeURIComponent(selectedTemplate.nameKo)}` as never,
                  )
                }
                accessibilityRole="button"
                accessibilityLabel="집중 리더로 한 단계씩 보기"
                accessibilityHint="체크리스트를 한 단계씩 크게 표시합니다"
                style={({ pressed }) => ({
                  marginHorizontal: 20,
                  marginBottom: 12,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  paddingVertical: 13,
                  borderRadius: 12,
                  backgroundColor: '#0F7575',
                  opacity: pressed ? 0.85 : 1,
                })}
              >
                <ScanLine size={16} color="#FFFFFF" strokeWidth={2.2} />
                <Text style={{ fontSize: 14, fontWeight: '800', color: '#FFFFFF' }}>
                  집중 리더 · 한 단계씩 보기
                </Text>
              </Pressable>

              {/* Reset + section label */}
              <View
                style={{
                  paddingHorizontal: 20,
                  marginBottom: 12,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '800',
                    color: '#9CA3AF',
                    letterSpacing: 0.8,
                    textTransform: 'uppercase',
                  }}
                >
                  체크리스트
                </Text>
                <Pressable
                  onPress={handleReset}
                  accessibilityRole="button"
                  accessibilityLabel="체크리스트 초기화"
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
                >
                  <RefreshCw size={13} color="#9CA3AF" strokeWidth={2} />
                  <Text style={{ fontSize: 12, color: '#9CA3AF', fontWeight: '600' }}>
                    초기화
                  </Text>
                </Pressable>
              </View>

              {/* Required legend */}
              <View
                style={{
                  marginHorizontal: 20,
                  marginBottom: 10,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <View
                  style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#EF4444' }}
                />
                <Text style={{ fontSize: 11, color: '#6B7280' }}>필수 항목</Text>
              </View>

              {/* Sections */}
              <View style={{ paddingHorizontal: 16 }}>
                {selectedTemplate.sections.map((section, idx) => (
                  <SectionAccordion
                    key={section.id}
                    section={section}
                    checkedItems={checkedItems}
                    onToggleItem={toggleItem}
                    defaultExpanded={idx === 0}
                  />
                ))}
              </View>
            </>
          ) : (
            /* Empty state */
            <View style={{ alignItems: 'center', paddingTop: 32, paddingHorizontal: 32 }}>
              <View
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 14,
                  backgroundColor: '#F0FDF4',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 14,
                }}
              >
                <ClipboardCheck size={26} color="#059669" strokeWidth={1.8} />
              </View>
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: '800',
                  color: '#374151',
                  textAlign: 'center',
                }}
              >
                템플릿을 선택해주세요
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  color: '#9CA3AF',
                  marginTop: 6,
                  textAlign: 'center',
                  lineHeight: 19,
                }}
              >
                위에서 인수인계 유형을 선택하면 체크리스트가 표시됩니다.
              </Text>
            </View>
          )}

          {/* Disclaimer note */}
          <View
            style={{
              marginHorizontal: 16,
              marginTop: 12,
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
              참고용 체크리스트 · 실제 인수인계는 대면 또는 전화 확인 필수
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      <DisclaimerFooter lang={lang === 'en' ? 'en' : 'ko'} />
    </View>
  );
}
