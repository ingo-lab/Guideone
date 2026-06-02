/**
 * R203 — 연구 탭 (researcher / fellow / attending segment).
 *
 * 구성 (R207 — ExpandableSection 으로 스캔 가능한 카테고리화):
 *   - 논문 검색 (PubMedQueryBuilder + 기타 검색 사이트) — defaultOpen
 *   - 북마크 · 읽을거리 (useReadLaterStore 재사용 — 메타데이터만)
 *   - 학회 업데이트 (GUIDELINE_UPDATES 메타 + deep link — 0byte rule)
 *   - IRB · 통계 레퍼런스 (external link card)
 *
 * 각 영역은 접을 수 있는 카테고리로 묶여 긴 평면 스크롤 대신 개요로 보임.
 *
 * 0byte: 가이드라인 본문 저장 X — 메타데이터 + 링크만.
 * PHI: 환자 데이터 입력/저장 X.
 * F250: 명사형 only. 동사 (처방·투여·권고·시행·진단) 사용 X.
 */

import { useRouter } from 'expo-router';
import { Bookmark, ExternalLink, Newspaper } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';

import { GUIDELINE_UPDATES } from '@/data/guidelineUpdates';
import { useAuthStore } from '@/stores/auth';
import { useReadLaterStore } from '@/stores/readLater';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { EmptyState } from '@/ui/atoms/EmptyState';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { ExpandableSection } from '@/ui/molecules/ExpandableSection';
import { PubMedQueryBuilder } from '@/ui/molecules/PubMedQueryBuilder';

import { selectResearchUpdates } from '@/lib/researchUpdates';

interface QuickLink {
  id: string;
  titleKo: string;
  subtitleKo: string;
  url: string;
}

/** Secondary external links — PubMed has its own dedicated builder above. */
const SECONDARY_LINKS: readonly QuickLink[] = [
  {
    id: 'scholar',
    titleKo: 'Google Scholar',
    subtitleKo: '학술 논문 + citation',
    url: 'https://scholar.google.com/',
  },
  {
    id: 'kma',
    titleKo: '대한의학회 검색',
    subtitleKo: '한국 학회지 archive',
    url: 'https://www.kams.or.kr/',
  },
  {
    id: 'cochrane',
    titleKo: 'Cochrane Library',
    subtitleKo: '체계 문헌 고찰 + RCT',
    url: 'https://www.cochranelibrary.com/',
  },
] as const;

/**
 * IRB · 통계 레퍼런스 — 외부 공식 사이트 link card.
 * 정보 제공용 deep link 만 (본문 저장 X). F250: 명사형 label.
 */
const REFERENCE_LINKS: readonly QuickLink[] = [
  {
    id: 'irb-mfds',
    titleKo: '식약처 임상시험 정보',
    subtitleKo: 'IRB · 임상시험 규정 안내',
    url: 'https://www.mfds.go.kr/',
  },
  {
    id: 'irb-kbn',
    titleKo: '국가생명윤리정책원',
    subtitleKo: '생명윤리 · IRB 등록 정보',
    url: 'https://www.nibp.kr/',
  },
  {
    id: 'stat-equator',
    titleKo: 'EQUATOR Network',
    subtitleKo: '연구 보고 지침 (CONSORT · STROBE)',
    url: 'https://www.equator-network.org/',
  },
  {
    id: 'stat-handbook',
    titleKo: '통계 가이드 핸드북',
    subtitleKo: '연구 설계 · 표본 수 참고',
    url: 'https://www.bmj.com/about-bmj/resources-readers/publications/statistics-square-one',
  },
] as const;

