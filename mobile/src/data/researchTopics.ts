/**
 * 임상 연구 카테고리 — 발견 탭 + /research 화면 공유.
 *
 * 각 토픽은 PubMed search expression 으로 직역. easyPubMedicine 처럼
 * 분과별 hot search term 을 미리 묶어 한 탭으로 펼쳐 보여줌.
 *
 * `query` 는 PubMed [tiab] 필드와 함께 조합해 정밀도 향상 가능 — 일단은
 * plain text. 향후 mesh terms 로 강화.
 *
 * POPULAR_TOPICS: 26개 분과에 걸쳐 30+ 인기 토픽 (Round 19).
 * 태그: 뜨는 | 필독 | 한국 | 신토픽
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

/** 태그 분류 */
export type PopularTag = '뜨는' | '필독' | '한국' | '신토픽';

/** 인기 토픽 — 분과 가로지르는 큐레이션 */
export interface PopularTopic {
  id: string;
  labelKo: string;
  labelEn: string;
  query: string;
  specialty: string;
  tag: PopularTag;
  emoji: string;
}

export const POPULAR_TOPICS: PopularTopic[] = [
  // ── 뜨는 ───────────────────────────────────────────────────────────────────
  {
    id: 'glp1_hf',
    labelKo: 'GLP-1과 심부전',
    labelEn: 'GLP-1 in Heart Failure',
    query: 'semaglutide tirzepatide heart failure outcomes',
    specialty: 'cardiology',
    tag: '뜨는',
    emoji: '🫀',
  },
  {
    id: 'long_covid',
    labelKo: '장기 코로나',
    labelEn: 'Long COVID',
    query: 'long COVID post-acute sequelae SARS-CoV-2 treatment',
    specialty: 'infectious_disease',
    tag: '뜨는',
    emoji: '😷',
  },
  {
    id: 'ai_emr',
    labelKo: 'AI EMR 환각',
    labelEn: 'EMR AI Hallucination',
    query: 'large language model clinical hallucination electronic health record',
    specialty: 'digital_health',
    tag: '뜨는',
    emoji: '🤖',
  },
  {
    id: 'pocd',
    labelKo: '수술 후 인지장애',
    labelEn: 'Post-op Cognitive Dysfunction',
    query: 'postoperative cognitive dysfunction POCD elderly',
    specialty: 'anesthesiology',
    tag: '뜨는',
    emoji: '🧠',
  },
  {
    id: 'vaccine_wane',
    labelKo: '백신 면역력 감쇠',
    labelEn: 'Vaccine Immunity Waning',
    query: 'vaccine waning immunity booster COVID influenza',
    specialty: 'infectious_disease',
    tag: '뜨는',
    emoji: '💉',
  },
  {
    id: 'digital_therapeutics',
    labelKo: '디지털 치료제',
    labelEn: 'Digital Therapeutics',
    query: 'digital therapeutics prescription app clinical trial',
    specialty: 'digital_health',
    tag: '뜨는',
    emoji: '📱',
  },
  {
    id: 'glp1_nafld',
    labelKo: 'GLP-1과 지방간',
    labelEn: 'GLP-1 in NASH/MAFLD',
    query: 'semaglutide NASH MAFLD fibrosis liver',
    specialty: 'gastroenterology',
    tag: '뜨는',
    emoji: '🩺',
  },
  // ── 필독 ───────────────────────────────────────────────────────────────────
  {
    id: 'exercise_guideline',
    labelKo: '운동요법 가이드라인',
    labelEn: 'Exercise Prescription',
    query: 'exercise prescription physical activity guideline chronic disease',
    specialty: 'sports_medicine',
    tag: '필독',
    emoji: '🏃',
  },
  {
    id: 'stroke_evt',
    labelKo: '뇌졸중 혈전제거술',
    labelEn: 'Stroke Thrombectomy',
    query: 'ischemic stroke mechanical thrombectomy extended window',
    specialty: 'neurology',
    tag: '필독',
    emoji: '🧠',
  },
  {
    id: 'ards_prone',
    labelKo: 'ARDS 복와위',
    labelEn: 'ARDS Prone Positioning',
    query: 'ARDS prone positioning lung protective ventilation outcomes',
    specialty: 'critical_care',
    tag: '필독',
    emoji: '🫁',
  },
  {
    id: 'hf_sglt2',
    labelKo: '심부전 SGLT2',
    labelEn: 'HFrEF SGLT2 inhibitor',
    query: 'heart failure reduced ejection fraction dapagliflozin empagliflozin',
    specialty: 'cardiology',
    tag: '필독',
    emoji: '💊',
  },
  {
    id: 'dm_glp1_cvot',
    labelKo: 'T2DM 심혈관 결과',
    labelEn: 'T2DM Cardiovascular Outcomes',
    query: 'type 2 diabetes cardiovascular outcomes trial CVOT GLP-1 SGLT2',
    specialty: 'endocrinology',
    tag: '필독',
    emoji: '🍬',
  },
  {
    id: 'sepsis_bundle',
    labelKo: '패혈증 번들',
    labelEn: 'Sepsis Hour-1 Bundle',
    query: 'sepsis surviving sepsis campaign hour-1 bundle antibiotics',
    specialty: 'critical_care',
    tag: '필독',
    emoji: '⚠️',
  },
  {
    id: 'antibiotic_stewardship',
    labelKo: '항생제 스튜어드십',
    labelEn: 'Antibiotic Stewardship',
    query: 'antibiotic stewardship program resistance outcomes hospital',
    specialty: 'infectious_disease',
    tag: '필독',
    emoji: '💊',
  },
  {
    id: 'ckd_progression',
    labelKo: 'CKD 진행 억제',
    labelEn: 'CKD Progression',
    query: 'chronic kidney disease progression SGLT2 finerenone kidney outcomes',
    specialty: 'nephrology',
    tag: '필독',
    emoji: '💧',
  },
  // ── 한국 ───────────────────────────────────────────────────────────────────
  {
    id: 'korea_gastric_ca',
    labelKo: '한국 위암 코호트',
    labelEn: 'Korean Gastric CA Cohort',
    query: 'gastric cancer Korean cohort endoscopic resection survival',
    specialty: 'gastroenterology',
    tag: '한국',
    emoji: '🇰🇷',
  },
  {
    id: 'korea_copd',
    labelKo: '한국 COPD 연구',
    labelEn: 'Korean COPD Study',
    query: 'COPD Korean cohort exacerbation prevalence',
    specialty: 'pulmonology',
    tag: '한국',
    emoji: '🇰🇷',
  },
  {
    id: 'korea_hbv',
    labelKo: '한국 B형 간염',
    labelEn: 'Korean HBV Treatment',
    query: 'hepatitis B Korean guideline tenofovir entecavir HCC',
    specialty: 'gastroenterology',
    tag: '한국',
    emoji: '🇰🇷',
  },
  {
    id: 'korea_af',
    labelKo: '한국 심방세동 레지스트리',
    labelEn: 'Korean AF Registry',
    query: 'atrial fibrillation Korean registry NOAC stroke prevention',
    specialty: 'cardiology',
    tag: '한국',
    emoji: '🇰🇷',
  },
  {
    id: 'korea_thyroid',
    labelKo: '한국 갑상선암 과잉진단',
    labelEn: 'Korean Thyroid Overdiagnosis',
    query: 'thyroid cancer overdiagnosis Korea active surveillance',
    specialty: 'endocrinology',
    tag: '한국',
    emoji: '🇰🇷',
  },
  {
    id: 'korea_colorectal',
    labelKo: '한국 대장암 선별',
    labelEn: 'Korean Colorectal Screening',
    query: 'colorectal cancer screening colonoscopy Korean national program',
    specialty: 'gastroenterology',
    tag: '한국',
    emoji: '🇰🇷',
  },
  // ── 신토픽 ─────────────────────────────────────────────────────────────────
  {
    id: 'ai_radiology',
    labelKo: 'AI 영상판독',
    labelEn: 'AI Radiology',
    query: 'artificial intelligence radiology deep learning diagnostic accuracy',
    specialty: 'radiology',
    tag: '신토픽',
    emoji: '🩻',
  },
  {
    id: 'gut_microbiome_mental',
    labelKo: '장-뇌 축 정신건강',
    labelEn: 'Gut-Brain Axis Mental Health',
    query: 'gut microbiome mental health depression anxiety intervention',
    specialty: 'psychiatry',
    tag: '신토픽',
    emoji: '🧫',
  },
  {
    id: 'obesity_pharmacotherapy',
    labelKo: '비만 약물치료',
    labelEn: 'Obesity Pharmacotherapy',
    query: 'obesity tirzepatide semaglutide retatrutide weight loss trial',
    specialty: 'endocrinology',
    tag: '신토픽',
    emoji: '⚖️',
  },
  {
    id: 'alz_new',
    labelKo: '알츠하이머 신약',
    labelEn: 'Alzheimer New Drugs',
    query: 'Alzheimer lecanemab donanemab amyloid clinical trial',
    specialty: 'neurology',
    tag: '신토픽',
    emoji: '🧠',
  },
  {
    id: 'rna_vaccine',
    labelKo: 'mRNA 백신 활용',
    labelEn: 'mRNA Vaccine Applications',
    query: 'mRNA vaccine cancer HIV tuberculosis clinical trial',
    specialty: 'immunology',
    tag: '신토픽',
    emoji: '🧬',
  },
  {
    id: 'cgt_hemato',
    labelKo: '세포유전자치료',
    labelEn: 'Cell & Gene Therapy',
    query: 'CAR-T cell gene therapy hematology clinical outcome',
    specialty: 'hematology',
    tag: '신토픽',
    emoji: '🔬',
  },
  {
    id: 'wearable_cardiac',
    labelKo: '웨어러블 심장 모니터링',
    labelEn: 'Wearable Cardiac Monitoring',
    query: 'wearable ECG smartwatch atrial fibrillation detection',
    specialty: 'cardiology',
    tag: '신토픽',
    emoji: '⌚',
  },
  {
    id: 'sleep_apnea_cv',
    labelKo: '수면무호흡-심혈관',
    labelEn: 'Sleep Apnea & CV Risk',
    query: 'sleep apnea CPAP cardiovascular outcomes hypertension',
    specialty: 'pulmonology',
    tag: '신토픽',
    emoji: '😴',
  },
  {
    id: 'pediatric_obesity',
    labelKo: '소아 비만 중재',
    labelEn: 'Pediatric Obesity Intervention',
    query: 'pediatric obesity GLP-1 lifestyle intervention randomized trial',
    specialty: 'pediatrics',
    tag: '신토픽',
    emoji: '👶',
  },
  {
    id: 'frailty_surgery',
    labelKo: '허약 노인 수술 위험',
    labelEn: 'Frailty Surgical Risk',
    query: 'frailty index surgical risk elderly prehabilitation outcome',
    specialty: 'geriatrics',
    tag: '신토픽',
    emoji: '🧓',
  },
];

