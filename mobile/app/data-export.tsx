/**
 * 데이터 내보내기 — 2-step wizard (Toss/배민 패턴)
 *
 * Step 1: 내보낼 데이터 카테고리 멀티셀렉트
 * Step 2: 형식 선택 + 다운로드
 *
 * Client component: uses stores + platform APIs.
 * State: useState (2-step), no router changes needed.
 */

import { Stack, useRouter } from 'expo-router';
import { useShallow } from 'zustand/react/shallow';
import {
  Bell,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  Code2,
  FileSpreadsheet,
  FileText,
  MessageSquare,
  Printer,
  Search,
  Settings2,
  ShieldCheck,
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { ExportCategory, ExportPayload } from '@/lib/export/builders';
import { buildCsv, buildJson, buildMarkdownDoc, buildPrintHtml } from '@/lib/export/builders';
import { buildAnkiTsv } from '@/lib/export/anki';
import { useBookmarksStore } from '@/stores/bookmarks';
import { useSrCardsStore } from '@/stores/srCards';
import { useCaseNotesStore } from '@/stores/caseNotes';
import { useNoteCommentsStore } from '@/stores/noteComments';
import { useNotificationsStore } from '@/stores/notifications';
import { useRecentSearchesStore } from '@/stores/recentSearches';
import { useSettingsStore } from '@/stores/settings';

// ─── Web helpers ──────────────────────────────────────────────────────────────

function isWeb(): boolean {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

function downloadBlob(content: string, filename: string, mime: string) {
  if (!isWeb()) return;
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function shareNative(content: string, mime: string) {
  const encoded = encodeURIComponent(content);
  Linking.openURL(`data:${mime};charset=utf-8,${encoded}`).catch(() => {
    Alert.alert('내보내기 실패', '이 기기에서는 직접 다운로드를 지원하지 않습니다.');
  });
}

// ─── Step indicator ───────────────────────────────────────────────────────────

interface StepIndicatorProps {
  current: 1 | 2;
}

function StepIndicator({ current }: StepIndicatorProps) {
  return (
    <View className="flex-row items-center justify-center py-3 gap-2">
      {/* Step 1 dot */}
      <View
        className="w-2 h-2 rounded-full bg-accent-500"
        accessibilityLabel="1단계 완료"
      />
      {/* Connector */}
      <View
        className={`h-0.5 w-8 ${current === 2 ? 'bg-accent-500' : 'bg-bg-tertiary'}`}
      />
      {/* Step 2 dot */}
      <View
        className={`w-2 h-2 rounded-full ${current === 2 ? 'bg-accent-500' : 'bg-bg-tertiary'}`}
        accessibilityLabel={current === 2 ? '2단계' : '2단계 미완료'}
      />
      {/* Labels */}
      <View className="absolute left-0 right-0 flex-row justify-between px-5 top-8 pointer-events-none">
        <Text className={`text-2xs font-semibold ${current === 1 ? 'text-accent-600' : 'text-fg-tertiary'}`}>
          1/2 데이터 선택
        </Text>
        <Text className={`text-2xs font-semibold ${current === 2 ? 'text-accent-600' : 'text-fg-tertiary'}`}>
          2/2 형식 선택
        </Text>
      </View>
    </View>
  );
}

// ─── Category row ─────────────────────────────────────────────────────────────

interface CategoryRowProps {
  icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  label: string;
  subtitle: string;
  selected: boolean;
  onToggle: () => void;
}

function CategoryRow({ icon: Icon, label, subtitle, selected, onToggle }: CategoryRowProps) {
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${label} — ${subtitle}`}
      className="flex-row items-center px-4 py-4 bg-white border border-bg-tertiary rounded-2xl mb-2.5 active:opacity-80"
    >
      {/* Icon badge */}
      <View className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${selected ? 'bg-accent-500' : 'bg-bg-secondary'}`}>
        <Icon size={18} color={selected ? '#FFFFFF' : '#6B7684'} strokeWidth={2} />
      </View>

      {/* Text */}
      <View className="flex-1">
        <Text className="text-fg-primary text-sm font-bold">{label}</Text>
        <Text className="text-fg-secondary text-xs mt-0.5">{subtitle}</Text>
      </View>

      {/* Checkbox */}
      <View
        className={`w-6 h-6 rounded-full border-2 items-center justify-center ml-3 ${
          selected ? 'bg-accent-500 border-accent-500' : 'border-bg-tertiary bg-white'
        }`}
      >
        {selected && (
          <View className="w-2.5 h-2 border-b-2 border-r-2 border-white rotate-45 mb-0.5" />
        )}
      </View>
    </Pressable>
  );
}

// ─── Format card ──────────────────────────────────────────────────────────────

interface FormatCardProps {
  icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  title: string;
  description: string;
  previewLine: string;
  selected: boolean;
  disabled?: boolean;
  onPress: () => void;
}

function FormatCard({ icon: Icon, title, description, previewLine, selected, disabled = false, onPress }: FormatCardProps) {
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      className={`border-2 rounded-2xl p-4 mb-3 ${
        selected ? 'border-accent-500 bg-accent-50' : 'border-bg-tertiary bg-white'
      } ${disabled ? 'opacity-40' : 'active:opacity-80'}`}
    >
      <View className="flex-row items-center mb-2">
        <View className={`w-9 h-9 rounded-full items-center justify-center mr-3 ${selected ? 'bg-accent-500' : 'bg-bg-secondary'}`}>
          <Icon size={16} color={selected ? '#FFFFFF' : '#6B7684'} strokeWidth={2.2} />
        </View>
        <View className="flex-1">
          <Text className="text-fg-primary text-base font-extrabold">{title}</Text>
          <Text className="text-fg-secondary text-xs mt-0.5 leading-4">{description}</Text>
        </View>
        {selected && (
          <View className="w-5 h-5 rounded-full bg-accent-500 items-center justify-center">
            <View className="w-2 h-1 border-b-2 border-r-2 border-white rotate-45" />
          </View>
        )}
      </View>
      {previewLine.length > 0 && (
        <View className="bg-bg-secondary rounded-lg px-3 py-2 mt-1">
          <Text className="text-fg-tertiary text-2xs font-mono leading-4" numberOfLines={2}>{previewLine}</Text>
        </View>
      )}
    </Pressable>
  );
}

