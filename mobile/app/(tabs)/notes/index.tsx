import { Stack, useRouter } from 'expo-router';
import {
  Bell,
  BookMarked,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileText,
  LayoutTemplate,
  Plus,
  Sparkles,
} from 'lucide-react-native';
import { useFollowupStore } from '@/stores/followup';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  CLINICAL_NOTE_TEMPLATES,
  type ClinicalNoteTemplate,
} from '@/data/clinicalNoteTemplates';
import { getRoleFeatureGate } from '@/data/roleFeatureGates';
import { useGuestGuard } from '@/lib/useGuestGuard';
import { useResponsive } from '@/lib/useResponsive';
import { newCaseNoteId, useCaseNotesStore, type CaseNote } from '@/stores/caseNotes';
import { useAuthStore } from '@/stores/auth';
import { useStudyCardsStore } from '@/stores/studyCards';
import { ICON_HIT_SLOP } from '@/theme/spacing';
import { EmptyState } from '@/ui/atoms/EmptyState';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { ResponsiveContainer } from '@/ui/atoms/ResponsiveContainer';
import { GuestBanner } from '@/ui/molecules/GuestBanner';
import { StudyCardRow } from '@/ui/molecules/StudyCardRow';

/**
 * /notes — 환자 케이스 메모/필기 list screen.
 *
 * 디바이스 로컬 저장. 케이스 alias + 자유 텍스트 + 카드/가이드라인 link.
 * Phase 2 에서 손글씨 (canvas) 추가 예정.
 */

// R300 — clinicalNoteTemplates → 노트 caseType 매핑. 템플릿 id 는 caseType
// 4종과 1:1 대응(둘 다 encounter/rounds/differential/reading 도메인).
const CASE_TYPE_BY_TEMPLATE_ID: Record<string, CaseNote['caseType']> = {
  'case-encounter': 'encounter',
  'rounds-summary': 'rounds',
  'differential-thinking': 'differential',
  'reading-log': 'reading',
};

function shortDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (sameDay) {
    return `오늘 ${d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}`;
  }
  const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000);
  if (diffDays < 7) return `${diffDays}일 전`;
  return d.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
}

