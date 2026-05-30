/**
 * R174 — 외래 (OPD) domain types.
 *
 * 개원의 + OPD-heavy 분과 (FM, OPD-fellow) segment 전용.
 * 회진 (inpatient rounds) 과 분리 — 환자 life-cycle 차원이 다름:
 *   - 회진: in-house, daily, multi-day
 *   - OPD: scheduled visit, single touch, recurring (만성관리 N개월 주기)
 *
 * F250: chiefComplaint 자유 텍스트 → user 입력. 액션 동사 (처방·투여·
 *   권고·시행·진단) 사용 금지. 저장 시 길이 check + 단순 trim.
 *
 * PHI: patientAlias 만 저장. 실명/주민번호/차트번호 X.
 *   alias-guard contract (aliasGuard.ts) 와 동일.
 */

/** 한국 외래 표준 visit type 4개 — 청구 기준. */
export type VisitType = '초진' | '재진' | '만성관리' | '검사결과';

export const VISIT_TYPES: readonly VisitType[] = [
  '초진',
  '재진',
  '만성관리',
  '검사결과',
] as const;

/** Visit type 별 한국어 1-line 설명 — UI tooltip 용. */
export const VISIT_TYPE_DESCRIPTION: Record<VisitType, string> = {
  초진: '첫 방문',
  재진: '동일 질환 재방문',
  만성관리: '만성질환 정기 추적',
  검사결과: '검사 결과 확인 방문',
};

/** Visit type 별 색 — accent / sky / amber / violet (tailwind class strings). */
export const VISIT_TYPE_COLOR: Record<VisitType, string> = {
  초진: 'bg-accent-50 dark:bg-accent-900/30 border-accent-200 dark:border-accent-700 text-accent-700 dark:text-accent-300',
  재진: 'bg-sky-50 dark:bg-sky-900/30 border-sky-200 dark:border-sky-700 text-sky-700 dark:text-sky-300',
  만성관리:
    'bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-700 text-amber-700 dark:text-amber-300',
  검사결과:
    'bg-violet-50 dark:bg-violet-900/30 border-violet-200 dark:border-violet-700 text-violet-700 dark:text-violet-300',
};

export interface OpdVisit {
  /** Stable id — `v_<base36>` format. */
  id: string;

  /** Patient alias (≤ 12 chars). MUST pass aliasGuard before save. */
  patientAlias: string;

  visitType: VisitType;

  /** Scheduled time (ms epoch). */
  scheduledAt: number;

  /** Arrived time — set when visit starts. */
  arrivedAt?: number;

  /** Completed time — set when visit ends. */
  completedAt?: number;

  /**
   * 주증상 (chief complaint) — free text, ≤ 200 chars.
   * F250: user 입력 그대로 저장 (앱이 동사 권고 X).
   */
  chiefComplaint?: string;

  /** 만성질환 list — short Korean labels (예: 고혈압, 당뇨, 이상지질혈증). */
  chronicConditions: readonly string[];

  /** 다음 예약 (ms epoch). 만성관리 visit 종료 시 자동 제안 가능. */
  nextScheduledAt?: number;

  /** 자유 메모 — ≤ 500 chars, F250 가드. */
  notes?: string;

  /** Audit: 생성 시각 (immutable). */
  createdAt: number;

  /** Audit: 마지막 수정 시각. */
  updatedAt: number;
}

/** Input for `createVisit` — id/timestamps 자동 생성. */
export type OpdVisitInput = Omit<
  OpdVisit,
  'id' | 'createdAt' | 'updatedAt' | 'arrivedAt' | 'completedAt'
>;

/** Partial update — id 외 모든 필드 optional. */
export type OpdVisitUpdate = Partial<Omit<OpdVisit, 'id' | 'createdAt'>>;

// ---------------------------------------------------------------------------
// Length guards
// ---------------------------------------------------------------------------

export const OPD_LIMITS = {
  patientAlias: 12,
  chiefComplaint: 200,
  notes: 500,
  chronicCondition: 30,
  chronicConditionsMax: 10,
} as const;

export type ValidateResult = { ok: true } | { ok: false; reason: string };

/**
 * 길이 가드 — store 호출 전 validation.
 * F250 / PHI guard 는 store 안에서 또 적용.
 */
export function validateOpdInput(input: OpdVisitInput): ValidateResult {
  if (!input.patientAlias || input.patientAlias.length > OPD_LIMITS.patientAlias) {
    return { ok: false, reason: `patientAlias 1-${OPD_LIMITS.patientAlias}자` };
  }
  if (input.chiefComplaint && input.chiefComplaint.length > OPD_LIMITS.chiefComplaint) {
    return { ok: false, reason: `chiefComplaint ≤ ${OPD_LIMITS.chiefComplaint}자` };
  }
  if (input.notes && input.notes.length > OPD_LIMITS.notes) {
    return { ok: false, reason: `notes ≤ ${OPD_LIMITS.notes}자` };
  }
  if (input.chronicConditions.length > OPD_LIMITS.chronicConditionsMax) {
    return { ok: false, reason: `chronicConditions ≤ ${OPD_LIMITS.chronicConditionsMax}개` };
  }
  for (const c of input.chronicConditions) {
    if (c.length > OPD_LIMITS.chronicCondition) {
      return { ok: false, reason: `chronicCondition 각 ≤ ${OPD_LIMITS.chronicCondition}자` };
    }
  }
  return { ok: true };
}
