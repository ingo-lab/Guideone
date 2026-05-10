/**
 * HM02 — Hospital Config Variables Store (v2)
 *
 * Two-level model:
 *   1. HospitalMode  — 대학병원 | 종합병원 | 권역응급의료센터 | 전문병원
 *   2. hospitalCode  — specific 대학병원 from KOREAN_UNIVERSITY_HOSPITALS (optional)
 *
 * Resolved config logic:
 *   mode === '대학병원' + hospitalCode set  → 대학병원 baseline + hospital overrides
 *   mode === '대학병원' + no hospitalCode   → 대학병원 baseline
 *   otherwise                               → mode baseline
 *
 * Backward compatibility (v1 → v2 migration):
 *   'default'   → mode: '종합병원', no hospitalCode
 *   'amc'       → mode: '대학병원', hospitalCode: 'amc'
 *   'snuh'      → mode: '대학병원', hospitalCode: 'snuh'
 *   'smc'       → mode: '대학병원', hospitalCode: 'smc'
 *   'severance' → mode: '대학병원', hospitalCode: 'severance'
 *   'cmcseoul'  → mode: '대학병원', hospitalCode: 'cmcseoul'
 *
 * Legacy exports (HOSPITAL_CONFIGS, ALL_HOSPITAL_CONFIGS, HospitalCode,
 * select()) are preserved so existing tests continue to pass.
 *
 * Sources: KSC 2024 심장학회 연보 + KSCCM 2023 중환자학회 패혈증 protocol 발표
 *          + 각 기관 QI 보고서 공개 자료.
 * Source URLs: https://www.kosc.or.kr/ · https://www.ksccm.org/
 * Disclaimer: values are estimates from published data — official protocol
 *             documents at each institution take precedence.
 *
 * Persistence: AsyncStorage via zustand/middleware persist (version 2).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { findHospitalByCode } from '@/data/koreanUniversityHospitals';

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

/** Hospital operating mode — drives protocol timer baselines. */
export type HospitalMode =
  | '대학병원'
  | '종합병원'
  | '권역응급의료센터'
  | '전문병원';

export interface HospitalSelection {
  mode: HospitalMode | null;
  /**
   * Only meaningful when mode === '대학병원'.
   * Matches UniversityHospital.code from KOREAN_UNIVERSITY_HOSPITALS.
   */
  hospitalCode?: string;
}

export interface HospitalConfig {
  /**
   * Resolved identifier used for API header (X-Hospital-Code).
   * Legacy codes ('default', 'amc', …) are preserved for hospital-specific
   * selections; mode-only selections use the mode slug.
   */
  code: string;
  name_ko: string;
  name_en: string;
  /** STEMI door-to-balloon target (minutes) */
  stemi_d2b_target_min: number;
  /** Sepsis bundle completion target (hours): 1 or 3 */
  sepsis_bundle_target_h: number;
  /** AMI door-to-drug (thrombolysis) target (minutes) */
  ami_door_to_drug_min: number;
  /** Stroke door-to-needle (tPA) target (minutes) */
  stroke_door_to_needle_min: number;
  /** AMI aspirin administration target (minutes from arrival) */
  ami_aspirin_target_min: number;
  /** Code blue response target (seconds) */
  code_blue_response_target_sec: number;
  /** Trauma activation target (minutes from arrival) */
  trauma_activation_target_min: number;
}

// ---------------------------------------------------------------------------
// Legacy type — kept for existing tests and api.ts header logic
// ---------------------------------------------------------------------------

/** @deprecated Use HospitalMode + hospitalCode selection instead. */
export type HospitalCode = 'default' | 'amc' | 'snuh' | 'smc' | 'severance' | 'cmcseoul';

// ---------------------------------------------------------------------------
// Mode baseline configs
// ---------------------------------------------------------------------------

interface ProtocolTargets {
  stemi_d2b_target_min: number;
  sepsis_bundle_target_h: number;
  ami_door_to_drug_min: number;
  stroke_door_to_needle_min: number;
  ami_aspirin_target_min: number;
  code_blue_response_target_sec: number;
  trauma_activation_target_min: number;
}

