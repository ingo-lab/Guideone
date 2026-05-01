import { useQuery } from '@tanstack/react-query';
import * as Linking from 'expo-linking';
import {
  AlertTriangle,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileText,
  Globe,
  List,
} from 'lucide-react-native';
import { createElement, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, Text, View } from 'react-native';

import { fetchGuidelineBody, type GuidelineBodyDoc } from '@/lib/guidelineBody';

interface Props {
  guidelineId: string;
  /** Fallback URL when body unavailable — shown as "원문 페이지 열기" button */
  fallbackUrl: string;
  /** Lang-aware copy injected by parent screen */
  copy: {
    loadingBody: string;
    bodySource: string;
    pocBadge: string;
    sectionPending: string;
    sectionForbidden: string;
    iframeFallback: string;
    openExternal: string;
    showInapp: string;
    showExternal: string;
  };
}

/**
 * Multi-strategy guideline viewer.
 *
 * State machine:
 *   1. Backend body endpoint returns 'body' → render structured sections inline
 *   2. Returns 'pending' (Tier 1 but no body yet) → render placeholder + iframe
 *   3. Returns 'forbidden' (Tier 2/3) → render iframe of fallback URL
 *
 * For (2)/(3) we attempt iframe embedding (web only). Society sites that
 * set X-Frame-Options: DENY render blank — we always show a fallback
 * "open in new tab" link beside the frame so users have a path forward.
 *
 * On native (RN), we render a CTA tile instead of an iframe (RN web-view
 * dependency would balloon the bundle on web). Tap → Linking.openURL.
 */
export function GuidelineReader({ guidelineId, fallbackUrl, copy }: Props) {
  const bodyQ = useQuery({
    queryKey: ['guideline-body', guidelineId],
    queryFn: ({ signal }) => fetchGuidelineBody(guidelineId, signal),
    staleTime: 5 * 60_000,
    retry: 1,
  });

  const [iframeFailed, setIframeFailed] = useState(false);

  if (bodyQ.isLoading) {
    return (
      <View className="bg-white border border-bg-tertiary rounded-2xl p-5 flex-row items-center">
        <ActivityIndicator color="#10B981" />
        <Text className="text-fg-tertiary text-xs ml-3">{copy.loadingBody}</Text>
      </View>
    );
  }

  if (bodyQ.isError || !bodyQ.data) {
    return (
      <IframeFallback
        url={fallbackUrl}
        copy={copy}
        setIframeFailed={setIframeFailed}
        iframeFailed={iframeFailed}
      />
    );
  }

  const data = bodyQ.data;

  if (data.kind === 'body') {
    return (
      <View>
        <BodyHeader
          status={data.body._status}
          source={data.official_url}
          publisher={data.body.publisher}
          copy={copy}
        />
        <BodySections body={data.body} />
        {data.official_url ? (
          <Pressable
            onPress={() => Linking.openURL(data.official_url!)}
            className="mt-3 bg-bg-secondary rounded-xl px-4 py-3 flex-row items-center justify-center active:opacity-80"
          >
            <Globe size={13} color="#0F7575" strokeWidth={2.4} />
            <Text className="text-brand-700 text-xs font-extrabold ml-1.5">
              {copy.openExternal}
            </Text>
            <ExternalLink size={11} color="#0F7575" strokeWidth={2.4} />
          </Pressable>
        ) : null}
      </View>
    );
  }

  return (
    <IframeFallback
      url={fallbackUrl}
      copy={copy}
      setIframeFailed={setIframeFailed}
      iframeFailed={iframeFailed}
      note={data.kind === 'pending' ? copy.sectionPending : copy.sectionForbidden}
    />
  );
}