/** YYYY.MM.DD 표기 — 학회 업데이트 발행일. */
function formatDate(iso: string): string {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}.${m}.${day}`;
}

function QuickLinkRow({ link, isLast }: { link: QuickLink; isLast: boolean }) {
  return (
    <Pressable
      onPress={() => Linking.openURL(link.url)}
      accessibilityRole="link"
      accessibilityLabel={`${link.titleKo} 열기`}
      className={`flex-row items-center justify-between px-4 py-3.5${
        isLast ? '' : ' border-b border-bg-tertiary dark:border-bg-d-tertiary'
      } active:opacity-70`}
    >
      <View className="flex-1">
        <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold">
          {link.titleKo}
        </Text>
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
          {link.subtitleKo}
        </Text>
      </View>
      <ExternalLink size={16} color="#8B95A1" />
    </Pressable>
  );
}

export default function ResearchTabScreen() {
  const router = useRouter();
  const segment = useAuthStore((s) =>
    s.user && 'segment' in s.user ? s.user.segment : null,
  );

  // useShallow: s.list()는 매 렌더 새 배열 → 무한 루프 방지(얕은 비교로 내용 동일 시 캐시 참조).
  const readLaterItems = useReadLaterStore(useShallow((s) => s.list()));
  const researchUpdates = useMemo(
    () => selectResearchUpdates(GUIDELINE_UPDATES),
    [],
  );

  return (
    <SafeAreaView
      className="flex-1 bg-bg-primary dark:bg-bg-d-primary"
      accessibilityLabel="연구 탭"
    >
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 96 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="mb-6">
          <Eyebrow>연구</Eyebrow>
          <Text
            className="text-fg-primary dark:text-fg-d-primary text-2xl font-bold"
            accessibilityRole="header"
          >
            연구 도구
          </Text>
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2">
            논문 검색 · 북마크 · 학회 업데이트
          </Text>
        </View>

        {/* 논문 검색 — PubMed builder + 기타 검색 사이트 (defaultOpen) */}
        <View className="mb-4">
          <ExpandableSection
            title="논문 검색"
            defaultOpen
            testID="research-search-section"
          >
            <Eyebrow>PubMed 검색</Eyebrow>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mb-3">
              chip 클릭으로 조건 추가 · 순서 조정 후 검색
            </Text>
            <PubMedQueryBuilder />

            <View className="mt-5">
              <Eyebrow>기타 검색 사이트</Eyebrow>
              <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                {SECONDARY_LINKS.map((link, idx, arr) => (
                  <QuickLinkRow
                    key={link.id}
                    link={link}
                    isLast={idx === arr.length - 1}
                  />
                ))}
              </View>
            </View>
          </ExpandableSection>
        </View>

        {/* 북마크 · 읽을거리 — useReadLaterStore 재사용 (메타데이터만) */}
        <View className="mb-4">
          <ExpandableSection
            title="북마크 · 읽을거리"
            count={readLaterItems.length}
            defaultOpen={readLaterItems.length > 0}
            testID="research-bookmarks-section"
          >
            {readLaterItems.length === 0 ? (
              <EmptyState
                icon={Bookmark}
                title="저장한 읽을거리가 없어요"
                body="가이드라인·카드 상세에서 북마크를 누르면 여기 모여요."
                ctaLabel="가이드라인 보러가기"
                onCta={() => router.push('/(tabs)/guidelines')}
              />
            ) : (
              <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                {readLaterItems.map((item, idx, arr) => (
                  <Pressable
                    key={item.cardId}
                    onPress={() =>
                      router.push({
                        pathname: '/(tabs)/guidelines/[id]',
                        params: { id: item.cardId },
                      })
                    }
                    accessibilityRole="button"
                    accessibilityLabel={`${item.titleKo} 열기`}
                    className={`flex-row items-center gap-3 px-4 py-3.5${
                      idx === arr.length - 1
                        ? ''
                        : ' border-b border-bg-tertiary dark:border-bg-d-tertiary'
                    } active:bg-bg-secondary dark:active:bg-bg-d-tertiary`}
                  >
                    <View className="w-9 h-9 rounded-xl bg-accent-50 items-center justify-center flex-shrink-0">
                      <Bookmark size={16} color="#10B981" strokeWidth={2} />
                    </View>
                    <View className="flex-1">
                      <Text
                        className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold"
                        numberOfLines={1}
                      >
                        {item.titleKo}
                      </Text>
                      <Text
                        className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5"
                        numberOfLines={1}
                      >
                        {item.societyCode} · {item.guidelineTitleKo}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            )}
          </ExpandableSection>
        </View>

        {/* 학회 업데이트 — GUIDELINE_UPDATES 메타 + deep link (0byte rule) */}
        {researchUpdates.length > 0 ? (
          <View className="mb-4">
            <ExpandableSection
              title="학회 업데이트"
              count={researchUpdates.length}
              testID="research-updates-section"
            >
              <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                {researchUpdates.map((u, idx, arr) => (
                  <Pressable
                    key={u.id}
                    onPress={() => {
                      if (u.url) {
                        Linking.openURL(u.url);
                        return;
                      }
                      router.push({
                        pathname: '/(tabs)/guidelines/[id]',
                        params: { id: u.guidelineId },
                      });
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`${u.guidelineTitleKo} 업데이트 열기`}
                    className={`flex-row items-start gap-3 px-4 py-3.5${
                      idx === arr.length - 1
                        ? ''
                        : ' border-b border-bg-tertiary dark:border-bg-d-tertiary'
                    } active:bg-bg-secondary dark:active:bg-bg-d-tertiary`}
                  >
                    <View className="w-9 h-9 rounded-xl bg-accent-50 items-center justify-center flex-shrink-0">
                      <Newspaper size={16} color="#10B981" strokeWidth={2} />
                    </View>
                    <View className="flex-1">
                      <View className="flex-row items-center gap-2 flex-wrap">
                        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold">
                          {u.societyCode}
                        </Text>
                        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">
                          ·
                        </Text>
                        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">
                          {formatDate(u.publishedAt)}
                        </Text>
                      </View>
                      <Text
                        className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold mt-1"
                        numberOfLines={2}
                      >
                        {u.guidelineTitleKo}
                      </Text>
                      <Text
                        className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-1 leading-5"
                        numberOfLines={2}
                      >
                        {u.summaryKo}
                      </Text>
                    </View>
                    {u.url ? (
                      <ExternalLink size={15} color="#8B95A1" />
                    ) : null}
                  </Pressable>
                ))}
              </View>
            </ExpandableSection>
          </View>
        ) : null}

        {/* IRB · 통계 레퍼런스 — external link card */}
        <View className="mb-4">
          <ExpandableSection
            title="IRB · 통계 레퍼런스"
            count={REFERENCE_LINKS.length}
            testID="research-reference-section"
          >
            <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
              {REFERENCE_LINKS.map((link, idx, arr) => (
                <QuickLinkRow
                  key={link.id}
                  link={link}
                  isLast={idx === arr.length - 1}
                />
              ))}
            </View>
          </ExpandableSection>
        </View>

        {/* Segment-aware tip */}
        {segment === 'researcher' ? (
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs text-center px-4">
            연구자 segment: 가이드 변경 feed 와 PubMed 검색이 핵심
          </Text>
        ) : null}
      </ScrollView>
      <DisclaimerFooter lang="ko" />
    </SafeAreaView>
  );
}
