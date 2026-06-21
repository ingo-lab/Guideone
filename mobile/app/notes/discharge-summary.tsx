/**
 * F500 — Discharge Summary Organizer screen (R188)
 *
 * Template-driven 8-section discharge summary for ward intern + R1 workflows.
 *
 * UX flow:
 *   1. Patient alias (PHI-guarded) + admission/discharge date + ward
 *   2. 8 collapsible sections for structured summary
 *   3. Save as draft (persisted) OR Export as Markdown for copy-paste to EMR
 *
 * F120 compliance: DisclaimerFooter sticky at bottom.
 * F250 compliance: All section labels are nouns, no action verbs.
 * PHI guard: patientAlias validated via isPhiSafeAlias() before save.
 *
 * Personas:
 *   intern-002 (내과 ward 인턴), r1-sx-001 (외과 R1), r1-im-001 (내과 R1)
 */

import { ChevronDown, ChevronLeft, ChevronUp, Copy } from 'lucide-react-native';
import { useCallback, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Share,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { isPhiSafeAlias, phiRejectionDetail } from '@/features/rounds/aliasGuard';
import { useDischargeStore, newDischargeDraft } from '@/features/discharge/store';
import type { DischargeSectionId, DischargeSummaryDraft } from '@/features/discharge/types';
import {
  DISCHARGE_SECTION_TEMPLATES,
  SECTION_TEMPLATE_BY_ID,
} from '@/data/dischargeSummaryTemplate';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { StateButton } from '@/ui/atoms/StateButton';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

// ---------------------------------------------------------------------------
// Section editor row
// ---------------------------------------------------------------------------

interface SectionRowProps {
  sectionId: DischargeSectionId;
  text: string;
  collapsed: boolean;
  onToggle: () => void;
  onChangeText: (text: string) => void;
}

function SectionRow({ sectionId, text, collapsed, onToggle, onChangeText }: SectionRowProps) {
  const tmpl = SECTION_TEMPLATE_BY_ID[sectionId];

  return (
    <View className="mb-3 bg-bg-primary rounded-xl border border-bg-tertiary overflow-hidden">
      <Pressable
        onPress={onToggle}
        className="flex-row items-center justify-between px-4 py-3 active:opacity-70"
        accessibilityRole="button"
        accessibilityLabel={`${tmpl.labelKo} 섹션 ${collapsed ? '열기' : '닫기'}`}
        accessibilityState={{ expanded: !collapsed }}
      >
        <View className="flex-row items-center gap-2">
          <Text className="text-base">{tmpl.icon}</Text>
          <Text className="text-fg-primary text-sm font-extrabold" allowFontScaling>
            {tmpl.labelKo}
          </Text>
          {text.trim().length > 0 ? (
            <View className="bg-brand-600 rounded-full w-2 h-2" />
          ) : null}
        </View>
        {collapsed ? (
          <ChevronDown size={16} color="#7A8497" strokeWidth={2.2} />
        ) : (
          <ChevronUp size={16} color="#7A8497" strokeWidth={2.2} />
        )}
      </Pressable>

      {!collapsed ? (
        <View className="px-4 pb-3 border-t border-bg-tertiary">
          <TextInput
            className="min-h-[80px] mt-2.5 text-fg-primary text-sm leading-5 bg-bg-secondary rounded-lg px-3 py-2.5"
            placeholder={tmpl.placeholder}
            placeholderTextColor={fg.tertiary}
            value={text}
            onChangeText={onChangeText}
            multiline
            textAlignVertical="top"
            accessibilityLabel={`${tmpl.labelKo} 입력`}
            returnKeyType="default"
            allowFontScaling
          />
        </View>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function DischargeSummaryScreen() {
  const router = useRouter();
  const upsert = useDischargeStore((s) => s.upsert);
  const exportMarkdown = useDischargeStore((s) => s.exportMarkdown);

  const [draft, setDraft] = useState<DischargeSummaryDraft>(() => newDischargeDraft());
  const [aliasError, setAliasError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  // ---------------------------------------------------------------------------
  // Field helpers (immutable updates)
  // ---------------------------------------------------------------------------

  const handleAliasChange = useCallback((val: string) => {
    setDraft((prev) => ({ ...prev, patientAlias: val }));
    if (!val || isPhiSafeAlias(val)) {
      setAliasError(null);
    } else {
      const detail = phiRejectionDetail(val);
      setAliasError(
        detail ? `${detail.message} ${detail.hint}` : '개인정보가 포함된 것 같아요.',
      );
    }
  }, []);

  const handleFieldChange = useCallback(
    (field: 'admissionDate' | 'dischargeDate' | 'ward', val: string) => {
      setDraft((prev) => ({ ...prev, [field]: val }));
    },
    [],
  );

  const handleSectionText = useCallback((sectionId: DischargeSectionId, text: string) => {
    setDraft((prev) => ({
      ...prev,
      sections: {
        ...prev.sections,
        [sectionId]: { ...prev.sections[sectionId], text },
      },
    }));
  }, []);

  const handleSectionToggle = useCallback((sectionId: DischargeSectionId) => {
    setDraft((prev) => ({
      ...prev,
      sections: {
        ...prev.sections,
        [sectionId]: {
          ...prev.sections[sectionId],
          collapsed: !prev.sections[sectionId]?.collapsed,
        },
      },
    }));
  }, []);

  // ---------------------------------------------------------------------------
  // Save
  // ---------------------------------------------------------------------------

  const canSave = !aliasError && !saving;

  const handleSave = useCallback(() => {
    if (!canSave) return;
    if (draft.patientAlias && !isPhiSafeAlias(draft.patientAlias)) {
      Alert.alert('개인정보 감지', '별칭에 개인정보가 포함됐어요. 수정 후 다시 저장해 주세요.');
      return;
    }
    setSaving(true);
    try {
      upsert(draft);
      Alert.alert('저장 완료', '퇴원 요약이 저장됐어요.', [
        { text: '확인', onPress: () => router.back() },
      ]);
    } finally {
      setSaving(false);
    }
  }, [draft, upsert, router, canSave]);

  // ---------------------------------------------------------------------------
  // Export
  // ---------------------------------------------------------------------------

  const handleExport = useCallback(async () => {
    upsert(draft);
    const md = exportMarkdown(draft.id);
    if (!md) return;

    try {
      await Share.share({ message: md, title: '퇴원 요약' });
    } catch {
      // User cancelled share sheet — no-op
    }
  }, [draft, upsert, exportMarkdown]);

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-bg-secondary"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-4 py-3 bg-bg-primary border-b border-bg-tertiary">
          <Pressable
            onPress={() => router.back()}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            className="p-1.5 mr-2 active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel="뒤로"
          >
            <ChevronLeft size={22} color="#4E5968" strokeWidth={2.2} />
          </Pressable>
          <View className="flex-1">
            <Text
              className="text-fg-primary text-base font-extrabold"
              accessibilityRole="header"
              allowFontScaling
            >
              퇴원 요약
            </Text>
            <Text className="text-fg-tertiary text-2xs" allowFontScaling>
              최대 30개 저장 · 디바이스 로컬
            </Text>
          </View>
          <Pressable
            onPress={handleExport}
            className="p-2 active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel="Markdown 내보내기"
          >
            <Copy size={18} color="#4E5968" strokeWidth={2} />
          </Pressable>
        </View>

        <ScrollView
          ref={scrollRef}
          className="flex-1"
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Hero */}
          <View className="mb-4">
            <Eyebrow color="#0F7575">퇴원 요약 · 디바이스 로컬 저장</Eyebrow>
            <Text
              className="text-fg-primary text-xl font-extrabold tracking-tight"
              allowFontScaling
            >
              퇴원 요약 작성
            </Text>
            <Text className="text-fg-secondary text-xs mt-1 leading-4" allowFontScaling>
              PHI(이름·주민번호 등) 입력 금지. 별칭+초성을 사용해 주세요.
            </Text>
          </View>

          {/* Patient info card */}
          <View className="bg-bg-primary rounded-xl border border-bg-tertiary p-4 mb-4">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-3">
              기본 정보
            </Text>

            {/* Alias */}
            <View className="mb-3">
              <Text className="text-fg-secondary text-xs font-bold mb-1" allowFontScaling>
                환자 별칭
              </Text>
              <TextInput
                className={[
                  'bg-bg-secondary rounded-lg px-3 py-2.5 text-fg-primary text-sm',
                  aliasError ? 'border-2 border-token-danger' : 'border border-bg-tertiary',
                ].join(' ')}
                placeholder="예: 침대7 ㄱ #폐렴"
                placeholderTextColor={fg.tertiary}
                value={draft.patientAlias}
                onChangeText={handleAliasChange}
                accessibilityLabel="환자 별칭 입력"
                allowFontScaling
              />
              {aliasError ? (
                <Text className="text-token-danger text-xs mt-1 leading-4" allowFontScaling>
                  {aliasError}
                </Text>
              ) : null}
            </View>

            {/* Admission / discharge dates */}
            <View className="flex-row gap-3 mb-3">
              <View className="flex-1">
                <Text className="text-fg-secondary text-xs font-bold mb-1" allowFontScaling>
                  입원일
                </Text>
                <TextInput
                  className="bg-bg-secondary rounded-lg px-3 py-2.5 text-fg-primary text-sm border border-bg-tertiary"
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={fg.tertiary}
                  value={draft.admissionDate}
                  onChangeText={(v) => handleFieldChange('admissionDate', v)}
                  accessibilityLabel="입원일"
                  keyboardType="numbers-and-punctuation"
                  allowFontScaling
                />
              </View>
              <View className="flex-1">
                <Text className="text-fg-secondary text-xs font-bold mb-1" allowFontScaling>
                  퇴원일
                </Text>
                <TextInput
                  className="bg-bg-secondary rounded-lg px-3 py-2.5 text-fg-primary text-sm border border-bg-tertiary"
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={fg.tertiary}
                  value={draft.dischargeDate}
                  onChangeText={(v) => handleFieldChange('dischargeDate', v)}
                  accessibilityLabel="퇴원일"
                  keyboardType="numbers-and-punctuation"
                  allowFontScaling
                />
              </View>
            </View>

            {/* Ward */}
            <View>
              <Text className="text-fg-secondary text-xs font-bold mb-1" allowFontScaling>
                병동
              </Text>
              <TextInput
                className="bg-bg-secondary rounded-lg px-3 py-2.5 text-fg-primary text-sm border border-bg-tertiary"
                placeholder="예: 내과병동 3W"
                placeholderTextColor={fg.tertiary}
                value={draft.ward}
                onChangeText={(v) => handleFieldChange('ward', v)}
                accessibilityLabel="병동 입력"
                allowFontScaling
              />
            </View>
          </View>

          {/* 8 Sections */}
          <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2 px-0.5">
            섹션 (8)
          </Text>

          {DISCHARGE_SECTION_TEMPLATES.map((tmpl) => (
            <SectionRow
              key={tmpl.id}
              sectionId={tmpl.id}
              text={draft.sections[tmpl.id]?.text ?? ''}
              collapsed={draft.sections[tmpl.id]?.collapsed ?? tmpl.defaultCollapsed}
              onToggle={() => handleSectionToggle(tmpl.id)}
              onChangeText={(text) => handleSectionText(tmpl.id, text)}
            />
          ))}

          {/* Save button */}
          <View className="mt-2">
            <StateButton
              variant="primary"
              size="lg"
              fullWidth
              loading={saving}
              disabled={!canSave}
              disabledReason={aliasError ? '별칭 오류 수정 후 저장 가능해요' : undefined}
              onPress={handleSave}
              accessibilityLabel="퇴원 요약 저장"
            >
              저장
            </StateButton>
          </View>
        </ScrollView>

        {/* F120 */}
        <DisclaimerFooter lang="ko" />
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}
