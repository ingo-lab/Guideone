/**
 * Bidirectional medical term synonyms — KO / EN / Latin / acronym.
 * Used by useUnifiedSearch to expand the user's query before matching.
 *
 * Schema: each entry is an array of equivalent terms.
 *   Searching "preeclampsia" → also searches ["전자간증", "임신중독증", "PE"]
 *   Searching "당뇨" → also searches ["diabetes", "DM", "diabetes mellitus"]
 *
 * Rules:
 *   - Terms are NEUTRAL nouns/descriptors only. No action verbs. (F250)
 *   - No clinical advice or recommendations embedded in this data.
 *   - Each group must have ≥ 2 terms.
 *   - Matching is case-insensitive (see expandQuery).
 */

export const MEDICAL_SYNONYMS: ReadonlyArray<ReadonlyArray<string>> = [
  // -------------------------------------------------------------------------
  // Endocrine (내분비)
  // -------------------------------------------------------------------------
  ['당뇨', '당뇨병', 'diabetes', 'DM', 'diabetes mellitus'],
  ['DKA', '당뇨병성 케토산증', 'diabetic ketoacidosis', '케토산증', '당뇨케토산증', '당뇨'],
  ['HHS', '고삼투성 고혈당 증후군', 'hyperosmolar hyperglycemic state', 'HHNK'],
  ['갑상선기능항진증', 'hyperthyroidism', 'Graves', '그레이브스병', 'thyrotoxicosis'],
  ['갑상선기능저하증', 'hypothyroidism', '하시모토', 'Hashimoto', '갑상선저하'],
  ['부신기능부전', 'adrenal insufficiency', 'Addison', '애디슨병', 'adrenal crisis'],
  ['쿠싱증후군', 'Cushing syndrome', 'hypercortisolism', '고코르티솔증'],
  ['SGLT2', '당뇨병 치료제', 'SGLT2 inhibitor', 'gliflozin', '글리플로진'],
  ['GLP-1', 'GLP1', 'glucagon-like peptide', 'semaglutide', 'tirzepatide', '세마글루타이드'],
  ['인슐린', 'insulin', 'insulin therapy'],

  // -------------------------------------------------------------------------
  // Cardiology (심장)
  // -------------------------------------------------------------------------
  ['STEMI', 'ST 상승 심근경색', 'ST elevation MI', 'ST-elevation myocardial infarction', '급성 심근경색'],
  ['NSTEMI', 'ST 비상승 심근경색', 'non-ST elevation MI', 'non-STEMI'],
  ['MI', '심근경색', 'myocardial infarction', '급성관상동맥증후군', 'ACS'],
  ['AF', '심방세동', 'atrial fibrillation', 'Afib', 'A-fib'],
  ['HF', '심부전', 'heart failure', 'CHF', '울혈성 심부전', 'congestive heart failure'],
  ['고혈압', 'hypertension', 'HTN', 'high blood pressure', '혈압'],
  ['부정맥', 'arrhythmia', 'dysrhythmia', '심장 부정맥'],
  ['협심증', 'angina', 'angina pectoris', '안정형 협심증', '불안정형 협심증'],
  ['심내막염', 'endocarditis', 'infective endocarditis', 'IE'],

  // -------------------------------------------------------------------------
  // Pulmonology (호흡기)
  // -------------------------------------------------------------------------
  ['천식', 'asthma', '기관지 천식', 'bronchial asthma'],
  ['COPD', '만성폐쇄성폐질환', 'chronic obstructive pulmonary disease', '만성기관지염', '폐기종'],
  ['PE', '폐색전증', 'pulmonary embolism', '폐 혈전색전증'],
  ['CAP', '지역사회폐렴', 'community-acquired pneumonia', '폐렴', 'pneumonia'],
  ['폐고혈압', 'pulmonary hypertension', 'PAH', 'pulmonary arterial hypertension'],
  ['간질성폐질환', 'interstitial lung disease', 'ILD', '폐섬유증', 'pulmonary fibrosis'],
  ['결핵', 'tuberculosis', 'TB', '폐결핵'],

  // -------------------------------------------------------------------------
  // Nephrology (신장)
  // -------------------------------------------------------------------------
  ['AKI', '급성 신손상', 'acute kidney injury', '급성신부전', 'acute renal failure'],
  ['CKD', '만성 신질환', 'chronic kidney disease', '만성신부전', 'chronic renal failure'],
  ['eGFR', 'estimated GFR', '추정 사구체여과율', 'glomerular filtration rate', '신기능'],
  ['단백뇨', 'proteinuria', 'albuminuria', '알부민뇨'],
  ['신증후군', 'nephrotic syndrome', '신장증후군'],

  // -------------------------------------------------------------------------
  // Obstetrics / Gynecology (산부인과)
  // -------------------------------------------------------------------------
  ['preeclampsia', '전자간증', '임신중독증', '임신성 고혈압', 'gestational hypertension'],
  ['eclampsia', '자간증', 'eclamptic seizure'],
  ['HELLP', 'HELLP 증후군', 'hemolysis elevated liver enzymes low platelets'],
  ['산후출혈', 'postpartum hemorrhage', 'PPH', '분만 후 출혈'],
  ['조기진통', 'preterm labor', '조산', '조기 양막 파수', 'PPROM'],
  ['임신성당뇨', 'gestational diabetes', 'GDM', '임신당뇨병'],

  // -------------------------------------------------------------------------
  // Infectious Disease (감염)
  // -------------------------------------------------------------------------
  ['sepsis', '패혈증', '전신감염', 'septicemia'],
  ['UTI', '요로감염', 'urinary tract infection', '방광염', '신우신염'],
  ['폐렴', 'pneumonia', 'CAP', 'HAP', '병원폐렴'],
  ['COVID', '코로나', 'COVID-19', 'SARS-CoV-2', '코로나19'],
  ['독감', 'influenza', 'flu', '인플루엔자'],
  ['MRSA', '메치실린 내성 황색포도알균', 'methicillin-resistant Staphylococcus aureus'],

  // -------------------------------------------------------------------------
  // Emergency / Critical Care (응급/중환자)
  // -------------------------------------------------------------------------
  ['shock', '쇼크', '순환부전', 'circulatory failure'],
  ['심정지', 'cardiac arrest', 'cardiopulmonary arrest', 'CPA', 'CPR'],
  ['GCS', '글라스고우 혼수척도', 'Glasgow Coma Scale', '의식 수준'],
  ['ARDS', '급성 호흡곤란 증후군', 'acute respiratory distress syndrome', '급성폐손상'],
  ['DVT', '심부정맥혈전증', 'deep vein thrombosis', '정맥혈전증'],

  // -------------------------------------------------------------------------
  // Neurology (신경)
  // -------------------------------------------------------------------------
  ['stroke', '뇌졸중', 'CVA', 'cerebrovascular accident', '뇌경색', '뇌출혈'],
  ['epilepsy', '간질', '뇌전증', 'seizure', '발작', 'convulsion'],
  ['migraine', '편두통', '두통', 'headache'],
  ['NIHSS', 'NIH 뇌졸중 척도', 'National Institutes of Health Stroke Scale'],
  ['치매', 'dementia', 'Alzheimer', '알츠하이머병', 'cognitive impairment'],
  ['파킨슨', 'Parkinson', "Parkinson's disease", '파킨슨병'],

  // -------------------------------------------------------------------------
  // Psychiatry (정신건강의학)
  // -------------------------------------------------------------------------
  ['depression', '우울증', 'MDD', 'major depressive disorder', '주요우울장애'],
  ['bipolar', '조울증', 'bipolar disorder', '양극성 장애'],
  ['schizophrenia', '조현병', '정신분열증'],
  ['anxiety', '불안장애', 'anxiety disorder', '공황장애', 'panic disorder'],

  // -------------------------------------------------------------------------
  // Hematology / Oncology (혈액종양)
  // -------------------------------------------------------------------------
  ['anemia', '빈혈', '철결핍성 빈혈', 'iron deficiency anemia', 'IDA'],
  ['leukemia', '백혈병', 'AML', 'ALL', 'CML', 'CLL', '급성 백혈병'],
  ['lymphoma', '림프종', 'Hodgkin', 'non-Hodgkin', 'NHL'],
  ['DIC', '파종성 혈관내 응고', 'disseminated intravascular coagulation', '혈관내 응고'],

  // -------------------------------------------------------------------------
  // Gastroenterology (소화기)
  // -------------------------------------------------------------------------
  ['간경변', 'cirrhosis', 'liver cirrhosis', '간경화'],
  ['간염', 'hepatitis', 'HBV', 'HCV', '바이러스간염'],
  ['GERD', '위식도역류질환', 'gastroesophageal reflux disease', '역류성 식도염'],
  ['IBD', '염증성 장질환', 'inflammatory bowel disease', 'Crohn', '크론병', '궤양성 대장염'],
  ['급성 췌장염', 'acute pancreatitis', 'pancreatitis', '췌장염'],

  // -------------------------------------------------------------------------
  // Rheumatology (류마티스)
  // -------------------------------------------------------------------------
  ['류마티스 관절염', 'rheumatoid arthritis', 'RA', '관절염'],
  ['SLE', '전신홍반루푸스', 'systemic lupus erythematosus', '루푸스'],
  ['통풍', 'gout', 'hyperuricemia', '고요산혈증'],

  // -------------------------------------------------------------------------
  // Scores / Scales (점수 도구)
  // -------------------------------------------------------------------------
  ['qSOFA', 'quick SOFA', '퀵 소파', '패혈증 선별'],
  ['CURB-65', 'CURB65', '폐렴 중증도', '폐렴 점수'],
  ['CHA2DS2-VASc', 'CHADS2', 'CHA₂DS₂-VASc', '뇌졸중 위험도', '심방세동 위험도'],
  ['Wells', 'Wells score', 'Wells 점수', '혈전색전증 점수'],
  ['APACHE', 'APACHE II', 'APACHE-II', '중환자실 중증도'],
  ['MELD', 'MELD score', '간질환 중증도', '간 이식 점수'],
];

