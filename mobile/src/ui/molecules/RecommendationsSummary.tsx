/**
 * RecommendationsSummary — Pattern A
 *
 * Renders a color-coded summary box at the top of a Tier 1 guideline body
 * showing extracted recommendation counts grouped by class / strength.
 *
 * Server component: no — needs expandable UI state.
 * Client boundary: yes (useState for expand toggle).
 *
 * Props:
 *   recommendations  Array produced by scripts/extract-recommendations.py.
 *                    Component renders nothing when array is empty.
 *
 * Card color map (aligned to tailwind.config rec.* tokens):
 *   Class I / strong    → green-600  (#16A34A)
 *   Class IIa           → lime-500   (#84CC16)
 *   Class IIb /conditional → amber-500 (#F59E0B)
 *   Class III / against → rose-600   (#DC2626)
 *   null / unknown      → slate-400  — omitted from display
 *
 * Example:
 *   <RecommendationsSummary recommendations={body.recommendations ?? []} />
 */

import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Check, ChevronDown, ChevronUp, X } from 'lucide-react-native';

import { t } from '@/i18n/strings';
import type { BodyRecommendation } from '@/lib/guidelineBody';
import type { Lang } from '@/stores/settings';
import { useSettingsStore } from '@/stores/settings';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ClassBucket = 'I' | 'IIa' | 'IIb' | 'III';

interface BucketMeta {
  labelKo: string;
  labelEn: string;
  tooltipKo: string;
  tooltipEn: string;
  bg: string;         // NativeWind className for card background
  border: string;     // NativeWind className for card border
  textColor: string;  // NativeWind className for label text
  countColor: string; // NativeWind className for count text
  iconColor: string;  // hex for lucide icon
  icon: 'check' | 'x' | 'minus';
}

// Class labels (Class I/IIa/IIb/III) are language-neutral clinical
// scaffolding kept here with both ko/en. tooltipKo/tooltipEn are noun-form
// descriptions (F250: no action verbs in either language).
const BUCKET_META: Record<ClassBucket, BucketMeta> = {
  I: {
    labelKo: 'Class I · 강 권고',
    labelEn: 'Class I · Strongly recommended',
    tooltipKo: '이득이 위해보다 명백히 큰 등급.',
    tooltipEn: 'Benefit clearly outweighs risk.',
    bg: 'bg-green-50',
    border: 'border-green-200',
    textColor: 'text-green-700',
    countColor: 'text-green-600',
    iconColor: '#16A34A',
    icon: 'check',
  },
  IIa: {
    labelKo: 'Class IIa · 권고',
    labelEn: 'Class IIa · Recommended',
    tooltipKo: '이득이 위해보다 크다고 판단되는 등급.',
    tooltipEn: 'Benefit judged greater than risk.',
    bg: 'bg-lime-50',
    border: 'border-lime-200',
    textColor: 'text-lime-700',
    countColor: 'text-lime-600',
    iconColor: '#65A30D',
    icon: 'check',
  },
  IIb: {
    labelKo: 'Class IIb · 선택적',
    labelEn: 'Class IIb · May be considered',
    tooltipKo: '이득이 위해보다 크거나 같을 수 있는 등급.',
    tooltipEn: 'Benefit may be greater than or equal to risk.',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    textColor: 'text-amber-700',
    countColor: 'text-amber-600',
    iconColor: '#D97706',
    icon: 'minus',
  },
  III: {
    labelKo: 'Class III · 반대',
    labelEn: 'Class III · Not recommended',
    tooltipKo: '이득 없음 또는 위해 발생 등급.',
    tooltipEn: 'No benefit or potential harm.',
    bg: 'bg-rose-50',
    border: 'border-rose-200',
    textColor: 'text-rose-700',
    countColor: 'text-rose-600',
    iconColor: '#DC2626',
    icon: 'x',
  },
};

// ---------------------------------------------------------------------------
// Helpers — map raw class string to a ClassBucket
// ---------------------------------------------------------------------------

