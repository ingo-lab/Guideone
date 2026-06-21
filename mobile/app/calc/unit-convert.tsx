/**
 * UC01 — 임상 단위 변환기 (Clinical Unit Converter) 화면.
 *
 * 국제 문헌·가이드라인의 SI 단위(mmol/L)와 국내 임상의 관용 단위(mg/dL)를
 * 즉시 양방향 환산. 항목을 고르고 한쪽 칸에 값을 입력하면 반대 칸이 실시간
 * 으로 갱신된다.
 *
 * 경계(SaMD 비접촉):
 *   - 순수 수학 환산만. 정상/높음/낮음 같은 임상 해석 절대 X.
 *   - F250 명사형 라벨: "항목 / 변환 / 결과 / 기준 단위 / 참고 범위".
 *   - 참고 범위(선택)는 기존 labValues 데이터를 그대로 재사용한 *수동적 정보*
 *     이며, 변환 결과와 분리해 회색 작은 글씨로만 표시한다.
 *   - PHI 0: 항목 선택 + 숫자 한 개. 환자 식별자 없음.
 *
 * 루프 안전:
 *   - 모든 store 셀렉터는 primitive / 안정 메서드.
 *   - 텍스트 입력은 controlled state, 환산은 useMemo 파생(쓰기 루프 없음).
 */

import { Stack } from 'expo-router';
import { ArrowLeftRight, ChevronLeft, Copy, FlaskConical } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, Share, Text, TextInput, View } from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LAB_VALUES } from '@/data/labValues';
import { categoryForCode } from '@/features/logbook/categoryForCode';
import {
  convertList,
  formatBulkOutput,
  type BulkConvertRow,
} from '@/features/unitConvert/bulk';
import {
  convert,
  convertVital,
  listAnalytes,
  listVitals,
  type AnalyteConversion,
  type ConvertDirection,
  type VitalConversion,
} from '@/features/unitConvert/converters';
import { t } from '@/i18n/strings';
import { useSafeBack } from '@/lib/useSafeBack';
import { useLogbookStore } from '@/stores/logbook';
import { useRecentCalcsStore } from '@/stores/recentCalcs';
import { useSettingsStore, type Lang } from '@/stores/settings';
import { ICON_HIT_SLOP } from '@/theme/spacing';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// 자동 수련 로그북 / 최근 사용에 기록할 도구 code (PHI 없음).
const TOOL_CODE = 'unit_convert';

/**
 * 변환기 key → labValues.ts id 매핑(깨끗하게 대응되는 항목만).
 * 참고 범위는 *관용 단위* 기준이므로, 변환기의 관용 단위와 일치할 때만 노출.
 */
const ANALYTE_TO_LAB_ID: Readonly<Record<string, string>> = {
  glucose: 'lab-glucose',
  creatinine: 'lab-cr',
  bun: 'lab-bun',
  calcium: 'lab-ca',
  bilirubin: 'lab-tbil',
  albumin: 'lab-albumin',
  hemoglobin: 'lab-hb',
};

/** 입력 정리: 숫자·소수점·음수만 허용. */
function sanitizeNumeric(text: string): string {
  const cleaned = text.replace(/[^0-9.-]/g, '');
  const sign = cleaned.startsWith('-') ? '-' : '';
  const body = cleaned.replace(/-/g, '');
  const firstDot = body.indexOf('.');
  const normalized =
    firstDot === -1
      ? body
      : body.slice(0, firstDot + 1) + body.slice(firstDot + 1).replace(/\./g, '');
  return sign + normalized;
}

/** 표시 문자열로 안전 변환(null/유효하지 않으면 빈 문자열). */
function toDisplay(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '';
  return String(value);
}

type Mode = 'lab' | 'vital';

