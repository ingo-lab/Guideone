/**
 * Round 167 Track C — DosePanel
 *
 * 약물 dose 참고 정보 overlay. 환자별 체중/eGFR 을 drugDose.ts 계산기에 연결.
 *
 * 진입점:
 *   - rounds/patient/[id].tsx 의 "약물 dose 참고" 버튼
 *
 * F250: 모든 UI 문구 명사형 — 처방·투여·권고·시행·진단 절대 X.
 * F120: transient overlay — DisclaimerFooter 는 부모 화면 담당.
 *       단, 상단 disclaimer banner 는 이 모달 내에 항상 표시.
 * Accessibility: accessibilityViewIsModal, 닫기 role + label, 카드 role="text".
 *
 * Data sources (read-only):
 *   - dosing/registry.ts → DOSING_REGISTRY (DrugEntry[])
 *   - features/calc/drugDose.ts → DRUG_DOSE_DEFS (CalcDef[])
 */

import { X, ExternalLink, AlertTriangle, Info } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import {
  Linking,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Fonts } from '@/constants/theme';
import { DRUG_DOSE_DEFS } from '@/features/calc/drugDose';
import { DOSING_REGISTRY } from '@/features/dosing/registry';
import type { DrugEntry } from '@/features/dosing/registry';
import type { CalcResult } from '@/features/calc/types';
import { t } from '@/i18n/strings';
import type { Lang } from '@/stores/settings';
import { useSettingsStore } from '@/stores/settings';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

// ---------------------------------------------------------------------------
// Design tokens (brand palette only — no raw hex outside these consts)
// ---------------------------------------------------------------------------

const BRAND_700    = '#084848';
const BRAND_50     = '#F0FAFA';
const CAUTION_700  = '#B45309';
const CAUTION_50   = '#FFFBEB';
const DANGER_700   = '#BE123C';
const DANGER_50    = '#FFF1F2';
const BORDER       = '#E5E7EB';
const CARD_BG      = '#F9FAFB';
const TEXT_PRIMARY   = '#191F28';
const TEXT_SECONDARY = '#4B5563';
const TEXT_TERTIARY  = '#9CA3AF';

// ---------------------------------------------------------------------------
// Department chip filter labels
// ---------------------------------------------------------------------------

const DEPT_CHIPS: { key: string; i18nKey: string }[] = [
  { key: 'all',   i18nKey: 'dosepanel.dept.all' },
  { key: 'im',    i18nKey: 'dosepanel.dept.im' },
  { key: 'sx',    i18nKey: 'dosepanel.dept.sx' },
  { key: 'er',    i18nKey: 'dosepanel.dept.er' },
  { key: 'peds',  i18nKey: 'dosepanel.dept.peds' },
  { key: 'psych', i18nKey: 'dosepanel.dept.psych' },
];

// Mapping: department key → drugClass keywords (partial match).
const DEPT_CLASS_MAP: Record<string, string[]> = {
  im:    ['혈당', '항응고', 'ACE', '이뇨', '베타', '스피로', 'Lisinopril', 'metformin', 'Metformin', '바이구아나', '비타민 K', 'NOAC'],
  sx:    ['LMWH', 'Enoxaparin', '헤파린', '저분자량'],
  er:    ['아미노글리코사이드', 'Vancomycin', '글라이코펩타이드', '퀴놀론'],
  peds:  ['아목시실린', 'Amoxicillin'],
  psych: [],
};

function matchesDept(drug: DrugEntry, dept: string): boolean {
  if (dept === 'all') return true;
  const keywords = DEPT_CLASS_MAP[dept] ?? [];
  return keywords.some(
    (kw) =>
      drug.drugClass.includes(kw) ||
      drug.nameKo.includes(kw) ||
      drug.nameEn.includes(kw),
  );
}

// ---------------------------------------------------------------------------
// Safety label — derived from renal adjustment text + eGFR
// ---------------------------------------------------------------------------

type SafetyLevel = 'reference' | 'caution' | 'contraindicated';

function getSafetyLevel(drug: DrugEntry, eGFR?: number): SafetyLevel {
  if (eGFR == null) return 'reference';
  const renalText = drug.renalAdjustment ?? '';
  if (renalText.includes('금기') && eGFR < 15) return 'contraindicated';
  if (renalText && eGFR < 30) return 'caution';
  return 'reference';
}

