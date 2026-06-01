/**
 * R173 — 교육 탭 (attending segment 전용).
 *
 * Phase 1 풀 구현 (페르소나 critique R173-T0):
 *   - 학습카드 공유 (기존 R168 studyCards + RS01 sharing.ts metadata-only payload)
 *   - 케이스 컨퍼런스 템플릿 (generic blank 발표 구조 + 복사)
 *   - 교육 레퍼런스 (외부 의학교육 자료 deep link)
 *
 * Critique 신호: "두 가지 (share + 컨퍼런스 template) 가 있어야 재방문" — stub 제거.
 *
 * PHI/PII 0:
 *   - 후학 progress tracker (개인별 추적) = PII 사유로 미구현. 대신 공유 가능한
 *     학습 자료 + 재사용 템플릿으로 대체.
 *   - 학습카드 공유 payload 는 메타데이터 + deep link 만 (sharing.ts §1.1 저작권 가드).
 *
 * F250: 명사형 only — 액션 동사(처방/투여/권고/시행/처치) 없음.
 */

import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import {
  BookMarked,
  ExternalLink,
  GraduationCap,
  Library,
  Presentation,
  Share2,
} from 'lucide-react-native';
import React, { useCallback } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { buildSharePayload, copyToClipboard, shareViaOS } from '@/lib/sharing';
import { useStudyCardsStore } from '@/stores/studyCards';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { ExpandableSection } from '@/ui/molecules/ExpandableSection';

// ---------------------------------------------------------------------------
// Static content (PHI-free, F250-safe noun forms)
// ---------------------------------------------------------------------------

/** Generic, blank case-conference structure — no patient data, reusable headings. */
const CONFERENCE_TEMPLATE_SECTIONS: ReadonlyArray<{ heading: string; hint: string }> = [
  { heading: '주제', hint: '발표 주제 한 줄 요약' },
  { heading: '학습 목표', hint: '청중이 얻어갈 핵심 3가지' },
  { heading: '핵심 포인트', hint: '근거 중심 요점 정리' },
  { heading: '쟁점 / 토의', hint: '분과 내 의견이 갈리는 지점' },
  { heading: '참고문헌', hint: '가이드라인 · 논문 출처 링크' },
];

/** Plain-text version of the template for clipboard copy. */
const CONFERENCE_TEMPLATE_TEXT = [
  '[케이스 컨퍼런스 템플릿]',
  '',
  '■ 주제: ',
  '■ 학습 목표: ',
  '  1. ',
  '  2. ',
  '  3. ',
  '■ 핵심 포인트: ',
  '■ 쟁점 / 토의: ',
  '■ 참고문헌: ',
  '',
  '— GuideOne 교육 도구',
].join('\n');

/** External teaching-resource links (open in browser). */
const TEACHING_REFERENCES: ReadonlyArray<{
  id: string;
  titleKo: string;
  sourceKo: string;
  url: string;
}> = [
  {
    id: 'kamc',
    titleKo: '한국의과대학·의학전문대학원협회',
    sourceKo: '의학교육 표준 · 후학 교육 자료',
    url: 'https://www.kamc.kr',
  },
  {
    id: 'ksme',
    titleKo: '한국의학교육학회',
    sourceKo: '교수법 · 평가 자료',
    url: 'https://www.ksmed.or.kr',
  },
  {
    id: 'kmle-bank',
    titleKo: '국시원 학습 자료실',
    sourceKo: '문항 · 술기 평가 가이드',
    url: 'https://www.kuksiwon.or.kr',
  },
  {
    id: 'pubmed-meded',
    titleKo: 'PubMed — Medical Education',
    sourceKo: '교육 연구 논문 검색',
    url: 'https://pubmed.ncbi.nlm.nih.gov/?term=medical+education',
  },
];

