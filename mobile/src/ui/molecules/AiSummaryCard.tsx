/**
 * AiSummaryCard — Pattern E renderer.
 *
 * Three states:
 *   - idle:    no summary cached → show "AI 요약 생성" button + cost notice.
 *   - loading: spinner + "Claude 가 요약 중…".
 *   - success: render summary blocks (recs / drugs / decisionFlow / citations).
 *   - error:   friendly Korean message + retry.
 *
 * Source of truth = useAiSummaryStore. The card pulls cached summary by
 * guidelineId; if absent, the user taps "생성" → fetch fires.
 *
 * The API key is loaded lazily on demand from secureStore — never held in
 * state long-term, never logged, never sent except to api.anthropic.com.
 *
 * Props:
 *   guidelineId  — used for cache key and prompt tagging.
 *   body         — Tier 1 body doc with sections[]; required for generation.
 *   onCitationPress — optional callback when user taps a citation chip;
 *                      parent screen scrolls to the section.
 */

import {
  Brain,
  Check,
  ChevronRight,
  Pill,
  RefreshCw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { generateSummary, AiSummaryError } from '@/features/ai-summary/generate';
import type { RecClass } from '@/features/ai-summary/types';
import { t } from '@/i18n/strings';
import { getAnthropicKey } from '@/lib/anthropicKey';
import { useAiSummaryStore } from '@/stores/aiSummary';
import { useSettingsStore } from '@/stores/settings';
import type { GuidelineBodyDoc } from '@/lib/guidelineBody';

interface Props {
  guidelineId: string;
  body: GuidelineBodyDoc;
  /** Tap handler for citation chips — parent scrolls to section. */
  onCitationPress?: (sectionIdx: number) => void;
}

// Class label DATA: "Class I/IIa/IIb/III" are clinical recommendation-class
// labels (kept verbatim, not localized). Only the 'unknown' fallback label is
// chrome → resolved from STRINGS ('aisummary.classUnknown') at render time.
const CLASS_STYLE: Record<RecClass, { bg: string; text: string; label: string }> = {
  I: { bg: 'bg-green-50 border-green-200', text: 'text-green-700', label: 'Class I' },
  IIa: { bg: 'bg-lime-50 border-lime-200', text: 'text-lime-700', label: 'Class IIa' },
  IIb: { bg: 'bg-amber-50 border-amber-200', text: 'text-amber-700', label: 'Class IIb' },
  III: { bg: 'bg-rose-50 border-rose-200', text: 'text-rose-700', label: 'Class III' },
  unknown: { bg: 'bg-bg-secondary border-bg-tertiary', text: 'text-fg-secondary', label: '' },
};

export function AiSummaryCard({ guidelineId, body, onCitationPress }: Props) {
  const lang = useSettingsStore((s) => s.lang);
  const cached = useAiSummaryStore((s) => s.byGuidelineId[guidelineId]);
  const setSummary = useAiSummaryStore((s) => s.setSummary);
  const removeSummary = useAiSummaryStore((s) => s.removeSummary);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onGenerate = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const apiKey = await getAnthropicKey();
      if (!apiKey) {
        throw new AiSummaryError(t(lang, 'aisummary.errorNoKey'));
      }
      // Inject guidelineId so generate.ts can include it in the result.
      const summary = await generateSummary(
        { ...body, _guidelineId: guidelineId } as GuidelineBodyDoc & { _guidelineId: string },
        apiKey,
      );
      setSummary(guidelineId, summary);
    } catch (e) {
      // e.userMessage is a runtime error payload from generate.ts (DATA, kept
      // as-is); only the generic fallback is card chrome → localized.
      const msg =
        e instanceof AiSummaryError
          ? e.userMessage
          : t(lang, 'aisummary.errorUnknown');
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [body, guidelineId, setSummary, lang]);

  const onClear = useCallback(() => {
    removeSummary(guidelineId);
    setError(null);
  }, [guidelineId, removeSummary]);

  // ────────────────────────────────────────────────────────────
  // Loading
  // ────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <View className="bg-white border border-bg-tertiary rounded-2xl p-4 mb-4 flex-row items-center">
        <ActivityIndicator color="#10B981" />
        <Text className="text-fg-secondary text-xs ml-3 leading-5 flex-1">
          {t(lang, 'aisummary.loading')}
        </Text>
      </View>
    );
  }

  // ────────────────────────────────────────────────────────────
  // Success — cached summary present
  // ────────────────────────────────────────────────────────────
  if (cached) {
    return (
      <View
        className="bg-white border border-accent-100 rounded-2xl mb-4 overflow-hidden"
        accessibilityLiveRegion="polite"
      >
        {/* Header */}
        <View className="bg-accent-50 px-4 py-3 flex-row items-center border-b border-accent-100">
          <Sparkles size={14} color="#0B7285" strokeWidth={2.4} />
          <Text className="text-accent-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5 flex-1">
            {t(lang, 'aisummary.header')}
          </Text>
          <Pressable
            onPress={onGenerate}
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'aisummary.a11yRegenerate')}
            className="px-2 py-1 mr-1 rounded-full bg-white border border-accent-100 active:opacity-70 flex-row items-center"
          >
            <RefreshCw size={11} color="#0B7285" strokeWidth={2.2} />
            <Text className="text-accent-700 text-2xs font-bold ml-1">
              {t(lang, 'aisummary.regenerate')}
            </Text>
          </Pressable>
          <Pressable
            onPress={onClear}
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'aisummary.a11yClear')}
            className="px-2 py-1 rounded-full bg-white border border-bg-tertiary active:opacity-70 flex-row items-center"
          >
            <Trash2 size={11} color="#8B95A1" strokeWidth={2.2} />
            <Text className="text-fg-tertiary text-2xs font-bold ml-1">
              {t(lang, 'aisummary.clear')}
            </Text>
          </Pressable>
        </View>

        <View className="px-4 py-3">
          {/* Summary text */}
          {cached.summaryKo ? (
            <Text className="text-fg-primary text-sm leading-6 mb-3">{cached.summaryKo}</Text>
          ) : null}

          {/* Key recommendations */}
          {cached.keyRecs.length > 0 ? (
            <View className="mb-3">
              <View className="flex-row items-center mb-1.5">
                <Check size={12} color="#16A34A" strokeWidth={2.6} />
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1">
                  {t(lang, 'aisummary.keyRecs').replace(
                    '{count}',
                    String(cached.keyRecs.length),
                  )}
                </Text>
              </View>
              {cached.keyRecs.map((rec, i) => {
                const style = CLASS_STYLE[rec.class];
                const classLabel =
                  rec.class === 'unknown'
                    ? t(lang, 'aisummary.classUnknown')
                    : style.label;
                return (
                  <View
                    key={`rec-${i}`}
                    className={`mb-1.5 px-2.5 py-1.5 rounded-lg border ${style.bg}`}
                  >
                    <View className="flex-row items-center mb-0.5">
                      <Text className={`text-2xs font-extrabold ${style.text}`}>
                        {classLabel}
                      </Text>
                    </View>
                    <Text className="text-fg-primary text-xs leading-5">· {rec.text}</Text>
                  </View>
                );
              })}
            </View>
          ) : null}

          {/* Key drugs */}
          {cached.keyDrugs.length > 0 ? (
            <View className="mb-3">
              <View className="flex-row items-center mb-1.5">
                <Pill size={12} color="#0B7285" strokeWidth={2.6} />
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1">
                  {t(lang, 'aisummary.keyDrugs').replace(
                    '{count}',
                    String(cached.keyDrugs.length),
                  )}
                </Text>
              </View>
              <View className="flex-row flex-wrap">
                {cached.keyDrugs.map((d, i) => (
                  <View
                    key={`drug-${i}`}
                    className="mr-1.5 mb-1.5 px-2 py-1 rounded-lg bg-bg-secondary border border-bg-tertiary"
                  >
                    <Text className="text-fg-primary text-2xs font-bold">
                      {d.name}
                      {d.dose ? ` · ${d.dose}` : ''}
                    </Text>
                    {d.note ? (
                      <Text className="text-fg-tertiary text-2xs mt-0.5">{d.note}</Text>
                    ) : null}
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {/* Decision flow */}
          {cached.decisionFlow && cached.decisionFlow.length > 0 ? (
            <View className="mb-3">
              <View className="flex-row items-center mb-1.5">
                <Brain size={12} color="#7C3AED" strokeWidth={2.6} />
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1">
                  {t(lang, 'aisummary.decisionSteps')}
                </Text>
              </View>
              {cached.decisionFlow.map((s, i) => (
                <View key={`step-${i}`} className="flex-row items-start mb-1.5">
                  <View className="w-5 h-5 rounded-full bg-purple-50 border border-purple-200 items-center justify-center mr-2 mt-0.5">
                    <Text className="text-purple-700 text-2xs font-extrabold tabular-nums">
                      {s.step}
                    </Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-fg-primary text-xs font-bold leading-5">
                      {s.condition}
                    </Text>
                    <Text className="text-fg-secondary text-2xs leading-4 mt-0.5">
                      → {s.action}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          ) : null}

          {/* Citations */}
          {cached.citations.length > 0 ? (
            <View className="mb-2">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-1.5">
                {t(lang, 'aisummary.citations')}
              </Text>
              <View className="flex-row flex-wrap">
                {cached.citations.map((c, i) => {
                  // Heading is DATA when present; only the numbered fallback is chrome.
                  const sectionHeading =
                    body.sections?.[c.sectionIdx]?.heading ??
                    t(lang, 'aisummary.sectionFallback').replace(
                      '{num}',
                      String(c.sectionIdx + 1),
                    );
                  return (
                    <Pressable
                      key={`cite-${i}`}
                      onPress={() => onCitationPress?.(c.sectionIdx)}
                      accessibilityRole="link"
                      accessibilityLabel={t(lang, 'aisummary.a11yCitation')
                        .replace('{num}', String(c.sectionIdx + 1))
                        .replace('{heading}', sectionHeading)}
                      className="mr-1.5 mb-1.5 px-2 py-1 rounded-full bg-accent-50 border border-accent-100 flex-row items-center active:opacity-70"
                    >
                      <Text className="text-accent-700 text-2xs font-bold">
                        §{c.sectionIdx + 1} {sectionHeading.slice(0, 18)}
                      </Text>
                      <ChevronRight size={10} color="#0B7285" strokeWidth={2.4} />
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {/* Footer — cost + disclaimer */}
          <View className="mt-1 pt-2 border-t border-bg-tertiary flex-row items-center">
            <Text className="text-fg-tertiary text-2xs flex-1">
              {t(lang, 'aisummary.cost')
                .replace('{cost}', cached.costEstimateKrw.toFixed(2))
                .replace('{model}', cached.modelUsed)}
            </Text>
          </View>
          <Text className="text-fg-tertiary text-2xs leading-4 mt-1">
            {t(lang, 'aisummary.disclaimer')}
          </Text>
        </View>
      </View>
    );
  }

  // ────────────────────────────────────────────────────────────
  // Error (no cached summary, last attempt failed)
  // ────────────────────────────────────────────────────────────
  if (error) {
    return (
      <View className="bg-rose-50 border border-rose-200 rounded-2xl p-4 mb-4">
        <View className="flex-row items-start">
          <X size={14} color="#DC2626" strokeWidth={2.4} />
          <View className="flex-1 ml-2">
            <Text className="text-rose-700 text-2xs font-extrabold tracking-widest uppercase">
              {t(lang, 'aisummary.errorTitle')}
            </Text>
            <Text className="text-fg-primary text-xs mt-1.5 leading-5">{error}</Text>
            <Pressable
              onPress={onGenerate}
              accessibilityRole="button"
              className="self-start mt-3 px-3 py-1.5 rounded-full bg-white border border-rose-200 active:opacity-70 flex-row items-center"
            >
              <RefreshCw size={11} color="#DC2626" strokeWidth={2.2} />
              <Text className="text-rose-700 text-2xs font-bold ml-1">
                {t(lang, 'aisummary.retry')}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  // ────────────────────────────────────────────────────────────
  // Idle — no cached summary yet.
  // ────────────────────────────────────────────────────────────
  return (
    <View className="bg-white border border-bg-tertiary rounded-2xl p-4 mb-4">
      <View className="flex-row items-start mb-2">
        <View className="w-8 h-8 rounded-full bg-accent-50 items-center justify-center mr-2.5 mt-0.5">
          <Sparkles size={14} color="#0B7285" strokeWidth={2.4} />
        </View>
        <View className="flex-1">
          <Text className="text-fg-primary text-sm font-extrabold">
            {t(lang, 'aisummary.idleTitle')}
          </Text>
          <Text className="text-fg-secondary text-2xs leading-4 mt-0.5">
            {t(lang, 'aisummary.idleBody')}
          </Text>
        </View>
      </View>
      <Pressable
        onPress={onGenerate}
        accessibilityRole="button"
        accessibilityLabel={t(lang, 'aisummary.a11yIdleCta')}
        className="bg-accent-500 active:bg-accent-600 rounded-xl py-2.5 items-center"
      >
        <Text className="text-white text-sm font-extrabold">
          {t(lang, 'aisummary.idleCta')}
        </Text>
      </Pressable>
      <Text className="text-fg-tertiary text-2xs mt-2 leading-4">
        {t(lang, 'aisummary.idleCost')}
      </Text>
    </View>
  );
}