const SAFETY_CONFIG: Record<SafetyLevel, { i18nKey: string; bg: string; text: string }> = {
  reference:       { i18nKey: 'dosepanel.safety.reference',       bg: `${BRAND_700}18`, text: BRAND_700 },
  caution:         { i18nKey: 'dosepanel.safety.caution',         bg: CAUTION_50,       text: CAUTION_700 },
  contraindicated: { i18nKey: 'dosepanel.safety.contraindicated', bg: DANGER_50,        text: DANGER_700 },
};

// ---------------------------------------------------------------------------
// Quick calc: only drugs whose code needs eGFR-only (no Cr inversion needed)
// ---------------------------------------------------------------------------

function getQuickCalcResult(
  drugId: string,
  weightKg?: number,
  eGFR?: number,
): CalcResult | null {
  if (weightKg == null && eGFR == null) return null;

  // Map drugId → CalcDef.code (only defs that run with available patient params)
  const ID_TO_CODE: Record<string, string> = {
    metformin: 'metformin_renal',
    // spironolactone omitted: needs K+ which we don't have
  };
  const code = ID_TO_CODE[drugId];
  if (!code) return null;

  const def = DRUG_DOSE_DEFS.find((d) => d.code === code);
  if (!def) return null;

  const inputs: Record<string, string | number> = {};
  if (eGFR != null)     inputs['egfr']   = eGFR;
  if (weightKg != null) inputs['weight'] = weightKg;

  try {
    return def.compute(inputs);
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// SafetyPill
// ---------------------------------------------------------------------------

function SafetyPill({ level, lang }: { level: SafetyLevel; lang: Lang }) {
  const cfg = SAFETY_CONFIG[level];
  const label = t(lang, cfg.i18nKey);
  return (
    <View
      accessibilityRole="text"
      accessibilityLabel={t(lang, 'dosepanel.a11ySafety').replace('{label}', label)}
      style={{
        backgroundColor: cfg.bg,
        borderRadius: 9999,
        paddingHorizontal: 8,
        paddingVertical: 3,
      }}
    >
      <Text
        style={{
          fontFamily: Fonts.sansSemiBold,
          fontSize: 11,
          color: cfg.text,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// DoseCard — 개별 약물 참고 카드 (내부 전용)
// ---------------------------------------------------------------------------

interface DoseCardProps {
  drug: DrugEntry;
  calcResult: CalcResult | null;
  safetyLevel: SafetyLevel;
  weightKg?: number;
  eGFR?: number;
  onRequestPatientEdit?: () => void;
  onPanelClose: () => void;
  lang: Lang;
}

function DoseCard({
  drug,
  calcResult,
  safetyLevel,
  weightKg,
  eGFR,
  onRequestPatientEdit,
  onPanelClose,
  lang,
}: DoseCardProps) {
  function handleRefPress() {
    const kfdaUrl = `https://www.health.kr/searchInfoDetail.asp?TYPE=0&search_word=${encodeURIComponent(drug.nameKo)}`;
    void Linking.openURL(kfdaUrl);
  }

  const missingParams = weightKg == null && eGFR == null;

  return (
    <View
      accessibilityRole="text"
      accessibilityLabel={t(lang, 'dosepanel.a11yCard').replace('{name}', drug.nameKo)}
      style={{
        backgroundColor: CARD_BG,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: BORDER,
        padding: 14,
        gap: 10,
        marginBottom: 10,
      }}
    >
      {/* Header: name + class + safety pill */}
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text
            style={{
              fontFamily: Fonts.displayBold,
              fontSize: 15,
              color: TEXT_PRIMARY,
            }}
          >
            {drug.nameKo}
          </Text>
          <Text
            style={{
              fontFamily: Fonts.sansRegular,
              fontSize: 11,
              color: TEXT_SECONDARY,
            }}
          >
            {drug.nameEn} · {drug.drugClass}
          </Text>
        </View>
        <SafetyPill level={safetyLevel} lang={lang} />
      </View>

      {/* Quick calc result */}
      {calcResult ? (
        <View
          style={{
            backgroundColor: `${BRAND_700}0C`,
            borderRadius: 10,
            padding: 10,
            gap: 4,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <Text
              style={{
                fontFamily: Fonts.monoSemiBold,
                fontSize: 20,
                color: BRAND_700,
                fontVariant: ['tabular-nums'],
              }}
            >
              {calcResult.formatted}
            </Text>
            <Text
              style={{
                fontFamily: Fonts.sansMedium,
                fontSize: 12,
                color: BRAND_700,
              }}
            >
              {calcResult.unit}
            </Text>
            {calcResult.tierLabelKo ? (
              <View
                style={{
                  backgroundColor: `${BRAND_700}20`,
                  borderRadius: 9999,
                  paddingHorizontal: 7,
                  paddingVertical: 2,
                }}
              >
                <Text
                  style={{
                    fontFamily: Fonts.sansSemiBold,
                    fontSize: 10,
                    color: BRAND_700,
                  }}
                >
                  {calcResult.tierLabelKo}
                </Text>
              </View>
            ) : null}
          </View>
          {calcResult.tierSubtitle ? (
            <Text
              style={{
                fontFamily: Fonts.sansRegular,
                fontSize: 11,
                color: TEXT_SECONDARY,
              }}
            >
              {calcResult.tierSubtitle}
            </Text>
          ) : null}
          <Text
            style={{
              fontFamily: Fonts.sansRegular,
              fontSize: 10,
              color: TEXT_TERTIARY,
              marginTop: 2,
            }}
          >
            {t(lang, 'dosepanel.estimateNote')}
          </Text>
        </View>
      ) : null}

      {/* Standard dose rows (max 2) */}
      {drug.doses.slice(0, 2).map((dose, idx) => (
        <View
          key={idx}
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 10,
            borderWidth: 1,
            borderColor: BORDER,
            padding: 10,
            gap: 3,
          }}
        >
          <Text
            style={{
              fontFamily: Fonts.sansMedium,
              fontSize: 11,
              color: TEXT_TERTIARY,
              letterSpacing: 0.4,
            }}
          >
            {dose.indication} · {dose.route}
          </Text>
          <Text
            style={{
              fontFamily: Fonts.monoRegular,
              fontSize: 13,
              color: TEXT_PRIMARY,
              fontVariant: ['tabular-nums'],
            }}
          >
            {dose.doseRange}
          </Text>
          {dose.maxDose ? (
            <Text
              style={{
                fontFamily: Fonts.sansRegular,
                fontSize: 11,
                color: TEXT_SECONDARY,
              }}
            >
              {t(lang, 'dosepanel.maxLabel')}: {dose.maxDose}
            </Text>
          ) : null}
        </View>
      ))}

      {/* Renal adjustment note */}
      {drug.renalAdjustment ? (
        <View
          style={{
            flexDirection: 'row',
            gap: 6,
            backgroundColor: eGFR != null && eGFR < 30 ? CAUTION_50 : '#F3F4F6',
            borderRadius: 10,
            padding: 9,
            alignItems: 'flex-start',
          }}
        >
          <Info
            size={13}
            color={eGFR != null && eGFR < 30 ? CAUTION_700 : TEXT_TERTIARY}
            strokeWidth={2}
            style={{ marginTop: 1 }}
          />
          <Text
            style={{
              fontFamily: Fonts.sansRegular,
              fontSize: 11,
              color: eGFR != null && eGFR < 30 ? CAUTION_700 : TEXT_SECONDARY,
              flex: 1,
              lineHeight: 16,
            }}
          >
            {drug.renalAdjustment}
          </Text>
        </View>
      ) : null}

      {/* Weight/eGFR missing — prompt to edit */}
      {missingParams && onRequestPatientEdit ? (
        <Pressable
          onPress={() => {
            onPanelClose();
            onRequestPatientEdit();
          }}
          accessibilityRole="button"
          accessibilityLabel={t(lang, 'dosepanel.a11yEditWeightEgfr')}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            backgroundColor: '#EEF2FF',
            borderRadius: 10,
            padding: 9,
          }}
        >
          <AlertTriangle size={13} color="#4338CA" strokeWidth={2} />
          <Text
            style={{
              fontFamily: Fonts.sansMedium,
              fontSize: 11,
              color: '#4338CA',
              flex: 1,
            }}
          >
            {t(lang, 'dosepanel.weightEgfrPrompt')}
          </Text>
          <Text
            style={{
              fontFamily: Fonts.sansSemiBold,
              fontSize: 11,
              color: '#4338CA',
            }}
          >
            {t(lang, 'dosepanel.enterArrow')}
          </Text>
        </Pressable>
      ) : null}

      {/* KFDA reference link */}
      <Pressable
        onPress={handleRefPress}
        accessibilityRole="link"
        accessibilityLabel={t(lang, 'dosepanel.a11yRefLink').replace('{name}', drug.nameKo)}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
      >
        <ExternalLink size={11} color={TEXT_TERTIARY} strokeWidth={1.8} />
        <Text
          style={{
            fontFamily: Fonts.sansRegular,
            fontSize: 11,
            color: TEXT_TERTIARY,
            flex: 1,
          }}
          numberOfLines={1}
        >
          {drug.references[0] ?? t(lang, 'dosepanel.refFallback')}
        </Text>
      </Pressable>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface DosePanelProps {
  visible: boolean;
  /** R167 Track A 로 patient 에 추가된 fields */
  weightKg?: number;
  eGFR?: number;
  /** 분과 filter (DepartmentCode 문자열 또는 'all'). 없으면 전체 표시. */
  departmentFilter?: string;
  onClose: () => void;
  /** weight/eGFR 미입력 시 Edit modal 진입 trigger */
  onRequestPatientEdit?: () => void;
}

// ---------------------------------------------------------------------------
// DosePanel
// ---------------------------------------------------------------------------

export function DosePanel({
  visible,
  weightKg,
  eGFR,
  departmentFilter,
  onClose,
  onRequestPatientEdit,
}: DosePanelProps) {
  const lang = useSettingsStore((s) => s.lang);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDept, setActiveDept] = useState<string>(departmentFilter ?? 'all');

  const filteredDrugs = useMemo<DrugEntry[]>(() => {
    const q = searchQuery.toLowerCase().trim();
    return DOSING_REGISTRY.filter((drug) => {
      const matchesSearch =
        !q ||
        drug.nameKo.toLowerCase().includes(q) ||
        drug.nameEn.toLowerCase().includes(q) ||
        drug.drugClass.toLowerCase().includes(q) ||
        drug.indications.some((ind) => ind.toLowerCase().includes(q));
      const matchesDepartment = matchesDept(drug, activeDept);
      return matchesSearch && matchesDepartment;
    });
  }, [searchQuery, activeDept]);

  const handleClose = useCallback(() => {
    setSearchQuery('');
    onClose();
  }, [onClose]);

  const hasMissingParams = weightKg == null && eGFR == null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
      accessibilityViewIsModal
    >
      <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' }}>
        {/* Backdrop tap-to-close */}
        <Pressable
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          onPress={handleClose}
          accessibilityRole="button"
          accessibilityLabel={t(lang, 'dosepanel.a11yClose')}
        />

        <View
          style={{
            backgroundColor: '#FFFFFF',
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            maxHeight: '90%',
          }}
        >
          {/* Handle */}
          <View style={{ alignItems: 'center', paddingTop: 12, paddingBottom: 4 }}>
            <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: '#D1D5DB' }} />
          </View>

          {/* Header row */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 20,
              paddingVertical: 10,
              borderBottomWidth: 1,
              borderBottomColor: BORDER,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontFamily: Fonts.displayExtraBold,
                  fontSize: 17,
                  color: TEXT_PRIMARY,
                }}
              >
                {t(lang, 'dosepanel.title')}
              </Text>
              {weightKg != null || eGFR != null ? (
                <Text
                  style={{
                    fontFamily: Fonts.monoRegular,
                    fontSize: 11,
                    color: TEXT_SECONDARY,
                    marginTop: 2,
                    fontVariant: ['tabular-nums'],
                  }}
                >
                  {weightKg != null
                    ? t(lang, 'dosepanel.weightChip').replace('{n}', String(weightKg))
                    : ''}
                  {weightKg != null && eGFR != null ? ' · ' : ''}
                  {eGFR != null
                    ? t(lang, 'dosepanel.egfrChip').replace('{n}', String(eGFR))
                    : ''}
                </Text>
              ) : null}
            </View>
            <Pressable
              onPress={handleClose}
              accessibilityRole="button"
              accessibilityLabel={t(lang, 'dosepanel.a11yClose')}
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                backgroundColor: '#F3F4F6',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={18} color={TEXT_SECONDARY} strokeWidth={2} />
            </Pressable>
          </View>

          {/* Disclaimer banner — F250 + F120 (항상 표시) */}
          <View
            style={{
              backgroundColor: BRAND_50,
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderBottomWidth: 1,
              borderBottomColor: `${BRAND_700}20`,
            }}
          >
            <Text
              style={{
                fontFamily: Fonts.sansMedium,
                fontSize: 11,
                color: BRAND_700,
                lineHeight: 16,
                textAlign: 'center',
              }}
            >
              {t(lang, 'dosepanel.disclaimer')}
            </Text>
          </View>

          {/* Search bar */}
          <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 }}>
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={t(lang, 'dosepanel.searchPlaceholder')}
              placeholderTextColor={TEXT_TERTIARY}
              accessibilityLabel={t(lang, 'dosepanel.a11ySearch')}
              style={{
                backgroundColor: '#F3F4F6',
                borderRadius: 12,
                paddingHorizontal: 14,
                paddingVertical: 10,
                fontFamily: Fonts.sansRegular,
                fontSize: 14,
                color: TEXT_PRIMARY,
              }}
              returnKeyType="search"
              clearButtonMode="while-editing"
            />
          </View>

          {/* Department chip filter */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingBottom: 10,
              gap: 8,
            }}
            style={{ flexGrow: 0 }}
          >
            {DEPT_CHIPS.map((chip) => {
              const active = chip.key === activeDept;
              const chipLabel = t(lang, chip.i18nKey);
              return (
                <Pressable
                  key={chip.key}
                  onPress={() => setActiveDept(chip.key)}
                  accessibilityRole="button"
                  accessibilityLabel={t(lang, 'dosepanel.a11yDeptFilter').replace('{label}', chipLabel)}
                  accessibilityState={{ selected: active }}
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 7,
                    borderRadius: 9999,
                    backgroundColor: active ? BRAND_700 : '#F3F4F6',
                    borderWidth: 1,
                    borderColor: active ? BRAND_700 : BORDER,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: Fonts.sansSemiBold,
                      fontSize: 13,
                      color: active ? '#FFFFFF' : TEXT_SECONDARY,
                    }}
                  >
                    {chipLabel}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Missing params banner */}
          {hasMissingParams ? (
            <View
              style={{
                marginHorizontal: 16,
                marginBottom: 8,
                backgroundColor: '#EEF2FF',
                borderRadius: 12,
                padding: 11,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <AlertTriangle size={14} color="#4338CA" strokeWidth={2} />
              <Text
                style={{
                  fontFamily: Fonts.sansRegular,
                  fontSize: 12,
                  color: '#3730A3',
                  flex: 1,
                  lineHeight: 17,
                }}
              >
                {t(lang, 'dosepanel.missingParams')}
              </Text>
              {onRequestPatientEdit ? (
                <Pressable
                  onPress={() => {
                    handleClose();
                    onRequestPatientEdit();
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={t(lang, 'dosepanel.a11yEditPatient')}
                  style={{
                    backgroundColor: '#4338CA',
                    borderRadius: 8,
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: Fonts.sansSemiBold,
                      fontSize: 12,
                      color: '#FFFFFF',
                    }}
                  >
                    {t(lang, 'dosepanel.enter')}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}

          {/* Drug list */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingTop: 4,
              paddingBottom: 40,
            }}
          >
            <Eyebrow>
              {filteredDrugs.length > 0
                ? t(lang, 'dosepanel.countLabel').replace('{n}', String(filteredDrugs.length))
                : t(lang, 'dosepanel.noResults')}
            </Eyebrow>

            {filteredDrugs.length === 0 ? (
              <View
                style={{
                  alignItems: 'center',
                  paddingVertical: 40,
                  gap: 8,
                }}
              >
                <Text
                  style={{
                    fontFamily: Fonts.sansRegular,
                    fontSize: 13,
                    color: TEXT_TERTIARY,
                    textAlign: 'center',
                    lineHeight: 19,
                  }}
                >
                  {t(lang, 'dosepanel.emptyHint')}
                </Text>
              </View>
            ) : (
              filteredDrugs.map((drug) => {
                const safetyLevel = getSafetyLevel(drug, eGFR);
                const calcResult = getQuickCalcResult(drug.id, weightKg, eGFR);
                return (
                  <DoseCard
                    key={drug.id}
                    drug={drug}
                    calcResult={calcResult}
                    safetyLevel={safetyLevel}
                    weightKg={weightKg}
                    eGFR={eGFR}
                    onRequestPatientEdit={onRequestPatientEdit}
                    onPanelClose={handleClose}
                    lang={lang}
                  />
                );
              })
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
