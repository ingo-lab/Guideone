/**
 * Learn — Textbook Navigator screen.
 *
 * Tree: 분과 → 토픽 → 세부항목.
 * Each item: topic name + textbook reference + related guideline deep links.
 * Tappable → opens AI tutor with topic pre-filled.
 * Search bar at top.
 * No actual textbook content — navigation index only.
 *
 * DisclaimerFooter mandatory (F120).
 * Area 1 — EDU06.
 */

import { useRouter } from 'expo-router';
import {
  Book,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Search,
  X,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Textbook index data (navigation index only — no body content)
// ---------------------------------------------------------------------------

interface TextbookEntry {
  id: string;
  topicKo: string;
  textbookRef: string; // e.g., "Harrison 22판 Ch.121 p.2098"
  relatedGuidelinePath?: string; // internal deep link
  relatedGuidelineLabel?: string;
}

interface TextbookSection {
  id: string;
  specialty: string;
  entries: TextbookEntry[];
}

const TEXTBOOK_INDEX: TextbookSection[] = [
  {
    id: 'pulm',
    specialty: '호흡기',
    entries: [
      {
        id: 'pulm_cap',
        topicKo: '지역사회 획득 폐렴 (CAP)',
        textbookRef: "Harrison 22판 Ch.121 p.2098",
        relatedGuidelinePath: '/scores/curb65',
        relatedGuidelineLabel: 'CURB-65 계산기',
      },
      {
        id: 'pulm_copd',
        topicKo: 'COPD 급성 악화 (AECOPD)',
        textbookRef: "Harrison 22판 Ch.160 p.2774",
        relatedGuidelineLabel: 'GOLD 2024 가이드라인',
      },
      {
        id: 'pulm_pe',
        topicKo: '폐색전증 (PE) 진단 및 치료',
        textbookRef: "Braunwald 12판 Ch.84 p.1642",
        relatedGuidelinePath: '/scores/wells_pe',
        relatedGuidelineLabel: 'Wells PE 점수',
      },
      {
        id: 'pulm_ards',
        topicKo: 'ARDS 병태생리 및 기계환기',
        textbookRef: "ICU Book 4판 Ch.20",
      },
    ],
  },
  {
    id: 'cardio',
    specialty: '심장내과',
    entries: [
      {
        id: 'cardio_af',
        topicKo: '심방세동 (AF) — 분류, 뇌졸중 위험, 항응고',
        textbookRef: "Braunwald 12판 Ch.37 p.720",
        relatedGuidelinePath: '/scores/cha2ds2_vasc',
        relatedGuidelineLabel: 'CHA₂DS₂-VASc 계산기',
      },
      {
        id: 'cardio_hf',
        topicKo: '심부전 (HFrEF) — 병태생리, 약물 치료',
        textbookRef: "Braunwald 12판 Ch.52 p.1095",
      },
      {
        id: 'cardio_acs',
        topicKo: 'ACS — NSTEMI/STEMI 초기 평가',
        textbookRef: "Braunwald 12판 Ch.60 p.1250",
        relatedGuidelinePath: '/scores/timi_nstemi',
        relatedGuidelineLabel: 'TIMI NSTEMI 점수',
      },
      {
        id: 'cardio_htn',
        topicKo: '고혈압 — 진단 기준 및 치료 목표',
        textbookRef: "Harrison 22판 Ch.240 p.4070",
      },
    ],
  },
  {
    id: 'nephro',
    specialty: '신장내과',
    entries: [
      {
        id: 'nephro_ckd',
        topicKo: 'CKD — 병기 분류 및 관리',
        textbookRef: "Brenner & Rector 11판 Ch.57 p.1920",
        relatedGuidelinePath: '/calc/egfr-ckd-epi',
        relatedGuidelineLabel: 'eGFR 계산기',
      },
      {
        id: 'nephro_aki',
        topicKo: 'AKI — 감별진단, 초기 평가',
        textbookRef: "Brenner & Rector 11판 Ch.31 p.1028",
      },
      {
        id: 'nephro_acid',
        topicKo: '산-염기 장애 — 단계적 접근법',
        textbookRef: "Harrison 22판 Ch.48 p.776",
        relatedGuidelinePath: '/calc/anion_gap',
        relatedGuidelineLabel: 'Anion Gap 계산기',
      },
      {
        id: 'nephro_ns',
        topicKo: '사구체신염 — 1차 vs 2차',
        textbookRef: "Brenner & Rector 11판 Ch.19",
      },
    ],
  },
  {
    id: 'endo',
    specialty: '내분비',
    entries: [
      {
        id: 'endo_dm2',
        topicKo: '제2형 당뇨병 — 병태생리, 약물 선택',
        textbookRef: "Williams Endocrinology 14판 Ch.31 p.1358",
      },
      {
        id: 'endo_thyroid',
        topicKo: '갑상선 기능 이상 — 진단 및 치료',
        textbookRef: "Williams Endocrinology 14판 Ch.11",
      },
      {
        id: 'endo_adrenal',
        topicKo: '부신부전 — 일차 vs 이차',
        textbookRef: "Williams Endocrinology 14판 Ch.15",
      },
    ],
  },
  {
    id: 'gi',
    specialty: '소화기',
    entries: [
      {
        id: 'gi_gib',
        topicKo: '상부 위장관 출혈 — Blatchford / Rockall 점수',
        textbookRef: "Sleisenger & Fordtran 11판 Ch.19",
        relatedGuidelinePath: '/scores/rockall',
        relatedGuidelineLabel: 'Rockall 점수',
      },
      {
        id: 'gi_cirr',
        topicKo: '간경변 합병증 — 복수, SBP, HE, 식도정맥류',
        textbookRef: "Sleisenger & Fordtran 11판 Ch.92",
        relatedGuidelinePath: '/calc/meld_na',
        relatedGuidelineLabel: 'MELD-Na 계산기',
      },
      {
        id: 'gi_panc',
        topicKo: '급성 췌장염 — 중증도 분류 (Atlanta)',
        textbookRef: "Sleisenger & Fordtran 11판 Ch.58",
      },
    ],
  },
  {
    id: 'infx',
    specialty: '감염',
    entries: [
      {
        id: 'infx_sepsis',
        topicKo: '패혈증 — Sepsis-3 정의, 초기 대응',
        textbookRef: "Mandell 9판 Ch.73",
        relatedGuidelinePath: '/scores/qsofa',
        relatedGuidelineLabel: 'qSOFA 계산기',
      },
      {
        id: 'infx_mrsa',
        topicKo: 'MRSA 감염 — 치료 선택 (vancomycin AUC/MIC)',
        textbookRef: "Mandell 9판 Ch.185",
      },
      {
        id: 'infx_uti',
        topicKo: '요로감염 (UTI) — 복잡성 vs 비복잡성',
        textbookRef: "Mandell 9판 Ch.72",
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Search helper
// ---------------------------------------------------------------------------

function searchIndex(query: string): { section: TextbookSection; entry: TextbookEntry }[] {
  if (!query.trim()) return [];
  const q = query.toLowerCase();
  const results: { section: TextbookSection; entry: TextbookEntry }[] = [];
  for (const section of TEXTBOOK_INDEX) {
    for (const entry of section.entries) {
      if (
        entry.topicKo.toLowerCase().includes(q) ||
        entry.textbookRef.toLowerCase().includes(q) ||
        section.specialty.toLowerCase().includes(q)
      ) {
        results.push({ section, entry });
      }
    }
  }
  return results;
}

// ---------------------------------------------------------------------------
// Entry row
// ---------------------------------------------------------------------------

function EntryRow({
  entry,
  specialty,
  onOpenTutor,
  onOpenGuideline,
}: {
  entry: TextbookEntry;
  specialty: string;
  onOpenTutor: () => void;
  onOpenGuideline?: () => void;
}) {
  return (
    <View className="px-4 py-3 border-b border-bg-tertiary last:border-0">
      <Pressable
        onPress={onOpenTutor}
        className="active:opacity-70"
        accessibilityRole="button"
        accessibilityLabel={`${entry.topicKo} AI 튜터로 열기`}
      >
        <View className="flex-row items-start justify-between">
          <View className="flex-1 mr-2">
            <Text className="text-fg-primary text-sm font-semibold leading-5">
              {entry.topicKo}
            </Text>
            <View className="flex-row items-center mt-1">
              <Book size={10} color="#8B95A1" strokeWidth={2} />
              <Text className="text-fg-tertiary text-xs ml-1">{entry.textbookRef}</Text>
            </View>
          </View>
          <ChevronRight size={14} color="#8B95A1" strokeWidth={2.2} />
        </View>
      </Pressable>

      {entry.relatedGuidelinePath && entry.relatedGuidelineLabel ? (
        <Pressable
          onPress={onOpenGuideline}
          className="mt-2 flex-row items-center active:opacity-70"
          accessibilityRole="link"
          accessibilityLabel={`${entry.relatedGuidelineLabel} 열기`}
        >
          <ExternalLink size={10} color="#059669" strokeWidth={2.4} />
          <Text className="text-accent-600 text-xs font-semibold ml-1">
            {entry.relatedGuidelineLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function TextbookScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(['pulm']));

  const searchResults = useMemo(() => searchIndex(query), [query]);
  const isSearching = query.trim().length > 0;

  function toggleSection(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function openTutor(topicKo: string) {
    router.push({ pathname: '/learn/tutor', params: { prefill: topicKo } } as never);
  }

  function openGuideline(path: string) {
    router.push(path as never);
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="pb-32" showsVerticalScrollIndicator={false}>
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
            <Text className="text-fg-primary text-base font-extrabold ml-1">교과서 네비게이터</Text>
          </View>

          {/* Description */}
          <View className="px-5 mb-4">
            <View className="flex-row items-center mb-1">
              <BookOpen size={12} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widests uppercase ml-1.5">
                교과서 챕터 인덱스 · 본문 없음
              </Text>
            </View>
            <Text className="text-fg-secondary text-sm leading-5">
              분과 → 토픽으로 이동하거나, 검색으로 찾으세요.
              AI 튜터 또는 관련 계산기로 바로 이동할 수 있습니다.
            </Text>
          </View>

          {/* Search bar */}
          <View className="px-5 mb-4">
            <View className="flex-row items-center bg-white border border-bg-tertiary rounded-2xl px-3 py-2.5">
              <Search size={16} color="#8B95A1" strokeWidth={2} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="토픽, 교과서, 분과 검색..."
                placeholderTextColor="#8B95A1"
                className="flex-1 text-fg-primary text-sm ml-2"
                returnKeyType="search"
                accessibilityLabel="교과서 토픽 검색"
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

          {/* Search results */}
          {isSearching ? (
            <View className="px-5">
              {searchResults.length === 0 ? (
                <View className="bg-bg-secondary rounded-2xl p-5 items-center">
                  <Text className="text-fg-tertiary text-sm">검색 결과가 없습니다.</Text>
                </View>
              ) : (
                <View>
                  <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widests uppercase mb-3">
                    검색 결과 {searchResults.length}건
                  </Text>
                  <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                    {searchResults.map(({ section, entry }, i) => (
                      <View
                        key={entry.id}
                        className={i < searchResults.length - 1 ? '' : ''}
                      >
                        <View className="px-4 pt-2">
                          <Text className="text-brand-700 text-2xs font-extrabold">
                            {section.specialty}
                          </Text>
                        </View>
                        <EntryRow
                          entry={entry}
                          specialty={section.specialty}
                          onOpenTutor={() => openTutor(entry.topicKo)}
                          onOpenGuideline={
                            entry.relatedGuidelinePath
                              ? () => openGuideline(entry.relatedGuidelinePath!)
                              : undefined
                          }
                        />
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </View>
          ) : (
            /* Tree view */
            <View className="px-5 gap-3">
              {TEXTBOOK_INDEX.map((section) => {
                const isExpanded = expandedIds.has(section.id);
                return (
                  <View
                    key={section.id}
                    className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm"
                  >
                    {/* Section header */}
                    <Pressable
                      onPress={() => toggleSection(section.id)}
                      className="flex-row items-center px-4 py-4 active:bg-bg-secondary"
                      accessibilityRole="button"
                      accessibilityLabel={`${section.specialty} 섹션 ${isExpanded ? '접기' : '펼치기'}`}
                      accessibilityState={{ expanded: isExpanded }}
                    >
                      <View className="w-7 h-7 rounded-lg bg-brand-50 items-center justify-center mr-3">
                        <BookOpen size={14} color="#0F7575" strokeWidth={2.2} />
                      </View>
                      <Text className="text-fg-primary text-base font-extrabold flex-1">
                        {section.specialty}
                      </Text>
                      <Text className="text-fg-tertiary text-xs mr-2">
                        {section.entries.length}개 토픽
                      </Text>
                      {isExpanded ? (
                        <ChevronDown size={16} color="#6B7684" strokeWidth={2.2} />
                      ) : (
                        <ChevronRight size={16} color="#6B7684" strokeWidth={2.2} />
                      )}
                    </Pressable>

                    {/* Entries */}
                    {isExpanded ? (
                      <View className="border-t border-bg-tertiary">
                        {section.entries.map((entry) => (
                          <EntryRow
                            key={entry.id}
                            entry={entry}
                            specialty={section.specialty}
                            onOpenTutor={() => openTutor(entry.topicKo)}
                            onOpenGuideline={
                              entry.relatedGuidelinePath
                                ? () => openGuideline(entry.relatedGuidelinePath!)
                                : undefined
                            }
                          />
                        ))}
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
          )}

          <View className="mt-6 mx-5 bg-bg-secondary rounded-2xl px-4 py-3">
            <Text className="text-fg-tertiary text-2xs leading-5">
              본 화면은 교과서 챕터 참고 인덱스입니다. 교과서 본문은 포함되지 않습니다.
              AI 튜터는 개념 요약을 제공하며, 실제 교과서를 대체하지 않습니다.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      <DisclaimerFooter lang="ko" />
    </View>
  );
}
