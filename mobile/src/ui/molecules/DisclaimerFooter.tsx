import { Text, View } from 'react-native';

/**
 * F120 / F121 — Shared disclaimer footer.
 *
 * Renders a sticky bottom bar with bilingual legal text.
 * MUST appear on every clinical screen (score, calc, cards, checklist, notes,
 * bookmarks). The `require-disclaimer-footer` ESLint rule (F350) enforces this
 * at build time.
 *
 * Usage:
 *   import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
 *   <DisclaimerFooter lang="ko" />
 */

export interface DisclaimerFooterProps {
  lang: 'ko' | 'en';
}

export function DisclaimerFooter({ lang }: DisclaimerFooterProps) {
  const text =
    lang === 'en'
      ? 'For educational & reference use only. All clinical decisions are the responsibility of the treating clinician.'
      : '교육·참고용 · 진료 판단은 의료진의 책임입니다';

  return (
    <View
      className="absolute bottom-0 left-0 right-0 bg-white/95 dark:bg-bg-d-secondary/95 border-t border-bg-tertiary dark:border-bg-d-tertiary px-5 pt-2.5 pb-3"
      accessibilityLabel={text}
      accessibilityRole="text"
    >
      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs text-center leading-4">
        {text}
      </Text>
    </View>
  );
}
