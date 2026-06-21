/**
 * EBM 연구 통계 계산기 (Study Appraisal Statistics) 화면.
 *
 * 저널클럽·비판적 문헌고찰에서 전공의·연구자가 손으로 계산하는 역학/생물통계
 * 지표를 입력만으로 즉시 계산한다.
 *   - 진단검사 (2×2): TP/FP/FN/TN → 민감도·특이도·PPV·NPV·LR±·정확도
 *   - 치료효과:        CER/EER(%) → ARR·RRR·RR·NNT
 *
 * 경계(SaMD 비접촉):
 *   - 사용자가 입력한 *연구 집계 숫자*로부터의 순수 통계 수학. 특정 환자에 대한
 *     진단/약물/검사/처치를 권고하지 않는다. 연구·교육용.
 *   - 결과는 숫자 + 통계 용어 라벨(민감도/NNT 등)뿐. 명령형 동사 없음.
 *   - PHI 0: 연구 집계 숫자만 입력.
 *
 * 입력 의미론:
 *   - 2×2 칸: 빈도(음이 아닌 정수).
 *   - CER/EER: 백분율(%)로 입력. 화면이 /100 후 순수 모듈(0–1)에 전달.
 *
 * 루프 안전:
 *   - 모든 store 셀렉터는 안정 메서드. 결과는 useMemo 파생(쓰기 루프 없음).
 */

import { Stack } from 'expo-router';
import { ChevronLeft, Sigma } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  diagnostic2x2,
  treatmentEffect,
  type ConfidenceInterval,
  type Diagnostic2x2Result,
  type TreatmentEffectResult,
} from '@/features/ebmStats/calculators';
import { categoryForCode } from '@/features/logbook/categoryForCode';
import { t } from '@/i18n/strings';
import { useSafeBack } from '@/lib/useSafeBack';
import { useLogbookStore } from '@/stores/logbook';
import { useRecentCalcsStore } from '@/stores/recentCalcs';
import { useSettingsStore, type Lang } from '@/stores/settings';
import { ICON_HIT_SLOP } from '@/theme/spacing';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// 자동 수련 로그북 / 최근 사용에 기록할 도구 code (PHI 없음).
const TOOL_CODE = 'ebm_stats';

type Mode = 'diagnostic' | 'treatment';

