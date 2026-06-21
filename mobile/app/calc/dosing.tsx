/**
 * Calc — Drug Dosing Reference screen.
 *
 * Search bar: drug name input.
 * Results: dose range, renal adjustment, hepatic adjustment, warnings.
 * Each result has "가이드라인 기준 범위" badge (NOT "권고").
 * "메모에 저장" button → saves dosing info to a note as markdown.
 * DisclaimerFooter mandatory (F120).
 *
 * No "권고/처방/진단" action words — "참고", "가이드라인 기준 범위" only.
 *
 * Area 3 — CA01.
 */

import { Stack, useRouter } from 'expo-router';
import {
  AlertTriangle,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  FlaskConical,
  NotebookPen,
  Search,
  X,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  searchDrugs,
  type DrugEntry,
} from '@/features/dosing/registry';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { newCaseNoteId, useCaseNotesStore } from '@/stores/caseNotes';
import { useLogbookStore } from '@/stores/logbook';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

// ---------------------------------------------------------------------------
// Helpers — build markdown note content
// ---------------------------------------------------------------------------

function buildDosingMarkdown(drug: DrugEntry): string {
  const lines: string[] = [
    `# ${drug.nameKo} (${drug.nameEn}) — 용량 참고`,
    `**분류**: ${drug.drugClass}`,
    `**적응증**: ${drug.indications.join(', ')}`,
    '',
    '## 용량 (가이드라인 기준 범위)',
  ];

  for (const dose of drug.doses) {
    lines.push(`\n### ${dose.indication} (${dose.route})`);
    lines.push(`- 범위: ${dose.doseRange}`);
    if (dose.maxDose) lines.push(`- 최대: ${dose.maxDose}`);
    if (dose.notes) lines.push(`- 참고: ${dose.notes}`);
  }

  if (drug.renalAdjustment) {
    lines.push('', `## 신기능 조절`, drug.renalAdjustment);
  }
  if (drug.hepaticAdjustment) {
    lines.push('', `## 간기능 조절`, drug.hepaticAdjustment);
  }

  if (drug.warnings.length > 0) {
    lines.push('', '## 주의사항');
    for (const w of drug.warnings) {
      lines.push(`- ${w}`);
    }
  }

  lines.push('', '## 출처');
  for (const ref of drug.references) {
    lines.push(`- ${ref}`);
  }

  lines.push('', '---');
  lines.push('*교육·참고용 · 진료 판단은 의료진의 책임입니다*');
  lines.push(`*저장 시각: ${new Date().toLocaleString('ko-KR')}*`);

  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// Drug card
// ---------------------------------------------------------------------------

function DrugCard({
  drug,
  onSaveToNote,
  onOpen,
}: {
  drug: DrugEntry;
  onSaveToNote: () => void;
  /** 카드를 펼칠 때(접힘→펼침) 호출 — 자동 수련 로그북 기록용. PHI 없음. */
  onOpen?: () => void;
}) {
  const [expanded, setExpanded] = useState(true);

  return (
    <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm mb-4">
      {/* Header */}
      <Pressable
        onPress={() =>
          setExpanded((v) => {
            const next = !v;
            if (next) onOpen?.(); // 접힘→펼침 = "이 약물을 본다" 사용자 행동
            return next;
          })
        }
        className="flex-row items-center px-4 py-4 active:bg-bg-secondary"
        accessibilityRole="button"
        accessibilityLabel={`${drug.nameKo} ${expanded ? '접기' : '펼치기'}`}
        accessibilityState={{ expanded }}
      >
        <View className="flex-1 mr-2">
          <View className="flex-row items-center mb-2">
            {/* brand-100 bg + brand-700 text — R119 token rule */}
            <View style={{ backgroundColor: '#BFE3E3', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}>
              <Text style={{ color: '#084848', fontSize: 10, fontWeight: '800', letterSpacing: 0.4 }}>가이드라인 기준 범위</Text>
            </View>
          </View>
          {/* Drug name: displayBold 22px tracking-tight per DrugCalcScreen header spec */}
          <Text
            style={{ fontSize: 22, fontWeight: '800', color: '#191F28', letterSpacing: -0.5, lineHeight: 28 }}
          >
            {drug.nameKo}
          </Text>
          <Text className="text-fg-secondary text-sm mt-0.5">{drug.nameEn}</Text>
          <Text className="text-fg-tertiary text-xs mt-0.5">{drug.drugClass}</Text>
        </View>
        {expanded ? (
          <ChevronUp size={18} color="#6B7684" strokeWidth={2.2} />
        ) : (
          <ChevronDown size={18} color="#6B7684" strokeWidth={2.2} />
        )}
      </Pressable>

      {expanded ? (
        <View>
          {/* Indications */}
          <View className="px-4 pb-2">
            <View className="flex-row flex-wrap gap-1.5">
              {drug.indications.map((ind) => (
                <View key={ind} className="bg-bg-secondary rounded-lg px-2.5 py-1">
                  <Text className="text-fg-secondary text-xs font-semibold">{ind}</Text>
                </View>
              ))}
            </View>
          </View>

          <View className="h-px bg-bg-tertiary" />

          {/* Doses */}
          <View className="px-4 py-3">
            <Eyebrow>용량 (가이드라인 기준 범위)</Eyebrow>
            {drug.doses.map((dose, i) => (
              <View
                key={i}
                className={`${i > 0 ? 'mt-3 pt-3 border-t border-bg-tertiary' : ''}`}
              >
                <View className="flex-row items-center mb-1">
                  <View className="w-1 h-1 rounded-full bg-accent-500 mr-2" />
                  <Text className="text-fg-secondary text-xs font-bold">
                    {dose.indication} · {dose.route}
                  </Text>
                </View>
                {/* Dose values: mono semibold + tabular-nums per design */}
                <Text
                  style={{
                    fontFamily: 'IBMPlexMono-Regular',
                    fontSize: 14,
                    fontWeight: '600',
                    color: '#191F28',
                    lineHeight: 20,
                    marginLeft: 12,
                    fontVariant: ['tabular-nums'],
                  }}
                >
                  {dose.doseRange}
                </Text>
                {dose.maxDose ? (
                  <Text
                    style={{
                      fontFamily: 'IBMPlexMono-Regular',
                      fontSize: 12,
                      color: '#8B95A1',
                      marginLeft: 12,
                      marginTop: 2,
                      fontVariant: ['tabular-nums'],
                    }}
                  >
                    최대: {dose.maxDose}
                  </Text>
                ) : null}
                {dose.notes ? (
                  <Text className="text-fg-tertiary text-xs ml-3 mt-0.5 leading-4">
                    {dose.notes}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>

          {/* Renal / Hepatic adjustments — alternating bg rows per design */}
          {drug.renalAdjustment || drug.hepaticAdjustment ? (
            <>
              <View className="h-px bg-bg-tertiary" />
              <View className="px-4 pt-3 pb-1">
                <Eyebrow>신/간기능 조절</Eyebrow>
              </View>
              {drug.renalAdjustment ? (
                <View
                  style={{ backgroundColor: '#F2F4F6', paddingHorizontal: 16, paddingVertical: 10 }}
                >
                  <Text style={{ fontSize: 11, fontWeight: '700', color: '#8B95A1', marginBottom: 2 }}>신기능 (Renal)</Text>
                  <Text style={{ fontSize: 12, color: '#191F28', lineHeight: 18 }}>{drug.renalAdjustment}</Text>
                </View>
              ) : null}
              {drug.hepaticAdjustment ? (
                <View
                  style={{ backgroundColor: '#FFFFFF', paddingHorizontal: 16, paddingVertical: 10 }}
                >
                  <Text style={{ fontSize: 11, fontWeight: '700', color: '#8B95A1', marginBottom: 2 }}>간기능 (Hepatic)</Text>
                  <Text style={{ fontSize: 12, color: '#191F28', lineHeight: 18 }}>{drug.hepaticAdjustment}</Text>
                </View>
              ) : null}
            </>
          ) : null}

          {/* Warnings */}
          {drug.warnings.length > 0 ? (
            <>
              <View className="h-px bg-bg-tertiary" />
              <View className="px-4 py-3">
                <View className="flex-row items-center mb-2">
                  <AlertTriangle size={12} color="#B45309" strokeWidth={2.4} />
                  <View style={{ marginLeft: 6 }}>
                    <Eyebrow>주의사항</Eyebrow>
                  </View>
                </View>
                {drug.warnings.map((w, i) => (
                  <View key={i} className="flex-row mt-1.5">
                    <Text className="text-warning text-xs font-bold mr-1.5">•</Text>
                    <Text className="text-fg-primary text-xs leading-5 flex-1">{w}</Text>
                  </View>
                ))}
              </View>
            </>
          ) : null}

          {/* References — Eyebrow + fg-tertiary rows per design spec */}
          <View className="h-px bg-bg-tertiary" />
          <View className="px-4 py-3">
            <Eyebrow>출처</Eyebrow>
            {drug.references.map((ref, i) => (
              <Text key={i} className="text-fg-tertiary text-xs leading-5">
                {ref}
              </Text>
            ))}
          </View>

          {/* Save to note */}
          <View className="h-px bg-bg-tertiary" />
          <Pressable
            onPress={onSaveToNote}
            className="flex-row items-center justify-center px-4 py-3.5 active:bg-bg-secondary"
            accessibilityRole="button"
            accessibilityLabel="메모에 저장"
          >
            <NotebookPen size={14} color="#059669" strokeWidth={2.4} />
            <Text className="text-accent-600 text-sm font-bold ml-2">메모에 저장</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function DosingScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const upsert = useCaseNotesStore((s) => s.upsert);
  const recordLog = useLogbookStore((s) => s.record);

  const results = useMemo(() => searchDrugs(query), [query]);

  function saveToNote(drug: DrugEntry) {
    const id = newCaseNoteId();
    const body = buildDosingMarkdown(drug);
    upsert({
      id,
      title: `${drug.nameKo} (${drug.nameEn}) 용량 참고`,
      body,
      specialty: '약물',
      links: [],
    });
    router.push(`/notes/${id}` as never);
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView
          contentContainerClassName="pb-32"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable
              onPress={() => router.back()}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="뒤로"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">용량 참고</Text>
          </View>

          {/* Title block */}
          <View className="px-5 pb-4">
            <View className="flex-row items-center mb-2">
              <FlaskConical size={12} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widests uppercase ml-1.5">
                가이드라인 기준 범위 · 참고용
              </Text>
            </View>
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8">
              약물 용량 참고
            </Text>
            <Text className="text-fg-secondary text-sm mt-1.5 leading-5">
              10종 약물 — 용량 범위, 신/간기능 조절, 주의사항.
              임상 판단을 대체하지 않습니다.
            </Text>
          </View>

          {/* Search bar */}
          <View className="px-5 mb-4">
            <View className="flex-row items-center bg-white border border-bg-tertiary rounded-2xl px-3 py-2.5">
              <Search size={16} color="#8B95A1" strokeWidth={2} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="약물명 또는 적응증 검색 (예: 메트포르민, 폐렴)"
                placeholderTextColor={fg.tertiary}
                className="flex-1 text-fg-primary text-sm ml-2"
                returnKeyType="search"
                accessibilityLabel="약물 검색"
                autoCorrect={false}
              />
              {query.length > 0 ? (
                <Pressable
                  onPress={() => setQuery('')}
                  className="p-1 active:opacity-60"
                  accessibilityRole="button"
                  accessibilityLabel="검색어 지우기"
                >
                  <X size={14} color="#8B95A1" strokeWidth={2} />
                </Pressable>
              ) : null}
            </View>
          </View>

          {/* Results count */}
          <View className="px-5 mb-3">
            <Eyebrow>
              {query.trim() ? `검색 결과 ${results.length}건` : `전체 ${results.length}종`}
            </Eyebrow>
          </View>

          {/* Drug cards */}
          <View className="px-5">
            {results.length === 0 ? (
              <View className="bg-bg-secondary rounded-2xl p-5 items-center">
                <Text className="text-fg-tertiary text-sm">검색 결과가 없습니다.</Text>
                <Text className="text-fg-tertiary text-xs mt-1">
                  다른 약물명이나 영문명으로 검색해보세요.
                </Text>
              </View>
            ) : (
              results.map((drug) => (
                <DrugCard
                  key={drug.id}
                  drug={drug}
                  onSaveToNote={() => saveToNote(drug)}
                  onOpen={() => recordLog(drug.id, drug.drugClass)}
                />
              ))
            )}
          </View>

          {/* Disclaimer inline */}
          <View className="mt-2 mx-5 bg-warning/5 border border-warning/20 rounded-2xl px-4 py-3">
            <Text className="text-fg-secondary text-2xs leading-5">
              본 용량 정보는 주요 가이드라인 기준 범위를 참고용으로 제공합니다.
              실제 처방은 환자 상태, 병용약물, 최신 허가사항을 반드시 확인하세요.
              본 앱은 임상 처방 결정을 제공하지 않습니다.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      <DisclaimerFooter lang="ko" />
    </View>
  );
}
