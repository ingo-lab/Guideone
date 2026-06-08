/**
 * /checklist/builder — "내 체크리스트" (Custom Checklist Builder).
 *
 * 사용자가 자기 말로 재사용 가능한 체크리스트(시술 준비·인수인계·병동 루틴)를
 * 만들고, 기존 "집중 리더"(hands-free focus reader)로 바로 실행하는 화면.
 * build + run 결합. 앱에는 번들 질환 체크리스트만 있었음 — 사용자 제작분을 채움.
 *
 * 화면 구성(단일 라우트):
 *   - 선택된 체크리스트가 없으면: 내 체크리스트 목록(단계 수) + 새로 만들기 + 빈 상태 코칭.
 *   - 선택하면: 에디터(제목 변경 · 단계 추가/수정/삭제/순서이동) + "집중 리더로 실행".
 *
 * SaMD 비접촉: 순수 CRUD + 표시. 앱이 임상 단계를 생성·권고하지 않음 — 모든 단계는 사용자 말.
 * F250: 앱 제공 UI 문자열 명사형(만들기/단계/추가/실행/저장/삭제) — 액션 동사 없음.
 * PHI 0: 제목·단계 입력은 store 의 looksLikePhi 가드를 통과해야 저장됨.
 *        거부 시 toast 안내 + "환자 식별정보 입력 금지" 정적 힌트 상시 노출.
 *
 * 루프 안전: `checklists` 배열 참조 + 안정 메서드만 셀렉터로 구독.
 */

import { Stack, useRouter } from 'expo-router';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  LayoutTemplate,
  ListChecks,
  Pencil,
  Play,
  Plus,
  Trash2,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  CHECKLIST_TEMPLATES,
  cloneTemplateToSteps,
  type ChecklistTemplate,
} from '@/data/checklistTemplates';
import { looksLikePhi } from '@/stores/caseNotes';
import {
  MAX_CHECKLISTS,
  MAX_STEPS_PER_CHECKLIST,
  useCustomChecklistsStore,
} from '@/stores/customChecklists';
import { useSafeBack } from '@/lib/useSafeBack';
import { ICON_HIT_SLOP } from '@/theme/spacing';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { useToast } from '@/ui/atoms/Toast';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

const PHI_HINT = '환자 식별정보 입력 금지 · 이름·주민번호·병록번호 X';
const PHI_REJECT_MSG = '환자 정보로 보이는 텍스트는 저장되지 않습니다. 이름·주민번호는 입력하지 마세요.';
const EMPTY_REJECT_MSG = '내용을 입력하세요.';
const TEMPLATE_NOTE = '예시 템플릿 · 직접 검토·수정하세요';

// ---------------------------------------------------------------------------
// Header
// ---------------------------------------------------------------------------

interface HeaderProps {
  titleKo: string;
  onBack: () => void;
}

function BuilderHeader({ titleKo, onBack }: HeaderProps) {
  return (
    <View className="flex-row items-center px-2 pt-1 pb-2">
      <Pressable
        onPress={onBack}
        hitSlop={ICON_HIT_SLOP}
        className="p-3 active:opacity-60"
        accessibilityRole="button"
        accessibilityLabel="뒤로"
      >
        <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
      </Pressable>
      <Text className="text-fg-primary text-base font-extrabold ml-1 flex-1" numberOfLines={1}>
        {titleKo}
      </Text>
    </View>
  );
}