export default function NotesIndexScreen() {
  const router = useRouter();
  // Subscribe to the byId map (stable ref) and derive the sorted list in
  // the component — selectors that return new arrays on every call cause
  // infinite re-render under Zustand (React error #185).
  const byId = useCaseNotesStore((s) => s.byId);
  const upsert = useCaseNotesStore((s) => s.upsert);

  // Follow-up badge count
  const getPendingToday = useFollowupStore((s) => s.getPendingToday);
  const getOverdue = useFollowupStore((s) => s.getOverdue);
  const followupCount = getPendingToday().length + getOverdue().length;

  // R171 — resolve segment-default filter; user override is tracked locally.
  const segment = useAuthStore((s) => s.user?.segment);
  const segmentDefaultFilter = segment
    ? getRoleFeatureGate(segment).notesDefaultFilter
    : 'all';

  // R159 — caseType 필터 (전체 / 일반 메모 / 회진 기록).
  // R168 — 학습 카드 chip 추가: 회진 종료 시 자동 생성되는 StudyCard 목록.
  // R171 — initialized to segment default; user changes persist for session.
  const [caseFilter, setCaseFilter] = useState<'all' | 'general' | 'rounds' | 'study'>('all');
  const [hasUserOverride, setHasUserOverride] = useState(false);

  // R171 — apply segment default on mount (once only, not if user has changed it).
  useEffect(() => {
    if (!hasUserOverride) {
      setCaseFilter(segmentDefaultFilter);
    }
    // Intentionally runs only on mount — segment default is a one-time init.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleFilterChange(next: 'all' | 'general' | 'rounds' | 'study') {
    setHasUserOverride(true);
    setCaseFilter(next);
  }

  // R168 — studyCards store; R169 — due count + due-first sort
  const studyCardsById = useStudyCardsStore((s) => s.byId);
  const getDueCount = useStudyCardsStore((s) => s.getDueCount);
  const getDueCards = useStudyCardsStore((s) => s.getDueCards);
  const dueCount = getDueCount();

  const studyCardsList = useMemo(() => {
    const all = Object.values(studyCardsById);
    if (caseFilter !== 'study') {
      return all.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    }
    // Study chip active: due cards first (getDueCards preserves sortByDue order),
    // then remaining cards sorted by createdAt descending.
    const dueIds = new Set(getDueCards().map((c) => c.id));
    const due = getDueCards();
    const notDue = all
      .filter((c) => !dueIds.has(c.id))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return [...due, ...notDue];
  }, [studyCardsById, caseFilter, getDueCards]);

  const allNotes = useMemo(
    () =>
      Object.values(byId).sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      ),
    [byId],
  );
  const notes = useMemo(() => {
    if (caseFilter === 'all') return allNotes;
    if (caseFilter === 'rounds') return allNotes.filter((n) => n.caseType === 'rounds');
    return allNotes.filter((n) => n.caseType !== 'rounds');
  }, [allNotes, caseFilter]);
  const roundsCount = useMemo(
    () => allNotes.filter((n) => n.caseType === 'rounds').length,
    [allNotes],
  );
  const generalCount = allNotes.length - roundsCount;
  const { isTablet, isWide, columns } = useResponsive();
  const { guardWrite } = useGuestGuard();

  function createBlank() {
    if (guardWrite('메모 저장')) return;
    const id = newCaseNoteId();
    upsert({
      id,
      title: '새 메모',
      body: '',
      links: [],
    });
    router.push(`/notes/${id}`);
  }

  // R300 — 템플릿으로 시작(clinicalNoteTemplates 연결). 진료 유형별 markdown
  // 스켈레톤을 body 에 미리 채워 빈 화면 마찰을 줄인다. 템플릿은 앱 제공
  // 예시 텍스트(F250/PHI 스윕 통과, __tests__/caseNotes.clinicalCopy.test.ts) —
  // 사용자가 직접 채워 넣는 자기 메모일 뿐, 진단·권고 아님.
  function createFromTemplate(tpl: ClinicalNoteTemplate) {
    if (guardWrite('메모 저장')) return;
    const id = newCaseNoteId();
    upsert({
      id,
      title: tpl.titleKo,
      body: tpl.template,
      links: [],
      caseType: CASE_TYPE_BY_TEMPLATE_ID[tpl.id],
    });
    router.push(`/notes/${id}`);
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <GuestBanner />
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ResponsiveContainer>
        <ScrollView contentContainerClassName="pb-32" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable
              onPress={() => router.back()}
              hitSlop={ICON_HIT_SLOP}
              accessibilityRole="button"
              accessibilityLabel="뒤로"
              className="p-3 active:opacity-60"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">케이스 메모</Text>
            <View className="flex-1" />
          </View>

          {/* Hero */}
          <View className="px-5 pb-2">
            <Eyebrow color="#0F7575">환자 만남 기록 · 디바이스 로컬</Eyebrow>
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8">
              임상 메모
            </Text>
            <Text className="text-fg-secondary text-sm mt-1.5 leading-5">
              케이스 만남 · 학습 포인트 · Follow-up 사항을 빠르게 기록하세요. PHI(이름·주민번호 등)는 입력 X.
            </Text>
          </View>

          {/* Action row: New note + Follow-up queue */}
          <View className="px-5 mt-4 flex-row gap-3">
            <Pressable
              onPress={createBlank}
              className="flex-1 bg-accent-500 rounded-2xl px-4 py-4 flex-row items-center justify-center active:opacity-90 shadow-sm"
              accessibilityRole="button"
              accessibilityLabel="새 메모 작성"
            >
              <Plus size={16} color="#FFFFFF" strokeWidth={2.4} />
              <Text className="text-white text-sm font-extrabold ml-2">새 메모</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/notes/followups' as never)}
              className="bg-white border border-bg-tertiary rounded-2xl px-4 py-4 flex-row items-center active:bg-bg-secondary shadow-sm relative"
              accessibilityRole="button"
              accessibilityLabel={`Follow-up ${followupCount > 0 ? `— ${followupCount}건 대기 중` : ''}`}
            >
              <Bell size={16} color="#059669" strokeWidth={2.4} />
              <Text className="text-fg-primary text-sm font-bold ml-2">Follow-up</Text>
              {followupCount > 0 ? (
                <View
                  className="absolute -top-1.5 -right-1.5 rounded-full w-5 h-5 items-center justify-center"
                  style={{ backgroundColor: '#059669' }}
                >
                  <Text className="text-white text-2xs font-extrabold tabular-nums">
                    {followupCount > 9 ? '9+' : followupCount}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          </View>

          {/* F500 — Discharge Summary entry (R188) */}
          <View className="px-5 mt-3">
            <Pressable
              onPress={() => router.push('/notes/discharge-summary' as never)}
              className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3.5 flex-row items-center active:bg-bg-secondary shadow-sm"
              accessibilityRole="button"
              accessibilityLabel="퇴원 요약 작성"
            >
              <View className="w-8 h-8 rounded-lg bg-amber-50 items-center justify-center mr-3">
                <ClipboardList size={16} color="#B45309" strokeWidth={2.2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary text-sm font-bold" allowFontScaling>
                  퇴원 요약
                </Text>
                <Text className="text-fg-tertiary text-xs" allowFontScaling>
                  8섹션 구조화 요약 · 최대 30개 저장
                </Text>
              </View>
              <ChevronRight size={14} color="#C5CBD5" strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* R300 — 진료 유형별 템플릿으로 시작 (clinicalNoteTemplates 연결) */}
          <View className="mx-5 mt-4 bg-white border border-bg-tertiary rounded-2xl p-4 shadow-sm">
            <View className="flex-row items-center">
              <LayoutTemplate size={14} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                템플릿으로 시작
              </Text>
            </View>
            <Text className="text-fg-tertiary text-2xs mt-1.5 leading-4">
              빈 화면 대신 진료 유형별 스켈레톤에서 시작하세요. 예시 · 직접 채워 넣는 자기 메모입니다.
            </Text>
            <View className="mt-3 gap-2">
              {CLINICAL_NOTE_TEMPLATES.map((tpl) => (
                <Pressable
                  key={tpl.id}
                  onPress={() => createFromTemplate(tpl)}
                  accessibilityRole="button"
                  accessibilityLabel={`${tpl.titleKo} 템플릿으로 새 메모 — ${tpl.description}`}
                  className="flex-row items-center bg-bg-secondary rounded-xl px-3.5 py-3 active:opacity-70"
                >
                  <View className="flex-1 mr-2">
                    <Text
                      className="text-fg-primary text-sm font-extrabold tracking-tight"
                      numberOfLines={1}
                    >
                      {tpl.titleKo}
                    </Text>
                    <Text className="text-fg-tertiary text-2xs mt-0.5" numberOfLines={1}>
                      {tpl.description}
                    </Text>
                  </View>
                  <Plus size={16} color="#0F7575" strokeWidth={2.6} />
                </Pressable>
              ))}
            </View>
          </View>

          {/* R159 — caseType 필터 chip (전체 / 일반 / 회진 기록) */}
          <View className="mt-5 px-5">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, paddingVertical: 2 }}
            >
              {(
                [
                  { key: 'all' as const, label: '전체', count: allNotes.length },
                  { key: 'general' as const, label: '일반 메모', count: generalCount },
                  { key: 'rounds' as const, label: '회진 기록', count: roundsCount },
                  { key: 'study' as const, label: '학습 카드', count: studyCardsList.length },
                ]
              ).map((chip) => {
                const active = caseFilter === chip.key;
                const isStudyChip = chip.key === 'study';
                return (
                  <Pressable
                    key={chip.key}
                    onPress={() => handleFilterChange(chip.key)}
                    accessibilityRole="button"
                    accessibilityLabel={`${chip.label} 필터 — ${chip.count}건${isStudyChip && dueCount > 0 ? ` (오늘 복습 ${dueCount}장)` : ''}`}
                    accessibilityState={{ selected: active }}
                    className={`px-3.5 py-1.5 rounded-full border flex-row items-center gap-1.5 ${
                      active
                        ? 'bg-accent-500 border-accent-500'
                        : 'bg-white border-bg-tertiary'
                    }`}
                  >
                    <Text
                      className={`text-2xs font-bold ${
                        active ? 'text-white' : 'text-fg-secondary'
                      }`}
                    >
                      {chip.label}{chip.count > 0 ? ` ${chip.count}` : ''}
                    </Text>
                    {isStudyChip && dueCount > 0 ? (
                      <View
                        style={{
                          backgroundColor: active ? 'rgba(255,255,255,0.3)' : '#EA580C',
                          borderRadius: 9999,
                          paddingHorizontal: 5,
                          paddingVertical: 1,
                        }}
                      >
                        <Text style={{ color: '#FFFFFF', fontSize: 9, fontWeight: '800' }}>
                          {dueCount > 9 ? '9+' : dueCount}
                        </Text>
                      </View>
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Notes / Study cards list */}
          <View className="mt-3 px-5">
            {caseFilter === 'study' ? (
              // ── R168: 학습 카드 list ──────────────────────────────────────
              <>
                <View className="flex-row items-center justify-between">
                  <Eyebrow>학습 카드 {studyCardsList.length}건</Eyebrow>
                  {studyCardsList.length > 0 ? (
                    <View className="flex-row items-center" style={{ marginTop: -4 }}>
                      <Sparkles size={10} color="#7A8497" strokeWidth={2} />
                      <Text className="text-fg-tertiary text-2xs ml-1">최근 생성 순</Text>
                    </View>
                  ) : null}
                </View>

                {studyCardsList.length === 0 ? (
                  <EmptyState
                    icon={BookMarked}
                    title="아직 학습 카드가 없습니다"
                    body="회진 종료 시 학습 카드가 자동 생성됩니다."
                  />
                ) : (
                  <>
                    {dueCount > 0 && caseFilter === 'study' ? (
                      <View
                        className="mb-2 px-1 flex-row items-center gap-1.5"
                        style={{ marginTop: 4 }}
                      >
                        <View
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: 3,
                            backgroundColor: '#0F7575',
                          }}
                        />
                        <Text className="text-fg-tertiary text-2xs">
                          오늘 복습 {dueCount}장 먼저 표시
                        </Text>
                      </View>
                    ) : null}
                    <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                      {studyCardsList.map((card, i) => {
                        const isDue = card.srState
                          ? new Date(card.srState.nextReviewAt).getTime() <=
                            (() => {
                              const d = new Date();
                              d.setHours(23, 59, 59, 999);
                              return d.getTime();
                            })()
                          : false;
                        return (
                          <View
                            key={card.id}
                            style={
                              isDue && caseFilter === 'study'
                                ? {
                                    borderLeftWidth: 3,
                                    borderLeftColor: '#0F7575',
                                  }
                                : undefined
                            }
                          >
                            <StudyCardRow
                              card={card}
                              isLast={i === studyCardsList.length - 1}
                              onPress={() => router.push(`/study-card/${card.id}` as never)}
                            />
                          </View>
                        );
                      })}
                    </View>
                  </>
                )}
              </>
            ) : (
              // ── R159: 일반 메모 / 회진 기록 / 전체 list ─────────────────
              <>
                <View className="flex-row items-center justify-between">
                  <Eyebrow>{caseFilter === 'rounds' ? '회진 기록' : caseFilter === 'general' ? '일반 메모' : '임상 메모'} {notes.length}건</Eyebrow>
                  {notes.length > 0 ? (
                    <View className="flex-row items-center" style={{ marginTop: -4 }}>
                      <Sparkles size={10} color="#7A8497" strokeWidth={2} />
                      <Text className="text-fg-tertiary text-2xs ml-1">최근 수정 순</Text>
                    </View>
                  ) : null}
                </View>

                {notes.length === 0 ? (
                  <EmptyState
                    icon={FileText}
                    title="오늘 만난 케이스를 기록해보세요"
                    body="케이스 만남 · 학습 포인트 · Follow-up 사항을 자유롭게 적으세요. PHI(이름·주민번호)는 입력 X."
                    ctaLabel="+ 새 메모"
                    onCta={createBlank}
                    sampleAction={{
                      label: '샘플 메모 보기',
                      onPress: () => {
                        if (guardWrite('메모 저장')) return;
                        const id = newCaseNoteId();
                        upsert({
                          id,
                          title: '70대 AF + STEMI · D2B 결정 흐름',
                          body: 'CC: 흉통 2시간 / 압박감\nV/S: BP 138/82, HR 88, SpO2 97%\n\n## 학습 포인트\n1. STEMI + AF 동반 시 항응고제 전략\n2. D2B 목표 90분 내 충족 체크리스트\n\n## Follow-up\n- [ ] 트로포닌 추적',
                          links: [],
                        });
                        router.push(`/notes/${id}`);
                      },
                    }}
                  />
                ) : columns > 1 ? (
                  // Tablet/wide: 2+ columns of note cards
                  <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
                    {Array.from({ length: columns }).map((_, colIdx) => {
                      const colNotes = notes.filter((_, i) => i % columns === colIdx);
                      return (
                        <View
                          key={colIdx}
                          style={{ flex: 1 }}
                          className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm"
                        >
                          {colNotes.map((note, i) => (
                            <NoteRow
                              key={note.id}
                              note={note}
                              isLast={i === colNotes.length - 1}
                              onPress={() => router.push(`/notes/${note.id}`)}
                            />
                          ))}
                        </View>
                      );
                    })}
                  </View>
                ) : (
                  <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                    {notes.map((note, i) => (
                      <NoteRow
                        key={note.id}
                        note={note}
                        isLast={i === notes.length - 1}
                        onPress={() => router.push(`/notes/${note.id}`)}
                      />
                    ))}
                  </View>
                )}
              </>
            )}
          </View>

          {/* Privacy note */}
          <View className="mt-6 mx-5 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
            <Text className="text-amber-900 text-2xs font-bold mb-1">
              PHI(개인정보) 입력 비권장
            </Text>
            <Text className="text-amber-800 text-2xs leading-5">
              이름·주민번호·병록번호·날짜 등은 적지 마세요. 케이스 alias (예: M/61, 흉통)
              형식으로만 작성하세요. 메모는 디바이스에만 저장됩니다.
            </Text>
          </View>
        </ScrollView>
        </ResponsiveContainer>
      </SafeAreaView>

      <View className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-bg-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}

function NoteRow({
  note,
  isLast,
  onPress,
}: {
  note: CaseNote;
  isLast: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={`px-4 py-3.5 active:bg-bg-secondary ${
        !isLast ? 'border-b border-bg-tertiary' : ''
      }`}
    >
      <View className="flex-row items-center mb-1 gap-2 flex-wrap">
        {note.caseType === 'rounds' ? (
          <View className="flex-row items-center bg-accent-50 border border-accent-200 px-2 py-0.5 rounded-md gap-1">
            <ClipboardList size={10} color="#0F7575" strokeWidth={2.4} />
            <Text className="text-accent-700 text-2xs font-bold">회진</Text>
          </View>
        ) : note.caseAlias ? (
          <View className="bg-bg-secondary px-2 py-0.5 rounded-md">
            <Text className="text-fg-secondary text-2xs font-bold">{note.caseAlias}</Text>
          </View>
        ) : null}
        {note.caseType !== 'rounds' && note.specialty ? (
          <Text className="text-brand-700 text-2xs font-extrabold">{note.specialty}</Text>
        ) : null}
        <Text className="text-fg-tertiary text-2xs">{shortDate(note.updatedAt)}</Text>
      </View>
      <Text className="text-fg-primary text-base font-bold leading-5" numberOfLines={1}>
        {note.title || '제목 없음'}
      </Text>
      {note.body ? (
        <Text className="text-fg-tertiary text-xs mt-1 leading-5" numberOfLines={2}>
          {note.body}
        </Text>
      ) : null}
      {note.links.length > 0 ? (
        <View className="flex-row items-center mt-1.5 gap-1.5">
          <Text className="text-accent-600 text-2xs font-bold">🔗 {note.links.length}건 연결</Text>
        </View>
      ) : null}
      <View className="absolute right-3 top-1/2 -mt-2">
        <ChevronRight size={14} color="#8B95A1" strokeWidth={2.2} />
      </View>
    </Pressable>
  );
}