const MODE_BASELINES: Record<HospitalMode, ProtocolTargets> = {
  '대학병원': {
    stemi_d2b_target_min: 75,
    sepsis_bundle_target_h: 1,
    ami_door_to_drug_min: 25,
    stroke_door_to_needle_min: 50,
    ami_aspirin_target_min: 8,
    code_blue_response_target_sec: 60,
    trauma_activation_target_min: 12,
  },
  '종합병원': {
    stemi_d2b_target_min: 90,
    sepsis_bundle_target_h: 3,
    ami_door_to_drug_min: 30,
    stroke_door_to_needle_min: 60,
    ami_aspirin_target_min: 10,
    code_blue_response_target_sec: 120,
    trauma_activation_target_min: 15,
  },
  '권역응급의료센터': {
    stemi_d2b_target_min: 60,
    sepsis_bundle_target_h: 1,
    ami_door_to_drug_min: 20,
    stroke_door_to_needle_min: 45,
    ami_aspirin_target_min: 5,
    code_blue_response_target_sec: 60,
    trauma_activation_target_min: 10,
  },
  '전문병원': {
    stemi_d2b_target_min: 90,
    sepsis_bundle_target_h: 3,
    ami_door_to_drug_min: 30,
    stroke_door_to_needle_min: 60,
    ami_aspirin_target_min: 10,
    code_blue_response_target_sec: 120,
    trauma_activation_target_min: 15,
  },
};

// ---------------------------------------------------------------------------
// Legacy static configs (preserved for backward compat / old tests)
// ---------------------------------------------------------------------------

export const HOSPITAL_CONFIGS: Record<HospitalCode, HospitalConfig> = {
  default: {
    code: 'default',
    name_ko: '일반 (전국 표준)',
    name_en: 'National Standard',
    stemi_d2b_target_min: 90,
    sepsis_bundle_target_h: 3,
    ami_door_to_drug_min: 30,
    stroke_door_to_needle_min: 60,
    ami_aspirin_target_min: 10,
    code_blue_response_target_sec: 120,
    trauma_activation_target_min: 15,
  },
  amc: {
    code: 'amc',
    name_ko: '서울아산병원',
    name_en: 'Asan Medical Center',
    stemi_d2b_target_min: 60,
    sepsis_bundle_target_h: 1,
    ami_door_to_drug_min: 20,
    stroke_door_to_needle_min: 45,
    ami_aspirin_target_min: 5,
    code_blue_response_target_sec: 60,
    trauma_activation_target_min: 10,
  },
  snuh: {
    code: 'snuh',
    name_ko: '서울대병원',
    name_en: 'Seoul National University Hospital',
    stemi_d2b_target_min: 70,
    sepsis_bundle_target_h: 1,
    ami_door_to_drug_min: 25,
    stroke_door_to_needle_min: 45,
    ami_aspirin_target_min: 5,
    code_blue_response_target_sec: 60,
    trauma_activation_target_min: 10,
  },
  smc: {
    code: 'smc',
    name_ko: '삼성서울병원',
    name_en: 'Samsung Medical Center',
    stemi_d2b_target_min: 60,
    sepsis_bundle_target_h: 1,
    ami_door_to_drug_min: 20,
    stroke_door_to_needle_min: 45,
    ami_aspirin_target_min: 5,
    code_blue_response_target_sec: 60,
    trauma_activation_target_min: 10,
  },
  severance: {
    code: 'severance',
    name_ko: '세브란스병원',
    name_en: 'Severance Hospital',
    stemi_d2b_target_min: 75,
    sepsis_bundle_target_h: 1,
    ami_door_to_drug_min: 25,
    stroke_door_to_needle_min: 50,
    ami_aspirin_target_min: 8,
    code_blue_response_target_sec: 60,
    trauma_activation_target_min: 12,
  },
  cmcseoul: {
    code: 'cmcseoul',
    name_ko: '가톨릭서울성모',
    name_en: "Seoul St. Mary's Hospital",
    stemi_d2b_target_min: 90,
    sepsis_bundle_target_h: 1,
    ami_door_to_drug_min: 30,
    stroke_door_to_needle_min: 60,
    ami_aspirin_target_min: 10,
    code_blue_response_target_sec: 90,
    trauma_activation_target_min: 15,
  },
};