function toBucket(cls: BodyRecommendation['class']): ClassBucket | null {
  if (!cls) return null;
  switch (cls) {
    case 'I':
    case 'strong':
      return 'I';
    case 'IIa':
      return 'IIa';
    case 'IIb':
    case 'conditional':
      return 'IIb';
    case 'III':
    case 'against':
      return 'III';
    default:
      return null;
  }
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function ClassCard({
  bucket,
  items,
  lang,
}: {
  bucket: ClassBucket;
  items: BodyRecommendation[];
  lang: Lang;
}) {
  const [expanded, setExpanded] = useState(false);
  const meta = BUCKET_META[bucket];
  const label = lang === 'en' ? meta.labelEn : meta.labelKo;
  const tooltip = lang === 'en' ? meta.tooltipEn : meta.tooltipKo;
  const preview = items.slice(0, 2);
  const rest = items.slice(2);

  return (
    <View className={`rounded-xl border ${meta.bg} ${meta.border} p-3 mb-2`}>
      {/* Header row */}
      <View className="flex-row items-center mb-2">
        <View
          className={`w-5 h-5 rounded-full items-center justify-center mr-1.5`}
          style={{ backgroundColor: meta.iconColor + '22' }} // 13% alpha
        >
          {meta.icon === 'check' ? (
            <Check size={11} color={meta.iconColor} strokeWidth={2.8} />
          ) : meta.icon === 'x' ? (
            <X size={11} color={meta.iconColor} strokeWidth={2.8} />
          ) : (
            // minus — use a short horizontal line via a thin view
            <View
              style={{
                width: 8,
                height: 2,
                borderRadius: 1,
                backgroundColor: meta.iconColor,
              }}
            />
          )}
        </View>
        <Text className={`${meta.textColor} text-2xs font-extrabold flex-1`} numberOfLines={1}>
          {label}
        </Text>
        <View
          className={`px-1.5 py-0.5 rounded-full`}
          style={{ backgroundColor: meta.iconColor + '22' }}
        >
          <Text
            className={`${meta.countColor} text-2xs font-extrabold tabular-nums`}
          >
            {items.length}
          </Text>
        </View>
      </View>

      {/* Tooltip */}
      <Text className={`${meta.textColor} text-2xs opacity-70 mb-2 leading-4`}>
        {tooltip}
      </Text>

      {/* Preview items */}
      {preview.map((rec, i) => (
        <View key={i} className="mb-1 flex-row items-start">
          <Text className={`${meta.textColor} text-2xs mr-1 mt-0.5`}>·</Text>
          <Text
            className={`${meta.textColor} text-2xs leading-4 flex-1 opacity-80`}
            numberOfLines={expanded ? undefined : 3}
          >
            {rec.text}
          </Text>
        </View>
      ))}

      {/* Expanded items */}
      {expanded && rest.map((rec, i) => (
        <View key={`rest-${i}`} className="mb-1 flex-row items-start">
          <Text className={`${meta.textColor} text-2xs mr-1 mt-0.5`}>·</Text>
          <Text className={`${meta.textColor} text-2xs leading-4 flex-1 opacity-80`}>
            {rec.text}
          </Text>
        </View>
      ))}

      {/* Expand toggle */}
      {rest.length > 0 ? (
        <Pressable
          onPress={() => setExpanded((v) => !v)}
          className="flex-row items-center mt-1.5 self-start active:opacity-60"
          accessibilityRole="button"
          accessibilityLabel={
            expanded
              ? t(lang, 'recsummary.a11yCollapse')
              : t(lang, 'recsummary.a11yExpandMore').replace('{count}', String(rest.length))
          }
          accessibilityState={{ expanded }}
        >
          {expanded ? (
            <ChevronUp size={11} color={meta.iconColor} strokeWidth={2.4} />
          ) : (
            <ChevronDown size={11} color={meta.iconColor} strokeWidth={2.4} />
          )}
          <Text className={`${meta.textColor} text-2xs font-bold ml-0.5`}>
            {expanded
              ? t(lang, 'recsummary.collapse')
              : t(lang, 'recsummary.expandMore').replace('{count}', String(rest.length))}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

interface Props {
  recommendations: BodyRecommendation[];
}

/**
 * RecommendationsSummary
 *
 * Renders colored cards grouped by recommendation class.
 * Returns null when no recommendations are available.
 *
 * @example
 * <RecommendationsSummary recommendations={body.recommendations ?? []} />
 */
export function RecommendationsSummary({ recommendations }: Props) {
  const lang = useSettingsStore((s) => s.lang);

  if (!recommendations || recommendations.length === 0) return null;

  // Group by bucket — preserve order I → IIa → IIb → III
  const buckets: ClassBucket[] = ['I', 'IIa', 'IIb', 'III'];
  const grouped: Partial<Record<ClassBucket, BodyRecommendation[]>> = {};
  for (const rec of recommendations) {
    const b = toBucket(rec.class);
    if (!b) continue; // items with null class are omitted from visual summary
    if (!grouped[b]) grouped[b] = [];
    grouped[b]!.push(rec);
  }

  const activeBuckets = buckets.filter((b) => (grouped[b]?.length ?? 0) > 0);
  if (activeBuckets.length === 0) return null;

  return (
    <View
      className="mb-4"
      accessibilityRole="summary"
      accessibilityLabel={t(lang, 'recsummary.a11ySummary')}
    >
      {/* Section label */}
      <View className="flex-row items-center mb-2">
        <View className="w-1 h-3 rounded-full bg-rec-classI mr-1.5" />
        <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase">
          {t(lang, 'recsummary.title')}
        </Text>
        <Text className="text-fg-tertiary text-2xs ml-1.5 tabular-nums">
          {t(lang, 'recsummary.count').replace(
            '{count}',
            String(recommendations.filter((r) => toBucket(r.class) !== null).length),
          )}
        </Text>
      </View>

      {activeBuckets.map((b) => (
        <ClassCard key={b} bucket={b} items={grouped[b]!} lang={lang} />
      ))}

      {/* Disclaimer */}
      <Text className="text-fg-tertiary text-2xs mt-1 leading-4">
        {t(lang, 'recsummary.disclaimer')}
      </Text>
    </View>
  );
}
