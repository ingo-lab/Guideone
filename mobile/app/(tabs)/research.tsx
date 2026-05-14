/**
 * R173 — 연구 탭 (researcher / fellow / attending segment).
 *
 * Phase 1 = stub screen. R174+에서 풀 구현 예정:
 *   - PubMed/Google Scholar 검색 wrapper
 *   - bookmark / citation tools (기존 readLater 재사용)
 *   - 분과별 update feed
 *   - IRB / 통계 reference link
 *
 * 페르소나 critique (R173-T0) 권장: stub 으로 OK, 풀 구현은 우선순위 낮음.
 * 단, "PubMed alert + bookmark 만 으로도 D5 점프" — 다음 라운드 minimum.
 *
 * F250: 명사형 only. 동사 (처방·투여·권고·시행·진단) 사용 X.
 */

import { ExternalLink, FileText, Microscope, Search } from 'lucide-react-native';
import React from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuthStore } from '@/stores/auth';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { PubMedQueryBuilder } from '@/ui/molecules/PubMedQueryBuilder';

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
  const segment = useAuthStore((s) =>
    s.user && 'segment' in s.user ? s.user.segment : null,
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
            논문 검색 · bookmark · citation
          </Text>
        </View>

        {/* PubMed query builder (R173b) */}
        <View className="mb-6">
          <Eyebrow>PubMed 검색</Eyebrow>
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-1 mb-3">
            chip 클릭으로 조건 추가 · 순서 조정 후 검색
          </Text>
          <PubMedQueryBuilder />
        </View>

        {/* Secondary external links */}
        <View className="mb-6">
          <Eyebrow>기타 검색 사이트</Eyebrow>
          <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm mt-3">
            {SECONDARY_LINKS.map((link, idx, arr) => (
              <QuickLinkRow
                key={link.id}
                link={link}
                isLast={idx === arr.length - 1}
              />
            ))}
          </View>
        </View>

        {/* Coming-soon placeholders */}
        <View className="mb-6">
          <Eyebrow>준비 중</Eyebrow>
          <View className="bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl p-4 mt-3 gap-3">
            <View className="flex-row items-center gap-3">
              <FileText size={18} color="#8B95A1" />
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm">
                bookmark + citation 관리
              </Text>
            </View>
            <View className="flex-row items-center gap-3">
              <Microscope size={18} color="#8B95A1" />
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm">
                분과별 RCT 업데이트 feed
              </Text>
            </View>
            <View className="flex-row items-center gap-3">
              <Search size={18} color="#8B95A1" />
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm">
                IRB 양식 + 통계 reference
              </Text>
            </View>
          </View>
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