// ---------------------------------------------------------------------------
// expandQuery
// ---------------------------------------------------------------------------

/**
 * Expands a search query to include all cross-lingual synonyms.
 *
 * Given a user-typed term, returns an array of all equivalent terms from
 * MEDICAL_SYNONYMS that match (case-insensitive, substring-aware).
 * The original query is always the first element.
 *
 * Examples:
 *   expandQuery('preeclampsia') → ['preeclampsia', '전자간증', '임신중독증', ...]
 *   expandQuery('당뇨')         → ['당뇨', '당뇨병', 'diabetes', 'DM', ...]
 *   expandQuery('xxxxx')        → ['xxxxx']   (no match — pass-through)
 *
 * Matching strategy: a synonym group matches when ANY term in the group
 * contains the query OR the query contains that term. This handles:
 *   - Exact matches:    'DKA' → full group
 *   - Partial matches:  '당뇨' → '당뇨병성 케토산증' group also fires
 *   - Acronym matches:  'AF' → '심방세동' group
 */
export function expandQuery(query: string): string[] {
  const lower = query.toLowerCase().trim();
  if (!lower) return [query];

  const expansions = new Set<string>([query]);

  for (const synonyms of MEDICAL_SYNONYMS) {
    const groupMatches = synonyms.some(
      (term) =>
        term.toLowerCase() === lower ||
        term.toLowerCase().includes(lower) ||
        lower.includes(term.toLowerCase()),
    );
    if (groupMatches) {
      synonyms.forEach((term) => expansions.add(term));
    }
  }

  return Array.from(expansions);
}
