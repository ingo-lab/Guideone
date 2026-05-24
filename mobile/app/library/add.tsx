/**
 * Personal Library — Add PDF screen (F011)
 *
 * Round 191 — DocumentPicker flow with filename matcher.
 *
 * Flow:
 *   1. Pick one or more PDFs via DocumentPicker
 *   2. Run filename matcher against catalog
 *   3. Show top 3 candidates; user picks one, taps "직접 검색", or skips
 *   4. On confirm: copy to local storage + add to store
 *
 * F120: DisclaimerFooter.
 * F250: no action verbs.
 * Copyright safety: PDFs never uploaded; only local copy created.
 */

import * as DocumentPicker from 'expo-document-picker';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  CheckCircle2,
  ChevronLeft,
  FileSearch,
  FileText,
  Search,
  X,
} from 'lucide-react-native';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { matchFilenameToGuidelines } from '@/features/personalLibrary/matcher';
import { useLibraryStore } from '@/features/personalLibrary/store';
import { formatFileSize, importPdf } from '@/features/personalLibrary/storage';
import type {
  GuidelineIndexEntry,
  LibraryEntry,
  MatchCandidate,
} from '@/features/personalLibrary/types';
import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Catalog — require'd to keep it out of the main bundle parse path
// ---------------------------------------------------------------------------

// reason: large static JSON loaded once; dynamic require is intentional here
// eslint-disable-next-line @typescript-eslint/no-var-requires, @typescript-eslint/no-require-imports
const CATALOG = require('../../../content/samples/guidelines-index.json') as GuidelineIndexEntry[];

// ---------------------------------------------------------------------------
// UUID helper
// ---------------------------------------------------------------------------

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface PendingFile {
  sourceUri: string;
  filename: string;
  fileSize: number;
  candidates: MatchCandidate[];
  selectedGuidelineId: string | null;
  matchConfidence: LibraryEntry['matchConfidence'];
  skipped: boolean;
}

// ---------------------------------------------------------------------------
// Candidate row
// ---------------------------------------------------------------------------

interface CandidateRowProps {
  candidate: MatchCandidate;
  selected: boolean;
  isLast: boolean;
  onSelect: () => void;
}

