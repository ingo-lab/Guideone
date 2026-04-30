import type { CalcDef, CalcInputs, CalcResult } from './types';

/**
 * BMI — Body Mass Index with Korean (KSSO 2018) cut-offs.
 *
 * KSSO cut-offs are stricter than WHO for Asian populations:
 *   < 18.5      저체중
 *   18.5-22.9   정상
 *   23.0-24.9   과체중
 *   25.0-29.9   1단계 비만
 *   30.0-34.9   2단계 비만
 *   ≥ 35.0      3단계 비만 (고도비만)
 */
export const BMI_DEF: CalcDef = {
  code: 'bmi',
  nameKo: 'BMI (체질량지수)',
  nameEn: 'Body Mass Index',
  category: 'drug_dosing',
  categoryKo: '약물·공식',
  description: '체질량지수 — 한국(KSSO 2018) 기준 분류',
  formulaKo: '체중[kg] ÷ 키[m]²',
  source: 'KSSO 2018 (Korean Society for the Study of Obesity)',
  reviewedAt: null,
  references: [
    'Seo MH, et al. 2018 Korean Society for the Study of Obesity Guideline for the Management of Obesity in Korea. J Obes Metab Syndr. 2019;28(1):40-45.',
  ],
  inputs: [
    { kind: 'number', key: 'height', labelKo: '키', unit: 'cm', min: 30, max: 250, example: '170' },
    { kind: 'number', key: 'weight', labelKo: '체중', unit: 'kg', min: 1, max: 300, example: '65' },
  ],
  compute: (i: CalcInputs): CalcResult | null => {
    const cm = Number(i.height);
    const kg = Number(i.weight);
    if (!Number.isFinite(cm) || !Number.isFinite(kg) || cm <= 0 || kg <= 0) return null;
    const m = cm / 100;
    const bmi = kg / (m * m);

    let tierLabelKo: string;
    let tierSeverity: CalcResult['tierSeverity'];
    if (bmi < 18.5) {
      tierLabelKo = '저체중';
      tierSeverity = 'low';
    } else if (bmi < 23) {
      tierLabelKo = '정상';
      tierSeverity = 'normal';
    } else if (bmi < 25) {
      tierLabelKo = '과체중';
      tierSeverity = 'medium';
    } else if (bmi < 30) {
      tierLabelKo = '1단계 비만';
      tierSeverity = 'high';
    } else if (bmi < 35) {
      tierLabelKo = '2단계 비만';
      tierSeverity = 'high';
    } else {
      tierLabelKo = '3단계 비만 (고도비만)';
      tierSeverity = 'high';
    }

    return {
      value: bmi,
      formatted: bmi.toFixed(1),
      unit: 'kg/m²',
      tierLabelKo,
      tierSeverity,
      tierSubtitle: 'KSSO 2018 기준 (한국·아시아인)',
    };
  },
};
