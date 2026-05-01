/**
 * 임상 연구 카테고리 — 발견 탭 + /research 화면 공유.
 *
 * 각 토픽은 PubMed search expression 으로 직역. easyPubMedicine 처럼
 * 분과별 hot search term 을 미리 묶어 한 탭으로 펼쳐 보여줌.
 *
 * `query` 는 PubMed [tiab] 필드와 함께 조합해 정밀도 향상 가능 — 일단은
 * Round 18 demo 단계라 plain text. 향후 mesh terms 로 강화.
 */

export interface ResearchTopic {
  key: string;
  labelKo: string;
  labelEn: string;
  emoji: string;
  query: string;
  /** 짧은 한국어 설명 — 카드 sub */
  hint: string;
}

export interface ResearchCategory {
  key: string;
  labelKo: string;
  labelEn: string;
  emoji: string;
  topics: ResearchTopic[];
}

export const RESEARCH_CATEGORIES: ResearchCategory[] = [
  {
    key: 'cardiology',
    labelKo: '순환기',
    labelEn: 'Cardiology',
    emoji: '❤️',
    topics: [
      { key: 'af', labelKo: '심방세동', labelEn: 'Atrial fibrillation', emoji: '💓', query: 'atrial fibrillation anticoagulation', hint: 'AF + 항응고' },
      { key: 'hf', labelKo: '심부전', labelEn: 'Heart failure', emoji: '🫀', query: 'heart failure SGLT2', hint: 'HF + SGLT2' },
      { key: 'acs', labelKo: '급성관상동맥증후군', labelEn: 'ACS', emoji: '🚨', query: 'acute coronary syndrome STEMI primary PCI', hint: 'STEMI / PCI' },
      { key: 'htn', labelKo: '고혈압', labelEn: 'Hypertension', emoji: '🩺', query: 'hypertension target blood pressure', hint: '목표 혈압' },
    ],
  },
  {
    key: 'infectious_disease',
    labelKo: '감염',
    labelEn: 'Infectious Disease',
    emoji: '🦠',
    topics: [
      { key: 'sepsis', labelKo: '패혈증', labelEn: 'Sepsis', emoji: '⚠️', query: 'sepsis qSOFA early antibiotic', hint: '조기 항생제' },
      { key: 'cap', labelKo: '지역사회폐렴', labelEn: 'CAP', emoji: '🫁', query: 'community-acquired pneumonia antibiotic', hint: 'CAP 항생제' },
      { key: 'covid', labelKo: 'COVID-19', labelEn: 'COVID-19', emoji: '😷', query: 'COVID-19 long covid treatment', hint: 'long covid' },
      { key: 'uti', labelKo: '요로감염', labelEn: 'UTI', emoji: '💧', query: 'urinary tract infection recurrent', hint: '재발성 UTI' },
    ],
  },
  {
    key: 'endocrinology',
    labelKo: '내분비',
    labelEn: 'Endocrinology',
    emoji: '🧬',
    topics: [
      { key: 'dm', labelKo: '당뇨병', labelEn: 'Diabetes', emoji: '🍬', query: 'type 2 diabetes GLP-1 SGLT2', hint: 'T2DM 약물' },
      { key: 'thyroid', labelKo: '갑상선', labelEn: 'Thyroid', emoji: '🦋', query: 'thyroid nodule TIRADS', hint: '결절 / TIRADS' },
      { key: 'osteoporosis', labelKo: '골다공증', labelEn: 'Osteoporosis', emoji: '🦴', query: 'osteoporosis denosumab romosozumab', hint: '신약' },
      { key: 'obesity', labelKo: '비만', labelEn: 'Obesity', emoji: '⚖️', query: 'obesity semaglutide tirzepatide', hint: '비만 신약' },
    ],
  },
  {
    key: 'pulmonology',
    labelKo: '호흡기',
    labelEn: 'Pulmonology',
    emoji: '🫁',
    topics: [
      { key: 'copd', labelKo: 'COPD', labelEn: 'COPD', emoji: '💨', query: 'COPD exacerbation triple therapy', hint: '급성 악화' },
      { key: 'asthma', labelKo: '천식', labelEn: 'Asthma', emoji: '😮‍💨', query: 'asthma biologics severe', hint: '중증 천식' },
      { key: 'pe', labelKo: '폐색전', labelEn: 'PE', emoji: '🚑', query: 'pulmonary embolism Wells score', hint: 'Wells / PERC' },
      { key: 'lung_ca', labelKo: '폐암 선별', labelEn: 'Lung CA screening', emoji: '🩻', query: 'lung cancer screening LDCT', hint: 'LDCT' },
    ],
  },
  {
    key: 'critical_care',
    labelKo: '중환자',
    labelEn: 'Critical Care',
    emoji: '🚨',
    topics: [
      { key: 'ards', labelKo: 'ARDS', labelEn: 'ARDS', emoji: '🫁', query: 'ARDS prone position lung protective', hint: '복와위' },
      { key: 'shock', labelKo: 'Shock', labelEn: 'Shock', emoji: '⚡', query: 'septic shock norepinephrine', hint: '승압제' },
      { key: 'sedation', labelKo: '진정', labelEn: 'ICU sedation', emoji: '😴', query: 'ICU sedation dexmedetomidine', hint: '데메' },
      { key: 'aki', labelKo: '급성신손상', labelEn: 'AKI', emoji: '💧', query: 'acute kidney injury KDIGO', hint: 'KDIGO' },
    ],
  },
  {
    key: 'nephrology',
    labelKo: '신장',
    labelEn: 'Nephrology',
    emoji: '💧',
    topics: [
      { key: 'ckd', labelKo: '만성신부전', labelEn: 'CKD', emoji: '🩸', query: 'chronic kidney disease SGLT2 finerenone', hint: 'CKD 약물' },
      { key: 'dialysis', labelKo: '투석', labelEn: 'Dialysis', emoji: '🩺', query: 'hemodialysis vascular access', hint: 'HD access' },
      { key: 'electrolyte', labelKo: '전해질', labelEn: 'Electrolytes', emoji: '🧂', query: 'hyponatremia SIADH treatment', hint: '저나트륨' },
    ],
  },
  {
    key: 'neurology',
    labelKo: '신경',
    labelEn: 'Neurology',
    emoji: '🧠',
    topics: [
      { key: 'stroke', labelKo: '뇌졸중', labelEn: 'Stroke', emoji: '🧠', query: 'ischemic stroke thrombectomy tenecteplase', hint: 'EVT / tNK' },
      { key: 'epilepsy', labelKo: '간질', labelEn: 'Epilepsy', emoji: '⚡', query: 'epilepsy first seizure management', hint: '첫 발작' },
      { key: 'dementia', labelKo: '치매', labelEn: 'Dementia', emoji: '🧓', query: 'Alzheimer lecanemab donanemab', hint: '신약' },
    ],
  },
  {
    key: 'oncology',
    labelKo: '종양',
    labelEn: 'Oncology',
    emoji: '🎗️',
    topics: [
      { key: 'breast', labelKo: '유방암', labelEn: 'Breast CA', emoji: '🎀', query: 'breast cancer adjuvant CDK4/6', hint: '보조요법' },
      { key: 'lung_tx', labelKo: '폐암 치료', labelEn: 'Lung CA tx', emoji: '🫁', query: 'non-small cell lung cancer immunotherapy', hint: '면역항암' },
      { key: 'crc', labelKo: '대장암', labelEn: 'Colorectal CA', emoji: '🩺', query: 'colorectal cancer KRAS BRAF', hint: '돌연변이' },
    ],
  },
];

/** Flat list of all topics for global search */
export function allTopics(): ResearchTopic[] {
  return RESEARCH_CATEGORIES.flatMap((c) => c.topics);
}

export function getCategory(key: string): ResearchCategory | undefined {
  return RESEARCH_CATEGORIES.find((c) => c.key === key);
}

export function getTopic(key: string): ResearchTopic | undefined {
  return allTopics().find((t) => t.key === key);
}