export const RESEARCH_CATEGORIES: ResearchCategory[] = [
  {
    key: 'cardiology',
    labelKo: '순환기',
    labelEn: 'Cardiology',
    emoji: '❤️',
    topics: [
      { key: 'af', labelKo: '심방세동', labelEn: 'Atrial fibrillation', emoji: '💓', query: 'atrial fibrillation anticoagulation', hint: 'AF + 항응고' },
      { key: 'hf', labelKo: '심부전', labelEn: 'Heart failure', emoji: '🫀', query: 'heart failure SGLT2 dapagliflozin', hint: 'HF + SGLT2' },
      { key: 'acs', labelKo: '급성관상동맥증후군', labelEn: 'ACS', emoji: '🚨', query: 'acute coronary syndrome STEMI primary PCI', hint: 'STEMI / PCI' },
      { key: 'htn', labelKo: '고혈압', labelEn: 'Hypertension', emoji: '🩺', query: 'hypertension target blood pressure', hint: '목표 혈압' },
      { key: 'wearable_ecg', labelKo: '웨어러블 ECG', labelEn: 'Wearable ECG', emoji: '⌚', query: 'wearable ECG smartwatch atrial fibrillation detection', hint: 'AF 원격모니터링' },
    ],
  },
  {
    key: 'infectious_disease',
    labelKo: '감염',
    labelEn: 'Infectious Disease',
    emoji: '🦠',
    topics: [
      { key: 'sepsis', labelKo: '패혈증', labelEn: 'Sepsis', emoji: '⚠️', query: 'sepsis qSOFA hour-1 bundle antibiotic', hint: '조기 항생제' },
      { key: 'cap', labelKo: '지역사회폐렴', labelEn: 'CAP', emoji: '🫁', query: 'community-acquired pneumonia antibiotic', hint: 'CAP 항생제' },
      { key: 'long_covid', labelKo: '장기 코로나', labelEn: 'Long COVID', emoji: '😷', query: 'long COVID post-acute sequelae treatment', hint: 'PASC / 후유증' },
      { key: 'uti', labelKo: '요로감염', labelEn: 'UTI', emoji: '💧', query: 'urinary tract infection recurrent', hint: '재발성 UTI' },
      { key: 'abx_steward', labelKo: '항생제 스튜어드십', labelEn: 'Antibiotic Stewardship', emoji: '💊', query: 'antibiotic stewardship resistance outcomes', hint: '내성 관리' },
    ],
  },
  {
    key: 'endocrinology',
    labelKo: '내분비',
    labelEn: 'Endocrinology',
    emoji: '🧬',
    topics: [
      { key: 'dm', labelKo: '당뇨병', labelEn: 'Diabetes', emoji: '🍬', query: 'type 2 diabetes GLP-1 SGLT2 cardiovascular', hint: 'T2DM 심혈관' },
      { key: 'thyroid', labelKo: '갑상선', labelEn: 'Thyroid', emoji: '🦋', query: 'thyroid nodule TIRADS active surveillance', hint: '결절 / 과잉진단' },
      { key: 'osteoporosis', labelKo: '골다공증', labelEn: 'Osteoporosis', emoji: '🦴', query: 'osteoporosis denosumab romosozumab fracture', hint: '신약' },
      { key: 'obesity', labelKo: '비만', labelEn: 'Obesity', emoji: '⚖️', query: 'obesity semaglutide tirzepatide weight loss', hint: '비만 신약' },
    ],
  },
  {
    key: 'pulmonology',
    labelKo: '호흡기',
    labelEn: 'Pulmonology',
    emoji: '🫁',
    topics: [
      { key: 'copd', labelKo: 'COPD', labelEn: 'COPD', emoji: '💨', query: 'COPD exacerbation triple therapy', hint: '급성 악화' },
      { key: 'asthma', labelKo: '천식', labelEn: 'Asthma', emoji: '😮‍💨', query: 'asthma biologics severe dupilumab', hint: '중증 천식' },
      { key: 'pe', labelKo: '폐색전', labelEn: 'PE', emoji: '🚑', query: 'pulmonary embolism Wells score PERC', hint: 'Wells / PERC' },
      { key: 'lung_ca', labelKo: '폐암 선별', labelEn: 'Lung CA screening', emoji: '🩻', query: 'lung cancer screening LDCT low-dose CT', hint: 'LDCT' },
      { key: 'sleep_apnea', labelKo: '수면무호흡', labelEn: 'Sleep Apnea', emoji: '😴', query: 'obstructive sleep apnea CPAP cardiovascular', hint: 'CPAP + 심혈관' },
    ],
  },
  {
    key: 'critical_care',
    labelKo: '중환자',
    labelEn: 'Critical Care',
    emoji: '🚨',
    topics: [
      { key: 'ards', labelKo: 'ARDS', labelEn: 'ARDS', emoji: '🫁', query: 'ARDS prone position lung protective ventilation', hint: '복와위' },
      { key: 'shock', labelKo: 'Shock', labelEn: 'Shock', emoji: '⚡', query: 'septic shock norepinephrine vasopressin', hint: '승압제' },
      { key: 'sedation', labelKo: '진정', labelEn: 'ICU sedation', emoji: '😴', query: 'ICU sedation dexmedetomidine RASS', hint: '데메' },
      { key: 'aki', labelKo: '급성신손상', labelEn: 'AKI', emoji: '💧', query: 'acute kidney injury KDIGO prevention', hint: 'KDIGO' },
    ],
  },
  {
    key: 'nephrology',
    labelKo: '신장',
    labelEn: 'Nephrology',
    emoji: '💧',
    topics: [
      { key: 'ckd', labelKo: '만성신부전', labelEn: 'CKD', emoji: '🩸', query: 'chronic kidney disease SGLT2 finerenone progression', hint: 'CKD 약물' },
      { key: 'dialysis', labelKo: '투석', labelEn: 'Dialysis', emoji: '🩺', query: 'hemodialysis vascular access outcomes', hint: 'HD access' },
      { key: 'electrolyte', labelKo: '전해질', labelEn: 'Electrolytes', emoji: '🧂', query: 'hyponatremia SIADH tolvaptan treatment', hint: '저나트륨' },
    ],
  },
  {
    key: 'neurology',
    labelKo: '신경',
    labelEn: 'Neurology',
    emoji: '🧠',
    topics: [
      { key: 'stroke', labelKo: '뇌졸중', labelEn: 'Stroke', emoji: '🧠', query: 'ischemic stroke thrombectomy tenecteplase EVT', hint: 'EVT / tNK' },
      { key: 'epilepsy', labelKo: '간질', labelEn: 'Epilepsy', emoji: '⚡', query: 'epilepsy first seizure management drug', hint: '첫 발작' },
      { key: 'dementia', labelKo: '치매 신약', labelEn: 'Dementia', emoji: '🧓', query: 'Alzheimer lecanemab donanemab amyloid', hint: '항아밀로이드' },
      { key: 'pocd', labelKo: '수술 후 인지장애', labelEn: 'POCD', emoji: '🔬', query: 'postoperative cognitive dysfunction POCD prevention', hint: '마취 후 인지' },
    ],
  },
  {
    key: 'oncology',
    labelKo: '종양',
    labelEn: 'Oncology',
    emoji: '🎗️',
    topics: [
      { key: 'breast', labelKo: '유방암', labelEn: 'Breast CA', emoji: '🎀', query: 'breast cancer adjuvant CDK4/6 olaparib', hint: '보조요법' },
      { key: 'lung_tx', labelKo: '폐암 치료', labelEn: 'Lung CA tx', emoji: '🫁', query: 'non-small cell lung cancer immunotherapy osimertinib', hint: '면역항암' },
      { key: 'crc', labelKo: '대장암', labelEn: 'Colorectal CA', emoji: '🩺', query: 'colorectal cancer KRAS BRAF targeted therapy', hint: '돌연변이' },
      { key: 'car_t', labelKo: 'CAR-T 세포치료', labelEn: 'CAR-T Therapy', emoji: '🔬', query: 'CAR-T cell therapy hematology lymphoma outcome', hint: '세포유전자치료' },
    ],
  },
  {
    key: 'gastroenterology',
    labelKo: '소화기',
    labelEn: 'Gastroenterology',
    emoji: '🫃',
    topics: [
      { key: 'nash', labelKo: 'NASH/MAFLD', labelEn: 'NASH/MAFLD', emoji: '🩺', query: 'NASH MAFLD fibrosis resmetirom semaglutide', hint: '지방간염 신약' },
      { key: 'ibd', labelKo: '염증성장질환', labelEn: 'IBD', emoji: '🧫', query: 'inflammatory bowel disease biologics ustekinumab', hint: 'IBD 생물제' },
      { key: 'hbv_hcc', labelKo: 'B형간염 + 간암', labelEn: 'HBV & HCC', emoji: '🇰🇷', query: 'hepatitis B tenofovir HCC surveillance Korean', hint: '한국 HBV/HCC' },
      { key: 'gi_scope', labelKo: '위암 내시경 절제', labelEn: 'Gastric ESD', emoji: '🔭', query: 'gastric cancer endoscopic submucosal dissection Korean', hint: 'ESD 성적' },
    ],
  },
  {
    key: 'digital_health',
    labelKo: '디지털헬스',
    labelEn: 'Digital Health',
    emoji: '📱',
    topics: [
      { key: 'llm_clinical', labelKo: 'LLM 임상 활용', labelEn: 'LLM in Clinic', emoji: '🤖', query: 'large language model clinical decision support GPT', hint: 'AI 진료 보조' },
      { key: 'ai_hallucination', labelKo: 'AI 환각 오류', labelEn: 'AI Hallucination', emoji: '⚠️', query: 'AI hallucination clinical safety electronic health record', hint: '안전성 우려' },
      { key: 'dtx', labelKo: '디지털 치료제', labelEn: 'Digital Therapeutics', emoji: '💊', query: 'prescription digital therapeutics randomized controlled trial', hint: 'DTx 임상' },
      { key: 'wearable', labelKo: '웨어러블 원격모니터링', labelEn: 'Wearable Remote Monitoring', emoji: '⌚', query: 'wearable remote monitoring chronic disease outcome', hint: '원격 측정' },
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
