import type { ScoreDef } from './types';

/**
 * Child-Pugh Score — hepatic reserve classification (A/B/C).
 * Child CG, Turcotte JG. Surgery 1964; Pugh RN et al., Br J Surg 1973.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * Five parameters; each scored 1–3.
 * Total 5–15 points → Class A / B / C.
 * Tier labels descriptive ONLY — no action verbs per spec §2.2.
 */
export const CHILD_PUGH_DEF: ScoreDef = {
  code: 'child-pugh',
  nameKo: 'Child-Pugh Score',
  nameEn: 'Child-Pugh Classification',
  category: 'hepatic',
  categoryKo: '간',
  description: '간경변 예비능 및 수술 위험 분류 (A/B/C)',
  source: 'Child & Turcotte 1964; Pugh et al., Br J Surg 1973',
  reviewedAt: null,
  relatedGuidelineUrl: 'http://www.kasl.org/',
  references: [
    'Child CG, Turcotte JG. Surgery and portal hypertension. In: Child CG, ed. The Liver and Portal Hypertension. Philadelphia: Saunders; 1964:1-85.',
    'Pugh RN, Murray-Lyon IM, Dawson JL, et al. Transection of the oesophagus for bleeding oesophageal varices. Br J Surg. 1973;60(8):646-649.',
    'Cholongitas E, Papatheodoridis GV, Vangeli M, et al. Systematic review: the model for end-stage liver disease—should it replace Child-Pugh\'s classification for assessing prognosis in cirrhosis? Aliment Pharmacol Ther. 2005;22(11-12):1079-1089.',
  ],
  items: [
    // 빌리루빈 — 하나 선택 (기저점 포함: 최소 총합 5)
    {
      key: 'bili_1',
      labelKo: '빌리루빈 < 2 mg/dL',
      labelEn: 'Bilirubin < 2 mg/dL',
      weight: 1,
      detailKo: '빌리루빈 그룹에서 하나만 선택',
    },
    {
      key: 'bili_2',
      labelKo: '빌리루빈 2–3 mg/dL',
      labelEn: 'Bilirubin 2–3 mg/dL',
      weight: 2,
      detailKo: '빌리루빈 그룹에서 하나만 선택',
    },
    {
      key: 'bili_3',
      labelKo: '빌리루빈 > 3 mg/dL',
      labelEn: 'Bilirubin > 3 mg/dL',
      weight: 3,
      detailKo: '빌리루빈 그룹에서 하나만 선택',
    },
    // 알부민 — 하나 선택
    {
      key: 'alb_1',
      labelKo: '알부민 > 3.5 g/dL',
      labelEn: 'Albumin > 3.5 g/dL',
      weight: 1,
      detailKo: '알부민 그룹에서 하나만 선택',
    },
    {
      key: 'alb_2',
      labelKo: '알부민 2.8–3.5 g/dL',
      labelEn: 'Albumin 2.8–3.5 g/dL',
      weight: 2,
      detailKo: '알부민 그룹에서 하나만 선택',
    },
    {
      key: 'alb_3',
      labelKo: '알부민 < 2.8 g/dL',
      labelEn: 'Albumin < 2.8 g/dL',
      weight: 3,
      detailKo: '알부민 그룹에서 하나만 선택',
    },
    // INR — 하나 선택
    {
      key: 'inr_1',
      labelKo: 'INR < 1.7',
      labelEn: 'INR < 1.7',
      weight: 1,
      detailKo: 'INR 그룹에서 하나만 선택',
    },
    {
      key: 'inr_2',
      labelKo: 'INR 1.7–2.3',
      labelEn: 'INR 1.7–2.3',
      weight: 2,
      detailKo: 'INR 그룹에서 하나만 선택',
    },
    {
      key: 'inr_3',
      labelKo: 'INR > 2.3',
      labelEn: 'INR > 2.3',
      weight: 3,
      detailKo: 'INR 그룹에서 하나만 선택',
    },
    // 복수 — 하나 선택
    {
      key: 'ascites_none',
      labelKo: '복수 없음',
      labelEn: 'No ascites',
      weight: 1,
      detailKo: '복수 그룹에서 하나만 선택',
    },
    {
      key: 'ascites_mild',
      labelKo: '복수 경도 (이뇨제 반응)',
      labelEn: 'Mild ascites (responds to diuretics)',
      weight: 2,
      detailKo: '복수 그룹에서 하나만 선택',
    },
    {
      key: 'ascites_severe',
      labelKo: '복수 중증 (불응성)',
      labelEn: 'Moderate to severe ascites (refractory)',
      weight: 3,
      detailKo: '복수 그룹에서 하나만 선택',
    },
    // 간성 뇌증 — 하나 선택
    {
      key: 'he_none',
      labelKo: '간성 뇌증 없음',
      labelEn: 'No hepatic encephalopathy',
      weight: 1,
      detailKo: '뇌증 그룹에서 하나만 선택',
    },
    {
      key: 'he_mild',
      labelKo: '간성 뇌증 Grade I–II',
      labelEn: 'Hepatic encephalopathy Grade I–II',
      weight: 2,
      detailKo: '뇌증 그룹에서 하나만 선택',
    },
    {
      key: 'he_severe',
      labelKo: '간성 뇌증 Grade III–IV',
      labelEn: 'Hepatic encephalopathy Grade III–IV',
      weight: 3,
      detailKo: '뇌증 그룹에서 하나만 선택',
    },
  ],
  tiers: [
    {
      range: [-Infinity, 6],
      severity: 'low',
      labelKo: 'Class A — 간기능 양호',
    },
    {
      range: [7, 9],
      severity: 'medium',
      labelKo: 'Class B — 중등도 저하',
    },
    {
      range: [10, Infinity],
      severity: 'high',
      labelKo: 'Class C — 중증 저하',
    },
  ],
};
