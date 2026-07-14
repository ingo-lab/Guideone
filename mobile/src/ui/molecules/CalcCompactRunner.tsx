/**
 * CalcCompactRunner — inline calc UI inside the note editor flow.
 *
 * Client component (stateful inputs + live compute).
 *
 * Props:
 *  calcCode  — registry key
 *  onResult  — called when user taps "메모에 삽입"
 *  onCancel  — called when user taps "취소"
 */

import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { getCalc } from '@/features/calc/registry';
import type { CalcInputs, CalcResult, Severity } from '@/features/calc/types';
import { useShiftState } from '@/hooks/useShiftState';
import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';
import { ReasoningGate } from '@/ui/molecules/ReasoningGate';

export interface CalcInsertPayload {
  code: string;
  nameKo: string;
  inputs: Record<string, string | number>;
  formatted: string;
  unit: string;
  tierLabelKo?: string;
  tierSubtitle?: string;
}

interface Props {
  calcCode: string;
  onResult: (payload: CalcInsertPayload) => void;
  onCancel: () => void;
}

const SEVERITY_DOT: Record<Severity, string> = {
  low: 'bg-info',
  normal: 'bg-rec-classI',
  medium: 'bg-warning',
  high: 'bg-rec-classIII',
};

const SEVERITY_TEXT: Record<Severity, string> = {
  low: 'text-info',
  normal: 'text-rec-classI',
  medium: 'text-warning',
  high: 'text-rec-classIII',
};

