import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, Search, X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LEGAL_DOCS, type LegalKey } from '../../src/legal/content';
import { parseMarkdown, plainText, type Block, type InlineSpan } from '../../src/legal/markdown';

const isLegalKey = (s: string | undefined): s is LegalKey =>
  s === 'privacy' || s === 'terms' || s === 'disclaimer';

function highlight(text: string, query: string) {
  if (!query) return <Text>{text}</Text>;
  const q = query.toLowerCase();
  const segments: { text: string; hit: boolean }[] = [];
  let i = 0;
  const lower = text.toLowerCase();
  while (i < text.length) {
    const idx = lower.indexOf(q, i);
    if (idx === -1) {
      segments.push({ text: text.slice(i), hit: false });
      break;
    }
    if (idx > i) segments.push({ text: text.slice(i, idx), hit: false });
    segments.push({ text: text.slice(idx, idx + query.length), hit: true });
    i = idx + query.length;
  }
  return (
    <Text>
      {segments.map((s, k) =>
        s.hit ? (
          <Text key={k} className="bg-yellow-200 text-fg-primary">
            {s.text}
          </Text>
        ) : (
          <Text key={k}>{s.text}</Text>
        ),
      )}
    </Text>
  );
}

function Spans({ spans, query }: { spans: InlineSpan[]; query: string }) {
  return (
    <>
      {spans.map((s, i) => {
        if (s.type === 'bold') {
          return (
            <Text key={i} className="font-bold">
              {highlight(s.text, query)}
            </Text>
          );
        }
        if (s.type === 'code') {
          return (
            <Text key={i} className="font-mono text-xs bg-bg-tertiary px-1 rounded">
              {s.text}
            </Text>
          );
        }
        if (s.type === 'link') {
          return (
            <Text
              key={i}
              className="text-brand-600 underline"
              onPress={() => Linking.openURL(s.href).catch(() => null)}
            >
              {highlight(s.text, query)}
            </Text>
          );
        }
        return <Text key={i}>{highlight(s.text, query)}</Text>;
      })}
    </>
  );
}