/** 빈 문자열 / 무효이면 null, 아니면 parse 한 number. */
function parseNum(text: string): number | null {
  const t = text.trim();
  if (t === '' || t === '-' || t === '.') return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

/** 비율(0–1) → 퍼센트 문자열. null 이면 "—". */
function pct(value: number | null, digits = 1): string {
  if (value === null || !Number.isFinite(value)) return '—';
  return `${(value * 100).toFixed(digits)}%`;
}

/** 무차원 비율(우도비·RR) 표시. null 이면 "—". */
function ratio(value: number | null, digits = 2): string {
  if (value === null || !Number.isFinite(value)) return '—';
  return value.toFixed(digits);
}

/** 정수 표시(NNT). null 이면 "—". */
function intOrDash(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '—';
  return String(value);
}

/**
 * 비율(0–1) 신뢰구간 → "95% 신뢰구간 82.4–95.1%" 문자열. null 이면 빈 문자열.
 * F250 명사형: "신뢰구간" 라벨만, 명령형 동사 없음. 라벨은 언어별, 숫자는 무관.
 */
function ciPct(lang: Lang, ci: ConfidenceInterval, digits = 1): string {
  if (ci === null) return '';
  const [lo, hi] = ci;
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return '';
  return t(lang, 'ebm.ci')
    .replace('{lo}', (lo * 100).toFixed(digits))
    .replace('{hi}', `${(hi * 100).toFixed(digits)}%`);
}

/**
 * 무차원 비율(우도비·RR) 신뢰구간 → "95% 신뢰구간 5.32–15.21" 문자열.
 * null 이면 빈 문자열.
 */
function ciRatio(lang: Lang, ci: ConfidenceInterval, digits = 2): string {
  if (ci === null) return '';
  const [lo, hi] = ci;
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return '';
  return t(lang, 'ebm.ci')
    .replace('{lo}', lo.toFixed(digits))
    .replace('{hi}', hi.toFixed(digits));
}

export default function EbmStatsScreen() {
  const onBack = useSafeBack();
  const lang = useSettingsStore((s) => s.lang);

  const recordRecent = useRecentCalcsStore((s) => s.record);
  const recordLog = useLogbookStore((s) => s.record);

  const [mode, setMode] = useState<Mode>('diagnostic');

  // 2×2 진단검사 입력(문자열 — controlled).
  const [tp, setTp] = useState('');
  const [fp, setFp] = useState('');
  const [fn, setFn] = useState('');
  const [tn, setTn] = useState('');

  // 치료효과 입력(퍼센트 문자열).
  const [cerPct, setCerPct] = useState('');
  const [eerPct, setEerPct] = useState('');

  // 치료효과 — 선택 입력: 집단 크기(둘 다 채우면 RR/ARR 95% 신뢰구간 계산).
  const [nControl, setNControl] = useState('');
  const [nExperimental, setNExperimental] = useState('');

  // 도구를 실제로 "사용" — 첫 유효 입력 시 1회 기록(passive, PHI 없음).
  const recordOpenOnce = useCallback(() => {
    recordRecent(TOOL_CODE);
    recordLog(TOOL_CODE, categoryForCode(TOOL_CODE));
  }, [recordRecent, recordLog]);

  const onChangeCell = useCallback(
    (setter: (v: string) => void) => (t: string) => {
      // 빈도 칸: 숫자만(음수·소수 불가 — 빈도는 음이 아닌 정수).
      const cleaned = t.replace(/[^0-9]/g, '');
      setter(cleaned);
      if (cleaned !== '') recordOpenOnce();
    },
    [recordOpenOnce],
  );

  const onChangeRate = useCallback(
    (setter: (v: string) => void) => (t: string) => {
      // 발생률 칸: 숫자·소수점 1개만.
      const cleaned = t.replace(/[^0-9.]/g, '');
      const firstDot = cleaned.indexOf('.');
      const normalized =
        firstDot === -1
          ? cleaned
          : cleaned.slice(0, firstDot + 1) + cleaned.slice(firstDot + 1).replace(/\./g, '');
      setter(normalized);
      if (normalized !== '' && normalized !== '.') recordOpenOnce();
    },
    [recordOpenOnce],
  );

  // 파생 결과: 입력이 모두 유효할 때만 계산. 무효 → null(결과 빈칸).
  const diagResult: Diagnostic2x2Result | null = useMemo(() => {
    const a = parseNum(tp);
    const b = parseNum(fp);
    const c = parseNum(fn);
    const d = parseNum(tn);
    if (a === null || b === null || c === null || d === null) return null;
    return diagnostic2x2({ tp: a, fp: b, fn: c, tn: d });
  }, [tp, fp, fn, tn]);

  const treatResult: TreatmentEffectResult | null = useMemo(() => {
    const c = parseNum(cerPct);
    const e = parseNum(eerPct);
    if (c === null || e === null) return null;
    // 집단 크기는 선택. 둘 다 유효할 때만 전달 → 순수 모듈이 CI 계산.
    // 하나라도 비면 undefined → 점추정치만(기존 동작 그대로, 무회귀).
    const nc = parseNum(nControl);
    const ne = parseNum(nExperimental);
    const hasBoth = nc !== null && ne !== null;
    // 퍼센트 → 비율(0–1). 범위 검증은 순수 모듈이 담당.
    return treatmentEffect({
      cer: c / 100,
      eer: e / 100,
      ...(hasBoth ? { nControl: nc, nExperimental: ne } : {}),
    });
  }, [cerPct, eerPct, nControl, nExperimental]);

  const switchMode = useCallback((next: Mode) => {
    setMode(next);
  }, []);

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
            {t(lang, 'ebm.headerTitle')}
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
              <Sigma size={12} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                {t(lang, 'ebm.eyebrow')}
              </Text>
            </View>
            <Text className="text-fg-primary dark:text-fg-d-primary text-2xl font-extrabold tracking-tight leading-8">
              {t(lang, 'ebm.title')}
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-1.5 leading-5">
              {t(lang, 'ebm.subtitle')}
            </Text>
          </View>

          {/* Mode toggle: 진단검사 / 치료효과 */}
          <View className="px-5 mt-3">
            <View className="flex-row bg-bg-secondary dark:bg-bg-d-secondary rounded-full p-1">
              {(
                [
                  { key: 'diagnostic' as const, label: t(lang, 'ebm.modeDiagnostic') },
                  { key: 'treatment' as const, label: t(lang, 'ebm.modeTreatment') },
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

          {mode === 'diagnostic' ? (
            <DiagnosticPanel
              lang={lang}
              tp={tp}
              fp={fp}
              fn={fn}
              tn={tn}
              onTp={onChangeCell(setTp)}
              onFp={onChangeCell(setFp)}
              onFn={onChangeCell(setFn)}
              onTn={onChangeCell(setTn)}
              result={diagResult}
            />
          ) : (
            <TreatmentPanel
              lang={lang}
              cerPct={cerPct}
              eerPct={eerPct}
              nControl={nControl}
              nExperimental={nExperimental}
              onCer={onChangeRate(setCerPct)}
              onEer={onChangeRate(setEerPct)}
              onNControl={onChangeCell(setNControl)}
              onNExperimental={onChangeCell(setNExperimental)}
              result={treatResult}
            />
          )}

          {/* Boundary note — 연구·교육용 통계 · 환자별 판정 아님 */}
          <View className="mt-6 mx-5 bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl p-4">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs leading-5">
              {t(lang, 'ebm.disclaimer')}
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* F120: sticky disclaimer footer */}
      <DisclaimerFooter lang={lang} />
    </View>
  );
}

// ---------------------------------------------------------------------------
// Diagnostic 2×2 panel
// ---------------------------------------------------------------------------

function DiagnosticPanel({
  lang,
  tp,
  fp,
  fn,
  tn,
  onTp,
  onFp,
  onFn,
  onTn,
  result,
}: {
  lang: Lang;
  tp: string;
  fp: string;
  fn: string;
  tn: string;
  onTp: (t: string) => void;
  onFp: (t: string) => void;
  onFn: (t: string) => void;
  onTn: (t: string) => void;
  result: Diagnostic2x2Result | null;
}) {
  return (
    <>
      {/* 2×2 input grid */}
      <View className="mt-6 px-5">
        <View className="mb-3">
          <Eyebrow color="#0F7575">{t(lang, 'ebm.section.grid')}</Eyebrow>
        </View>
        <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-3xl px-4 py-4 shadow-sm">
          <View className="flex-row gap-3">
            <CellField
              lang={lang}
              label={t(lang, 'ebm.cell.tpLabel')}
              hint={t(lang, 'ebm.cell.tpHint')}
              value={tp}
              onChange={onTp}
            />
            <CellField
              lang={lang}
              label={t(lang, 'ebm.cell.fpLabel')}
              hint={t(lang, 'ebm.cell.fpHint')}
              value={fp}
              onChange={onFp}
            />
          </View>
          <View className="flex-row gap-3 mt-3">
            <CellField
              lang={lang}
              label={t(lang, 'ebm.cell.fnLabel')}
              hint={t(lang, 'ebm.cell.fnHint')}
              value={fn}
              onChange={onFn}
            />
            <CellField
              lang={lang}
              label={t(lang, 'ebm.cell.tnLabel')}
              hint={t(lang, 'ebm.cell.tnHint')}
              value={tn}
              onChange={onTn}
            />
          </View>
        </View>
      </View>

      {/* Results */}
      <View className="mt-6 px-5">
        <View className="mb-3">
          <Eyebrow color="#0F7575">{t(lang, 'ebm.section.testChar')}</Eyebrow>
        </View>
        <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-3xl overflow-hidden shadow-sm">
          <ResultRow
            lang={lang}
            labelKo={t(lang, 'ebm.row.sensitivity')}
            abbr="Sensitivity"
            value={pct(result?.sensitivity ?? null)}
            ci={ciPct(lang, result?.sensitivityCi ?? null)}
          />
          <ResultRow
            lang={lang}
            labelKo={t(lang, 'ebm.row.specificity')}
            abbr="Specificity"
            value={pct(result?.specificity ?? null)}
            ci={ciPct(lang, result?.specificityCi ?? null)}
          />
          <ResultRow
            lang={lang}
            labelKo={t(lang, 'ebm.row.ppv')}
            abbr="PPV"
            value={pct(result?.ppv ?? null)}
            ci={ciPct(lang, result?.ppvCi ?? null)}
          />
          <ResultRow
            lang={lang}
            labelKo={t(lang, 'ebm.row.npv')}
            abbr="NPV"
            value={pct(result?.npv ?? null)}
            ci={ciPct(lang, result?.npvCi ?? null)}
          />
          <ResultRow
            lang={lang}
            labelKo={t(lang, 'ebm.row.lrPos')}
            abbr="LR+"
            value={ratio(result?.lrPos ?? null)}
            ci={ciRatio(lang, result?.lrPosCi ?? null)}
          />
          <ResultRow
            lang={lang}
            labelKo={t(lang, 'ebm.row.lrNeg')}
            abbr="LR−"
            value={ratio(result?.lrNeg ?? null)}
            ci={ciRatio(lang, result?.lrNegCi ?? null)}
          />
          <ResultRow
            lang={lang}
            labelKo={t(lang, 'ebm.row.accuracy')}
            abbr="Accuracy"
            value={pct(result?.accuracy ?? null)}
            ci={ciPct(lang, result?.accuracyCi ?? null)}
            isLast
          />
        </View>
      </View>
    </>
  );
}

// ---------------------------------------------------------------------------
// Treatment effect panel
// ---------------------------------------------------------------------------

function TreatmentPanel({
  lang,
  cerPct,
  eerPct,
  nControl,
  nExperimental,
  onCer,
  onEer,
  onNControl,
  onNExperimental,
  result,
}: {
  lang: Lang;
  cerPct: string;
  eerPct: string;
  nControl: string;
  nExperimental: string;
  onCer: (t: string) => void;
  onEer: (t: string) => void;
  onNControl: (t: string) => void;
  onNExperimental: (t: string) => void;
  result: TreatmentEffectResult | null;
}) {
  return (
    <>
      {/* Event-rate inputs */}
      <View className="mt-6 px-5">
        <View className="mb-3">
          <Eyebrow color="#0F7575">{t(lang, 'ebm.section.eventRate')}</Eyebrow>
        </View>
        <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-3xl px-5 py-5 shadow-sm">
          <RateField
            lang={lang}
            label={t(lang, 'ebm.field.cerLabel')}
            hint={t(lang, 'ebm.field.cerHint')}
            value={cerPct}
            onChange={onCer}
          />
          <View className="h-px bg-bg-tertiary dark:bg-bg-d-tertiary my-4" />
          <RateField
            lang={lang}
            label={t(lang, 'ebm.field.eerLabel')}
            hint={t(lang, 'ebm.field.eerHint')}
            value={eerPct}
            onChange={onEer}
          />
        </View>
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-2 ml-1">
          {t(lang, 'ebm.eventRateHint')}
        </Text>
      </View>

      {/* Optional group sizes → 95% 신뢰구간 */}
      <View className="mt-6 px-5">
        <View className="mb-3">
          <Eyebrow color="#0F7575">{t(lang, 'ebm.section.groupSize')}</Eyebrow>
        </View>
        <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-3xl px-4 py-4 shadow-sm">
          <View className="flex-row gap-3">
            <CellField
              lang={lang}
              label={t(lang, 'ebm.field.nControlLabel')}
              hint={t(lang, 'ebm.field.nControlHint')}
              value={nControl}
              onChange={onNControl}
            />
            <CellField
              lang={lang}
              label={t(lang, 'ebm.field.nExperimentalLabel')}
              hint={t(lang, 'ebm.field.nExperimentalHint')}
              value={nExperimental}
              onChange={onNExperimental}
            />
          </View>
        </View>
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-2 ml-1 leading-4">
          {t(lang, 'ebm.groupSizeHint')}
        </Text>
      </View>

      {/* Results */}
      <View className="mt-6 px-5">
        <View className="mb-3">
          <Eyebrow color="#0F7575">{t(lang, 'ebm.section.treatmentMeasure')}</Eyebrow>
        </View>
        <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-3xl overflow-hidden shadow-sm">
          <ResultRow
            lang={lang}
            labelKo={t(lang, 'ebm.row.arr')}
            abbr="ARR"
            value={pct(result?.arr ?? null)}
            ci={ciPct(lang, result?.arrCi ?? null)}
          />
          <ResultRow lang={lang} labelKo={t(lang, 'ebm.row.rrr')} abbr="RRR" value={pct(result?.rrr ?? null)} />
          <ResultRow
            lang={lang}
            labelKo={t(lang, 'ebm.row.rr')}
            abbr="RR"
            value={ratio(result?.rr ?? null)}
            ci={ciRatio(lang, result?.rrCi ?? null)}
          />
          <ResultRow lang={lang} labelKo={t(lang, 'ebm.row.nnt')} abbr="NNT" value={intOrDash(result?.nnt ?? null)} isLast />
        </View>
        {result && result.nnt === null ? (
          <Text
            className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-2 ml-1"
            accessibilityLiveRegion="polite"
          >
            {t(lang, 'ebm.nntUndefined')}
          </Text>
        ) : null}
      </View>
    </>
  );
}

// ---------------------------------------------------------------------------
// Shared field / row atoms
// ---------------------------------------------------------------------------

/** 2×2 분할표 한 칸 입력 필드(절반 너비). */
function CellField({
  lang,
  label,
  hint,
  value,
  onChange,
}: {
  lang: Lang;
  label: string;
  hint: string;
  value: string;
  onChange: (t: string) => void;
}) {
  return (
    <View className="flex-1">
      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold mb-1">
        {label}
      </Text>
      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mb-1.5 leading-4">
        {hint}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder="0"
        placeholderTextColor={fg.tertiary}
        keyboardType="number-pad"
        inputMode="numeric"
        className="bg-bg-secondary dark:bg-bg-d-tertiary text-fg-primary dark:text-fg-d-primary text-2xl font-extrabold tabular-nums rounded-2xl px-3 py-2.5"
        accessibilityLabel={t(lang, 'ebm.fieldInputA11y').replace('{label}', label)}
        accessibilityHint={hint}
      />
    </View>
  );
}

/** 발생률(%) 입력 필드. */
function RateField({
  lang,
  label,
  hint,
  value,
  onChange,
}: {
  lang: Lang;
  label: string;
  hint: string;
  value: string;
  onChange: (t: string) => void;
}) {
  return (
    <View>
      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold mb-0.5">
        {label}
      </Text>
      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mb-1.5">{hint}</Text>
      <View className="flex-row items-baseline">
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder="0"
          placeholderTextColor={fg.tertiary}
          keyboardType="numbers-and-punctuation"
          inputMode="decimal"
          className="flex-1 text-fg-primary dark:text-fg-d-primary text-3xl font-extrabold tabular-nums py-1"
          accessibilityLabel={t(lang, 'ebm.rateInputA11y').replace('{label}', label)}
          accessibilityHint={hint}
        />
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-base ml-2">%</Text>
      </View>
    </View>
  );
}

/**
 * 결과 행: (언어별) 라벨 + 약어 + 값. 신뢰구간(ci)이 있으면 값 아래 보조 라인으로
 * "95% 신뢰구간 …" 표시. ci 가 빈 문자열이면 보조 라인 생략.
 *
 * labelKo 는 호출부에서 이미 언어별로 선택된 행 라벨(KO 한글 / EN 영문). abbr 는
 * 언어 무관 약어(Sensitivity / PPV / NNT …). EN 라벨이 약어와 동일하면(예:
 * Sensitivity) 보조 약어를 숨겨 중복 표시를 막는다(레이아웃 동일 유지).
 */
function ResultRow({
  lang,
  labelKo,
  abbr,
  value,
  ci,
  isLast,
}: {
  lang: Lang;
  labelKo: string;
  abbr: string;
  value: string;
  ci?: string;
  isLast?: boolean;
}) {
  const hasCi = !!ci && ci !== '';
  const showAbbr = labelKo.toLowerCase() !== abbr.toLowerCase();
  return (
    <View
      accessible
      accessibilityLiveRegion="polite"
      accessibilityLabel={t(lang, 'ebm.rowA11y')
        .replace('{label}', labelKo)
        .replace('{abbr}', showAbbr ? abbr : '')
        .replace(/\s+/g, ' ')
        .trim() + (hasCi ? `, ${ci}` : '')}
      className={`flex-row items-start justify-between px-5 py-3.5 ${
        isLast ? '' : 'border-b border-bg-tertiary dark:border-bg-d-tertiary'
      }`}
    >
      <View className="flex-row items-baseline pt-0.5">
        <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold">{labelKo}</Text>
        {showAbbr ? (
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs ml-2">{abbr}</Text>
        ) : null}
      </View>
      <View className="items-end">
        <Text className="text-fg-primary dark:text-fg-d-primary text-lg font-extrabold tabular-nums">
          {value}
        </Text>
        {hasCi ? (
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs tabular-nums mt-0.5">
            {ci}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