/** PHI 입력 금지 정적 힌트 배지. */
function PhiHint() {
  return (
    <View className="bg-warning-50 border border-warning-200 rounded-xl px-3 py-2">
      <Text className="text-warning-900 text-2xs font-bold leading-4">{PHI_HINT}</Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Template starter (cold-start) — 예시 템플릿으로 시작
// ---------------------------------------------------------------------------

interface TemplateStarterProps {
  /** 탭 시 해당 템플릿을 새 체크리스트로 복제. */
  onUse: (template: ChecklistTemplate) => void;
  /**
   * 가로 여백 클래스. 부모가 이미 padding 을 가진 경우(목록 컨테이너)
   * 중복 inset 을 피하려고 전달. 기본은 자체 mx-5.
   */
  marginClassName?: string;
}

/**
 * "템플릿으로 시작" 섹션 — 빈 페이지 cold-start 보완.
 *
 * 행정/물류 예시 템플릿(제목 + 분류 + 단계 수)을 카드로 나열한다.
 * 탭하면 onUse → PHI 가드를 거치는 store 복제 흐름으로 새 편집 가능한
 * 체크리스트가 만들어진다. 모든 항목은 "예시 · 직접 검토·수정" 으로 명시.
 */
function TemplateStarter({ onUse, marginClassName = 'mx-5' }: TemplateStarterProps) {
  return (
    <View
      className={`${marginClassName} mt-4 bg-white border border-bg-tertiary rounded-2xl p-4 shadow-sm`}
    >
      <View className="flex-row items-center">
        <LayoutTemplate size={14} color="#0F7575" strokeWidth={2.4} />
        <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
          템플릿으로 시작
        </Text>
      </View>
      <Text className="text-fg-tertiary text-2xs mt-1.5 leading-4">{TEMPLATE_NOTE}</Text>

      <View className="mt-3 gap-2">
        {CHECKLIST_TEMPLATES.map((tpl) => (
          <Pressable
            key={tpl.id}
            onPress={() => onUse(tpl)}
            accessibilityRole="button"
            accessibilityLabel={`${tpl.titleKo} 예시, ${tpl.category}, 단계 ${tpl.steps.length}개, 눌러서 복제`}
            className="flex-row items-center bg-bg-secondary rounded-xl px-3.5 py-3 active:opacity-70"
          >
            <View className="flex-1 mr-2">
              <Text className="text-fg-primary text-sm font-extrabold tracking-tight" numberOfLines={1}>
                {tpl.titleKo}
              </Text>
              <Text className="text-fg-tertiary text-2xs mt-0.5">
                {tpl.category} · {tpl.steps.length}개 단계
              </Text>
            </View>
            <Plus size={16} color="#0F7575" strokeWidth={2.6} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// List view (내 체크리스트 목록)
// ---------------------------------------------------------------------------

interface ListViewProps {
  onSelect: (id: string) => void;
}

function ListView({ onSelect }: ListViewProps) {
  const onBack = useSafeBack();
  const checklists = useCustomChecklistsStore((s) => s.checklists);
  const create = useCustomChecklistsStore((s) => s.create);
  const addStep = useCustomChecklistsStore((s) => s.addStep);
  const removeChecklist = useCustomChecklistsStore((s) => s.removeChecklist);
  const { show } = useToast();

  const [draftTitle, setDraftTitle] = useState('');
  const atCap = checklists.length >= MAX_CHECKLISTS;

  function onCreate() {
    const title = draftTitle.trim();
    if (!title) {
      show(EMPTY_REJECT_MSG);
      return;
    }
    if (looksLikePhi(title)) {
      show(PHI_REJECT_MSG);
      return;
    }
    if (atCap) {
      show(`체크리스트는 최대 ${MAX_CHECKLISTS}개까지 만들 수 있습니다.`);
      return;
    }
    const id = create(title);
    if (id === null) {
      show(PHI_REJECT_MSG);
      return;
    }
    setDraftTitle('');
    onSelect(id);
  }

  function onDelete(id: string, titleKo: string) {
    Alert.alert('체크리스트 삭제', `"${titleKo}" 을(를) 삭제합니다. 되돌릴 수 없습니다.`, [
      { text: '취소', style: 'cancel' },
      { text: '삭제', style: 'destructive', onPress: () => removeChecklist(id) },
    ]);
  }

  /**
   * 템플릿을 새 "내 체크리스트" 로 복제 → 에디터로 진입.
   *
   * PHI 가드를 우회하지 않는다: 제목·단계 모두 store.create / store.addStep 을
   * 통해 추가되어 looksLikePhi 검사를 거친다(템플릿은 PHI 0 이므로 정상 통과).
   * cap 초과 등으로 create 가 실패하면 toast 안내 후 no-op.
   */
  function onUseTemplate(template: ChecklistTemplate) {
    if (atCap) {
      show(`체크리스트는 최대 ${MAX_CHECKLISTS}개까지 만들 수 있습니다.`);
      return;
    }
    const id = create(template.titleKo);
    if (id === null) {
      show('템플릿을 복제하지 못했습니다. 잠시 후 다시 시도하세요.');
      return;
    }
    for (const label of cloneTemplateToSteps(template)) {
      addStep(id, label);
    }
    show(`"${template.titleKo}" 예시를 복제했습니다. 직접 검토·수정하세요.`);
    onSelect(id);
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary">
        <BuilderHeader titleKo="내 체크리스트" onBack={onBack} />

        <ScrollView contentContainerClassName="pb-32" showsVerticalScrollIndicator={false}>
          {/* Title block */}
          <View className="px-5 pt-1 pb-2">
            <View className="flex-row items-center mb-2">
              <ListChecks size={12} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                나만의 체크리스트
              </Text>
            </View>
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8">
              내 체크리스트
            </Text>
            <Text className="text-fg-secondary text-sm mt-1.5 leading-5">
              시술 준비·인수인계·병동 루틴을 직접 단계로 만들고 집중 리더로 한 단계씩 실행하세요.
            </Text>
          </View>

          {/* Create new */}
          <View className="mx-5 mt-3 bg-white border border-bg-tertiary rounded-2xl p-4 shadow-sm">
            <Eyebrow color="#0F7575">새 체크리스트</Eyebrow>
            <View className="flex-row items-center mt-3">
              <TextInput
                value={draftTitle}
                onChangeText={setDraftTitle}
                placeholder="제목 (예: 중심정맥관 준비)"
                placeholderTextColor="#8B95A1"
                maxLength={200}
                returnKeyType="done"
                onSubmitEditing={onCreate}
                accessibilityLabel="새 체크리스트 제목"
                className="flex-1 bg-bg-secondary rounded-xl px-3.5 py-3 text-fg-primary text-base"
              />
              <Pressable
                onPress={onCreate}
                accessibilityRole="button"
                accessibilityLabel="만들기"
                style={{ minHeight: 48 }}
                className="ml-2 bg-brand-500 rounded-xl px-4 flex-row items-center justify-center active:opacity-80"
              >
                <Plus size={18} color="#FFFFFF" strokeWidth={2.6} />
                <Text className="text-white text-sm font-extrabold ml-1">만들기</Text>
              </Pressable>
            </View>
            <View className="mt-3">
              <PhiHint />
            </View>
          </View>

          {/* List or empty */}
          {checklists.length === 0 ? (
            <>
              {/* Cold-start: 템플릿을 가장 눈에 띄게 먼저 제공 */}
              <TemplateStarter onUse={onUseTemplate} />
              <View className="mx-5 mt-4 bg-bg-secondary rounded-2xl p-6 items-center">
                <ListChecks size={26} color="#8B95A1" strokeWidth={1.8} />
                <Text className="text-fg-secondary text-sm font-bold mt-3">
                  빈 페이지로 시작하기
                </Text>
                <Text className="text-fg-tertiary text-2xs mt-2 text-center leading-5">
                  위 예시 템플릿을 복제하거나, 직접 제목을 입력해 첫 체크리스트를 만들 수 있습니다. 단계는
                  자유롭게 추가·수정·순서이동이 가능하고, 집중 리더로 한 단계씩 크게 볼 수 있습니다.
                </Text>
              </View>
            </>
          ) : (
            <View className="px-5 mt-6 gap-3">
              <Eyebrow color="#0F7575">목록</Eyebrow>
              {checklists.map((cl) => (
                <Pressable
                  key={cl.id}
                  onPress={() => onSelect(cl.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`${cl.titleKo}, 단계 ${cl.steps.length}개`}
                  className="bg-white border border-bg-tertiary rounded-2xl p-4 active:bg-bg-secondary shadow-sm"
                >
                  <View className="flex-row items-center">
                    <View className="w-9 h-9 rounded-xl bg-accent-50 items-center justify-center mr-3">
                      <ListChecks size={18} color="#059669" strokeWidth={2} />
                    </View>
                    <View className="flex-1 mr-2">
                      <Text
                        className="text-fg-primary text-base font-extrabold tracking-tight"
                        numberOfLines={1}
                      >
                        {cl.titleKo}
                      </Text>
                      <Text className="text-fg-tertiary text-xs mt-0.5">
                        {cl.steps.length}개 단계
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => onDelete(cl.id, cl.titleKo)}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={`${cl.titleKo} 삭제`}
                      className="p-2 active:opacity-60"
                    >
                      <Trash2 size={18} color="#8B95A1" strokeWidth={2.2} />
                    </Pressable>
                    <ChevronRight size={18} color="#8B95A1" strokeWidth={2.2} />
                  </View>
                </Pressable>
              ))}

              {/* 이미 체크리스트가 있어도 예시 템플릿으로 더 추가 가능 */}
              <TemplateStarter onUse={onUseTemplate} marginClassName="mx-0" />
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
      <DisclaimerFooter lang="ko" />
    </View>
  );
}

// ---------------------------------------------------------------------------
// Editor view (단일 체크리스트 편집)
// ---------------------------------------------------------------------------

interface EditorViewProps {
  checklistId: string;
  onBack: () => void;
}

function EditorView({ checklistId, onBack }: EditorViewProps) {
  const router = useRouter();
  const checklists = useCustomChecklistsStore((s) => s.checklists);
  const rename = useCustomChecklistsStore((s) => s.rename);
  const addStep = useCustomChecklistsStore((s) => s.addStep);
  const editStep = useCustomChecklistsStore((s) => s.editStep);
  const removeStep = useCustomChecklistsStore((s) => s.removeStep);
  const moveStep = useCustomChecklistsStore((s) => s.moveStep);
  const { show } = useToast();

  const checklist = useMemo(
    () => checklists.find((cl) => cl.id === checklistId),
    [checklists, checklistId],
  );

  const [titleDraft, setTitleDraft] = useState(checklist?.titleKo ?? '');
  const [stepDraft, setStepDraft] = useState('');
  // 인라인 단계 수정: 수정 중인 stepId + 텍스트.
  const [editingStepId, setEditingStepId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  // 체크리스트가 삭제되었거나 못 찾으면 목록으로.
  if (!checklist) {
    return (
      <View className="flex-1 bg-bg-primary">
        <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary">
          <BuilderHeader titleKo="내 체크리스트" onBack={onBack} />
          <View className="flex-1 items-center justify-center px-8">
            <Text className="text-fg-secondary text-base font-bold">체크리스트를 찾을 수 없습니다</Text>
            <Pressable
              onPress={onBack}
              accessibilityRole="button"
              accessibilityLabel="목록으로"
              className="mt-6 bg-brand-500 rounded-2xl px-8 py-4 active:opacity-80"
            >
              <Text className="text-white text-base font-extrabold">목록</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const steps = checklist.steps;
  const stepAtCap = steps.length >= MAX_STEPS_PER_CHECKLIST;

  function onRename() {
    const t = titleDraft.trim();
    if (!t) {
      show(EMPTY_REJECT_MSG);
      return;
    }
    if (looksLikePhi(t)) {
      show(PHI_REJECT_MSG);
      return;
    }
    if (!rename(checklistId, t)) {
      show(PHI_REJECT_MSG);
    }
  }

  function onAddStep() {
    const label = stepDraft.trim();
    if (!label) {
      show(EMPTY_REJECT_MSG);
      return;
    }
    if (looksLikePhi(label)) {
      show(PHI_REJECT_MSG);
      return;
    }
    if (stepAtCap) {
      show(`단계는 최대 ${MAX_STEPS_PER_CHECKLIST}개까지 추가할 수 있습니다.`);
      return;
    }
    if (!addStep(checklistId, label)) {
      show(PHI_REJECT_MSG);
      return;
    }
    setStepDraft('');
  }

  function beginEdit(stepId: string, labelKo: string) {
    setEditingStepId(stepId);
    setEditingText(labelKo);
  }

  function commitEdit() {
    if (editingStepId === null) return;
    const label = editingText.trim();
    if (!label) {
      show(EMPTY_REJECT_MSG);
      return;
    }
    if (looksLikePhi(label)) {
      show(PHI_REJECT_MSG);
      return;
    }
    if (!editStep(checklistId, editingStepId, label)) {
      show(PHI_REJECT_MSG);
      return;
    }
    setEditingStepId(null);
    setEditingText('');
  }

  function onRunReader() {
    if (steps.length === 0) {
      show('단계를 먼저 추가하세요.');
      return;
    }
    router.push(
      `/checklist-reader?source=custom&id=${encodeURIComponent(checklistId)}&title=${encodeURIComponent(
        checklist!.titleKo,
      )}` as never,
    );
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary">
        <BuilderHeader titleKo="체크리스트 편집" onBack={onBack} />

        <ScrollView contentContainerClassName="pb-40" showsVerticalScrollIndicator={false}>
          {/* Title editor */}
          <View className="px-5 pt-1">
            <Eyebrow color="#0F7575">제목</Eyebrow>
            <TextInput
              value={titleDraft}
              onChangeText={setTitleDraft}
              onBlur={onRename}
              onSubmitEditing={onRename}
              placeholder="체크리스트 제목"
              placeholderTextColor="#8B95A1"
              maxLength={200}
              returnKeyType="done"
              accessibilityLabel="체크리스트 제목"
              className="mt-2 bg-bg-secondary rounded-xl px-3.5 py-3 text-fg-primary text-base font-bold"
            />
          </View>

          {/* PHI hint */}
          <View className="px-5 mt-3">
            <PhiHint />
          </View>

          {/* Steps */}
          <View className="px-5 mt-6">
            <View className="flex-row items-center justify-between mb-3">
              <Eyebrow color="#0F7575">단계</Eyebrow>
              <Text className="text-fg-tertiary text-2xs tabular-nums">
                {steps.length} / {MAX_STEPS_PER_CHECKLIST}
              </Text>
            </View>

            {steps.length === 0 ? (
              <View className="bg-bg-secondary rounded-2xl p-6 items-center">
                <Text className="text-fg-tertiary text-2xs text-center leading-5">
                  아직 단계가 없습니다. 아래에서 첫 단계를 추가하세요.
                </Text>
              </View>
            ) : (
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                {steps.map((st, i) => {
                  const isEditing = editingStepId === st.id;
                  return (
                    <View
                      key={st.id}
                      className={`px-3 py-3 ${i !== steps.length - 1 ? 'border-b border-bg-tertiary' : ''}`}
                    >
                      <View className="flex-row items-center">
                        {/* Reorder controls (up/down) */}
                        <View className="mr-2">
                          <Pressable
                            onPress={() => moveStep(checklistId, st.id, 'up')}
                            disabled={i === 0}
                            hitSlop={{ top: 4, bottom: 4, left: 10, right: 10 }}
                            accessibilityRole="button"
                            accessibilityLabel={`${i + 1}번째 단계 위로`}
                            accessibilityState={{ disabled: i === 0 }}
                            className={`p-1 active:opacity-60 ${i === 0 ? 'opacity-25' : ''}`}
                          >
                            <ChevronUp size={18} color="#4E5968" strokeWidth={2.4} />
                          </Pressable>
                          <Pressable
                            onPress={() => moveStep(checklistId, st.id, 'down')}
                            disabled={i === steps.length - 1}
                            hitSlop={{ top: 4, bottom: 4, left: 10, right: 10 }}
                            accessibilityRole="button"
                            accessibilityLabel={`${i + 1}번째 단계 아래로`}
                            accessibilityState={{ disabled: i === steps.length - 1 }}
                            className={`p-1 active:opacity-60 ${
                              i === steps.length - 1 ? 'opacity-25' : ''
                            }`}
                          >
                            <ChevronDown size={18} color="#4E5968" strokeWidth={2.4} />
                          </Pressable>
                        </View>

                        {/* Index badge */}
                        <View className="w-6 h-6 rounded-md bg-bg-secondary items-center justify-center mr-2">
                          <Text className="text-fg-secondary text-2xs font-extrabold tabular-nums">
                            {i + 1}
                          </Text>
                        </View>

                        {/* Label or inline edit */}
                        {isEditing ? (
                          <TextInput
                            value={editingText}
                            onChangeText={setEditingText}
                            onBlur={commitEdit}
                            onSubmitEditing={commitEdit}
                            autoFocus
                            maxLength={200}
                            returnKeyType="done"
                            accessibilityLabel="단계 내용 수정"
                            className="flex-1 bg-bg-secondary rounded-lg px-2.5 py-2 text-fg-primary text-sm"
                          />
                        ) : (
                          <Pressable
                            onPress={() => beginEdit(st.id, st.labelKo)}
                            accessibilityRole="button"
                            accessibilityLabel={`${st.labelKo}, 눌러서 수정`}
                            className="flex-1 active:opacity-60"
                          >
                            <Text className="text-fg-primary text-sm font-medium" numberOfLines={3}>
                              {st.labelKo}
                            </Text>
                          </Pressable>
                        )}

                        {/* Edit / delete */}
                        {!isEditing ? (
                          <Pressable
                            onPress={() => beginEdit(st.id, st.labelKo)}
                            hitSlop={{ top: 9, bottom: 9, left: 6, right: 6 }}
                            accessibilityRole="button"
                            accessibilityLabel={`${i + 1}번째 단계 수정`}
                            className="p-1.5 ml-1 active:opacity-60"
                          >
                            <Pencil size={15} color="#8B95A1" strokeWidth={2.2} />
                          </Pressable>
                        ) : null}
                        <Pressable
                          onPress={() => {
                            if (isEditing) {
                              setEditingStepId(null);
                              setEditingText('');
                            }
                            removeStep(checklistId, st.id);
                          }}
                          hitSlop={{ top: 9, bottom: 9, left: 6, right: 6 }}
                          accessibilityRole="button"
                          accessibilityLabel={`${i + 1}번째 단계 삭제`}
                          className="p-1.5 ml-0.5 active:opacity-60"
                        >
                          <Trash2 size={15} color="#8B95A1" strokeWidth={2.2} />
                        </Pressable>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}

            {/* Add step */}
            <View className="flex-row items-center mt-3">
              <TextInput
                value={stepDraft}
                onChangeText={setStepDraft}
                placeholder="단계 내용 (예: 동의서 확인)"
                placeholderTextColor="#8B95A1"
                maxLength={200}
                returnKeyType="done"
                onSubmitEditing={onAddStep}
                accessibilityLabel="새 단계 내용"
                className="flex-1 bg-bg-secondary rounded-xl px-3.5 py-3 text-fg-primary text-base"
              />
              <Pressable
                onPress={onAddStep}
                accessibilityRole="button"
                accessibilityLabel="단계 추가"
                style={{ minHeight: 48 }}
                className="ml-2 bg-bg-secondary border border-brand-200 rounded-xl px-4 flex-row items-center justify-center active:opacity-70"
              >
                <Plus size={18} color="#0F7575" strokeWidth={2.6} />
                <Text className="text-brand-700 text-sm font-extrabold ml-1">추가</Text>
              </Pressable>
            </View>
          </View>

          {/* Run in focus reader */}
          <View className="px-5 mt-8">
            <Pressable
              onPress={onRunReader}
              accessibilityRole="button"
              accessibilityLabel="집중 리더로 실행"
              accessibilityHint="만든 체크리스트를 한 단계씩 크게 봅니다"
              style={{ minHeight: 56 }}
              className="bg-brand-500 rounded-2xl flex-row items-center justify-center active:opacity-80"
            >
              <Play size={18} color="#FFFFFF" strokeWidth={2.4} />
              <Text className="text-white text-base font-extrabold ml-2">집중 리더로 실행</Text>
            </Pressable>
            <Text className="text-fg-tertiary text-2xs text-center mt-3 leading-4">
              참고용 단계 표시 · 자동 진행 없음 · 모든 내용은 직접 입력한 항목입니다
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
      <DisclaimerFooter lang="ko" />
    </View>
  );
}

// ---------------------------------------------------------------------------
// Screen — switches between list and editor (single route)
// ---------------------------------------------------------------------------

export default function CustomChecklistBuilderScreen() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <>
      <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
      {selectedId === null ? (
        <ListView onSelect={setSelectedId} />
      ) : (
        <EditorView checklistId={selectedId} onBack={() => setSelectedId(null)} />
      )}
    </>
  );
}
