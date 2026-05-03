import { useQuery } from '@tanstack/react-query';
import * as Linking from 'expo-linking';
import {
  Cloud,
  ExternalLink,
  FileText,
  Folder,
  GitBranch,
  Inbox,
  Paperclip,
} from 'lucide-react-native';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import {
  assetAbsoluteUrl,
  fetchGuidelineAssets,
  type GuidelineAssetItem,
} from '@/lib/api';

interface Props {
  guidelineId: string;
}

const CATEGORY_META: Record<
  GuidelineAssetItem['category'],
  { labelKo: string; Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>; bg: string; iconColor: string }
> = {
  pdf: { labelKo: 'PDF', Icon: FileText, bg: 'bg-rose-50', iconColor: '#E11D48' },
  drive: { labelKo: '드라이브', Icon: Cloud, bg: 'bg-blue-50', iconColor: '#2563EB' },
  factsheet: { labelKo: 'Fact sheet', Icon: Folder, bg: 'bg-amber-50', iconColor: '#D97706' },
  algorithm: { labelKo: '알고리즘', Icon: GitBranch, bg: 'bg-violet-50', iconColor: '#7C3AED' },
};

function formatSize(bytes: number | undefined): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * 가이드라인 학회 페이지에서 자동 수집된 관련 자료 (PDF / Drive / fact
 * sheet / 알고리즘). Round 23.
 *
 * Backend `/guidelines/<id>/assets` 가 manifest 를 반환. 다운로드된 PDF 는
 * `local_url` (예: /static/assets/<id>/<file>.pdf) 로 직접 열림. Drive /
 * 인증 필요한 링크는 외부 브라우저로 열림.
 */
export function GuidelineAssets({ guidelineId }: Props) {
  const q = useQuery({
    queryKey: ['guideline-assets', guidelineId],
    queryFn: () => fetchGuidelineAssets(guidelineId),
    staleTime: 10 * 60_000,
    retry: 1,
  });

  async function openItem(item: GuidelineAssetItem) {
    const target =
      item.downloaded && item.local_url ? assetAbsoluteUrl(item.local_url) : item.url;
    if (await Linking.canOpenURL(target)) {
      await Linking.openURL(target);
    }
  }

  if (q.isLoading) {
    return (
      <View className="bg-white border border-bg-tertiary rounded-2xl p-4 flex-row items-center">
        <ActivityIndicator color="#10B981" />
        <Text className="text-fg-tertiary text-xs ml-2.5">자료 확인 중…</Text>
      </View>
    );
  }

  const data = q.data;
  if (!data || data.html_status === 'not-crawled') {
    return (
      <View className="bg-bg-secondary border border-bg-tertiary rounded-2xl p-4">
        <View className="flex-row items-center mb-1">
          <Inbox size={12} color="#7A8497" strokeWidth={2.2} />
          <Text className="text-fg-tertiary text-2xs font-bold ml-1.5">아직 수집 전</Text>
        </View>
        <Text className="text-fg-tertiary text-2xs leading-4">
          학회 사이트에서 PDF / 알고리즘 / fact sheet 등 자동 수집은 다음 ingest 라운드에서 진행됩니다.
        </Text>
      </View>
    );
  }

  const items = data.items ?? [];
  if (items.length === 0) {
    return (
      <View className="bg-bg-secondary rounded-2xl p-4">
        <Text className="text-fg-tertiary text-xs">학회 페이지에서 첨부 파일을 찾지 못했어요.</Text>
      </View>
    );
  }

  // Group by category for cleaner visual
  const groups = new Map<GuidelineAssetItem['category'], GuidelineAssetItem[]>();
  for (const item of items) {
    if (!groups.has(item.category)) groups.set(item.category, []);
    groups.get(item.category)!.push(item);
  }
  const orderedKeys: GuidelineAssetItem['category'][] = [
    'pdf',
    'factsheet',
    'algorithm',
    'drive',
  ];

  return (
    <View className="gap-3">
      {orderedKeys
        .filter((k) => groups.has(k))
        .map((cat) => {
          const meta = CATEGORY_META[cat];
          const list = groups.get(cat)!;
          return (
            <View
              key={cat}
              className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm"
            >
              <View className="px-4 pt-3 pb-1.5 flex-row items-center">
                <View className={`w-6 h-6 rounded-full ${meta.bg} items-center justify-center mr-2`}>
                  <meta.Icon size={12} color={meta.iconColor} strokeWidth={2.4} />
                </View>
                <Text className="text-fg-primary text-2xs font-extrabold tracking-wide">
                  {meta.labelKo}
                </Text>
                <Text className="text-fg-tertiary text-2xs ml-2 tabular-nums">{list.length}</Text>
              </View>
              {list.map((item, i) => {
                const isLast = i === list.length - 1;
                const sizeLabel = formatSize(item.size_bytes);
                return (
                  <Pressable
                    key={`${item.url}-${i}`}
                    onPress={() => openItem(item)}
                    className={`px-4 py-3 flex-row items-start active:bg-bg-secondary ${
                      !isLast ? 'border-b border-bg-tertiary' : ''
                    }`}
                  >
                    <Paperclip
                      size={12}
                      color="#8B95A1"
                      strokeWidth={2.2}
                      className="mt-1 mr-2"
                    />
                    <View className="flex-1 mr-2">
                      <Text className="text-fg-primary text-xs font-semibold" numberOfLines={2}>
                        {item.text || item.filename || item.url}
                      </Text>
                      <View className="flex-row items-center mt-1 gap-2 flex-wrap">
                        {item.downloaded ? (
                          <View className="bg-accent-50 px-1.5 py-0.5 rounded">
                            <Text className="text-accent-700 text-2xs font-extrabold">
                              인앱 보기
                            </Text>
                          </View>
                        ) : (
                          <View className="bg-bg-secondary px-1.5 py-0.5 rounded">
                            <Text className="text-fg-tertiary text-2xs font-bold">외부 링크</Text>
                          </View>
                        )}
                        {sizeLabel ? (
                          <Text className="text-fg-tertiary text-2xs tabular-nums">
                            {sizeLabel}
                          </Text>
                        ) : null}
                      </View>
                    </View>
                    <ExternalLink size={14} color="#8B95A1" strokeWidth={2.2} />
                  </Pressable>
                );
              })}
            </View>
          );
        })}
    </View>
  );
}
