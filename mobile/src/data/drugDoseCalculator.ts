/**
 * Round 167 — Drug dose calculator helper
 *
 * F250 준수:
 *   - displayDose 는 수치/범위 출력만. "처방"/"투여"/"시행"/"권고"/"처치" 절대 X.
 *   - warnings 는 정보 표현만.
 *   - safetyLabel: 'reference' | 'caution' | 'contraindicated' — 정보 라벨.
 *
 * 이 파일은 drugDoseCatalog.ts 의 static data 를 읽는 순수 함수 집합.
 * DB / 네트워크 / 파일 I/O 없음.
 */

import {
  getDrug,
  type DrugDose,
  type EGFRStageEntry,
} from './drugDoseCatalog';

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export interface DoseCalcInput {
  drugId: string;
  /** 체중 (kg). 없으면 weight-based formula 계산 불가. */
  weightKg?: number;
  /** eGFR (mL/min/1.73m²). 없으면 eGFR-dependent drug 경고. */
  eGFR?: number;
}

export interface DoseCalcResult {
  drug: DrugDose;
  /** 계산된 dose 표현 (예: '750 mg q8-12h 참고'). F250 — 액션 동사 X. */
  displayDose: string;
  /** 안전 범위 / 조정 참고 문자열 (있을 때만) */
  safeRange?: string;
  /** 경고 목록 (정보용). F250 — 액션 동사 X. */
  warnings: string[];
  /** F250 안전 정보 라벨 */
  safetyLabel: 'reference' | 'caution' | 'contraindicated';
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/** 소수 2자리 반올림 후 깔끔하게 표현 */
function fmt(n: number): string {
  return parseFloat(n.toFixed(2)).toString();
}

/** eGFR stage 배열에서 현재 eGFR 에 해당하는 stage 반환 */
function findEGFRStage(
  stages: EGFRStageEntry[],
  eGFR: number,
): EGFRStageEntry | undefined {
  return stages.find((s) => {
    const aboveMin = eGFR >= s.min;
    const belowMax = s.max === null || eGFR < s.max;
    return aboveMin && belowMax;
  });
}

/** params 에서 특정 키를 unknown 으로부터 안전하게 읽기 */
function readParam<T>(
  params: Record<string, unknown>,
  key: string,
): T | undefined {
  const val = params[key];
  return val as T | undefined;
}

// ---------------------------------------------------------------------------
// Main calculator
// ---------------------------------------------------------------------------

/**
 * 약물 ID + 환자 정보를 입력받아 참고 dose 계산 결과 반환.
 *
 * null 반환 조건:
 *   - 존재하지 않는 drugId
 *   - weightKg <= 0
 *   - eGFR < 0
 */
export function calculateDose(input: DoseCalcInput): DoseCalcResult | null {
  const { drugId, weightKg, eGFR } = input;

  // Input guard — reject invalid numerics
  if (weightKg !== undefined && weightKg <= 0) return null;
  if (eGFR !== undefined && eGFR < 0) return null;

  const drug = getDrug(drugId);
  if (!drug) return null;

  const warnings: string[] = [];
  let displayDose = '';
  let safeRange: string | undefined;
  let safetyLabel: DoseCalcResult['safetyLabel'] = 'reference';

  switch (drug.formulaType) {
    // -----------------------------------------------------------------------
    case 'fixed': {
      const dose = readParam<string>(drug.params, 'dose') ?? '';
      displayDose = dose;
      break;
    }

    // -----------------------------------------------------------------------
    case 'weight-mg-per-kg': {
      if (weightKg === undefined) {
        displayDose = '체중 입력 필요';
        warnings.push('체중(kg) 정보 없음 — 참고 용량 계산 불가');
        safetyLabel = 'caution';
        break;
      }

      const mgPerKgMin = readParam<number>(drug.params, 'mgPerKgMin') ?? 0;
      const mgPerKgMax = readParam<number>(drug.params, 'mgPerKgMax') ?? 0;
      const frequency = readParam<string>(drug.params, 'frequency') ?? '';
      const maxDoseMg = readParam<number>(drug.params, 'maxDoseMg');
      const maxDailyMg = readParam<number>(drug.params, 'maxDailyMg');

      let doseMin = weightKg * mgPerKgMin;
      let doseMax = weightKg * mgPerKgMax;

      // Cap to single-dose max
      if (maxDoseMg !== undefined) {
        if (doseMax > maxDoseMg) {
          doseMax = maxDoseMg;
          warnings.push(`단회 최대 용량 ${maxDoseMg} mg 상한 적용 참고`);
        }
        if (doseMin > maxDoseMg) doseMin = maxDoseMg;
      }

      displayDose =
        doseMin === doseMax
          ? `${fmt(doseMin)} mg ${frequency}`
          : `${fmt(doseMin)}-${fmt(doseMax)} mg ${frequency}`;

      if (maxDailyMg !== undefined) {
        safeRange = `일 최대 ${maxDailyMg} mg 상한 참고`;
      }

      break;
    }

    // -----------------------------------------------------------------------
    case 'weight-eGFR': {
      if (weightKg === undefined) {
        displayDose = '체중 입력 필요';
        warnings.push('체중(kg) 정보 없음 — 참고 용량 계산 불가');
        safetyLabel = 'caution';
        break;
      }

      const mgPerKgMin = readParam<number>(drug.params, 'mgPerKgMin') ?? 0;
      const mgPerKgMax = readParam<number>(drug.params, 'mgPerKgMax') ?? 0;
      const frequency = readParam<string>(drug.params, 'frequency') ?? '';
      const eGFRCutoffReduce = readParam<number>(drug.params, 'eGFRCutoffReduce');
      const eGFRCutoffContraindicated = readParam<number>(
        drug.params,
        'eGFRCutoffContraindicated',
      );
      const reducedDose = readParam<string>(drug.params, 'reducedDose');

      const doseMin = weightKg * mgPerKgMin;
      const doseMax = weightKg * mgPerKgMax;

      displayDose =
        doseMin === doseMax
          ? `${fmt(doseMin)} mg ${frequency}`
          : `${fmt(doseMin)}-${fmt(doseMax)} mg ${frequency}`;

      if (eGFR === undefined) {
        warnings.push('eGFR 정보 없음 — 신기능 기반 간격 조정 참고 불가');
        safetyLabel = 'caution';
      } else if (
        eGFRCutoffContraindicated !== undefined &&
        eGFR < eGFRCutoffContraindicated
      ) {
        warnings.push(
          `eGFR ${eGFR} — 금기 범위 참고 (기준: <${eGFRCutoffContraindicated})`,
        );
        safetyLabel = 'contraindicated';
      } else if (eGFRCutoffReduce !== undefined && eGFR < eGFRCutoffReduce) {
        warnings.push(
          `eGFR ${eGFR} — 용량/간격 조정 참고 (기준: <${eGFRCutoffReduce})`,
        );
        if (reducedDose) safeRange = reducedDose;
        safetyLabel = 'caution';
      }

      break;
    }

    // -----------------------------------------------------------------------
    case 'eGFR-stage': {
      if (eGFR === undefined) {
        displayDose = 'eGFR 입력 필요';
        warnings.push('eGFR 정보 없음 — 신기능 단계별 참고 용량 계산 불가');
        safetyLabel = 'caution';
        break;
      }

      const rawStages = drug.params['stages'];
      if (!Array.isArray(rawStages) || rawStages.length === 0) {
        displayDose = '참고 용량 정보 없음';
        break;
      }

      const stages = rawStages as EGFRStageEntry[];
      const stage = findEGFRStage(stages, eGFR);

      if (!stage) {
        displayDose = '해당 eGFR 범위 데이터 없음';
        warnings.push(`eGFR ${eGFR} — 정의된 범위 외 참고`);
        safetyLabel = 'caution';
        break;
      }

      displayDose = stage.dose;

      if (stage.contraindicated) {
        warnings.push(
          `eGFR ${eGFR} — 금기 범위 참고 (관련 전문 자료 확인 참고)`,
        );
        safetyLabel = 'contraindicated';
      } else if (eGFR < 30) {
        warnings.push(`eGFR ${eGFR} — 신기능 저하 주의 참고`);
        safetyLabel = 'caution';
      }

      break;
    }
  }

  return {
    drug,
    displayDose,
    safeRange,
    warnings,
    safetyLabel,
  };
}
