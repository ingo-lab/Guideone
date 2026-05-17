/**
 * Round 114 — Rounds Mode: Core type definitions
 *
 * Rounds Mode data model. All patient data is alias-only (PHI zero).
 * Sessions auto-expire at 90 min (soft) and hard-purge at 30 days (PIPA §23).
 *
 * F250 guard: no action verbs (권고/시행/처방/투여/진단) in any string literal.
 * F120: DisclaimerFooter required on all consumer screens.
 */

import type { DepartmentCode } from '@/data/departmentPresets';

// ---------------------------------------------------------------------------
// Role mode
// ---------------------------------------------------------------------------

export type RoleMode =
  | 'student'
  | 'intern'
  | 'r1'
  | 'r2'
  | 'r3'
  | 'r4'
  | 'fellow'
  | 'attending'
  | 'researcher';

// ---------------------------------------------------------------------------
// Checklist
// ---------------------------------------------------------------------------

export type CheckListCategory =
  | 'vital'
  | 'lab'
  | 'image'
  | 'plan'
  | 'family'
  | 'custom';

export interface CheckListItem {
  id: string;
  labelKo: string;
  checked: boolean;
  category: CheckListCategory;
}

/** Default checklist items generated per-patient */
export const DEFAULT_CHECKLIST_ITEMS: Omit<CheckListItem, 'id'>[] = [
  { labelKo: 'Vital sign 확인', checked: false, category: 'vital' },
  { labelKo: 'Lab 결과 확인', checked: false, category: 'lab' },
  { labelKo: '영상 follow-up', checked: false, category: 'image' },
  { labelKo: '오늘 plan 정리', checked: false, category: 'plan' },
  { labelKo: '보호자 면담', checked: false, category: 'family' },
];

// ---------------------------------------------------------------------------
// Session
// ---------------------------------------------------------------------------

export type RoundsSessionStatus = 'active' | 'completed' | 'abandoned';

export interface RoundsSession {
  id: string;                       // UUID v4
  startedAt: number;                // Unix ms
  endedAt?: number;                 // Unix ms — set on complete/abandon
  status: RoundsSessionStatus;
  departmentCode: DepartmentCode | null;
  roleMode: RoleMode;
  patientIds: string[];             // ordered RoundsPatient.id array
  /** Running counters for stats */
  totalLookups: number;
  totalMemos: number;
}

// ---------------------------------------------------------------------------
// Patient (alias-only, PHI zero)
// ---------------------------------------------------------------------------

export type RoundsPatientStatus = 'pending' | 'active' | 'done';

/**
 * Display-level filter status shown on the rounds dashboard filter chip row.
 * Separate from RoundsPatientStatus (workflow state) — this is a UI classification
 * set by the clinician per patient (신환 = new admission, etc.).
 * '전체' is the "all" filter value — never stored on a patient record.
 *
 * Round 160: PatientDisplayStatus remains as the canonical general-preset union
 * for tone-color lookup (PATIENT_TONE_COLORS) and backward compat.
 * RoundsPatient.displayStatus is widened to `string` below to accommodate all
 * preset option labels (ESI 1-5, pre-op/OR/POD 1-3, HD day 1/2/3, etc.).
 */
export type PatientDisplayStatus = '신환' | 'TODO' | '중환자' | '퇴원';

/**
 * Tone color palette per PatientDisplayStatus.
 * violet → 신환, brand-teal → TODO, rose → 중환자, emerald → 퇴원, sky → default
 */
export const PATIENT_TONE_COLORS: Record<PatientDisplayStatus | '전체', string> = {
  '신환':  '#7C3AED',
  'TODO':  '#0F7575',
  '중환자': '#E11D48',
  '퇴원':  '#059669',
  '전체':  '#0369A1',
};

