/**
 * Round 183 — Feature 4: Critical Labs Reference Ranges
 *
 * Reference ranges and critical thresholds for common lab values.
 * Used by CriticalLabsAlert to auto-determine severity from a raw value string.
 *
 * F250 compliant: display labels are informational nouns only.
 * These are reference values for display/classification only.
 * No clinical decision logic — F250 guard.
 */

export interface LabRef {
  /** Korean display name */
  nameKo: string;
  /** Normal range string for display (e.g. "3.5–5.0") */
  normalRange: string;
  /** Unit string */
  unit: string;
  /** Lower bound of normal range */
  normalLow: number;
  /** Upper bound of normal range */
  normalHigh: number;
  /** Below this → high severity critical */
  criticalLow?: number;
  /** Above this → high severity critical */
  criticalHigh?: number;
}

/**
 * Common lab reference dictionary.
 * Keys are canonical lab name strings used in criticalLabs[].name.
 */
export const CRITICAL_LABS_REFS: Record<string, LabRef> = {
  'K+': {
    nameKo: '칼륨 (K+)',
    normalRange: '3.5–5.0',
    unit: 'mEq/L',
    normalLow: 3.5,
    normalHigh: 5.0,
    criticalLow: 2.5,
    criticalHigh: 6.5,
  },
  'Na+': {
    nameKo: '나트륨 (Na+)',
    normalRange: '135–145',
    unit: 'mEq/L',
    normalLow: 135,
    normalHigh: 145,
    criticalLow: 120,
    criticalHigh: 160,
  },
  'Hgb': {
    nameKo: '헤모글로빈',
    normalRange: '12–17',
    unit: 'g/dL',
    normalLow: 12,
    normalHigh: 17,
    criticalLow: 7,
  },
  'Cr': {
    nameKo: '크레아티닌',
    normalRange: '0.7–1.3',
    unit: 'mg/dL',
    normalLow: 0.7,
    normalHigh: 1.3,
    criticalHigh: 3.0,
  },
  'Lactate': {
    nameKo: '젖산',
    normalRange: '<2.0',
    unit: 'mmol/L',
    normalLow: 0,
    normalHigh: 2.0,
    criticalHigh: 4.0,
  },
  'Glucose': {
    nameKo: '혈당',
    normalRange: '70–200',
    unit: 'mg/dL',
    normalLow: 70,
    normalHigh: 200,
    criticalLow: 40,
    criticalHigh: 500,
  },
  'WBC': {
    nameKo: '백혈구 (WBC)',
    normalRange: '4–10k',
    unit: '/μL',
    normalLow: 4000,
    normalHigh: 10000,
    criticalLow: 1000,
    criticalHigh: 30000,
  },
  'INR': {
    nameKo: 'INR',
    normalRange: '0.9–1.1',
    unit: '',
    normalLow: 0.9,
    normalHigh: 1.1,
    criticalHigh: 5.0,
  },
  'Troponin': {
    nameKo: '트로포닌',
    normalRange: '<0.04',
    unit: 'ng/mL',
    normalLow: 0,
    normalHigh: 0.04,
    criticalHigh: 1.0,
  },
  'Plt': {
    nameKo: '혈소판 (Plt)',
    normalRange: '150–450k',
    unit: '/μL',
    normalLow: 150000,
    normalHigh: 450000,
    criticalLow: 20000,
  },
};

// ---------------------------------------------------------------------------
// Helper: classify a numeric value against a reference
// ---------------------------------------------------------------------------

export type LabSeverity = 'high' | 'medium' | 'low';
export type LabFlagDirection = 'up' | 'down';

export interface LabClassification {
  severity: LabSeverity;
  flagDirection: LabFlagDirection;
  refRange: string;
}

/**
 * Classify a raw numeric string value against a named lab reference.
 * Returns null if the lab name is unknown or value is non-numeric.
 */
export function classifyLabValue(
  labName: string,
  rawValue: string,
): LabClassification | null {
  const ref = CRITICAL_LABS_REFS[labName];
  if (!ref) return null;

  const numeric = parseFloat(rawValue.replace(/[^0-9.\-]/g, ''));
  if (isNaN(numeric)) return null;

  const refRange = `${ref.normalRange} ${ref.unit}`.trim();

  // Critical (high severity)
  if (ref.criticalLow !== undefined && numeric < ref.criticalLow) {
    return { severity: 'high', flagDirection: 'down', refRange };
  }
  if (ref.criticalHigh !== undefined && numeric > ref.criticalHigh) {
    return { severity: 'high', flagDirection: 'up', refRange };
  }

  // Abnormal but not critical (medium severity)
  if (numeric < ref.normalLow) {
    return { severity: 'medium', flagDirection: 'down', refRange };
  }
  if (numeric > ref.normalHigh) {
    return { severity: 'medium', flagDirection: 'up', refRange };
  }

  // Within normal range (low severity — informational)
  return {
    severity: 'low',
    flagDirection: numeric >= (ref.normalLow + ref.normalHigh) / 2 ? 'up' : 'down',
    refRange,
  };
}
