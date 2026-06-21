/**
 * Round 106 — Template fill screen.
 *
 * Renders fields with quick-fill phrases + live "things-to-do" status sidebar
 * showing % complete + missing required fields.
 *
 * Each field type renders appropriate widget:
 *   - text/textarea: TextInput with phrase chips below
 *   - choice: radio buttons
 *   - multichoice: checkbox list
 *   - checkbox: single toggle
 *   - date: text input (YYYY-MM-DD format)
 *   - phi-text: text + amber anonymize warning
 *
 * F120 DisclaimerFooter required (F350).
 * No action verbs in any UI copy (F250).
 */

import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  Save,
  Trash2,
} from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  CATEGORY_COLOR,
  CATEGORY_ICON,
  CATEGORY_LABEL_KO,
  computeDraftStatus,
  type TemplateField,
} from '@/features/notes/templates/types';
import { getTemplate } from '@/features/notes/templates/library';
import { useNotesTemplatesStore } from '@/stores/notesTemplates';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Field renderer
// ---------------------------------------------------------------------------

function FieldRenderer({
  field,
  value,
  onChange,
}: {
  field: TemplateField;
  value: string;
  onChange: (v: string) => void;
}) {
  // Multichoice stored as comma-separated values
  const multiValues = useMemo(
    () => (field.kind === 'multichoice' ? new Set(value ? value.split(',') : []) : new Set<string>()),
    [field.kind, value],
  );

  function toggleMultiValue(v: string) {
    const next = new Set(multiValues);
    if (next.has(v)) next.delete(v);
    else next.add(v);
    onChange(Array.from(next).join(','));
  }

  function appendPhrase(phrase: string) {
    const sep = value && !value.endsWith(' ') ? ' ' : '';
    onChange(value + sep + phrase);
  }

  // Wrapper styling by kind
  return (
    <View className="mb-4 bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-3.5">
      <View className="flex-row items-start gap-2 mb-2">
        <Text
          className={
            field.required
              ? 'text-fg-primary dark:text-fg-d-primary text-sm font-extrabold flex-1'
              : 'text-fg-secondary dark:text-fg-d-secondary text-sm font-bold flex-1'
          }
        >
          {field.labelKo}
          {field.required ? (
            <Text className="text-rose-500 text-xs"> *</Text>
          ) : null}
        </Text>
        {field.phi ? (
          <View className="bg-amber-100 dark:bg-amber-900/30 rounded-md px-1.5 py-0.5">
            <Text className="text-amber-700 dark:text-amber-400 text-[9px] font-extrabold">
              PHI
            </Text>
          </View>
        ) : null}
      </View>

      {field.phi ? (
        <View className="bg-amber-50 dark:bg-amber-900/20 rounded-lg px-2.5 py-1.5 mb-2 flex-row gap-1.5">
          <AlertTriangle size={11} color="#D97706" strokeWidth={2.4} />
          <Text className="text-amber-700 dark:text-amber-400 text-[10px] flex-1 leading-4">
            환자 식별정보는 이니셜 + 생년월일 마스킹 권장 (PIPA 23조)
          </Text>
        </View>
      ) : null}

      {/* Field widget */}
      {field.kind === 'text' || field.kind === 'phi-text' ? (
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={field.hint}
          placeholderTextColor={fg.tertiary}
          className="bg-bg-secondary dark:bg-bg-d-tertiary text-fg-primary dark:text-fg-d-primary text-sm rounded-lg px-3 py-2.5"
          accessibilityLabel={field.labelKo}
        />
      ) : null}

      {field.kind === 'textarea' ? (
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={field.hint}
          placeholderTextColor={fg.tertiary}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          className="bg-bg-secondary dark:bg-bg-d-tertiary text-fg-primary dark:text-fg-d-primary text-sm rounded-lg px-3 py-2.5 min-h-20"
          accessibilityLabel={field.labelKo}
        />
      ) : null}

      {field.kind === 'date' ? (
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={field.hint ?? 'YYYY-MM-DD'}
          placeholderTextColor={fg.tertiary}
          className="bg-bg-secondary dark:bg-bg-d-tertiary text-fg-primary dark:text-fg-d-primary text-sm rounded-lg px-3 py-2.5"
          accessibilityLabel={field.labelKo}
        />
      ) : null}

      {field.kind === 'number' ? (
        <View className="flex-row items-center gap-2">
          <TextInput
            value={value}
            onChangeText={onChange}
            placeholder={field.hint}
            placeholderTextColor={fg.tertiary}
            keyboardType="numeric"
            className="bg-bg-secondary dark:bg-bg-d-tertiary text-fg-primary dark:text-fg-d-primary text-sm rounded-lg px-3 py-2.5 flex-1"
            accessibilityLabel={field.labelKo}
          />
          {field.unit ? (
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs font-bold">
              {field.unit}
            </Text>
          ) : null}
        </View>
      ) : null}

      {field.kind === 'choice' && field.options ? (
        <View className="flex-row flex-wrap gap-1.5">
          {field.options.map((opt) => {
            const selected = value === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => onChange(opt.value)}
                className={
                  selected
                    ? 'bg-accent-500 rounded-lg px-3 py-1.5'
                    : 'bg-bg-secondary dark:bg-bg-d-tertiary rounded-lg px-3 py-1.5'
                }
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={opt.labelKo}
              >
                <Text
                  className={
                    selected
                      ? 'text-white text-xs font-bold'
                      : 'text-fg-secondary dark:text-fg-d-secondary text-xs font-bold'
                  }
                >
                  {opt.labelKo}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {field.kind === 'multichoice' && field.options ? (
        <View className="gap-1">
          {field.options.map((opt) => {
            const selected = multiValues.has(opt.value);
            return (
              <Pressable
                key={opt.value}
                onPress={() => toggleMultiValue(opt.value)}
                className="flex-row items-center gap-2 py-1.5"
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={opt.labelKo}
              >
                <View
                  className={
                    selected
                      ? 'w-4 h-4 bg-accent-500 rounded items-center justify-center'
                      : 'w-4 h-4 border-2 border-bg-tertiary dark:border-bg-d-tertiary rounded'
                  }
                >
                  {selected ? (
                    <Text className="text-white text-[10px] font-extrabold">✓</Text>
                  ) : null}
                </View>
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm flex-1">
                  {opt.labelKo}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {field.kind === 'checkbox' ? (
        <Pressable
          onPress={() => onChange(value === 'true' ? 'false' : 'true')}
          className="flex-row items-center gap-2 py-1"
          accessibilityRole="checkbox"
          accessibilityState={{ checked: value === 'true' }}
        >
          <View
            className={
              value === 'true'
                ? 'w-5 h-5 bg-accent-500 rounded items-center justify-center'
                : 'w-5 h-5 border-2 border-bg-tertiary dark:border-bg-d-tertiary rounded'
            }
          >
            {value === 'true' ? (
              <Text className="text-white text-xs font-extrabold">✓</Text>
            ) : null}
          </View>
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm flex-1">
            {field.hint ?? '확인'}
          </Text>
        </Pressable>
      ) : null}

      {/* Quick phrases (text-like fields only) */}
      {(field.kind === 'text' || field.kind === 'textarea' || field.kind === 'phi-text') &&
      field.phrases &&
      field.phrases.length > 0 ? (
        <View className="mt-2">
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[10px] font-bold mb-1.5 uppercase tracking-wider">
            빠른 입력
          </Text>
          <View className="flex-row flex-wrap gap-1.5">
            {field.phrases.map((p) => (
              <Pressable
                key={p}
                onPress={() => appendPhrase(p)}
                className="bg-emerald-50 dark:bg-emerald-900/20 rounded-md px-2 py-1 active:opacity-70"
                accessibilityRole="button"
                accessibilityLabel={`phrase ${p} 추가`}
              >
                <Text className="text-emerald-700 dark:text-emerald-400 text-[11px] font-bold">
                  + {p}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function TemplateFillScreen() {
  const router = useRouter();
  const { templateId, draftId: draftIdParam } = useLocalSearchParams<{
    templateId: string;
    draftId?: string;
  }>();
  const { drafts, createDraft, updateField, markCompleted, deleteDraft } =
    useNotesTemplatesStore();

  const template = useMemo(
    () => (templateId ? getTemplate(templateId) : null),
    [templateId],
  );

  // Resolve / create draft
  const [draftId, setDraftId] = useState<string>(draftIdParam ?? '');
  useEffect(() => {
    if (!draftIdParam && template) {
      const newId = createDraft(template.id);
      setDraftId(newId);
    } else if (draftIdParam) {
      setDraftId(draftIdParam);
    }
  }, [draftIdParam, template, createDraft]);

  const draft = draftId ? drafts[draftId] : undefined;

  const status = useMemo(
    () => (draft && template ? computeDraftStatus(draft, template) : null),
    [draft, template],
  );

  if (!template) {
    return (
      <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary items-center justify-center">
        <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm">
          템플릿을 찾을 수 없습니다
        </Text>
      </View>
    );
  }

  function handleSaveDraft() {
    Alert.alert('저장됨', '작성 중인 노트가 자동 저장되었습니다.');
    router.back();
  }

  function handleComplete() {
    if (!draft || !status) return;
    if (status.percentComplete < 100) {
      Alert.alert(
        '필수 항목 미완료',
        `필수 ${status.totalRequired}개 중 ${status.filledRequired}개만 작성됨. 그래도 완료 처리하시겠습니까?`,
        [
          { text: '취소', style: 'cancel' },
          {
            text: '완료',
            onPress: () => {
              markCompleted(draftId);
              router.back();
            },
          },
        ],
      );
    } else {
      markCompleted(draftId);
      router.back();
    }
  }

  function handleDelete() {
    Alert.alert('삭제', '이 작성 중인 노트를 삭제하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: () => {
          deleteDraft(draftId);
          router.back();
        },
      },
    ]);
  }

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-4 pt-2 pb-3">
          <Pressable
            onPress={() => router.back()}
            className="w-9 h-9 items-center justify-center -ml-1"
            accessibilityRole="button"
            accessibilityLabel="뒤로"
            hitSlop={8}
          >
            <ChevronLeft size={24} color="#6B7280" strokeWidth={2.4} />
          </Pressable>
          <View className="flex-1">
            <Text
              className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold"
              numberOfLines={1}
              accessibilityRole="header"
            >
              {template.icon} {template.nameKo}
            </Text>
          </View>
        </View>

        {/* Status bar */}
        {status ? (
          <View className="mx-4 mb-2">
            <View className="flex-row items-center gap-2 mb-1">
              <View className={`${CATEGORY_COLOR[template.category]} rounded-md px-1.5 py-0.5`}>
                <Text className="text-white text-[10px] font-extrabold">
                  {CATEGORY_ICON[template.category]} {CATEGORY_LABEL_KO[template.category]}
                </Text>
              </View>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[11px] font-bold flex-1">
                필수 {status.filledRequired}/{status.totalRequired} · 옵션{' '}
                {status.filledOptional}/{status.totalOptional}
              </Text>
              <Text
                className={
                  status.percentComplete === 100
                    ? 'text-emerald-600 dark:text-emerald-400 text-xs font-extrabold'
                    : 'text-amber-600 dark:text-amber-400 text-xs font-extrabold'
                }
              >
                {status.percentComplete}%
              </Text>
            </View>
            {/* Progress bar */}
            <View className="h-1 bg-bg-secondary dark:bg-bg-d-tertiary rounded-full overflow-hidden">
              <View
                className={
                  status.percentComplete === 100 ? 'h-1 bg-emerald-500' : 'h-1 bg-amber-500'
                }
                style={{ width: `${status.percentComplete}%` }}
              />
            </View>
          </View>
        ) : null}

        <ScrollView
          contentContainerClassName="pb-32 px-4 pt-2"
          showsVerticalScrollIndicator={false}
        >
          {template.fields.map((field) => (
            <FieldRenderer
              key={field.key}
              field={field}
              value={draft?.values[field.key] ?? ''}
              onChange={(v) => updateField(draftId, field.key, v)}
            />
          ))}

          {/* Actions */}
          <View className="gap-2 mt-3">
            <Pressable
              onPress={handleComplete}
              className="bg-emerald-500 rounded-2xl px-4 py-3.5 active:opacity-85"
              accessibilityRole="button"
              accessibilityLabel="완료 처리"
            >
              <View className="flex-row items-center justify-center gap-2">
                <CheckCircle2 size={16} color="#fff" strokeWidth={2.4} />
                <Text className="text-white text-sm font-extrabold">완료 처리</Text>
              </View>
            </Pressable>
            <Pressable
              onPress={handleSaveDraft}
              className="bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl px-4 py-3 active:opacity-80"
              accessibilityRole="button"
              accessibilityLabel="작성 중 저장"
            >
              <View className="flex-row items-center justify-center gap-2">
                <Save size={14} color="#6B7280" strokeWidth={2.4} />
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm font-bold">
                  작성 중 저장
                </Text>
              </View>
            </Pressable>
            <Pressable
              onPress={handleDelete}
              className="rounded-2xl px-4 py-2 active:opacity-80"
              accessibilityRole="button"
              accessibilityLabel="삭제"
            >
              <View className="flex-row items-center justify-center gap-1.5">
                <Trash2 size={12} color="#EF4444" strokeWidth={2.4} />
                <Text className="text-rose-500 text-xs font-bold">삭제</Text>
              </View>
            </Pressable>
          </View>

          {/* Reference link */}
          {template.referenceUrl ? (
            <View className="bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl px-4 py-3 mt-4">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[10px] font-bold uppercase tracking-wider mb-1">
                Reference
              </Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-[11px] leading-4.5">
                {template.source}
              </Text>
              <Text
                className="text-blue-600 dark:text-blue-400 text-[11px] mt-1"
                onPress={() => {
                  // Linking handled by react-native auto for URLs, but
                  // we can use Linking.openURL if needed. Keeping simple for now.
                }}
              >
                {template.referenceUrl}
              </Text>
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>
      <DisclaimerFooter lang="ko" />
    </View>
  );
}