function BlockView({ block, query }: { block: Block; query: string }) {
  switch (block.type) {
    case 'h1':
      return null; // title rendered separately
    case 'h2':
      return (
        <Text className="text-fg-primary dark:text-fg-d-primary text-lg font-extrabold mt-7 mb-2">
          {highlight(block.text, query)}
        </Text>
      );
    case 'h3':
      return (
        <Text className="text-fg-primary dark:text-fg-d-primary text-base font-bold mt-5 mb-1.5">
          {highlight(block.text, query)}
        </Text>
      );
    case 'p':
      return (
        <Text className="text-fg-primary dark:text-fg-d-primary text-sm leading-6 mt-2">
          <Spans spans={block.spans} query={query} />
        </Text>
      );
    case 'blockquote':
      return (
        <View className="mt-3 mb-2 pl-3 border-l-4 border-brand-200 dark:border-brand-800 bg-brand-50/40 dark:bg-brand-950/40 py-2 pr-3 rounded-r">
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm leading-6">
            <Spans spans={block.spans} query={query} />
          </Text>
        </View>
      );
    case 'ul':
      return (
        <View className="mt-2">
          {block.items.map((item, i) => (
            <View key={i} className="flex-row mt-1">
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm leading-6 w-4">•</Text>
              <Text className="text-fg-primary dark:text-fg-d-primary text-sm leading-6 flex-1">
                <Spans spans={item} query={query} />
              </Text>
            </View>
          ))}
        </View>
      );
    case 'ol':
      return (
        <View className="mt-2">
          {block.items.map((item, i) => (
            <View key={i} className="flex-row mt-1">
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm leading-6 w-6">{i + 1}.</Text>
              <Text className="text-fg-primary dark:text-fg-d-primary text-sm leading-6 flex-1">
                <Spans spans={item} query={query} />
              </Text>
            </View>
          ))}
        </View>
      );
    case 'table':
      return (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-3">
          <View className="border border-bg-tertiary dark:border-bg-d-tertiary rounded-lg">
            <View className="flex-row bg-bg-secondary dark:bg-bg-d-elevated">
              {block.header.map((c, i) => (
                <View
                  key={i}
                  className="px-3 py-2 border-r border-bg-tertiary dark:border-bg-d-tertiary min-w-[120px]"
                  style={{ minWidth: 140 }}
                >
                  <Text className="text-fg-primary dark:text-fg-d-primary text-xs font-bold">
                    {highlight(c, query)}
                  </Text>
                </View>
              ))}
            </View>
            {block.rows.map((row, ri) => (
              <View key={ri} className="flex-row border-t border-bg-tertiary dark:border-bg-d-tertiary">
                {row.map((c, ci) => (
                  <View
                    key={ci}
                    className="px-3 py-2 border-r border-bg-tertiary dark:border-bg-d-tertiary"
                    style={{ minWidth: 140 }}
                  >
                    <Text className="text-fg-primary dark:text-fg-d-primary text-xs leading-5">
                      {highlight(c, query)}
                    </Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
      );
    case 'hr':
      return <View className="h-px bg-bg-tertiary dark:bg-bg-d-tertiary my-5" />;
    default:
      return null;
  }
}

function blockMatchesQuery(block: Block, q: string): boolean {
  if (!q) return true;
  const ql = q.toLowerCase();
  const test = (s: string) => s.toLowerCase().includes(ql);
  switch (block.type) {
    case 'h1':
    case 'h2':
    case 'h3':
      return test(block.text);
    case 'p':
    case 'blockquote':
      return test(plainText(block.spans));
    case 'ul':
    case 'ol':
      return block.items.some((it) => test(plainText(it)));
    case 'table':
      return (
        block.header.some(test) || block.rows.some((r) => r.some(test))
      );
    default:
      return false;
  }
}

export default function LegalScreen() {
  const router = useRouter();
  const { type } = useLocalSearchParams<{ type: string }>();
  const key: LegalKey = isLegalKey(type) ? type : 'disclaimer';
  const doc = LEGAL_DOCS[key];

  const blocks = useMemo(() => parseMarkdown(doc.markdown), [doc.markdown]);
  const [query, setQuery] = useState('');
  const [progress, setProgress] = useState(0);

  // Filter to sections that match query (keep section headings + their following blocks visible).
  const visibleBlocks = useMemo(() => {
    if (!query.trim()) return blocks;
    const q = query.trim();
    // Determine which H2-bounded sections contain a match.
    type Section = { headerIdx: number; blockIdxs: number[]; matches: boolean };
    const sections: Section[] = [];
    let cur: Section | null = null;
    blocks.forEach((b, idx) => {
      if (b.type === 'h2') {
        cur = { headerIdx: idx, blockIdxs: [idx], matches: blockMatchesQuery(b, q) };
        sections.push(cur);
      } else {
        if (!cur) {
          cur = { headerIdx: -1, blockIdxs: [], matches: false };
          sections.push(cur);
        }
        cur.blockIdxs.push(idx);
        if (blockMatchesQuery(b, q)) cur.matches = true;
      }
    });
    const keep = new Set<number>();
    sections.filter((s) => s.matches).forEach((s) => s.blockIdxs.forEach((i) => keep.add(i)));
    return blocks.filter((_, i) => keep.has(i));
  }, [blocks, query]);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    const max = Math.max(1, contentSize.height - layoutMeasurement.height);
    const p = Math.min(1, Math.max(0, contentOffset.y / max));
    setProgress(p);
  };

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <Stack.Screen
        options={{
          headerShown: false,
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
      <SafeAreaView edges={['top']} className="bg-bg-primary dark:bg-bg-d-primary flex-1">
        {/* Progress bar */}
        <View className="h-0.5 bg-bg-tertiary dark:bg-bg-d-tertiary">
          <View
            className="h-full bg-brand-500"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </View>

        {/* Header */}
        <View className="flex-row items-center px-2 pt-1 pb-2">
          <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
            <ChevronLeft size={24} className="text-fg-primary dark:text-fg-d-primary" strokeWidth={2.4} />
          </Pressable>
          <Text className="flex-1 text-center text-fg-primary dark:text-fg-d-primary text-sm font-bold pr-12">
            {doc.title}
          </Text>
        </View>

        {/* Search */}
        <View className="mx-5 mb-3 flex-row items-center bg-bg-secondary dark:bg-bg-d-secondary rounded-xl px-3 py-2">
          <Search size={16} color="#8B95A1" strokeWidth={2.4} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="문서 내 검색"
            placeholderTextColor={fg.tertiary}
            className="flex-1 ml-2 text-fg-primary dark:text-fg-d-primary text-sm"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <X size={16} color="#8B95A1" strokeWidth={2.4} />
            </Pressable>
          )}
        </View>

        <ScrollView
          contentContainerClassName="pb-24"
          showsVerticalScrollIndicator={false}
          onScroll={onScroll}
          scrollEventThrottle={32}
        >
          {/* Title block */}
          <View className="px-5">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase">
              약관 · 면책
            </Text>
            <Text className="text-fg-primary dark:text-fg-d-primary text-3xl font-extrabold tracking-tight mt-1.5">
              {doc.title}
            </Text>
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-2">
              {doc.effective ? `시행일 ${doc.effective} · ` : ''}최종 개정 {doc.updated || '-'}
            </Text>
          </View>

          {/* Body */}
          <View className="mt-5 mx-5 bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-5 py-4 shadow-sm">
            {visibleBlocks.length === 0 ? (
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm py-8 text-center">
                "{query}"에 해당하는 결과가 없습니다.
              </Text>
            ) : (
              visibleBlocks.map((b, i) => <BlockView key={i} block={b} query={query} />)
            )}
          </View>

          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs text-center mt-6 px-5 leading-4">
            본 문서의 영문 번역본과 한국어 본 사이에 해석상 차이가 있는 경우 한국어 본이 우선합니다.
          </Text>
        </ScrollView>
      </SafeAreaView>

      {/* Sticky disclaimer */}
      <View className="absolute bottom-0 left-0 right-0 bg-white/95 dark:bg-bg-d-secondary/95 border-t border-bg-tertiary dark:border-bg-d-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}