// ─── Success hero ─────────────────────────────────────────────────────────────

interface SuccessHeroProps {
  onReset: () => void;
}

function SuccessHero({ onReset }: SuccessHeroProps) {
  return (
    <View className="flex-1 items-center justify-center px-8">
      <View className="w-20 h-20 rounded-full bg-accent-50 items-center justify-center mb-6">
        <CheckCircle2 size={44} color="#10B981" strokeWidth={1.8} />
      </View>
      <Text className="text-fg-primary text-2xl font-extrabold tracking-tight text-center mb-2">
        내보내기 완료
      </Text>
      <Text className="text-fg-secondary text-sm text-center leading-5 mb-8">
        파일이 기기에 저장되었습니다.{'\n'}동일한 방법으로 다른 카테고리도 내보낼 수 있습니다.
      </Text>
      <Pressable
        onPress={onReset}
        className="bg-accent-500 rounded-2xl px-8 py-4 active:opacity-90"
        accessibilityRole="button"
        accessibilityLabel="처음부터 다시 시작"
      >
        <Text className="text-white text-sm font-extrabold">처음부터 다시</Text>
      </Pressable>
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────

type Step = 'select' | 'format' | 'done';
type FormatKey = 'json' | 'csv' | 'markdown' | 'pdf' | 'anki';

export default function DataExportScreen() {
  const router = useRouter();

  // Store data
  // useShallow: s.list()는 매 렌더 새 배열 → useSyncExternalStore 무한 루프 방지.
  const bookmarks = useBookmarksStore(useShallow((s) => s.list()));
  const searches = useRecentSearchesStore((s) => s.queries);
  const caseNotes = useCaseNotesStore(useShallow((s) => s.list()));
  const commentsByNoteId = useNoteCommentsStore((s) => s.byNoteId);
  const subscriptions = useNotificationsStore((s) => s.subscriptions);
  const { lang, theme, fontScale, emrVisionEnabled } = useSettingsStore();
  // F091 — SR cards for Anki export
  const srCards = Object.values(useSrCardsStore((s) => s.cards));

  // Wizard state
  const [step, setStep] = useState<Step>('select');
  const [selected, setSelected] = useState<Set<ExportCategory>>(new Set());
  const [format, setFormat] = useState<FormatKey>('json');

  // Count user-authored comments
  const totalComments = Object.values(commentsByNoteId).reduce((acc, arr) => acc + arr.length, 0);
  const subscriptionCount = Object.keys(subscriptions).length;

  // Category definitions
  const CATEGORIES: {
    key: ExportCategory;
    icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
    label: string;
    count: number;
    subtitle: string;
  }[] = [
    {
      key: 'bookmarks',
      icon: Bookmark,
      label: '즐겨찾기',
      count: bookmarks.length,
      subtitle: `가이드라인 + 카드 북마크 · ${bookmarks.length}개`,
    },
    {
      key: 'searches',
      icon: Search,
      label: '검색 히스토리',
      count: searches.length,
      subtitle: `최근 검색어 · ${searches.length}개`,
    },
    {
      key: 'caseNotes',
      icon: FileText,
      label: '케이스 메모',
      count: caseNotes.length,
      subtitle: `작성한 케이스 노트 · ${caseNotes.length}개`,
    },
    {
      key: 'comments',
      icon: MessageSquare,
      label: '댓글',
      count: totalComments,
      subtitle: `작성한 댓글 · ${totalComments}개`,
    },
    {
      key: 'subscriptions',
      icon: Bell,
      label: '알림 구독',
      count: subscriptionCount,
      subtitle: `구독 중인 가이드라인 · ${subscriptionCount}개`,
    },
    {
      key: 'settings',
      icon: Settings2,
      label: '설정값',
      count: 4,
      subtitle: '언어 · 테마 · 글자 크기 · EMR Vision',
    },
  ];

  const totalSelected = selected.size;

  // Toggle category
  const toggleCategory = useCallback((key: ExportCategory) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }, []);

  // Toggle all
  const allSelected = CATEGORIES.every((c) => selected.has(c.key));
  const toggleAll = useCallback(() => {
    if (allSelected) {
      setSelected(new Set());
    } else {
      setSelected(new Set(CATEGORIES.map((c) => c.key)));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allSelected]);

  // Build payload from selection
  function buildPayload(): ExportPayload {
    const p: ExportPayload = {};
    if (selected.has('bookmarks')) p.bookmarks = bookmarks;
    if (selected.has('searches')) p.recentSearches = searches;
    if (selected.has('caseNotes')) p.caseNotes = caseNotes;
    if (selected.has('comments')) p.comments = commentsByNoteId;
    if (selected.has('subscriptions')) p.subscriptions = subscriptions;
    if (selected.has('settings')) p.settings = { lang, theme, fontScale, emrVisionEnabled };
    return p;
  }

  // Preview line counts for format cards
  function previewCounts(): string {
    const parts: string[] = [];
    if (selected.has('bookmarks')) parts.push(`즐겨찾기 ${bookmarks.length}행`);
    if (selected.has('searches')) parts.push(`검색어 ${searches.length}행`);
    if (selected.has('caseNotes')) parts.push(`메모 ${caseNotes.length}행`);
    if (selected.has('comments')) parts.push(`댓글 ${totalComments}행`);
    if (selected.has('subscriptions')) parts.push(`구독 ${subscriptionCount}행`);
    if (selected.has('settings')) parts.push('설정 4행');
    return parts.join(' · ') || '항목 없음';
  }

  // Download handler
  function handleDownload() {
    const payload = buildPayload();
    const stamp = new Date().toISOString().slice(0, 10);
    const exportedAt = new Date().toISOString();

    try {
      if (format === 'json') {
        const content = buildJson(payload, exportedAt);
        const fname = `guideone-export-${stamp}.json`;
        if (Platform.OS === 'web' || isWeb()) {
          downloadBlob(content, fname, 'application/json');
        } else {
          shareNative(content, 'application/json');
        }
      } else if (format === 'csv') {
        const content = buildCsv(payload);
        const fname = `guideone-export-${stamp}.csv`;
        if (Platform.OS === 'web' || isWeb()) {
          downloadBlob(content, fname, 'text/csv');
        } else {
          shareNative(content, 'text/csv');
        }
      } else if (format === 'markdown') {
        const content = buildMarkdownDoc(payload, exportedAt);
        const fname = `guideone-export-${stamp}.md`;
        if (Platform.OS === 'web' || isWeb()) {
          downloadBlob(content, fname, 'text/markdown');
        } else {
          shareNative(content, 'text/markdown');
        }
      } else if (format === 'anki') {
        const content = buildAnkiTsv(srCards);
        const fname = `guideone-anki-${stamp}.tsv`;
        if (Platform.OS === 'web' || isWeb()) {
          downloadBlob(content, fname, 'text/tab-separated-values');
        } else {
          shareNative(content, 'text/tab-separated-values');
        }
      } else if (format === 'pdf') {
        if (!isWeb()) {
          Alert.alert('PDF 인쇄', '이 기능은 웹 브라우저에서만 지원됩니다.');
          return;
        }
        Alert.alert('인쇄 다이얼로그', '브라우저 인쇄 미리보기가 열립니다.', [
          { text: '취소', style: 'cancel' },
          {
            text: '계속',
            onPress: () => {
              const html = buildPrintHtml(payload, exportedAt);
              const blob = new Blob([html], { type: 'text/html' });
              const url = URL.createObjectURL(blob);
              window.location.href = url;
            },
          },
        ]);
        return;
      }
      setStep('done');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '알 수 없는 오류';
      Alert.alert('내보내기 실패', msg);
    }
  }

  // ─── Render: done ───────────────────────────────────────────────────────────

  if (step === 'done') {
    return (
      <View className="flex-1 bg-bg-primary">
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-bg-primary">
          {/* Nav */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">데이터 내보내기</Text>
          </View>
          <SuccessHero
            onReset={() => {
              setStep('select');
              setSelected(new Set());
              setFormat('json');
            }}
          />
        </SafeAreaView>
      </View>
    );
  }

  // ─── Render: format (step 2) ────────────────────────────────────────────────

  if (step === 'format') {
    const preview = previewCounts();
    const webOnly = !isWeb();

    return (
      <View className="flex-1 bg-bg-primary">
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary">
          {/* Nav */}
          <View className="flex-row items-center px-2 pt-1 pb-2">
            <Pressable onPress={() => setStep('select')} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">데이터 내보내기</Text>
          </View>

          {/* Step indicator */}
          <StepIndicator current={2} />

          <ScrollView
            contentContainerClassName="pb-36 px-5"
            showsVerticalScrollIndicator={false}
          >
            {/* Title */}
            <View className="mb-5 mt-2">
              <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8">
                어떤 형식으로{'\n'}내보낼까요?
              </Text>
              <Text className="text-fg-secondary text-sm mt-1">
                선택된 항목: {previewCounts()}
              </Text>
            </View>

            {/* Format cards */}
            <FormatCard
              icon={Code2}
              title="JSON"
              description="원본 데이터 · 개발자 + 백업용"
              previewLine={`{ "bookmarks": [...], "recentSearches": [...] } — ${preview}`}
              selected={format === 'json'}
              onPress={() => setFormat('json')}
            />
            <FormatCard
              icon={FileSpreadsheet}
              title="CSV"
              description="스프레드시트 (엑셀 · Numbers)"
              previewLine={`cardId,titleKo,guidelineTitleKo,... — ${preview}`}
              selected={format === 'csv'}
              onPress={() => setFormat('csv')}
            />
            <FormatCard
              icon={FileText}
              title="Markdown"
              description="노션 · 옵시디언에 바로 붙여넣기"
              previewLine={`## 즐겨찾기\n| 제목 | 가이드라인 | ... — ${preview}`}
              selected={format === 'markdown'}
              onPress={() => setFormat('markdown')}
            />
            <FormatCard
              icon={Printer}
              title="PDF (인쇄)"
              description={webOnly ? '웹 브라우저에서만 지원됩니다' : '브라우저 인쇄 다이얼로그로 PDF 저장'}
              previewLine=""
              selected={format === 'pdf'}
              disabled={webOnly}
              onPress={() => setFormat('pdf')}
            />
            <FormatCard
              icon={FileSpreadsheet}
              title="Anki TSV"
              description={`학습 카드 ${srCards.length}개 export — AnkiWeb에서 import → TSV 선택`}
              previewLine="front\tback\ttags\tdeck\tkind"
              selected={format === 'anki'}
              onPress={() => setFormat('anki')}
            />

            {/* Privacy disclaimer */}
            <View className="mt-2 bg-green-50 border border-green-200 rounded-2xl px-4 py-3 flex-row items-start">
              <ShieldCheck size={16} color="#059669" strokeWidth={2.2} style={{ marginTop: 1 }} />
              <Text className="text-green-800 text-xs font-semibold ml-2 flex-1 leading-4">
                본인 디바이스의 데이터만 포함됩니다. 서버 전송 없음.
              </Text>
            </View>
          </ScrollView>

          {/* Sticky bottom CTA */}
          <View className="absolute bottom-0 left-0 right-0 bg-bg-primary border-t border-bg-tertiary px-5 pb-8 pt-4">
            <Pressable
              onPress={handleDownload}
              className="bg-accent-500 rounded-2xl py-4 items-center mb-3 active:opacity-90"
              accessibilityRole="button"
              accessibilityLabel="다운로드"
            >
              <Text className="text-white text-base font-extrabold">다운로드</Text>
            </Pressable>
            <Pressable
              onPress={() => setStep('select')}
              className="items-center py-2 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="이전 단계로 돌아가기"
            >
              <Text className="text-fg-secondary text-sm font-semibold">이전 단계</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  // ─── Render: select (step 1) ────────────────────────────────────────────────

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary">
        {/* Nav */}
        <View className="flex-row items-center px-2 pt-1 pb-2">
          <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <Text className="text-fg-primary text-base font-extrabold ml-1">데이터 내보내기</Text>
        </View>

        {/* Step indicator */}
        <StepIndicator current={1} />

        <ScrollView
          contentContainerClassName="pb-36 px-5"
          showsVerticalScrollIndicator={false}
        >
          {/* Title */}
          <View className="mb-5 mt-2">
            <View className="bg-accent-50 self-start px-2.5 py-1 rounded-full mb-3">
              <Text className="text-accent-700 text-2xs font-extrabold tracking-widest uppercase">
                PIPA · 정보주체 권리
              </Text>
            </View>
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8">
              무엇을{'\n'}내보낼까요?
            </Text>
          </View>

          {/* Select all pill */}
          <Pressable
            onPress={toggleAll}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: allSelected }}
            accessibilityLabel={allSelected ? '전체 해제' : '전체 선택'}
            className={`self-start px-3.5 py-1.5 rounded-full border mb-4 active:opacity-70 ${
              allSelected
                ? 'bg-accent-500 border-accent-500'
                : 'bg-white border-bg-tertiary'
            }`}
          >
            <Text className={`text-xs font-bold ${allSelected ? 'text-white' : 'text-fg-secondary'}`}>
              {allSelected ? '전체 해제' : '전체 선택'}
            </Text>
          </Pressable>

          {/* Category rows */}
          {CATEGORIES.map((cat) => (
            <CategoryRow
              key={cat.key}
              icon={cat.icon}
              label={cat.label}
              subtitle={cat.subtitle}
              selected={selected.has(cat.key)}
              onToggle={() => toggleCategory(cat.key)}
            />
          ))}
        </ScrollView>

        {/* Sticky bottom CTA */}
        <View className="absolute bottom-0 left-0 right-0 bg-bg-primary border-t border-bg-tertiary px-5 pb-8 pt-4">
          <Pressable
            onPress={() => setStep('format')}
            disabled={totalSelected === 0}
            accessibilityRole="button"
            accessibilityLabel={`다음 — ${totalSelected}개 선택됨`}
            className={`rounded-2xl py-4 items-center active:opacity-90 ${
              totalSelected === 0 ? 'bg-bg-secondary' : 'bg-accent-500'
            }`}
          >
            <Text
              className={`text-base font-extrabold ${
                totalSelected === 0 ? 'text-fg-tertiary' : 'text-white'
              }`}
            >
              {totalSelected === 0
                ? '항목을 선택해 주세요'
                : `다음 (${totalSelected}개 선택됨)`}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}