export interface RoundsPatient {
  id: string;                       // UUID v4
  sessionId: string;
  /** Alias: bed number + initial consonant + diagnosis hashtag. PHI zero. */
  alias: string;
  /** Diagnosis label (Korean/English). Never a PHI field. */
  diagnosis: string;
  department?: DepartmentCode;
  status: RoundsPatientStatus;
  /**
   * Display classification for the rounds dashboard filter chip row.
   * Set by the clinician from patient detail screen or long-press sheet.
   * Defaults to 'TODO' (general preset first option) on addPatient.
   *
   * Round 160: widened to `string` so all preset option labels are valid.
   * General preset values ('신환','TODO','중환자','퇴원') remain valid strings.
   * Tone color lookup casts to PatientDisplayStatus with fallback (see getTone helper).
   */
  displayStatus?: string;
  /**
   * Optional color override for the room number tile. If absent, derived
   * from displayStatus via PATIENT_TONE_COLORS.
   */
  tone?: string;
  /**
   * Round 157 — per-patient room number (override auto-derivation).
   *
   * Phase-0 의 자동 호실 할당 (settings.roundsStartingRoom + index) 을 무시하고
   * 환자별로 특정 호실 지정 가능. 예: 605호 + 712호 환자가 회진 list 에 함께
   * 있을 때 sequential 적합 안 됨.
   *
   * 사용자 보고: "호실 설정이 아직 미흡하네 ... 연동이 자유롭게 이루어 질 수 있도록"
   *
   * 빈 문자열 / undefined: auto-derive 적용.
   */
  room?: string;
  /**
   * Round 167 — 환자 체중 (kg) + 신기능 (eGFR).
   * 약물 dose calculator (R165 score panel 와 결합) 에 사용.
   * Phase-0: 의사가 직접 입력. Phase 1: EMR sync.
   * F250: 정보 출력만, 권고 X.
   * 유효 범위: weightKg 0.1–300, eGFR 0–200 ml/min/1.73㎡.
   */
  weightKg?: number;
  eGFR?: number;
  /**
   * Short task chips (max 3) shown on the patient card.
   * If absent, derived from checklist labelKo values at render time.
   */
  tasks?: string[];
  /** Free-text plan note. Supplement to structured checklist (Phase 1). */
  plan?: string;
  /**
   * Vital signs snapshot — entered by the clinician from the patient chart.
   * All fields optional. Displayed as a 5-column strip in the detail screen.
   * bp: e.g. "128/76", hr/rr/spo2: numeric, t: numeric (Celsius).
   * These are informational only — not used for any clinical decision logic.
   */
  vitals?: {
    bp?: string;
    hr?: number;
    rr?: number;
    t?: number;
    spo2?: number;
  };
  /**
   * Round 183 — Feature 1: Patient Quick-Flags.
   *
   * Five at-a-glance status toggles set by the clinician.
   * All flags default to false / absent. F250 compliant: no action verbs.
   * Displayed as icon pills on the patient card and editable via PatientQuickFlagsSheet.
   */
  flags?: {
    npo?: boolean;               // 금식
    contactPrecaution?: boolean; // 접촉주의
    dnar?: boolean;              // DNR / Code Status
    allergy?: boolean;           // Allergy 주의
    isolation?: boolean;         // 격리
  };
  /**
   * Round 183 — Feature 4: Critical Labs.
   *
   * Manually-entered critical lab values for Phase 0. Phase 1 will integrate
   * with EMR backend. F250: informational display only, no clinical decisions.
   */
  criticalLabs?: {
    name: string;
    value: string;
    refRange: string;
    severity: 'high' | 'medium' | 'low';
    flagDirection: 'up' | 'down';
  }[];
  checklist: CheckListItem[];
  notes: RoundsNote[];
  guidelineLookups: RoundsLookup[];
  createdAt: number;
  updatedAt: number;
}

// ---------------------------------------------------------------------------
// Note
// ---------------------------------------------------------------------------

export interface RoundsNote {
  id: string;
  content: string;                  // PHI-scanned before save
  createdAt: number;
  source: 'text' | 'voice';
}

// ---------------------------------------------------------------------------
// Guideline lookup record
// ---------------------------------------------------------------------------

export interface RoundsLookup {
  id: string;
  patientId: string;
  timestamp: number;
  query: string;
  guidelineId: string;
  guidelineNameKo: string;
  url: string;                      // society deep link only — no content
  tookMs: number;
}