export function CalcCompactRunner({ calcCode, onResult, onCancel }: Props) {
  const lang = useSettingsStore((s) => s.lang);
  // RG01 — "추론 먼저" 게이트: 학습 모드 opt-in + 근무 상태(당직/근무 중 자동 우회).
  const reasoningLearningMode = useSettingsStore((s) => s.reasoningLearningMode);
  const shiftState = useShiftState().glance.state;
  const def = getCalc(calcCode);

  const initialInputs = useMemo<CalcInputs>(() => {
    if (!def) return {};
    const s: CalcInputs = {};
    for (const input of def.inputs) {
      if (input.kind === 'choice') {
        s[input.key] = input.defaultValue ?? input.options[0]?.value ?? '';
      } else {
        s[input.key] = '';
      }
    }
    return s;
  }, [def]);

  const [inputs, setInputs] = useState<CalcInputs>(initialInputs);

  const result: CalcResult | null = useMemo(() => {
    if (!def) return null;
    try {
      return def.compute(inputs);
    } catch {
      return null;
    }
  }, [def, inputs]);

  if (!def) {
    return (
      <View className="px-4 py-6 items-center">
        <Text className="text-fg-tertiary text-sm">{t(lang, 'calccompact.notFound')}</Text>
        <Pressable onPress={onCancel} className="mt-3 px-4 py-2 bg-bg-secondary rounded-full">
          <Text className="text-fg-secondary text-sm font-bold">{t(lang, 'calccompact.close')}</Text>
        </Pressable>
      </View>
    );
  }

  function setInput(key: string, value: string | number) {
    setInputs((prev) => ({ ...prev, [key]: value }));
  }

  function handleInsert() {
    if (!result || !def) return;
    onResult({
      code: def.code,
      nameKo: def.nameKo,
      inputs,
      formatted: result.formatted,
      unit: result.unit,
      tierLabelKo: result.tierLabelKo,
      tierSubtitle: result.tierSubtitle,
    });
  }

  const dotClass = result?.tierSeverity ? SEVERITY_DOT[result.tierSeverity] : 'bg-fg-tertiary';
  const textClass = result?.tierSeverity ? SEVERITY_TEXT[result.tierSeverity] : 'text-fg-tertiary';

  return (
    <View>
      {/* Calc title */}
      <View className="px-4 pt-4 pb-2 border-b border-bg-tertiary">
        <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase">
          {def.categoryKo}
        </Text>
        <Text className="text-fg-primary text-base font-extrabold mt-0.5">{def.nameKo}</Text>
        <View className="bg-bg-secondary self-start px-2 py-1 rounded-md mt-1.5">
          <Text className="text-fg-primary text-2xs font-mono">{def.formulaKo}</Text>
        </View>
      </View>

      {/* Inputs */}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        style={{ maxHeight: 280 }}
      >
        <View className="px-4 pt-3">
          {def.inputs.map((input, i) => {
            const isLast = i === def.inputs.length - 1;
            if (input.kind === 'number') {
              const val = String(inputs[input.key] ?? '');
              return (
                <View
                  key={input.key}
                  className={`py-2.5 ${!isLast ? 'border-b border-bg-tertiary' : ''}`}
                >
                  <Text className="text-fg-tertiary text-2xs font-bold mb-1">
                    {input.labelKo}
                    {typeof input.min === 'number' && typeof input.max === 'number'
                      ? ` (${input.min}–${input.max})`
                      : ''}
                  </Text>
                  <View className="flex-row items-center bg-bg-secondary rounded-xl px-3 py-2">
                    <TextInput
                      value={val}
                      onChangeText={(t) => setInput(input.key, t.replace(/[^0-9.]/g, ''))}
                      placeholder={input.example ?? '0'}
                      placeholderTextColor="#8B95A1"
                      keyboardType="decimal-pad"
                      inputMode="decimal"
                      accessibilityLabel={t(lang, 'calccompact.a11y.numberInput').replace('{label}', input.labelKo)}
                      className="flex-1 text-fg-primary text-lg font-extrabold tabular-nums"
                    />
                    <Text className="text-fg-tertiary text-sm ml-2">{input.unit}</Text>
                  </View>
                </View>
              );
            }
            // choice input
            const current = String(inputs[input.key] ?? input.defaultValue ?? '');
            return (
              <View
                key={input.key}
                className={`py-2.5 ${!isLast ? 'border-b border-bg-tertiary' : ''}`}
              >
                <Text className="text-fg-tertiary text-2xs font-bold mb-2">{input.labelKo}</Text>
                <View className="flex-row flex-wrap gap-2">
                  {input.options.map((opt) => {
                    const active = current === opt.value;
                    return (
                      <Pressable
                        key={opt.value}
                        onPress={() => setInput(input.key, opt.value)}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: active }}
                        accessibilityLabel={opt.labelKo}
                        className={`px-3 py-1.5 rounded-full border ${
                          active
                            ? 'bg-fg-primary border-fg-primary'
                            : 'bg-white border-bg-tertiary active:bg-bg-secondary'
                        }`}
                      >
                        <Text
                          className={`text-xs font-bold ${active ? 'text-white' : 'text-fg-secondary'}`}
                        >
                          {opt.labelKo}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </View>

        {/* Live result strip — RG01: 학습 모드 + 오프/학습 문맥이면 예측 먼저 커밋 후 공개.
            당직/근무 중 또는 학습 모드 off → 즉시 공개(pass-through, 회귀 0). */}
        <View className="mx-4 mt-3 mb-1">
        <ReasoningGate
          glanceState={shiftState}
          learningMode={reasoningLearningMode}
          prompt="결과 전에, 예상 점수·위험도를 먼저 떠올려 보세요"
        >
        <View className="bg-bg-secondary rounded-2xl px-4 py-3">
          {result ? (
            <>
              {result.tierLabelKo ? (
                <View className="flex-row items-center mb-1">
                  <View className={`w-1.5 h-1.5 rounded-full ${dotClass} mr-1.5`} />
                  <Text className={`${textClass} text-2xs font-extrabold tracking-widest uppercase`}>
                    {result.tierLabelKo}
                  </Text>
                </View>
              ) : (
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-1">
                  {t(lang, 'calccompact.result')}
                </Text>
              )}
              <View className="flex-row items-baseline">
                <Text className="text-fg-primary text-3xl font-extrabold tabular-nums">
                  {result.formatted}
                </Text>
                <Text className="text-fg-secondary text-sm ml-1.5">{result.unit}</Text>
              </View>
              {result.tierSubtitle ? (
                <Text className="text-fg-tertiary text-xs mt-1">{result.tierSubtitle}</Text>
              ) : null}
            </>
          ) : (
            <Text className="text-fg-tertiary text-sm">{t(lang, 'calccompact.emptyHint')}</Text>
          )}
        </View>
        </ReasoningGate>
        </View>
      </ScrollView>

      {/* Action buttons */}
      <View className="flex-row gap-2 px-4 pt-3 pb-4 border-t border-bg-tertiary mt-2">
        <Pressable
          onPress={onCancel}
          className="flex-1 py-3 rounded-2xl bg-bg-secondary active:opacity-70 items-center"
          accessibilityRole="button"
          accessibilityLabel={t(lang, 'calccompact.cancel')}
        >
          <Text className="text-fg-secondary text-sm font-extrabold">{t(lang, 'calccompact.cancel')}</Text>
        </Pressable>
        <Pressable
          onPress={handleInsert}
          disabled={!result}
          className={`flex-[2] py-3 rounded-2xl items-center ${
            result ? 'bg-accent-500 active:opacity-80' : 'bg-bg-tertiary'
          }`}
          accessibilityRole="button"
          accessibilityLabel={t(lang, 'calccompact.insert')}
          accessibilityState={{ disabled: !result }}
        >
          <Text
            className={`text-sm font-extrabold ${result ? 'text-white' : 'text-fg-tertiary'}`}
          >
            {t(lang, 'calccompact.insert')}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
