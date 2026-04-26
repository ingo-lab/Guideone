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

  // 치료 / 시술
  ['재관류', 'reperfusion'],
  ['혈전용해제', 'fibrinolytic', 'thrombolytic'],
  ['관상동맥성형술', 'PCI', 'percutaneous coronary intervention', '경피적 관상동맥중재술'],
  ['DAPT', 'dual antiplatelet', '이중항혈소판'],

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
  ['스타틴', 'statin', 'HMG-CoA reductase inhibitor'],

  // 보험 / 급여
  ['자기부담률', '본인부담률', 'copay', 'coinsurance'],
  ['급여', 'covered'],
  ['선별급여', 'selective coverage'],
  ['고시', 'notice', 'announcement'],
  ['EDI', '진료행위 코드'],
  ['KDC', '의약품 보험코드'],

  // 일반
  ['약', '약물', 'drug', 'medication'],
  ['치료', 'treatment', 'therapy'],
  ['진단', 'diagnosis', 'dx'],
  ['주의', 'caution', 'warning'],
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
