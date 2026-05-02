/**
 * 데이터 내보내기 — 4가지 형식 (JSON · CSV · Markdown · PDF 인쇄)
 * Client component: uses stores + platform APIs.
 */

import { Stack, useRouter } from 'expo-router';
import {
  ChevronLeft,
  Code2,
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
  ShieldCheck,
} from 'lucide-react-native';
import { Alert, Linking, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useBookmarksStore } from '@/stores/bookmarks';
import { useRecentSearchesStore } from '@/stores/recentSearches';
import { buildExportJson } from '@/lib/export/json';
import { buildBookmarksCsv, buildSearchesCsv } from '@/lib/export/csv';
import { buildMarkdown } from '@/lib/export/markdown';
import { printBookmarks, isWeb } from '@/lib/export/print';

// ─── Web download helper ──────────────────────────────────────────────────
function downloadBlob(content: string, filename: string, mime: string) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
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

// ─── Native share helper (Data URI fallback) ──────────────────────────────
function shareNative(content: string, filename: string, mime: string) {
  const encoded = encodeURIComponent(content);
  Linking.openURL(`data:${mime};charset=utf-8,${encoded}`).catch(() => {
    Alert.alert('내보내기 실패', '이 기기에서는 직접 다운로드를 지원하지 않습니다.');
  });
}

interface ExportCardProps {
  icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  title: string;
  description: string;
  onPress: () => void;
  disabled?: boolean;
}

function ExportCard({ icon: Icon, title, description, onPress, disabled = false }: ExportCardProps) {
  return (
    <View className="bg-white border border-bg-tertiary rounded-2xl p-4 shadow-sm mb-3">
      <View className="flex-row items-center mb-2">
        <View className="w-9 h-9 rounded-full bg-accent-50 items-center justify-center mr-3">
          <Icon size={16} color="#10B981" strokeWidth={2.2} />
        </View>
        <View className="flex-1">
          <Text className="text-fg-primary text-base font-extrabold">{title}</Text>
          <Text className="text-fg-secondary text-xs mt-0.5 leading-4">{description}</Text>
        </View>
      </View>
      <Pressable
        onPress={onPress}
        disabled={disabled}
        className={`rounded-xl py-3 flex-row items-center justify-center ${
          disabled ? 'bg-bg-secondary' : 'bg-accent-500 active:opacity-90'
        }`}
      >
        {disabled ? (
          <Text className="text-fg-tertiary text-sm font-bold">준비 중</Text>
        ) : (
          <>
            <Download size={15} color="#FFFFFF" strokeWidth={2.4} />
            <Text className="text-white text-sm font-extrabold ml-1.5">다운로드</Text>
          </>
        )}
      </Pressable>
    </View>
  );
}

export default function DataExportScreen() {
  const router = useRouter();
  const bookmarks = useBookmarksStore((s) => s.list());
  const searches = useRecentSearchesStore((s) => s.queries);

  const stamp = new Date().toISOString().slice(0, 10);

  // Round 43 — BUG-001 fix: post-download Alert. downloadBlob 가 silent 하게
  // 파일을 디바이스 다운로드 폴더에 저장하기 때문에 사용자가 아무 일도 안
  // 일어났다고 오해. 명시적 confirm dialog 로 알려줌.
  function notifyDownloaded(filename: string) {
    Alert.alert(
      '다운로드 시작',
      `${filename}\n파일이 기기 다운로드 폴더에 저장됩니다.\n브라우저 알림창에서도 확인 가능.`,
    );
  }

  function handleJson() {
    const content = buildExportJson(bookmarks, searches);
    const fname = `guideone-export-${stamp}.json`;
    if (Platform.OS === 'web' || isWeb()) {
      downloadBlob(content, fname, 'application/json');
      notifyDownloaded(fname);
    } else {
      shareNative(content, fname, 'application/json');
    }
  }

  function handleCsv() {
    const bmCsv = buildBookmarksCsv(bookmarks);
    const srCsv = buildSearchesCsv(searches);
    const combined = `# 즐겨찾기\n${bmCsv}\n\n# 검색 히스토리\n${srCsv}`;
    const fname = `guideone-export-${stamp}.csv`;
    if (Platform.OS === 'web' || isWeb()) {
      downloadBlob(combined, fname, 'text/csv');
      notifyDownloaded(fname);
    } else {
      shareNative(combined, fname, 'text/csv');
    }
  }

  function handleMarkdown() {
    const content = buildMarkdown(bookmarks, searches);
    const fname = `guideone-export-${stamp}.md`;
    if (Platform.OS === 'web' || isWeb()) {
      downloadBlob(content, fname, 'text/markdown');
      notifyDownloaded(fname);
    } else {
      shareNative(content, fname, 'text/markdown');
    }
  }

  function handlePrint() {
    if (!isWeb()) {
      Alert.alert('PDF 인쇄', '이 기능은 웹 브라우저에서만 지원됩니다.');
      return;
    }
    // Round 43 — printBookmarks 가 window.open 을 쓰면 popup blocker 가 막음.
    // 같은 탭에서 인쇄 다이얼로그 띄우는 안전한 경로로.
    Alert.alert('인쇄 다이얼로그', '브라우저 인쇄 미리보기가 열립니다.', [
      { text: '취소', style: 'cancel' },
      { text: '계속', onPress: () => printBookmarks(bookmarks, searches) },
    ]);
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          {/* Nav */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">데이터 내보내기</Text>
          </View>

          {/* Header */}
          <View className="px-5 mb-4">
            <View className="bg-accent-50 self-start px-2.5 py-1 rounded-full mb-3">
              <Text className="text-accent-700 text-2xs font-extrabold tracking-widest uppercase">
                PIPA · 정보주체 권리
              </Text>
            </View>
            <Text className="text-fg-primary text-3xl font-extrabold tracking-tight leading-9">
              내 데이터{'\n'}내보내기
            </Text>
          </View>

          {/* Disclaimer banner */}
          <View className="mx-5 mb-5 bg-green-50 border border-green-200 rounded-2xl px-4 py-3 flex-row items-center">
            <ShieldCheck size={16} color="#059669" strokeWidth={2.2} />
            <Text className="text-green-800 text-xs font-semibold ml-2 flex-1 leading-4">
              본인 디바이스의 데이터만 내보냅니다. 서버 전송 없음.
            </Text>
          </View>

          {/* Export cards */}
          <View className="px-5">
            <ExportCard
              icon={Code2}
              title="JSON"
              description="즐겨찾기 + 검색 기록 + 타임스탬프 원본 데이터"
              onPress={handleJson}
            />
            <ExportCard
              icon={FileSpreadsheet}
              title="CSV"
              description="스프레드시트(엑셀·Numbers)로 가져가기"
              onPress={handleCsv}
            />
            <ExportCard
              icon={FileText}
              title="Markdown"
              description="노션·옵시디언에 바로 붙여넣기"
              onPress={handleMarkdown}
            />
            <ExportCard
              icon={Printer}
              title="PDF (인쇄)"
              description={isWeb() ? '브라우저 인쇄 다이얼로그로 PDF 저장' : '웹 브라우저에서만 지원됩니다'}
              onPress={handlePrint}
              disabled={!isWeb()}
            />
          </View>

          {/* Items count summary */}
          <View className="mx-5 mt-2 bg-white border border-bg-tertiary rounded-2xl p-4 shadow-sm">
            <Text className="text-fg-primary text-sm font-bold mb-2">포함 항목</Text>
            <Text className="text-fg-secondary text-xs leading-5">
              · 즐겨찾기 {bookmarks.length}개{'\n'}
              · 검색 기록 {searches.length}개
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