export default function TeachTabScreen() {
  const router = useRouter();
  const studyCardCount = useStudyCardsStore((s) => Object.keys(s.byId).length);

  const handleOpenLibrary = useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    router.push('/(tabs)/notes?filter=study' as any);
  }, [router]);

  // Share a metadata-only collection payload (no patient data, no card bodies).
  const handleShareCollection = useCallback(() => {
    const payload = buildSharePayload(
      'collection',
      'study-deck',
      '학습 카드 모음',
      `현재 카드 ${studyCardCount}장 · 후학 교육용 공유 자료`,
    );
    void shareViaOS(payload);
  }, [studyCardCount]);

  const handleCopyTemplate = useCallback(() => {
    const payload = buildSharePayload(
      'checklist',
      'conference-template',
      '케이스 컨퍼런스 템플릿',
      CONFERENCE_TEMPLATE_TEXT,
    );
    void copyToClipboard(payload);
  }, []);

  const handleOpenReference = useCallback((url: string) => {
    void Linking.openURL(url).catch(() => {
      /* swallow — invalid URL or no handler */
    });
  }, []);

  return (
    <SafeAreaView
      className="flex-1 bg-bg-primary dark:bg-bg-d-primary"
      accessibilityLabel="교육 탭"
    >
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 96 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="mb-6">
          <Eyebrow>교육</Eyebrow>
          <Text
            className="text-fg-primary dark:text-fg-d-primary text-2xl font-bold"
            accessibilityRole="header"
          >
            교육 도구
          </Text>
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2">
            학습 카드 공유 · 케이스 컨퍼런스 템플릿 · 교육 레퍼런스
          </Text>
        </View>

        {/* ── 학습카드 공유 ───────────────────────────────────────────── */}
        <View className="mb-6">
          <Eyebrow>학습카드 공유</Eyebrow>

          <Pressable
            onPress={handleOpenLibrary}
            accessibilityRole="button"
            accessibilityLabel="학습 카드 라이브러리 열기"
            className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 mt-1 flex-row items-center active:opacity-80"
          >
            <GraduationCap size={20} color="#059669" />
            <View className="flex-1 ml-3">
              <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold">
                학습 카드 라이브러리
              </Text>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
                {`현재 카드 ${studyCardCount}장 · 후학 교육 자료`}
              </Text>
            </View>
            <Text className="text-accent-500 dark:text-accent-400 text-xs font-semibold">{'›'}</Text>
          </Pressable>

          <Pressable
            onPress={handleShareCollection}
            accessibilityRole="button"
            accessibilityLabel="학습 카드 모음 공유"
            className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 mt-3 flex-row items-center active:opacity-80"
          >
            <Share2 size={20} color="#0F7575" />
            <View className="flex-1 ml-3">
              <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold">
                학습 카드 모음 공유
              </Text>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
                메타데이터 · 링크만 공유 (환자 정보 미포함)
              </Text>
            </View>
          </Pressable>
        </View>

        {/* ── 케이스 컨퍼런스 템플릿 ─────────────────────────────────── */}
        <View className="mb-6">
          <Eyebrow>케이스 컨퍼런스 템플릿</Eyebrow>

          <View className="mt-1">
            <ExpandableSection
              title="발표 구조 템플릿"
              count={CONFERENCE_TEMPLATE_SECTIONS.length}
              defaultOpen={false}
              testID="conference-template-section"
            >
              <View className="gap-3 pt-2">
                {CONFERENCE_TEMPLATE_SECTIONS.map((s, i) => (
                  <View key={s.heading} className="flex-row items-start">
                    <View className="w-6 h-6 rounded-full bg-bg-secondary dark:bg-bg-d-tertiary items-center justify-center mt-0.5">
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tabular-nums">
                        {i + 1}
                      </Text>
                    </View>
                    <View className="flex-1 ml-3">
                      <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold">
                        {s.heading}
                      </Text>
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
                        {s.hint}
                      </Text>
                    </View>
                  </View>
                ))}

                <Pressable
                  onPress={handleCopyTemplate}
                  accessibilityRole="button"
                  accessibilityLabel="컨퍼런스 템플릿 복사"
                  className="flex-row items-center justify-center mt-2 px-4 py-3 bg-bg-secondary dark:bg-bg-d-elevated border border-bg-tertiary dark:border-bg-d-tertiary rounded-xl active:opacity-80"
                >
                  <Presentation size={14} color="#0F7575" strokeWidth={2.4} />
                  <Text className="text-brand-700 dark:text-brand-400 text-xs font-extrabold ml-1.5">
                    템플릿 복사
                  </Text>
                </Pressable>
              </View>
            </ExpandableSection>
          </View>

          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-2 px-1">
            빈 양식 — 실제 환자 정보 미포함, 재사용 가능한 구조
          </Text>
        </View>

        {/* ── 교육 레퍼런스 ──────────────────────────────────────────── */}
        <View className="mb-6">
          <Eyebrow>교육 레퍼런스</Eyebrow>

          <View className="mt-1 gap-3">
            {TEACHING_REFERENCES.map((ref, i) => (
              <Pressable
                key={ref.id}
                onPress={() => handleOpenReference(ref.url)}
                accessibilityRole="link"
                accessibilityLabel={`${ref.titleKo} 외부 자료 열기`}
                className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-3.5 flex-row items-center active:opacity-80"
              >
                {i === 0 ? (
                  <Library size={18} color="#8B95A1" strokeWidth={2.2} />
                ) : (
                  <BookMarked size={18} color="#8B95A1" strokeWidth={2.2} />
                )}
                <View className="flex-1 ml-3">
                  <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold">
                    {ref.titleKo}
                  </Text>
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
                    {ref.sourceKo}
                  </Text>
                </View>
                <ExternalLink size={14} color="#0F7575" strokeWidth={2.4} />
              </Pressable>
            ))}
          </View>
        </View>

        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs text-center px-4">
          교수 segment 전용 — 회진 교육과 학회 발표 자료 관리
        </Text>
      </ScrollView>
      <DisclaimerFooter lang="ko" />
    </SafeAreaView>
  );
}
