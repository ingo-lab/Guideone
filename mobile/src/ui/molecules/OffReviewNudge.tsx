/**
 * OffReviewNudge (R283 연결성) — 오프 날 가이드 변경 리뷰 넛지.
 *
 * SS01 글랜스가 '오프'이고 마지막 방문 뒤 바뀐(미열람) 가이드가 있으면, 도구 레일 아래
 * "오프네요 · 바뀐 가이드 N개를 훑어보세요" → /discover/changes 로 연결. 기존 변경 feed를
 * 맞는 순간(쉬는 날 = 따라잡기)에 표면화 = 연결성(새 기능 아님, 기존 feed 재사용).
 *
 * count<=0 → null. SaMD-safe(F250 명사형: 변경·가이드). PHI 0. 디자인 토큰 only.
 */
import { Pressable, Text, View } from 'react-native';

import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';

export interface OffReviewNudgeProps {
  /** 미열람 가이드 변경 수. */
  count: number;
  onOpen: () => void;
  testID?: string;
}

export function OffReviewNudge({ count, onOpen, testID = 'home-off-review' }: OffReviewNudgeProps) {
  const lang = useSettingsStore((s) => s.lang);
  if (count <= 0) return null;

  const text = t(lang, 'offreview.text').replace('{n}', String(count));
  return (
    <Pressable
      testID={testID}
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={t(lang, 'offreview.a11y').replace('{n}', String(count))}
      className="flex-row items-center rounded-2xl border border-bg-tertiary bg-white px-3.5 py-3 active:bg-bg-secondary dark:border-bg-d-tertiary dark:bg-bg-d-secondary dark:active:bg-bg-d-elevated"
    >
      <Text
        className="flex-1 text-2xs font-semibold text-fg-secondary dark:text-fg-d-secondary"
        numberOfLines={2}
      >
        {text}
      </Text>
      <Text
        className="ml-2 text-sm font-bold text-accent-700 dark:text-accent-400"
        importantForAccessibility="no"
      >
        ›
      </Text>
    </Pressable>
  );
}
