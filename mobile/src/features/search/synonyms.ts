/**
 * Korean ↔ English 의학 동의어 dictionary.
 *
 * 첫 슬라이스 (STEMI vertical) 에 필요한 ~25개 cluster 의 draft.
 * 시험 후 의학 reviewer (Darren) 검수 + 다른 가이드라인 추가 시 확장.
 *
 * Cluster = 서로 매칭돼야 할 동의어 group. 양방향 — 어느 항목으로 검색해도
 * 같은 cluster 의 다른 항목들로 expand.
 *
 * F010 acceptance "한국어 의학 동의어 처리 (예: 심근경색 = MI = STEMI 일부 매칭)"
 * 은 이 dict 가 책임짐. 시험 후 백엔드 pgvector 도입 시 dict 자체는 자산으로
 * 그대로 이전 (=embedding 으로 못 잡는 한국 의학 약어 대응).
 */

export const SYNONYM_CLUSTERS: string[][] = [
  // STEMI 진단 / 케이스
  ['흉통', 'chest pain'],
  ['심근경색', 'MI', 'myocardial infarction'],
  ['STEMI', 'ST분절상승 심근경색', 'ST elevation MI'],
  ['NSTEMI', 'non-ST elevation MI', 'NSTE-ACS'],
  ['ACS', '급성관상동맥증후군', 'acute coronary syndrome'],
  ['관상동맥', 'coronary artery', 'CAD', '관상동맥질환'],
  ['심전도', 'ECG', 'EKG', 'electrocardiogram'],
  ['LBBB', 'left bundle branch block', '좌각차단'],

  // 심부전 / 심장
  ['심부전', 'HF', 'heart failure', '심장기능부전'],
  ['HFrEF', '수축기 심부전', 'systolic heart failure'],
  ['HFpEF', '이완기 심부전', 'diastolic heart failure'],
  ['심방세동', 'AF', 'atrial fibrillation', '심방 부정맥'],
  ['부정맥', 'arrhythmia'],
  ['심박수', 'heart rate', 'HR'],
  ['혈압', 'blood pressure', 'BP', 'hypertension', '고혈압'],
  ['저혈압', 'hypotension'],
  ['심인성 쇼크', 'cardiogenic shock', 'CS'],
  ['빠른 심박', 'tachycardia', '빈맥'],
  ['서맥', 'bradycardia'],

  // 치료 / 시술
  ['재관류', 'reperfusion'],
  ['혈전용해제', 'fibrinolytic', 'thrombolytic'],
  ['관상동맥성형술', 'PCI', 'percutaneous coronary intervention', '경피적 관상동맥중재술'],
  ['DAPT', 'dual antiplatelet', '이중항혈소판'],
  ['제세동', 'defibrillation', 'cardioversion'],

  // 약
  ['아스피린', 'aspirin', 'ASA'],
  ['클로피도그렐', 'clopidogrel', 'plavix'],
  ['티카그렐러', 'ticagrelor', 'brilinta'],
  ['헤파린', 'heparin', 'UFH', 'unfractionated heparin'],
  ['에녹사파린', 'enoxaparin', 'lovenox', 'LMWH'],
  ['알테플라제', 'alteplase', 'tPA', 'tissue plasminogen activator'],
  ['테넥테플라제', 'tenecteplase'],
  ['베타차단제', 'beta blocker', 'BB'],
  ['ACEi', 'ACE inhibitor', 'angiotensin converting enzyme inhibitor'],
  ['ARB', '안지오텐신 수용체 차단제', 'angiotensin receptor blocker'],
  ['스타틴', 'statin', 'HMG-CoA reductase inhibitor'],
  ['이뇨제', 'diuretic', 'furosemide', '푸로세미드'],
  ['SGLT2', 'SGLT2 억제제', 'SGLT2 inhibitor'],
  ['GLP1', 'GLP-1', 'GLP-1 agonist', '세마글루타이드', 'semaglutide'],
  ['메트포민', 'metformin'],
  ['항응고제', 'anticoagulant', 'DOAC', 'warfarin'],

  // 패혈증 / 중환자
  ['패혈증', 'sepsis', 'septic shock', '패혈 쇼크'],
  ['폐렴', 'pneumonia', 'CAP', 'HAP'],
  ['ARDS', '급성호흡곤란증후군', 'acute respiratory distress syndrome'],
  ['기계 환기', 'mechanical ventilation', 'MV', 'intubation', '기관삽관'],

  // 당뇨 / 내분비
  ['당뇨병', 'DM', 'diabetes', 'T2DM', '제2형 당뇨', '인슐린'],
  ['DKA', '당뇨병성 케톤산증', 'diabetic ketoacidosis'],
  ['고혈당', 'hyperglycemia'],
  ['저혈당', 'hypoglycemia'],
  ['갑상선', 'thyroid', 'TSH'],

  // 신장 / 전해질
  ['신부전', 'renal failure', 'AKI', 'CKD', 'kidney disease'],
  ['eGFR', '사구체 여과율', 'creatinine', '크레아티닌'],
  ['고칼륨혈증', 'hyperkalemia'],
  ['저나트륨혈증', 'hyponatremia'],

  // 뇌졸중 / 신경
  ['뇌졸중', 'stroke', 'CVA', '뇌경색', 'cerebrovascular accident'],
  ['TIA', '일과성 허혈 발작', 'transient ischemic attack'],

  // DVT / PE
  ['DVT', '심부정맥혈전', 'deep vein thrombosis'],
  ['PE', '폐색전증', 'pulmonary embolism', 'CTPA'],
  ['VTE', '정맥혈전색전증', 'venous thromboembolism'],

  // 호흡기
  ['COPD', '만성폐쇄성폐질환', 'chronic obstructive pulmonary disease'],
  ['천식', 'asthma'],
  ['흉막삼출', 'pleural effusion'],

  // 소화기 / 위장관
  ['위장관', '소화기', 'GI', 'gastrointestinal', '위장', '장관'],
  ['위암', 'gastric cancer', 'stomach cancer'],
  ['대장암', 'colorectal cancer', 'colon cancer'],
  ['염증성장질환', 'IBD', 'inflammatory bowel disease', '크론병', '궤양성대장염'],
  ['간경화', 'liver cirrhosis', '간경변', 'cirrhosis'],
  ['간염', 'hepatitis', 'HBV', 'HCV'],
  ['췌장염', 'pancreatitis'],
  ['GERD', '역류성식도염', 'gastroesophageal reflux'],
  ['IBS', '과민성대장증후군', 'irritable bowel syndrome'],

  // 보험 / 급여
  ['자기부담률', '본인부담률', 'copay', 'coinsurance'],
  ['급여', 'covered'],
  ['선별급여', 'selective coverage'],
  ['고시', 'notice', 'announcement'],
  ['EDI', '진료행위 코드'],
  ['KDC', '의약품 보험코드'],

  // 점수 / 계산기
  ['Wells', 'Wells score', 'DVT score'],
  ['HEART score', 'HEART', '흉통 위험 점수'],
  ['TIMI', 'TIMI score', 'NSTEMI risk'],
  ['GRACE', 'GRACE score', 'ACS outcome'],
  ['qSOFA', 'quick SOFA', 'sepsis screen'],
  ['CURB-65', 'CURB65', 'pneumonia severity'],
  ['CHA2DS2-VASc', 'CHA2DS2', 'stroke risk AF'],
  ['HAS-BLED', '출혈 위험'],
  ['GCS', 'Glasgow coma scale', '의식 수준'],
  ['NIHSS', 'NIH stroke scale', '신경학적 결손'],

  // 일반
  ['약', '약물', 'drug', 'medication'],
  ['치료', 'treatment', 'therapy'],
  ['진단', 'diagnosis', 'dx'],
  ['주의', 'caution', 'warning'],
  ['응급', 'emergency', 'ER'],
];

const map: Map<string, string[]> = (() => {
  const m = new Map<string, string[]>();
  for (const cluster of SYNONYM_CLUSTERS) {
    const lc = cluster.map((s) => s.toLowerCase());
    for (const term of cluster) {
      m.set(term.toLowerCase(), lc);
    }
  }
  return m;
})();

/**
 * Expand a single token into all of its known synonyms (lowercased).
 * Returns at minimum [token] when no cluster matches.
 */
export function synonymExpand(token: string): string[] {
  const lc = token.toLowerCase().trim();
  if (!lc) return [];
  return map.get(lc) ?? [lc];
}