export default function UnitConvertScreen() {
  const onBack = useSafeBack();
  const lang = useSettingsStore((s) => s.lang);

  const recordRecent = useRecentCalcsStore((s) => s.record);
  const recordLog = useLogbookStore((s) => s.record);

  const analytes = useMemo(() => listAnalytes(), []);
  const vitals = useMemo(() => listVitals(), []);

  const [mode, setMode] = useState<Mode>('lab');
  const [analyteKey, setAnalyteKey] = useState<string>(analytes[0]?.key ?? '');
  const [vitalKey, setVitalKey] = useState<string>(vitals[0]?.key ?? '');

  // 양방향: 마지막으로 편집한 쪽을 source 로 두고 반대쪽을 파생.
  const [leftText, setLeftText] = useState('');
  const [rightText, setRightText] = useState('');
  const [edited, setEdited] = useState<'left' | 'right' | null>(null);

  // 여러 값(bulk) 모드: 검사 모드에서만. 단일 / 여러 값 전환 + 입력 텍스트 + 방향.
  const [inputMode, setInputMode] = useState<'single' | 'bulk'>('single');
  const [bulkText, setBulkText] = useState('');
  const [bulkDirection, setBulkDirection] = useState<ConvertDirection>('toSi');

  const selectedAnalyte: AnalyteConversion | null = useMemo(
    () => analytes.find((a) => a.key === analyteKey) ?? null,
    [analytes, analyteKey],
  );
  const selectedVital: VitalConversion | null = useMemo(
    () => vitals.find((v) => v.key === vitalKey) ?? null,
    [vitals, vitalKey],
  );

  // 도구를 실제로 "사용" — 첫 유효 입력 시 1회 기록(passive, PHI 없음).
  const recordOpenOnce = useCallback(() => {
    recordRecent(TOOL_CODE);
    recordLog(TOOL_CODE, categoryForCode(TOOL_CODE));
  }, [recordRecent, recordLog]);

  // 여러 값(bulk) 파생 결과 — 순수 convertList. 쓰기 루프 없는 useMemo 파생.
  const bulkRows: BulkConvertRow[] = useMemo(
    () => convertList(analyteKey, bulkText, bulkDirection),
    [analyteKey, bulkText, bulkDirection],
  );
  // 단위 라벨(입력=출발, 출력=도착) — bulk 방향 기준.
  const bulkInUnit =
    bulkDirection === 'toSi'
      ? selectedAnalyte?.conventionalUnit ?? ''
      : selectedAnalyte?.siUnit ?? '';
  const bulkOutUnit =
    bulkDirection === 'toSi'
      ? selectedAnalyte?.siUnit ?? ''
      : selectedAnalyte?.conventionalUnit ?? '';
  const bulkValidCount = useMemo(
    () => bulkRows.filter((r) => r.output !== null).length,
    [bulkRows],
  );

  // 라벨(좌 = 관용/A, 우 = SI/B).
  const leftUnit =
    mode === 'lab' ? selectedAnalyte?.conventionalUnit ?? '' : selectedVital?.unitA ?? '';
  const rightUnit = mode === 'lab' ? selectedAnalyte?.siUnit ?? '' : selectedVital?.unitB ?? '';

  // 파생 표시값: 편집한 쪽 텍스트는 그대로, 반대쪽은 환산 결과.
  const { leftValue, rightValue } = useMemo(() => {
    const key = mode === 'lab' ? analyteKey : vitalKey;
    const doConvert = (value: number, dir: 'forward' | 'backward'): number | null => {
      if (mode === 'lab') {
        return convert(key, value, dir === 'forward' ? 'toSi' : 'toConventional');
      }
      return convertVital(key, value, dir === 'forward' ? 'toB' : 'toA');
    };

    if (edited === 'left') {
      const n = parseFloat(leftText);
      const out = leftText.trim() === '' ? '' : toDisplay(doConvert(n, 'forward'));
      return { leftValue: leftText, rightValue: out };
    }
    if (edited === 'right') {
      const n = parseFloat(rightText);
      const out = rightText.trim() === '' ? '' : toDisplay(doConvert(n, 'backward'));
      return { leftValue: out, rightValue: rightText };
    }
    return { leftValue: leftText, rightValue: rightText };
  }, [mode, analyteKey, vitalKey, edited, leftText, rightText]);

  const onChangeLeft = useCallback(
    (t: string) => {
      const s = sanitizeNumeric(t);
      setEdited('left');
      setLeftText(s);
      if (s.trim() !== '' && s !== '-' && s !== '.') recordOpenOnce();
    },
    [recordOpenOnce],
  );
  const onChangeRight = useCallback(
    (t: string) => {
      const s = sanitizeNumeric(t);
      setEdited('right');
      setRightText(s);
      if (s.trim() !== '' && s !== '-' && s !== '.') recordOpenOnce();
    },
    [recordOpenOnce],
  );

  // 여러 값 입력 변경 — sanitize 없이 원문 유지(구분자·잘못된 토큰 표시 위해).
  // 파싱·환산은 useMemo 파생(쓰기 루프 없음). 첫 유효 토큰 시 1회 기록.
  const onChangeBulk = useCallback(
    (t: string) => {
      setBulkText(t);
      if (t.trim() !== '') recordOpenOnce();
    },
    [recordOpenOnce],
  );

  // 결과 복사/공유 — 포맷된 텍스트만(숫자 환산). PHI·본문 없음.
  const onCopyBulk = useCallback(async () => {
    const text = formatBulkOutput(analyteKey, bulkRows, bulkDirection);
    if (text.trim() === '') return;
    try {
      await Share.share({ message: text });
    } catch {
      // 사용자 취소 / 미지원 — 조용히 무시(파괴적 동작 아님).
    }
  }, [analyteKey, bulkRows, bulkDirection]);

  // 항목/모드 전환 시 입력 초기화(이전 값이 다른 단위로 남지 않도록).
  const selectAnalyte = useCallback((key: string) => {
    setAnalyteKey(key);
    setLeftText('');
    setRightText('');
    setEdited(null);
    setBulkText('');
  }, []);
  const selectVital = useCallback((key: string) => {
    setVitalKey(key);
    setLeftText('');
    setRightText('');
    setEdited(null);
  }, []);
  const switchMode = useCallback((next: Mode) => {
    setMode(next);
    setLeftText('');
    setRightText('');
    setEdited(null);
    setBulkText('');
    // 생체 모드에는 bulk 미지원 → 단일로 복귀.
    if (next === 'vital') setInputMode('single');
  }, []);
  const switchInputMode = useCallback((next: 'single' | 'bulk') => {
    setInputMode(next);
    setBulkText('');
  }, []);

  // 참고 범위(선택, 수동적 정보) — labValues 재사용. lab 모드 + 매핑 존재 시만.
  const refRangeText = useMemo(() => {
    if (mode !== 'lab' || !selectedAnalyte) return null;
    const labId = ANALYTE_TO_LAB_ID[selectedAnalyte.key];
    if (!labId) return null;
    const lab = LAB_VALUES.find((l) => l.id === labId);
    return lab?.refRange.text ?? null;
  }, [mode, selectedAnalyte]);

  // 칩 라벨: 분석물/생체 이름을 언어별로 선택(nameEn / nameKo). 새 STRINGS 키 없음.
  const chips =
    mode === 'lab'
      ? analytes.map((a) => ({ key: a.key, name: lang === 'en' ? a.nameEn : a.nameKo }))
      : vitals.map((v) => ({ key: v.key, name: lang === 'en' ? v.nameEn : v.nameKo }));
  const activeKey = mode === 'lab' ? analyteKey : vitalKey;
  const onSelectChip = mode === 'lab' ? selectAnalyte : selectVital;
  // 활성 항목 부제 — 영문/약어 표시명(언어 무관, 항상 nameEn 사용).
  const titleNameEn =
    mode === 'lab' ? selectedAnalyte?.nameEn ?? '' : selectedVital?.nameEn ?? '';

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
        {/* Header */}
        <View className="flex-row items-center px-2 pt-1 pb-2">
          <Pressable
            onPress={onBack}
            hitSlop={ICON_HIT_SLOP}
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'common.back')}
            className="p-3 active:opacity-60"
          >
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold ml-1">
            {t(lang, 'unitconv.headerTitle')}
          </Text>
        </View>

        <ScrollView
          contentContainerClassName="pb-44"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Title block */}
          <View className="px-5 pt-1 pb-2">
            <View className="flex-row items-center mb-2">
              <FlaskConical size={12} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                {t(lang, 'unitconv.eyebrow')}
              </Text>
            </View>
            <Text className="text-fg-primary dark:text-fg-d-primary text-2xl font-extrabold tracking-tight leading-8">
              {t(lang, 'unitconv.title')}
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-1.5 leading-5">
              {t(lang, 'unitconv.subtitle')}
            </Text>
          </View>

          {/* Mode toggle: 검사 / 생체 */}
          <View className="px-5 mt-3">
            <View className="flex-row bg-bg-secondary dark:bg-bg-d-secondary rounded-full p-1">
              {(
                [
                  { key: 'lab' as const, label: t(lang, 'unitconv.modeLab') },
                  { key: 'vital' as const, label: t(lang, 'unitconv.modeVital') },
                ]
              ).map((opt) => {
                const active = mode === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => switchMode(opt.key)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={opt.label}
                    className={`flex-1 py-2.5 rounded-full items-center ${
                      active ? 'bg-white dark:bg-bg-d-tertiary shadow-sm' : 'active:opacity-70'
                    }`}
                  >
                    <Text
                      className={`text-sm font-bold ${
                        active
                          ? 'text-fg-primary dark:text-fg-d-primary'
                          : 'text-fg-tertiary dark:text-fg-d-tertiary'
                      }`}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Analyte / Vital picker */}
          <View className="mt-5 px-5">
            <View className="mb-3">
              <Eyebrow color="#0F7575">{t(lang, 'unitconv.section.analyte')}</Eyebrow>
            </View>
            <View className="flex-row flex-wrap gap-2">
              {chips.map((chip) => {
                const active = activeKey === chip.key;
                return (
                  <Pressable
                    key={chip.key}
                    onPress={() => onSelectChip(chip.key)}
                    hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={chip.name}
                    className={`px-3.5 py-2 rounded-full border ${
                      active
                        ? 'bg-fg-primary border-fg-primary dark:bg-fg-d-primary dark:border-fg-d-primary'
                        : 'bg-white border-bg-tertiary dark:bg-bg-d-secondary dark:border-bg-d-tertiary active:bg-bg-secondary'
                    }`}
                  >
                    <Text
                      className={`text-sm font-bold ${
                        active
                          ? 'text-white dark:text-bg-d-primary'
                          : 'text-fg-secondary dark:text-fg-d-secondary'
                      }`}
                    >
                      {chip.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* 단일 / 여러 값 toggle — 검사 모드에서만 (생체는 단일만) */}
          {mode === 'lab' ? (
            <View className="px-5 mt-5">
              <View className="flex-row bg-bg-secondary dark:bg-bg-d-secondary rounded-full p-1">
                {(
                  [
                    { key: 'single' as const, label: t(lang, 'unitconv.inputSingle') },
                    { key: 'bulk' as const, label: t(lang, 'unitconv.inputBulk') },
                  ]
                ).map((opt) => {
                  const active = inputMode === opt.key;
                  return (
                    <Pressable
                      key={opt.key}
                      onPress={() => switchInputMode(opt.key)}
                      accessibilityRole="tab"
                      accessibilityState={{ selected: active }}
                      accessibilityLabel={opt.label}
                      className={`flex-1 py-2.5 rounded-full items-center ${
                        active ? 'bg-white dark:bg-bg-d-tertiary shadow-sm' : 'active:opacity-70'
                      }`}
                    >
                      <Text
                        className={`text-sm font-bold ${
                          active
                            ? 'text-fg-primary dark:text-fg-d-primary'
                            : 'text-fg-tertiary dark:text-fg-d-tertiary'
                        }`}
                      >
                        {opt.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {/* Bidirectional converter — 단일 (생체 모드는 항상 이쪽) */}
          {mode === 'vital' || inputMode === 'single' ? (
          <View className="mt-6 px-5">
            <View className="mb-3">
              <Eyebrow color="#0F7575">{t(lang, 'unitconv.section.convert')}</Eyebrow>
            </View>
            <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-3xl px-5 py-5 shadow-sm">
              {/* Left (관용 / A) */}
              <ConvertField
                labelUnit={leftUnit}
                value={leftValue}
                onChange={onChangeLeft}
                accessibilityLabel={t(lang, 'unitconv.fieldInputA11y').replace('{unit}', leftUnit)}
              />

              {/* Swap indicator */}
              <View className="flex-row items-center my-3">
                <View className="flex-1 h-px bg-bg-tertiary dark:bg-bg-d-tertiary" />
                <View className="mx-3 w-8 h-8 rounded-full bg-brand-50 dark:bg-bg-d-tertiary items-center justify-center">
                  <ArrowLeftRight size={15} color="#0F7575" strokeWidth={2.4} />
                </View>
                <View className="flex-1 h-px bg-bg-tertiary dark:bg-bg-d-tertiary" />
              </View>

              {/* Right (SI / B) */}
              <ConvertField
                labelUnit={rightUnit}
                value={rightValue}
                onChange={onChangeRight}
                accessibilityLabel={t(lang, 'unitconv.fieldInputA11y').replace('{unit}', rightUnit)}
              />
            </View>

            {/* Passive reference-range line (informational only) */}
            {refRangeText ? (
              <View className="mt-3 bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl px-4 py-3">
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold mb-0.5">
                  {t(lang, 'unitconv.refRangeLabel')}
                </Text>
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs leading-5">
                  {refRangeText}
                </Text>
              </View>
            ) : null}

            {/* Active item subtitle */}
            {titleNameEn ? (
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-3 text-center">
                {titleNameEn} · {leftUnit} ↔ {rightUnit}
              </Text>
            ) : null}
          </View>
          ) : null}

          {/* Bulk converter — 검사 모드 + 여러 값 */}
          {mode === 'lab' && inputMode === 'bulk' ? (
            <View className="mt-6 px-5">
              <View className="mb-3 flex-row items-center justify-between">
                <Eyebrow color="#0F7575">{t(lang, 'unitconv.section.bulk')}</Eyebrow>
                {/* 방향 토글 (관용 → SI / SI → 관용) */}
                <View className="flex-row bg-bg-secondary dark:bg-bg-d-secondary rounded-full p-0.5">
                  {(
                    [
                      {
                        // 방향 라벨은 단위 기호만(언어 무관).
                        key: 'toSi' as const,
                        label: `${selectedAnalyte?.conventionalUnit ?? ''} → ${selectedAnalyte?.siUnit ?? ''}`,
                      },
                      {
                        key: 'toConventional' as const,
                        label: `${selectedAnalyte?.siUnit ?? ''} → ${selectedAnalyte?.conventionalUnit ?? ''}`,
                      },
                    ]
                  ).map((opt) => {
                    const active = bulkDirection === opt.key;
                    return (
                      <Pressable
                        key={opt.key}
                        onPress={() => setBulkDirection(opt.key)}
                        hitSlop={{ top: 9, bottom: 9, left: 0, right: 0 }}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: active }}
                        accessibilityLabel={opt.label}
                        className={`px-3 py-1.5 rounded-full ${
                          active ? 'bg-white dark:bg-bg-d-tertiary shadow-sm' : 'active:opacity-70'
                        }`}
                      >
                        <Text
                          className={`text-2xs font-bold tabular-nums ${
                            active
                              ? 'text-fg-primary dark:text-fg-d-primary'
                              : 'text-fg-tertiary dark:text-fg-d-tertiary'
                          }`}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* 여러 값 입력 (multiline) */}
              <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-3xl px-5 py-4 shadow-sm">
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold mb-2">
                  {t(lang, 'unitconv.bulkInputLabel').replace('{unit}', bulkInUnit)}
                </Text>
                <TextInput
                  value={bulkText}
                  onChangeText={onChangeBulk}
                  placeholder={t(lang, 'unitconv.bulkPlaceholder')}
                  placeholderTextColor={fg.tertiary}
                  multiline
                  textAlignVertical="top"
                  keyboardType="numbers-and-punctuation"
                  className="text-fg-primary dark:text-fg-d-primary text-base font-semibold tabular-nums min-h-[88px] leading-6"
                  accessibilityLabel={t(lang, 'unitconv.bulkInputA11y')}
                />
              </View>

              {/* 결과 목록 */}
              {bulkRows.length > 0 ? (
                <View className="mt-3 bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl px-4 py-3">
                  <View className="flex-row items-center justify-between mb-2">
                    <Text
                      className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold"
                      accessibilityLiveRegion="polite"
                      accessibilityLabel={t(lang, 'unitconv.bulkResultA11y')
                        .replace('{valid}', String(bulkValidCount))
                        .replace('{total}', String(bulkRows.length))}
                    >
                      {t(lang, 'unitconv.bulkResultLabel')
                        .replace('{valid}', String(bulkValidCount))
                        .replace('{total}', String(bulkRows.length))}
                    </Text>
                    <Pressable
                      onPress={onCopyBulk}
                      hitSlop={ICON_HIT_SLOP}
                      accessibilityRole="button"
                      accessibilityLabel={t(lang, 'unitconv.copyA11y')}
                      className="flex-row items-center px-2.5 py-1 rounded-full bg-brand-50 dark:bg-bg-d-tertiary active:opacity-70"
                    >
                      <Copy size={12} color="#0F7575" strokeWidth={2.4} />
                      <Text className="text-brand-700 text-2xs font-bold ml-1">{t(lang, 'unitconv.copy')}</Text>
                    </Pressable>
                  </View>
                  {bulkRows.map((row, idx) => (
                    <BulkResultRow
                      key={`${idx}-${row.raw}`}
                      row={row}
                      inUnit={bulkInUnit}
                      outUnit={bulkOutUnit}
                      lang={lang}
                    />
                  ))}
                </View>
              ) : null}

              {/* Active item subtitle */}
              {titleNameEn ? (
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-3 text-center">
                  {titleNameEn} · {bulkInUnit} → {bulkOutUnit}
                </Text>
              ) : null}
            </View>
          ) : null}

          {/* Disclaimer / boundary note */}
          <View className="mt-6 mx-5 bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl p-4">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs leading-5">
              {t(lang, 'unitconv.disclaimer')}
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* F120: sticky disclaimer footer */}
      <DisclaimerFooter lang={lang} />
    </View>
  );
}

/** 단일 단위 입력/표시 필드(양방향 중 한쪽). */
function ConvertField({
  labelUnit,
  value,
  onChange,
  accessibilityLabel,
}: {
  labelUnit: string;
  value: string;
  onChange: (t: string) => void;
  accessibilityLabel: string;
}) {
  return (
    <View accessibilityLiveRegion="polite">
      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold mb-1.5">
        {labelUnit}
      </Text>
      <View className="flex-row items-baseline">
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder="0"
          placeholderTextColor={fg.tertiary}
          keyboardType="numbers-and-punctuation"
          inputMode="decimal"
          className="flex-1 text-fg-primary dark:text-fg-d-primary text-3xl font-extrabold tabular-nums py-1"
          accessibilityLabel={accessibilityLabel}
        />
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-base ml-2">
          {labelUnit}
        </Text>
      </View>
    </View>
  );
}

/** 여러 값 결과 1행 — "입력값 [단위] → 출력값 [단위]". 잘못된 행은 "확인 필요". */
function BulkResultRow({
  row,
  inUnit,
  outUnit,
  lang,
}: {
  row: BulkConvertRow;
  inUnit: string;
  outUnit: string;
  lang: Lang;
}) {
  const invalid = row.input === null || row.output === null;
  const inLabel = row.input === null ? row.raw : `${row.input} ${inUnit}`;
  const a11yLabel = invalid
    ? t(lang, 'unitconv.rowCheckNeededA11y').replace('{raw}', row.raw)
    : t(lang, 'unitconv.rowResultA11y')
        .replace('{input}', String(row.input))
        .replace('{inUnit}', inUnit)
        .replace('{output}', String(row.output))
        .replace('{outUnit}', outUnit);
  return (
    <View
      className="flex-row items-center justify-between py-1.5 border-t border-bg-tertiary dark:border-bg-d-tertiary"
      accessibilityLabel={a11yLabel}
    >
      <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm font-semibold tabular-nums">
        {inLabel}
      </Text>
      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mx-2">→</Text>
      {invalid ? (
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm font-semibold">
          {t(lang, 'unitconv.rowCheckNeeded')}
        </Text>
      ) : (
        <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-extrabold tabular-nums">
          {row.output} {outUnit}
        </Text>
      )}
    </View>
  );
}
