/**
 * HM02 — Hospital Config Variables Store
 *
 * Manages per-hospital protocol timer thresholds. Same clinical card content,
 * but timer/threshold variables differ per hospital.
 *
 * Sources: KSC 2024 심장학회 연보 + KSCCM 2023 중환자학회 패혈증 protocol 발표
 *          + 각 기관 QI 보고서 공개 자료.
 * Source URLs: https://www.kosc.or.kr/ · https://www.ksccm.org/
 *              https://www.amc.seoul.kr/ · https://www.snuh.org/
 *              https://www.samsunghospital.com/ · https://sev.severance.healthcare/
 *              https://www.cmcseoul.or.kr/
 * Disclaimer: values are estimates from published data — official protocol
 *             documents at each institution take precedence.
 *
 * Persistence: AsyncStorage via zustand/middleware persist (matches bookmarks / srCards pattern).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type HospitalCode = 'default' | 'amc' | 'snuh' | 'smc' | 'severance' | 'cmcseoul';

export interface HospitalConfig {
  code: HospitalCode;
  name_ko: string;
  name_en: string;
  /** STEMI door-to-balloon target (minutes) */
  stemi_d2b_target_min: number;
  /** Sepsis bundle completion target (hours): 1h or 3h */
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

interface HospitalConfigState {
  /** Currently selected hospital code. Defaults to 'default'. */
  selected: HospitalCode;
  /** Resolved config for the selected hospital. */
  config: HospitalConfig;

  /** Select a hospital by code. Updates config immediately. */
  select: (code: HospitalCode) => void;
  /** Returns all available hospital configs for picker UI. */
  list: () => HospitalConfig[];
}

// ---------------------------------------------------------------------------
// Static config data
// Source: KSC 2024 + KSCCM 2023 protocol papers + public QI reports.
// Disclaimer: estimates only — official hospital protocols take precedence.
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

function resolveConfig(code: HospitalCode): HospitalConfig {
  return HOSPITAL_CONFIGS[code] ?? HOSPITAL_CONFIGS['default'];
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useHospitalConfigStore = create<HospitalConfigState>()(
  persist(
    (set) => ({
      selected: 'default' as HospitalCode,
      config: resolveConfig('default'),

      select: (code: HospitalCode) => {
        set({ selected: code, config: resolveConfig(code) });
      },

      list: () => ALL_HOSPITAL_CONFIGS,
    }),
    {
      name: 'go.hospitalConfig.v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
    },
  ),
);