function CandidateRow({ candidate, selected, isLast, onSelect }: CandidateRowProps) {
  return (
    <Pressable
      onPress={onSelect}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={candidate.titleKo}
      className={`px-4 py-3 flex-row items-center active:bg-bg-secondary ${
        selected ? 'bg-accent-50' : ''
      } ${!isLast ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary' : ''}`}
    >
      <View
        style={{
          width: 22,
          height: 22,
          borderRadius: 11,
          borderWidth: selected ? 0 : 2,
          borderColor: selected ? undefined : '#D1D5DB',
          backgroundColor: selected ? '#0F7575' : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 12,
        }}
      >
        {selected ? <CheckCircle2 size={14} color="#fff" strokeWidth={3} /> : null}
      </View>
      <View className="flex-1">
        <Text className="text-fg-primary text-sm font-semibold" numberOfLines={2}>
          {candidate.titleKo}
        </Text>
        {candidate.titleEn ? (
          <Text className="text-fg-tertiary text-xs mt-0.5" numberOfLines={1}>
            {candidate.titleEn}
          </Text>
        ) : null}
        <Text className="text-fg-tertiary text-xs mt-0.5">
          {candidate.guidelineId} · 유사도 {Math.round(candidate.score * 100)}%
        </Text>
      </View>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Inline catalog search
// ---------------------------------------------------------------------------

interface CatalogSearchProps {
  query: string;
  onChangeQuery: (q: string) => void;
  results: GuidelineIndexEntry[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

function CatalogSearch({
  query,
  onChangeQuery,
  results,
  selectedId,
  onSelect,
}: CatalogSearchProps) {
  return (
    <View className="mt-3 bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden">
      <View className="flex-row items-center px-3 py-2.5 border-b border-bg-tertiary dark:border-bg-d-tertiary">
        <Search size={16} color="#8B95A1" strokeWidth={2} />
        <TextInput
          value={query}
          onChangeText={onChangeQuery}
          placeholder="가이드라인 이름 검색…"
          placeholderTextColor="#8B95A1"
          className="flex-1 ml-2 text-fg-primary dark:text-fg-d-primary text-sm"
          autoFocus
          returnKeyType="search"
          accessibilityLabel="가이드라인 검색"
        />
        {query ? (
          <Pressable onPress={() => onChangeQuery('')} accessibilityRole="button" accessibilityLabel="지우기">
            <X size={14} color="#8B95A1" strokeWidth={2} />
          </Pressable>
        ) : null}
      </View>
      <ScrollView style={{ maxHeight: 220 }} showsVerticalScrollIndicator={false}>
        {results.slice(0, 20).map((entry, idx) => (
          <Pressable
            key={entry.id}
            onPress={() => onSelect(entry.id)}
            accessibilityRole="button"
            accessibilityLabel={entry.title_ko}
            className={`px-4 py-2.5 flex-row items-center active:bg-bg-secondary ${
              idx > 0 ? 'border-t border-bg-tertiary dark:border-bg-d-tertiary' : ''
            } ${selectedId === entry.id ? 'bg-accent-50' : ''}`}
          >
            <View className="flex-1">
              <Text className="text-fg-primary text-sm font-medium" numberOfLines={1}>
                {entry.title_ko}
              </Text>
              <Text className="text-fg-tertiary text-xs">{entry.id}</Text>
            </View>
            {selectedId === entry.id ? (
              <CheckCircle2 size={16} color="#0F7575" strokeWidth={2.4} />
            ) : null}
          </Pressable>
        ))}
        {results.length === 0 && query.length > 1 ? (
          <Text className="text-fg-tertiary text-sm text-center py-4">
            검색 결과가 없습니다
          </Text>
        ) : null}
      </ScrollView>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function LibraryAddScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const addEntry = useLibraryStore((s) => s.addEntry);

  const params = useLocalSearchParams<{ guidelineId?: string }>();
  const prefilledGuidelineId = params.guidelineId ?? null;

  const [pending, setPending] = useState<PendingFile[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAdding, setIsAdding] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const currentFile = pending[currentIndex] ?? null;

  const searchResults = useMemo(() => {
    if (!searchQuery.trim() || searchQuery.length < 2) return CATALOG;
    const q = searchQuery.toLowerCase();
    return CATALOG.filter(
      (e) =>
        e.title_ko.toLowerCase().includes(q) ||
        (e.title_en ?? '').toLowerCase().includes(q) ||
        e.id.toLowerCase().startsWith(q),
    );
  }, [searchQuery]);

  useEffect(() => {
    void pickFiles();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function pickFiles() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        multiple: true,
        copyToCacheDirectory: true,
      });

      if (result.canceled || result.assets.length === 0) {
        router.back();
        return;
      }

      const files: PendingFile[] = result.assets.map((asset) => {
        const filename = asset.name ?? 'unknown.pdf';
        const candidates = matchFilenameToGuidelines(filename, CATALOG);
        const topCandidate = candidates[0] ?? null;

        // If navigated from a guideline detail, prefill that guideline
        if (prefilledGuidelineId) {
          return {
            sourceUri: asset.uri,
            filename,
            fileSize: asset.size ?? 0,
            candidates,
            selectedGuidelineId: prefilledGuidelineId,
            matchConfidence: 'manual' as const,
            skipped: false,
          };
        }

        const autoSelect = topCandidate?.score === 1.0;
        return {
          sourceUri: asset.uri,
          filename,
          fileSize: asset.size ?? 0,
          candidates,
          selectedGuidelineId: autoSelect ? topCandidate.guidelineId : null,
          matchConfidence: autoSelect ? ('exact' as const) : ('fuzzy' as const),
          skipped: false,
        };
      });

      setPending(files);
    } catch {
      Alert.alert('오류', t(lang, 'library.add.errorToast'));
      router.back();
    }
  }

  function selectCandidate(candidate: MatchCandidate) {
    const confidence = candidate.score === 1.0 ? 'exact' : 'fuzzy';
    setPending((prev) =>
      prev.map((f, idx) =>
        idx === currentIndex
          ? { ...f, selectedGuidelineId: candidate.guidelineId, matchConfidence: confidence, skipped: false }
          : f,
      ),
    );
  }

  function handleManualSelect(id: string) {
    setPending((prev) =>
      prev.map((f, idx) =>
        idx === currentIndex
          ? { ...f, selectedGuidelineId: id, matchConfidence: 'manual', skipped: false }
          : f,
      ),
    );
    setShowSearch(false);
    setSearchQuery('');
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  function skipMatch() {
    setPending((prev) =>
      prev.map((f, idx) =>
        idx === currentIndex ? { ...f, selectedGuidelineId: null, skipped: true } : f,
      ),
    );
  }

  const handleConfirm = useCallback(async () => {
    if (!currentFile) return;
    setIsAdding(true);
    try {
      const { localUri, fileSize } = await importPdf(
        currentFile.sourceUri,
        currentFile.filename,
      );

      const entry: LibraryEntry = {
        id: generateId(),
        guidelineId: currentFile.skipped ? null : currentFile.selectedGuidelineId,
        filename: currentFile.filename,
        localUri,
        fileSize,
        addedAt: Date.now(),
        lastOpenedAt: null,
        matchConfidence: currentFile.matchConfidence,
      };

      addEntry(entry);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      if (currentIndex < pending.length - 1) {
        setCurrentIndex((i) => i + 1);
        setShowSearch(false);
        setSearchQuery('');
      } else {
        router.back();
      }
    } catch {
      Alert.alert('오류', t(lang, 'library.add.errorToast'));
    } finally {
      setIsAdding(false);
    }
  }, [currentFile, currentIndex, pending.length, addEntry, lang, router]);

  if (pending.length === 0) {
    return (
      <View className="flex-1 bg-bg-primary items-center justify-center">
        <ActivityIndicator color="#0F7575" />
        <Text className="text-fg-tertiary text-sm mt-3">파일 불러오는 중…</Text>
      </View>
    );
  }

  if (!currentFile) return null;

  const isLastFile = currentIndex === pending.length - 1;

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-2 pt-1 pb-3">
          <Pressable
            onPress={() => router.back()}
            className="p-3 active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel="취소"
          >
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <Text className="flex-1 text-fg-primary dark:text-fg-d-primary text-xl font-extrabold tracking-tight">
            {t(lang, 'library.add.title')}
          </Text>
          {pending.length > 1 ? (
            <View className="bg-accent-50 rounded-full px-3 py-1">
              <Text className="text-accent-700 text-xs font-extrabold">
                {currentIndex + 1} / {pending.length}
              </Text>
            </View>
          ) : null}
        </View>

        <ScrollView
          contentContainerClassName="pb-40 px-5"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* File info card */}
          <View className="bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl p-4 flex-row items-center gap-3">
            <View className="w-12 h-12 rounded-xl bg-accent-50 items-center justify-center">
              <FileText size={24} color="#0F7575" strokeWidth={2} />
            </View>
            <View className="flex-1 min-w-0">
              <Text
                className="text-fg-primary dark:text-fg-d-primary text-sm font-bold"
                numberOfLines={2}
              >
                {currentFile.filename}
              </Text>
              <Text className="text-fg-tertiary text-xs mt-0.5">
                {formatFileSize(currentFile.fileSize)}
              </Text>
            </View>
          </View>

          {/* Match heading */}
          <View className="mt-6">
            <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold mb-1">
              {t(lang, 'library.add.matchHeading')}
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm leading-5">
              {t(lang, 'library.add.matchSubtitle')}
            </Text>
          </View>

          {/* Candidate list */}
          {currentFile.candidates.length > 0 ? (
            <View className="mt-4 bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden">
              {currentFile.candidates.map((candidate, idx) => (
                <CandidateRow
                  key={candidate.guidelineId}
                  candidate={candidate}
                  selected={currentFile.selectedGuidelineId === candidate.guidelineId}
                  isLast={idx === currentFile.candidates.length - 1}
                  onSelect={() => selectCandidate(candidate)}
                />
              ))}
            </View>
          ) : (
            <View className="mt-4 bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl p-5 items-center">
              <FileSearch size={28} color="#8B95A1" strokeWidth={2} />
              <Text className="text-fg-tertiary text-sm mt-2 text-center">
                {t(lang, 'library.add.noMatch')}
              </Text>
            </View>
          )}

          {/* Manual search */}
          <Pressable
            onPress={() => setShowSearch((v) => !v)}
            className="mt-4 flex-row items-center gap-2 active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'library.add.searchManual')}
          >
            <Search size={14} color="#0F7575" strokeWidth={2.4} />
            <Text className="text-accent-600 dark:text-accent-400 text-sm font-semibold">
              {t(lang, 'library.add.searchManual')}
            </Text>
          </Pressable>

          {showSearch ? (
            <CatalogSearch
              query={searchQuery}
              onChangeQuery={setSearchQuery}
              results={searchResults}
              selectedId={currentFile.selectedGuidelineId}
              onSelect={handleManualSelect}
            />
          ) : null}

          {/* Skip option */}
          {!currentFile.skipped ? (
            <Pressable
              onPress={skipMatch}
              className="mt-4 flex-row items-center gap-2 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel={t(lang, 'library.add.skipMatch')}
            >
              <X size={14} color="#8B95A1" strokeWidth={2.4} />
              <Text className="text-fg-tertiary text-sm font-semibold">
                {t(lang, 'library.add.skipMatch')} (미연결로 추가)
              </Text>
            </Pressable>
          ) : (
            <View className="mt-4 flex-row items-center gap-2">
              <CheckCircle2 size={14} color="#8B95A1" strokeWidth={2.4} />
              <Text className="text-fg-tertiary text-sm">미연결로 추가됩니다</Text>
            </View>
          )}
        </ScrollView>

        {/* Confirm CTA */}
        <View className="absolute bottom-16 left-0 right-0 px-5">
          <Pressable
            onPress={() => void handleConfirm()}
            disabled={isAdding}
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'library.add.confirm')}
            className="bg-accent-500 rounded-2xl py-4 items-center active:opacity-90"
            style={{ opacity: isAdding ? 0.6 : 1 }}
          >
            {isAdding ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white text-base font-extrabold">
                {isLastFile
                  ? t(lang, 'library.add.confirm')
                  : `다음 파일 (${currentIndex + 2}/${pending.length})`}
              </Text>
            )}
          </Pressable>
        </View>
      </SafeAreaView>

      {/* F120: DisclaimerFooter */}
      <DisclaimerFooter lang={lang} />
    </View>
  );
}