function BodyHeader({
  status,
  source,
  publisher,
  copy,
}: {
  status: string | undefined;
  source: string | undefined;
  publisher: string | undefined;
  copy: Props['copy'];
}) {
  return (
    <View className="bg-accent-50 border border-accent-100 rounded-2xl p-3 mb-3 flex-row items-start">
      <BookOpen size={14} color="#059669" strokeWidth={2.4} />
      <View className="flex-1 ml-2">
        <Text className="text-accent-700 text-2xs font-extrabold">{copy.bodySource}</Text>
        <Text className="text-fg-secondary text-2xs mt-0.5" numberOfLines={2}>
          {publisher ?? '—'}
          {source ? ` · ${source.replace(/^https?:\/\//, '').slice(0, 50)}` : ''}
        </Text>
      </View>
      {status === 'poc-stub' ? (
        <View className="bg-warning/10 px-2 py-0.5 rounded-md">
          <Text className="text-warning text-2xs font-extrabold">{copy.pocBadge}</Text>
        </View>
      ) : null}
    </View>
  );
}

/**
 * Collapsible body sections — Round 28 fix.
 *
 * 사용자 요청: "큰 주제 - 소주제 - 어떤 파트" 폴더 구조처럼 보이게.
 * 짧은 가이드라인 (< 4 sections) 은 모두 펼침, 길면 접힘 + TOC 우선.
 */