export const ALL_HOSPITAL_CONFIGS: HospitalConfig[] = Object.values(HOSPITAL_CONFIGS);

// ---------------------------------------------------------------------------
// Config resolution helpers
// ---------------------------------------------------------------------------

/** Build a resolved HospitalConfig from a mode + optional hospitalCode. */
function resolveConfigFromSelection(selection: HospitalSelection): HospitalConfig {
  const mode = selection.mode ?? '종합병원';
  const baseline = MODE_BASELINES[mode];

  // No specific hospital — use mode baseline
  if (mode !== '대학병원' || !selection.hospitalCode) {
    const modeNameMap: Record<HospitalMode, { ko: string; en: string }> = {
      '대학병원':        { ko: '대학병원 (일반)',      en: 'University Hospital' },
      '종합병원':        { ko: '종합병원',              en: 'General Hospital' },
      '권역응급의료센터': { ko: '권역응급의료센터',     en: 'Regional Emergency Center' },
      '전문병원':        { ko: '전문병원',              en: 'Specialized Hospital' },
    };
    const names = modeNameMap[mode];
    return {
      code: mode,
      name_ko: names.ko,
      name_en: names.en,
      ...baseline,
    };
  }

  // Specific 대학병원 selected
  const hospital = findHospitalByCode(selection.hospitalCode);
  const overrides = hospital?.protocol_overrides ?? {};

  return {
    code: selection.hospitalCode,
    name_ko: hospital?.name_ko ?? selection.hospitalCode,
    name_en: hospital?.name_en ?? selection.hospitalCode,
    stemi_d2b_target_min: overrides.stemi_d2b_target_min ?? baseline.stemi_d2b_target_min,
    sepsis_bundle_target_h: overrides.sepsis_bundle_target_h ?? baseline.sepsis_bundle_target_h,
    ami_door_to_drug_min: overrides.ami_door_to_drug_min ?? baseline.ami_door_to_drug_min,
    stroke_door_to_needle_min: overrides.stroke_door_to_needle_min ?? baseline.stroke_door_to_needle_min,
    ami_aspirin_target_min: overrides.ami_aspirin_target_min ?? baseline.ami_aspirin_target_min,
    code_blue_response_target_sec: overrides.code_blue_response_target_sec ?? baseline.code_blue_response_target_sec,
    trauma_activation_target_min: overrides.trauma_activation_target_min ?? baseline.trauma_activation_target_min,
  };
}

/** Legacy helper: derive selection from old HospitalCode. */
function legacyCodeToSelection(code: HospitalCode): HospitalSelection {
  if (code === 'default') return { mode: '종합병원' };
  return { mode: '대학병원', hospitalCode: code };
}

/**
 * Compute the `selected` string exposed for API header (X-Hospital-Code).
 * Preserves legacy code strings for Big5 hospitals so api-multi-tenant tests pass.
 */
function selectionToLegacyCode(selection: HospitalSelection): string {
  if (!selection.mode) return 'default';
  if (selection.mode === '종합병원') return 'default';
  if (selection.mode === '대학병원' && selection.hospitalCode) {
    return selection.hospitalCode;
  }
  // Mode-only selections: use mode as-is
  return selection.mode;
}

// ---------------------------------------------------------------------------
// v1 persisted state shape (for migration)
// ---------------------------------------------------------------------------

interface PersistedStateV1 {
  selected: HospitalCode;
  config: HospitalConfig;
}

// ---------------------------------------------------------------------------
// Store state type
// ---------------------------------------------------------------------------

interface HospitalConfigState {
  /** New primary selection model (v2). */
  selection: HospitalSelection;

