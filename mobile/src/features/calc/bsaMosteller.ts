import type { CalcDef, CalcInputs } from './types';

/**
 * Body Surface Area — Mosteller formula.
 *
 * Public-domain math; widely used for chemo dosing.
 * Formula:  BSA (m²) = √( height_cm × weight_kg / 3600 )
 */
export const BSA_MOSTELLER_DEF: CalcDef = {
  code: 'bsa-mosteller',
  nameKo: '체표면적 (BSA, Mosteller)',
  nameEn: 'Body Surface Area (Mosteller)',
  category: 'drug_dosing',
  categoryKo: '약물·공식',
  description: '항암제·체표면적 기반 용량 계산',
  formulaKo: '√( 키[cm] × 체중[kg] ÷ 3600 )',
  source: 'Mosteller RD, NEJM 1987',
  reviewedAt: null,
  references: [
    'Mosteller RD. Simplified calculation of body-surface area. N Engl J Med. 1987;317(17):1098.',
  ],
  inputs: [
    { kind: 'number', key: 'height', labelKo: '키', unit: 'cm', min: 30, max: 250, example: '170' },
    { kind: 'number', key: 'weight', labelKo: '체중', unit: 'kg', min: 1, max: 300, example: '65' },
  ],
  compute: (i: CalcInputs) => {
    const h = Number(i.height);
    const w = Number(i.weight);
    if (!Number.isFinite(h) || !Number.isFinite(w) || h <= 0 || w <= 0) return null;
    const bsa = Math.sqrt((h * w) / 3600);
    return {
      value: bsa,
      formatted: bsa.toFixed(2),
      unit: 'm²',
    };
  },
};