function BodySections({ body }: { body: GuidelineBodyDoc }) {
  const sectionCount = body.sections.length;
  const isLong = sectionCount >= 4;
  const [openIdx, setOpenIdx] = useState<Set<number>>(() => {
    if (!isLong) return new Set(body.sections.map((_, i) => i));
    return new Set([0]); // 긴 가이드라인은 첫 섹션만 열어둠
  });

  function toggle(i: number) {
    setOpenIdx((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }
  function expandAll() {
    setOpenIdx(new Set(body.sections.map((_, i) => i)));
  }
  function collapseAll() {
    setOpenIdx(new Set());
  }

  const allOpen = openIdx.size === sectionCount;
  const noneOpen = openIdx.size === 0;

  return (
    <View>
      {/* TOC header (long guidelines only) */}
      {isLong ? (
        <View className="bg-bg-secondary rounded-2xl px-4 py-3 mb-3 flex-row items-center justify-between">
          <View className="flex-row items-center">
            <List size={12} color="#7A8497" strokeWidth={2.4} />
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
              목차 · {sectionCount} 섹션
            </Text>
          </View>
          <Pressable
            onPress={allOpen ? collapseAll : expandAll}
            className="px-2 py-0.5 active:opacity-60"
          >
            <Text className="text-accent-600 text-2xs font-extrabold">
              {allOpen ? '모두 접기' : '모두 펴기'}
            </Text>
          </Pressable>
        </View>
      ) : null}

      {/* Sections — collapsible accordion */}
      <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden">
        {body.sections.map((s, i) => {
          const open = openIdx.has(i);
          const isLast = i === sectionCount - 1;
          return (
            <View key={i} className={!isLast ? 'border-b border-bg-tertiary' : ''}>
              <Pressable
                onPress={() => toggle(i)}
                className="px-4 py-3 flex-row items-start active:bg-bg-secondary"
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                accessibilityLabel={`${s.heading} ${open ? '접기' : '펼치기'}`}
              >
                <Text className="text-accent-600 text-2xs font-extrabold w-7 mt-0.5 tabular-nums">
                  {String(i + 1).padStart(2, '0')}
                </Text>
                <Text className="flex-1 text-fg-primary text-sm font-extrabold leading-5">
                  {s.heading}
                </Text>
                <View className="ml-2 mt-0.5">
                  {open ? (
                    <ChevronDown size={14} color="#8B95A1" strokeWidth={2.4} />
                  ) : (
                    <ChevronRight size={14} color="#8B95A1" strokeWidth={2.4} />
                  )}
                </View>
              </Pressable>
              {open ? (
                <View className="px-4 pb-4 pl-11">
                  {s.paragraphs.map((p, j) => (
                    <Text key={j} className="text-fg-secondary text-sm leading-6 mb-1.5">
                      {p}
                    </Text>
                  ))}
                </View>
              ) : null}
            </View>
          );
        })}
      </View>

      {/* External references */}
      {body.references_external && body.references_external.length > 0 ? (
        <View className="mt-4 px-4">
          <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
            참고
          </Text>
          {body.references_external.map((r, i) => (
            <Text key={i} className="text-fg-tertiary text-2xs leading-5" numberOfLines={1}>
              · {r}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

/** Reject anything that isn't an http(s) URL — defense in depth before iframe injection. */
function isSafeHttpUrl(u: string): boolean {
  try {
    const url = new URL(u);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/** Render a real DOM <iframe> on web. RN-web's View filters non-RN props,
 *  so we go through React.createElement which yields a raw DOM element. */
function WebIframe({ src }: { src: string }) {
  return createElement('iframe', {
    src,
    style: { width: '100%', height: 560, border: 0, display: 'block' },
    sandbox: 'allow-same-origin allow-scripts allow-forms allow-popups',
    referrerPolicy: 'no-referrer-when-downgrade',
    loading: 'lazy',
    title: 'guideline-source',
  });
}

function IframeFallback({
  url,
  copy,
  setIframeFailed,
  iframeFailed,
  note,
}: {
  url: string;
  copy: Props['copy'];
  setIframeFailed: (v: boolean) => void;
  iframeFailed: boolean;
  note?: string;
}) {
  const isWeb = Platform.OS === 'web';
  const isPdf = url.toLowerCase().endsWith('.pdf');
  const safeUrl = isSafeHttpUrl(url) ? url : null;

  return (
    <View>
      {note ? (
        <View className="bg-bg-secondary border border-bg-tertiary rounded-xl px-3 py-2 mb-3 flex-row items-start">
          <AlertTriangle size={12} color="#F59E0B" strokeWidth={2.4} />
          <Text className="text-fg-secondary text-2xs ml-2 flex-1 leading-4">{note}</Text>
        </View>
      ) : null}

      {/* Web only: iframe embed. Sandbox permissive enough for content but
          blocks top-level redirects. URL is validated http(s) only and
          attribute-escaped before injection. */}
      {isWeb && !iframeFailed && safeUrl ? (
        <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden">
          <WebIframe src={safeUrl} />
          <View className="px-3 py-2 bg-bg-secondary flex-row items-center justify-between">
            <Text className="text-fg-tertiary text-2xs flex-1" numberOfLines={1}>
              {copy.iframeFallback}
            </Text>
            <Pressable
              onPress={() => Linking.openURL(safeUrl)}
              className="bg-fg-primary rounded-full px-3 py-1.5 flex-row items-center active:opacity-80"
            >
              <Text className="text-white text-2xs font-extrabold mr-1">{copy.openExternal}</Text>
              <ExternalLink size={11} color="#FFFFFF" strokeWidth={2.4} />
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable
          onPress={() => Linking.openURL(url)}
          className="bg-fg-primary rounded-2xl p-4 flex-row items-center active:opacity-90"
        >
          <View className="w-10 h-10 rounded-xl bg-white/10 items-center justify-center mr-3">
            {isPdf ? (
              <FileText size={18} color="#FFFFFF" strokeWidth={2.2} />
            ) : (
              <ExternalLink size={18} color="#FFFFFF" strokeWidth={2.2} />
            )}
          </View>
          <View className="flex-1 mr-2">
            <Text className="text-white text-base font-extrabold">{copy.openExternal}</Text>
            <Text className="text-white/60 text-xs mt-0.5" numberOfLines={1}>
              {url.replace(/^https?:\/\//, '').slice(0, 60)}
            </Text>
          </View>
          <ExternalLink size={16} color="#FFFFFF" strokeWidth={2.2} />
        </Pressable>
      )}
    </View>
  );
}