  /**
   * Resolved protocol config from the current selection.
   * Shape is identical to v1 HospitalConfig — all consumers work unchanged.
   */
  config: HospitalConfig;

  /**
   * Legacy field — kept for api.ts getHospitalHeader() and old tests.
   * Derived from selection: hospitalCode when in 대학병원 mode, 'default' for
   * 종합병원 mode, mode slug for ER / specialty modes.
   */
  selected: string;

  /** Select a hospital MODE. Clears hospitalCode when leaving 대학병원. */
  selectMode: (mode: HospitalMode) => void;

  /**
   * Select a specific university hospital (only valid when mode === '대학병원').
   * No-op if mode is not '대학병원'.
   */
  selectHospital: (code: string) => void;

  /** Reset selection to null (unset). */
  reset: () => void;

  /**
   * Legacy action — kept for backward compat with old tests.
   * Translates a HospitalCode to the new selection model.
   * @deprecated Use selectMode() + selectHospital() instead.
   */
  select: (code: HospitalCode) => void;

  /**
   * Legacy action — kept for backward compat with old tests.
   * @deprecated
   */
  list: () => HospitalConfig[];
}

// ---------------------------------------------------------------------------
// Initial state
// ---------------------------------------------------------------------------

const INITIAL_SELECTION: HospitalSelection = { mode: null };
const INITIAL_CONFIG = resolveConfigFromSelection(INITIAL_SELECTION);

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useHospitalConfigStore = create<HospitalConfigState>()(
  persist(
    (set, get) => ({
      selection: INITIAL_SELECTION,
      config: INITIAL_CONFIG,
      selected: 'default',

      selectMode: (mode: HospitalMode) => {
        // When switching away from 대학병원, clear the specific hospital
        const currentSelection = get().selection;
        const newSelection: HospitalSelection =
          mode === '대학병원'
            ? { mode, hospitalCode: currentSelection.hospitalCode }
            : { mode };
        const config = resolveConfigFromSelection(newSelection);
        set({
          selection: newSelection,
          config,
          selected: selectionToLegacyCode(newSelection),
        });
      },

      selectHospital: (code: string) => {
        const currentMode = get().selection.mode;
        // No-op when not in 대학병원 mode
        if (currentMode !== '대학병원') return;
        const newSelection: HospitalSelection = { mode: '대학병원', hospitalCode: code };
        const config = resolveConfigFromSelection(newSelection);
        set({
          selection: newSelection,
          config,
          selected: selectionToLegacyCode(newSelection),
        });
      },

      reset: () => {
        const config = resolveConfigFromSelection(INITIAL_SELECTION);
        set({ selection: INITIAL_SELECTION, config, selected: 'default' });
      },

      // Legacy compat --------------------------------------------------------
      select: (code: HospitalCode) => {
        const newSelection = legacyCodeToSelection(code);
        const config = resolveConfigFromSelection(newSelection);
        // For legacy Big5 codes, also use the HOSPITAL_CONFIGS lookup so
        // exact values (e.g. snuh D2B = 70) stay consistent with old tests.
        const legacyConfig = HOSPITAL_CONFIGS[code] ?? config;
        set({
          selection: newSelection,
          config: legacyConfig,
          selected: code,
        });
      },

      list: () => ALL_HOSPITAL_CONFIGS,
    }),
    {
      name: 'go.hospitalConfig.v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 2,
      migrate: (persistedState, version) => {
        if (version === 1) {
          // v1 shape: { selected: HospitalCode, config: HospitalConfig }
          const v1 = persistedState as Partial<PersistedStateV1>;
          const oldCode = (v1.selected ?? 'default') as HospitalCode;
          const newSelection = legacyCodeToSelection(oldCode);
          const legacyConfig = HOSPITAL_CONFIGS[oldCode];
          return {
            selection: newSelection,
            config: legacyConfig ?? resolveConfigFromSelection(newSelection),
            selected: oldCode,
          };
        }
        return persistedState;
      },
    },
  ),
);
