/**
 * MN01 — 의학 니모닉(암기법) 모음 시드 데이터 (Medical mnemonics seed)
 *
 * 학생/인턴이 늘 쓰는 고전적 의학 암기법(MUDPILES, SOCRATES 등)을 빠르게
 * OFFLINE 으로 찾는 참고 데이터. 교육용 암기 보조이지 임상 조언이 아니다.
 *
 * 설계 원칙:
 *   - 완전 오프라인 번들 데이터. DB / 백엔드 호출 없음.
 *   - 이것은 교육용 암기 보조(memory aid)이며 임상 판단/지시가 아니다. 각 항목은
 *     사실적·중립적 확장(명사형 나열)일 뿐, 지시/권고가 아니다.
 *   - F250: meaningKo / topicKo 는 명사형 표현만. "처방/투여/복용/시행/권고/
 *     give/administer/start/treat" 같은 명령형/액션 동사 금지. (test 로 enforce)
 *   - 저작권 안전: 널리 알려진 사실적 암기법만, 직접 작성한 중립적 확장.
 *     특정 저작권 출처의 텍스트를 복사하지 않는다.
 *   - SaMD 경계: 허용 = 감별진단/원인 · 해부 · 병력청취/진찰 구조 · 병태생리.
 *     금지 = 치료/약물/용량 암기법, 정식 진단 기준(criteria) 세트.
 *     (MONA / Jones / Duke 등은 의도적으로 제외. test 로 enforce)
 *   - PHI 0: 정적 참조 데이터. 환자 정보 없음.
 *   - 중복 id / mnemonic 없음. (test 로 enforce)
 */

export interface MnemonicItem {
  /** 니모닉 글자/토큰 (예: "M", "S", "C1") */
  key: string;
  /** 해당 글자가 가리키는 항목 — 명사형 중립 설명 */
  meaningKo: string;
}

export interface MedicalMnemonic {
  /** 안정적 고유 식별자 (kebab-case) */
  id: string;
  /** 니모닉 표기 (예: "MUDPILES", "SOCRATES") */
  mnemonic: string;
  /** 한국어 주제/용도 — 명사형 (예: "음이온차 증가 대사산증의 원인") */
  topicKo: string;
  /** 카테고리 코드 (MNEMONIC_CATEGORY_META 의 key) */
  category: MnemonicCategory;
  /** 글자별 확장 항목 */
  items: MnemonicItem[];
}

// ---------------------------------------------------------------------------
// Category metadata — display labels + ordering
// ---------------------------------------------------------------------------

export type MnemonicCategory =
  | 'differential' // 감별진단 · 원인
  | 'anatomy' // 해부
  | 'history' // 병력청취 · 진찰 구조
  | 'pathophys'; // 병태생리 개념

export const MNEMONIC_CATEGORY_META: Record<MnemonicCategory, { ko: string; en: string }> = {
  differential: { ko: '감별 · 원인', en: 'Differential / Causes' },
  anatomy: { ko: '해부', en: 'Anatomy' },
  history: { ko: '병력 · 진찰', en: 'History / Exam' },
  pathophys: { ko: '병태생리', en: 'Pathophysiology' },
};

/** 카테고리 필터 칩 노출 순서. */
export const MNEMONIC_CATEGORY_ORDER: MnemonicCategory[] = [
  'differential',
  'anatomy',
  'history',
  'pathophys',
];

// ---------------------------------------------------------------------------
// Seed data — classic factual memory aids only.
// Expansions are self-written neutral facts (no copied source text).
// ALLOWED ONLY: differential/causes · anatomy · history/exam · pathophysiology.
// NO treatment/drug/dose mnemonics. NO formal diagnostic CRITERIA sets.
// ---------------------------------------------------------------------------

export const MEDICAL_MNEMONICS: readonly MedicalMnemonic[] = [
  // -------------------------------------------------------------------------
  // 감별진단 · 원인 (differential / causes)
  // -------------------------------------------------------------------------
  {
    id: 'mudpiles',
    mnemonic: 'MUDPILES',
    topicKo: '음이온차 증가 대사산증의 원인',
    category: 'differential',
    items: [
      { key: 'M', meaningKo: '메탄올' },
      { key: 'U', meaningKo: '요독증 (신부전)' },
      { key: 'D', meaningKo: '당뇨병성 케토산증' },
      { key: 'P', meaningKo: '프로필렌글리콜 / 파라알데하이드' },
      { key: 'I', meaningKo: '아이소니아지드 / 철분 (원인 물질)' },
      { key: 'L', meaningKo: '젖산산증' },
      { key: 'E', meaningKo: '에틸렌글리콜' },
      { key: 'S', meaningKo: '살리실산염' },
    ],
  },
  {
    id: 'aeiou-tips',
    mnemonic: 'AEIOU-TIPS',
    topicKo: '의식 상태 변화의 원인',
    category: 'differential',
    items: [
      { key: 'A', meaningKo: '알코올' },
      { key: 'E', meaningKo: '전해질 / 내분비 이상' },
      { key: 'I', meaningKo: '인슐린 (저혈당 / 고혈당)' },
      { key: 'O', meaningKo: '아편유사제 / 산소 결핍' },
      { key: 'U', meaningKo: '요독증' },
      { key: 'T', meaningKo: '외상 / 체온 이상' },
      { key: 'I', meaningKo: '감염' },
      { key: 'P', meaningKo: '중독 / 정신과적 원인' },
      { key: 'S', meaningKo: '뇌졸중 / 발작 / 쇼크' },
    ],
  },
  {
    id: 'vindicate',
    mnemonic: 'VINDICATE',
    topicKo: '질환의 일반적 원인 범주(광범위 감별)',
    category: 'differential',
    items: [
      { key: 'V', meaningKo: '혈관성' },
      { key: 'I', meaningKo: '감염 / 염증' },
      { key: 'N', meaningKo: '신생물 (종양)' },
      { key: 'D', meaningKo: '퇴행성' },
      { key: 'I', meaningKo: '의인성 (시술·약물 관련)' },
      { key: 'C', meaningKo: '선천성' },
      { key: 'A', meaningKo: '자가면역 / 알레르기' },
      { key: 'T', meaningKo: '외상 / 독성' },
      { key: 'E', meaningKo: '내분비 / 대사' },
    ],
  },
  {
    id: 'vitamins',
    mnemonic: 'VITAMINS',
    topicKo: '광범위 감별진단 원인 범주',
    category: 'differential',
    items: [
      { key: 'V', meaningKo: '혈관성' },
      { key: 'I', meaningKo: '감염성' },
      { key: 'T', meaningKo: '외상' },
      { key: 'A', meaningKo: '자가면역' },
      { key: 'M', meaningKo: '대사성' },
      { key: 'I', meaningKo: '특발성 / 의인성' },
      { key: 'N', meaningKo: '신생물' },
      { key: 'S', meaningKo: '정신과적 / 구조적' },
    ],
  },
  {
    id: 'high-anion-gap-killers',
    mnemonic: 'CAT-MUDPILES',
    topicKo: '음이온차 증가 대사산증 원인(확장판)',
    category: 'differential',
    items: [
      { key: 'C', meaningKo: '일산화탄소 / 사이안화물' },
      { key: 'A', meaningKo: '아세트아미노펜 (원인 물질)' },
      { key: 'T', meaningKo: '톨루엔' },
      { key: 'M', meaningKo: '메탄올' },
      { key: 'U', meaningKo: '요독증' },
      { key: 'D', meaningKo: '당뇨병성 케토산증' },
      { key: 'P', meaningKo: '파라알데하이드' },
      { key: 'I', meaningKo: '아이소니아지드 / 철분' },
      { key: 'L', meaningKo: '젖산산증' },
      { key: 'E', meaningKo: '에틸렌글리콜' },
      { key: 'S', meaningKo: '살리실산염' },
    ],
  },
  {
    id: 'pancreatitis-iget-smashed',
    mnemonic: 'I GET SMASHED',
    topicKo: '급성 췌장염의 원인',
    category: 'differential',
    items: [
      { key: 'I', meaningKo: '특발성' },
      { key: 'G', meaningKo: '담석' },
      { key: 'E', meaningKo: '에탄올 (알코올)' },
      { key: 'T', meaningKo: '외상' },
      { key: 'S', meaningKo: '스테로이드 (원인 물질)' },
      { key: 'M', meaningKo: '볼거리 / 기타 감염' },
      { key: 'A', meaningKo: '자가면역' },
      { key: 'S', meaningKo: '전갈 독 / 거미 독' },
      { key: 'H', meaningKo: '고지질혈증 / 고칼슘혈증' },
      { key: 'E', meaningKo: 'ERCP 시술 후' },
      { key: 'D', meaningKo: '약물 관련' },
    ],
  },
  {
    id: 'clubbing-cancer',
    mnemonic: 'CLUBBING',
    topicKo: '곤봉지(clubbing)의 원인',
    category: 'differential',
    items: [
      { key: 'C', meaningKo: '청색성 심질환' },
      { key: 'L', meaningKo: '폐 질환 (폐암·기관지확장증)' },
      { key: 'U', meaningKo: '궤양성 대장염' },
      { key: 'B', meaningKo: '심내막염 (세균성)' },
      { key: 'B', meaningKo: '담즙성 간경변' },
      { key: 'I', meaningKo: '특발성 / 유전성' },
      { key: 'N', meaningKo: '신생물' },
      { key: 'G', meaningKo: '위장관 흡수장애' },
    ],
  },
  {
    id: 'hypercalcemia-chimpanzees',
    mnemonic: 'CHIMPANZEES',
    topicKo: '고칼슘혈증의 원인',
    category: 'differential',
    items: [
      { key: 'C', meaningKo: '부갑상선기능항진증 (Calcium 상승)' },
      { key: 'H', meaningKo: '부갑상선기능항진증' },
      { key: 'I', meaningKo: '특발성 (영아)' },
      { key: 'M', meaningKo: '악성 종양 / 우유-알칼리' },
      { key: 'P', meaningKo: '파제트병 / 부갑상선' },
      { key: 'A', meaningKo: '에디슨병 / 말단비대증' },
      { key: 'N', meaningKo: '신증후군' },
      { key: 'Z', meaningKo: '졸링거-엘리슨 (다발내분비선종 동반)' },
      { key: 'E', meaningKo: '과다 비타민 D' },
      { key: 'E', meaningKo: '과다 비타민 A' },
      { key: 'S', meaningKo: '사르코이드증' },
    ],
  },
  {
    id: 'sob-causes',
    mnemonic: 'SOB',
    topicKo: '급성 호흡곤란의 흔한 원인 범주',
    category: 'differential',
    items: [
      { key: 'S', meaningKo: '폐색전증 / 기흉 등 폐혈관·흉막 원인' },
      { key: 'O', meaningKo: '기도 폐쇄 / 천식·COPD 악화' },
      { key: 'B', meaningKo: '기관지·실질 질환 (폐렴·폐부종)' },
    ],
  },
  {
    id: 'wide-qrs-causes',
    mnemonic: 'WIDE',
    topicKo: '넓은 QRS의 원인 범주',
    category: 'differential',
    items: [
      { key: 'W', meaningKo: '울프-파킨슨-화이트 (조기흥분)' },
      { key: 'I', meaningKo: '심실 내 전도 지연 (각차단)' },
      { key: 'D', meaningKo: '약물 / 고칼륨혈증' },
      { key: 'E', meaningKo: '심실 이소성 (심실 기원 리듬)' },
    ],
  },
  {
    id: 'shock-causes',
    mnemonic: 'SHOCK',
    topicKo: '쇼크의 주요 유형',
    category: 'differential',
    items: [
      { key: 'S', meaningKo: '패혈성 (분포성)' },
      { key: 'H', meaningKo: '저혈량성 (출혈·탈수)' },
      { key: 'O', meaningKo: '폐쇄성 (긴장성 기흉·심장눌림증)' },
      { key: 'C', meaningKo: '심인성' },
      { key: 'K', meaningKo: '아나필락시스 등 기타 분포성' },
    ],
  },
  {
    id: 'seizure-causes',
    mnemonic: 'VITAMINS-S',
    topicKo: '발작의 원인 범주',
    category: 'differential',
    items: [
      { key: 'V', meaningKo: '혈관성 (뇌졸중)' },
      { key: 'I', meaningKo: '감염 (뇌염·수막염)' },
      { key: 'T', meaningKo: '외상' },
      { key: 'A', meaningKo: '자가면역' },
      { key: 'M', meaningKo: '대사성 (저혈당·저나트륨)' },
      { key: 'I', meaningKo: '특발성 (뇌전증)' },
      { key: 'N', meaningKo: '신생물' },
      { key: 'S', meaningKo: '금단 (알코올·약물)' },
    ],
  },
  {
    id: 'syncope-causes',
    mnemonic: 'PASS OUT',
    topicKo: '실신(syncope)의 원인 범주',
    category: 'differential',
    items: [
      { key: 'P', meaningKo: '심인성 (정신과적)' },
      { key: 'A', meaningKo: '부정맥' },
      { key: 'S', meaningKo: '혈관미주신경성' },
      { key: 'S', meaningKo: '상황성 (배뇨·기침)' },
      { key: 'O', meaningKo: '기립성 저혈압' },
      { key: 'U', meaningKo: '저혈량 / 탈수' },
      { key: 'T', meaningKo: '일과성 허혈 / 협착성 심질환' },
    ],
  },
  {
    id: 'hemoptysis-causes',
    mnemonic: 'BATTLE-CAMP',
    topicKo: '객혈(hemoptysis)의 원인',
    category: 'differential',
    items: [
      { key: 'B', meaningKo: '기관지확장증 / 기관지염' },
      { key: 'A', meaningKo: '종양 (악성)' },
      { key: 'T', meaningKo: '결핵' },
      { key: 'T', meaningKo: '외상' },
      { key: 'L', meaningKo: '폐농양' },
      { key: 'E', meaningKo: '색전증 (폐색전)' },
      { key: 'C', meaningKo: '응고장애' },
      { key: 'A', meaningKo: '자가면역 (혈관염)' },
      { key: 'M', meaningKo: '승모판 협착' },
      { key: 'P', meaningKo: '폐렴' },
    ],
  },
  {
    id: 'cyanosis-types',
    mnemonic: 'CYANOSIS',
    topicKo: '청색증 관련 감별 단서',
    category: 'differential',
    items: [
      { key: 'C', meaningKo: '중심성 vs 말초성 구분' },
      { key: 'Y', meaningKo: '낮은 산소포화도 동반' },
      { key: 'A', meaningKo: '기도/폐 질환' },
      { key: 'N', meaningKo: '신생아 선천 심질환' },
      { key: 'O', meaningKo: '산소 운반 이상 (메트헤모글로빈)' },
      { key: 'S', meaningKo: '단락 (우-좌 단락)' },
      { key: 'I', meaningKo: '말초 관류 저하' },
      { key: 'S', meaningKo: '한랭 노출' },
    ],
  },
  {
    id: 'murmur-features',
    mnemonic: 'SCRIPT',
    topicKo: '심잡음 기술 항목',
    category: 'differential',
    items: [
      { key: 'S', meaningKo: '위치 (최강 청취 부위)' },
      { key: 'C', meaningKo: '특성 (음색)' },
      { key: 'R', meaningKo: '방사 방향' },
      { key: 'I', meaningKo: '강도 (등급)' },
      { key: 'P', meaningKo: '주기 (수축기/이완기)' },
      { key: 'T', meaningKo: '체위·호흡에 따른 변화' },
    ],
  },

  // -------------------------------------------------------------------------
  // 해부 (anatomy)
  // -------------------------------------------------------------------------
  {
    id: 'cranial-nerves-order',
    mnemonic: 'On Old Olympus...',
    topicKo: '뇌신경 12쌍의 순서 (I~XII)',
    category: 'anatomy',
    items: [
      { key: 'I', meaningKo: '후각신경' },
      { key: 'II', meaningKo: '시각신경' },
      { key: 'III', meaningKo: '동안신경' },
      { key: 'IV', meaningKo: '활차신경' },
      { key: 'V', meaningKo: '삼차신경' },
      { key: 'VI', meaningKo: '외전신경' },
      { key: 'VII', meaningKo: '안면신경' },
      { key: 'VIII', meaningKo: '전정와우신경' },
      { key: 'IX', meaningKo: '설인신경' },
      { key: 'X', meaningKo: '미주신경' },
      { key: 'XI', meaningKo: '부신경' },
      { key: 'XII', meaningKo: '설하신경' },
    ],
  },
  {
    id: 'cranial-nerves-modality',
    mnemonic: 'Some Say Marry Money...',
    topicKo: '뇌신경의 운동/감각/혼합 분류',
    category: 'anatomy',
    items: [
      { key: 'S', meaningKo: 'I 후각 — 감각' },
      { key: 'S', meaningKo: 'II 시각 — 감각' },
      { key: 'M', meaningKo: 'III 동안 — 운동' },
      { key: 'M', meaningKo: 'IV 활차 — 운동' },
      { key: 'B', meaningKo: 'V 삼차 — 혼합' },
      { key: 'M', meaningKo: 'VI 외전 — 운동' },
      { key: 'B', meaningKo: 'VII 안면 — 혼합' },
      { key: 'S', meaningKo: 'VIII 전정와우 — 감각' },
      { key: 'B', meaningKo: 'IX 설인 — 혼합' },
      { key: 'B', meaningKo: 'X 미주 — 혼합' },
      { key: 'M', meaningKo: 'XI 부 — 운동' },
      { key: 'M', meaningKo: 'XII 설하 — 운동' },
    ],
  },
  {
    id: 'carpal-bones',
    mnemonic: 'Some Lovers Try Positions...',
    topicKo: '수근골 8개의 배열 (근위→원위)',
    category: 'anatomy',
    items: [
      { key: 'S', meaningKo: '주상골' },
      { key: 'L', meaningKo: '월상골' },
      { key: 'T', meaningKo: '삼각골' },
      { key: 'P', meaningKo: '두상골' },
      { key: 'T', meaningKo: '대능형골' },
      { key: 'T', meaningKo: '소능형골' },
      { key: 'C', meaningKo: '유두골' },
      { key: 'H', meaningKo: '유구골' },
    ],
  },
  {
    id: 'rotator-cuff',
    mnemonic: 'SITS',
    topicKo: '회전근개 4개 근육',
    category: 'anatomy',
    items: [
      { key: 'S', meaningKo: '극상근' },
      { key: 'I', meaningKo: '극하근' },
      { key: 'T', meaningKo: '소원근' },
      { key: 'S', meaningKo: '견갑하근' },
    ],
  },
  {
    id: 'extraocular-innervation',
    mnemonic: 'LR6-SO4-3',
    topicKo: '외안근 신경지배',
    category: 'anatomy',
    items: [
      { key: 'LR6', meaningKo: '외측직근 — 외전신경 (VI)' },
      { key: 'SO4', meaningKo: '상사근 — 활차신경 (IV)' },
      { key: '3', meaningKo: '나머지 외안근 — 동안신경 (III)' },
    ],
  },
  {
    id: 'anatomical-snuffbox',
    mnemonic: 'Anatomical Snuffbox',
    topicKo: '해부학적 코담배갑의 경계',
    category: 'anatomy',
    items: [
      { key: 'L', meaningKo: '외측: 장무지외전근 / 단무지신근 힘줄' },
      { key: 'M', meaningKo: '내측: 장무지신근 힘줄' },
      { key: 'F', meaningKo: '바닥: 주상골 / 대능형골' },
    ],
  },
  {
    id: 'pharyngeal-arches',
    mnemonic: 'Pharyngeal Arches',
    topicKo: '인두궁(아가미궁)의 유래 신경',
    category: 'anatomy',
    items: [
      { key: '1', meaningKo: '제1궁 — 삼차신경 (V)' },
      { key: '2', meaningKo: '제2궁 — 안면신경 (VII)' },
      { key: '3', meaningKo: '제3궁 — 설인신경 (IX)' },
      { key: '4/6', meaningKo: '제4·6궁 — 미주신경 (X)' },
    ],
  },
  {
    id: 'tarsal-bones',
    mnemonic: 'Tall Centers Never Take...',
    topicKo: '족근골 7개',
    category: 'anatomy',
    items: [
      { key: 'T', meaningKo: '거골' },
      { key: 'C', meaningKo: '종골' },
      { key: 'N', meaningKo: '주상골' },
      { key: 'C', meaningKo: '입방골' },
      { key: 'C1', meaningKo: '내측 설상골' },
      { key: 'C2', meaningKo: '중간 설상골' },
      { key: 'C3', meaningKo: '외측 설상골' },
    ],
  },
  {
    id: 'femoral-triangle',
    mnemonic: 'NAVEL',
    topicKo: '대퇴삼각의 내용물 (외측→내측)',
    category: 'anatomy',
    items: [
      { key: 'N', meaningKo: '대퇴신경' },
      { key: 'A', meaningKo: '대퇴동맥' },
      { key: 'V', meaningKo: '대퇴정맥' },
      { key: 'E', meaningKo: '빈 공간 (림프관)' },
      { key: 'L', meaningKo: '림프절' },
    ],
  },
  {
    id: 'forearm-flexors',
    mnemonic: 'Pass Fail, Pass Fail',
    topicKo: '전완 굴곡근층의 순서',
    category: 'anatomy',
    items: [
      { key: 'P', meaningKo: '원형회내근' },
      { key: 'F', meaningKo: '요측수근굴근' },
      { key: 'P', meaningKo: '장장근' },
      { key: 'F', meaningKo: '척측수근굴근' },
    ],
  },
  {
    id: 'cubital-fossa',
    mnemonic: 'TAN',
    topicKo: '주와(cubital fossa) 내용물 (외측→내측)',
    category: 'anatomy',
    items: [
      { key: 'T', meaningKo: '상완이두근 힘줄' },
      { key: 'A', meaningKo: '상완동맥' },
      { key: 'N', meaningKo: '정중신경' },
    ],
  },
  {
    id: 'inguinal-canal-walls',
    mnemonic: 'MALT',
    topicKo: '서혜관 벽 구성 (각 벽 1개씩)',
    category: 'anatomy',
    items: [
      { key: 'M', meaningKo: '내측 깊은 고리: 내복사근/복횡근' },
      { key: 'A', meaningKo: '앞벽: 외복사근 건막' },
      { key: 'L', meaningKo: '바닥: 서혜인대' },
      { key: 'T', meaningKo: '뒤벽: 복횡근막' },
    ],
  },

  // -------------------------------------------------------------------------
  // 병력청취 · 진찰 구조 (history / exam framework)
  // -------------------------------------------------------------------------
  {
    id: 'socrates',
    mnemonic: 'SOCRATES',
    topicKo: '통증 병력청취 항목',
    category: 'history',
    items: [
      { key: 'S', meaningKo: '부위 (Site)' },
      { key: 'O', meaningKo: '발생 양상 (Onset)' },
      { key: 'C', meaningKo: '특성 (Character)' },
      { key: 'R', meaningKo: '방사 (Radiation)' },
      { key: 'A', meaningKo: '동반 증상 (Associations)' },
      { key: 'T', meaningKo: '시간 경과 (Time course)' },
      { key: 'E', meaningKo: '악화/완화 인자 (Exacerbating)' },
      { key: 'S', meaningKo: '심한 정도 (Severity)' },
    ],
  },
  {
    id: 'opqrst',
    mnemonic: 'OPQRST',
    topicKo: '증상(특히 통증) 문진 구조',
    category: 'history',
    items: [
      { key: 'O', meaningKo: '발생 (Onset)' },
      { key: 'P', meaningKo: '유발/완화 인자 (Provocation)' },
      { key: 'Q', meaningKo: '특성 (Quality)' },
      { key: 'R', meaningKo: '방사/부위 (Region/Radiation)' },
      { key: 'S', meaningKo: '심한 정도 (Severity)' },
      { key: 'T', meaningKo: '시간 경과 (Time)' },
    ],
  },
  {
    id: 'oldcarts',
    mnemonic: 'OLDCARTS',
    topicKo: '현 병력 문진 항목',
    category: 'history',
    items: [
      { key: 'O', meaningKo: '발생 (Onset)' },
      { key: 'L', meaningKo: '부위 (Location)' },
      { key: 'D', meaningKo: '지속 기간 (Duration)' },
      { key: 'C', meaningKo: '특성 (Character)' },
      { key: 'A', meaningKo: '악화 인자 (Aggravating)' },
      { key: 'R', meaningKo: '완화 인자 (Relieving)' },
      { key: 'T', meaningKo: '시간 양상 (Timing)' },
      { key: 'S', meaningKo: '심한 정도 (Severity)' },
    ],
  },
  {
    id: 'sample-history',
    mnemonic: 'SAMPLE',
    topicKo: '응급 상황 신속 병력청취',
    category: 'history',
    items: [
      { key: 'S', meaningKo: '증상 (Signs/Symptoms)' },
      { key: 'A', meaningKo: '알레르기' },
      { key: 'M', meaningKo: '현재 약물 목록 (병력 항목)' },
      { key: 'P', meaningKo: '과거 병력' },
      { key: 'L', meaningKo: '마지막 식사 시각 (Last meal)' },
      { key: 'E', meaningKo: '사건 경위 (Events)' },
    ],
  },
  {
    id: 'social-history-fed-tacos',
    mnemonic: 'FED TACOS',
    topicKo: '사회력 문진 항목',
    category: 'history',
    items: [
      { key: 'F', meaningKo: '음식/식이' },
      { key: 'E', meaningKo: '운동' },
      { key: 'D', meaningKo: '약물/기호품' },
      { key: 'T', meaningKo: '담배' },
      { key: 'A', meaningKo: '알코올' },
      { key: 'C', meaningKo: '카페인' },
      { key: 'O', meaningKo: '직업' },
      { key: 'S', meaningKo: '성생활/안전' },
    ],
  },
  {
    id: 'jaundice-history',
    mnemonic: 'ABCDE',
    topicKo: '황달 병력청취 단서',
    category: 'history',
    items: [
      { key: 'A', meaningKo: '연령 / 음주력' },
      { key: 'B', meaningKo: '수혈력 / 출생국' },
      { key: 'C', meaningKo: '만성 간질환 가족력' },
      { key: 'D', meaningKo: '약물 노출력' },
      { key: 'E', meaningKo: '여행/노출력' },
    ],
  },
  {
    id: 'pmh-mjthreads',
    mnemonic: 'MJ THREADS',
    topicKo: '과거 병력 점검 항목',
    category: 'history',
    items: [
      { key: 'M', meaningKo: '심근경색 과거력' },
      { key: 'J', meaningKo: '황달 과거력' },
      { key: 'T', meaningKo: '결핵' },
      { key: 'H', meaningKo: '고혈압' },
      { key: 'R', meaningKo: '류마티스열' },
      { key: 'E', meaningKo: '뇌전증' },
      { key: 'A', meaningKo: '천식 / COPD' },
      { key: 'D', meaningKo: '당뇨병' },
      { key: 'S', meaningKo: '뇌졸중' },
    ],
  },
  {
    id: 'mental-status-exam',
    mnemonic: 'ASEPTIC',
    topicKo: '정신상태 검사 영역',
    category: 'history',
    items: [
      { key: 'A', meaningKo: '외모/행동' },
      { key: 'S', meaningKo: '말 (Speech)' },
      { key: 'E', meaningKo: '정서/기분' },
      { key: 'P', meaningKo: '지각 (환각 여부)' },
      { key: 'T', meaningKo: '사고 내용·형태' },
      { key: 'I', meaningKo: '병식·판단력' },
      { key: 'C', meaningKo: '인지 (지남력·기억)' },
    ],
  },
  {
    id: 'review-of-systems',
    mnemonic: 'ROS',
    topicKo: '계통 문진의 기본 구조',
    category: 'history',
    items: [
      { key: 'R', meaningKo: '계통별 (Review)' },
      { key: 'O', meaningKo: '장기 계통 순서대로 점검 (Organ systems)' },
      { key: 'S', meaningKo: '증상 유무 확인 (Symptoms)' },
    ],
  },
  {
    id: 'falls-history',
    mnemonic: 'I HATE FALLING',
    topicKo: '낙상 평가 병력 항목',
    category: 'history',
    items: [
      { key: 'I', meaningKo: '염증 (관절)' },
      { key: 'H', meaningKo: '기립성 저혈압' },
      { key: 'A', meaningKo: '청력' },
      { key: 'T', meaningKo: '떨림' },
      { key: 'E', meaningKo: '장비 (보행 보조)' },
      { key: 'F', meaningKo: '발 문제' },
      { key: 'A', meaningKo: '부정맥' },
      { key: 'L', meaningKo: '다리 길이 차이' },
      { key: 'L', meaningKo: '시력 저하' },
      { key: 'I', meaningKo: '귀 (전정 기능)' },
      { key: 'N', meaningKo: '영양' },
      { key: 'G', meaningKo: '보행 이상' },
    ],
  },

  // -------------------------------------------------------------------------
  // 병태생리 개념 (pathophysiology concepts)
  // -------------------------------------------------------------------------
  {
    id: 'virchow-triad',
    mnemonic: "Virchow's Triad",
    topicKo: '혈전 형성의 3요소',
    category: 'pathophys',
    items: [
      { key: '1', meaningKo: '혈류 정체' },
      { key: '2', meaningKo: '내피 손상' },
      { key: '3', meaningKo: '과응고 상태' },
    ],
  },
  {
    id: 'inflammation-signs',
    mnemonic: 'Cardinal Signs',
    topicKo: '염증의 5대 징후',
    category: 'pathophys',
    items: [
      { key: '1', meaningKo: '발적 (Rubor)' },
      { key: '2', meaningKo: '열감 (Calor)' },
      { key: '3', meaningKo: '부종 (Tumor)' },
      { key: '4', meaningKo: '통증 (Dolor)' },
      { key: '5', meaningKo: '기능 소실 (Functio laesa)' },
    ],
  },
  {
    id: 'hypoxia-types',
    mnemonic: 'Hypoxia Types',
    topicKo: '저산소증의 기전별 유형',
    category: 'pathophys',
    items: [
      { key: '1', meaningKo: '저산소성 (낮은 산소 분압)' },
      { key: '2', meaningKo: '빈혈성 (산소 운반능 저하)' },
      { key: '3', meaningKo: '정체성 (관류 저하)' },
      { key: '4', meaningKo: '조직독성 (세포 이용 장애)' },
    ],
  },
  {
    id: 'hypersensitivity-types',
    mnemonic: 'ACID',
    topicKo: '과민반응 4유형의 기전',
    category: 'pathophys',
    items: [
      { key: 'A', meaningKo: 'I형 — 아나필락시스 (IgE 매개)' },
      { key: 'C', meaningKo: 'II형 — 세포독성 (항체 매개)' },
      { key: 'I', meaningKo: 'III형 — 면역복합체 매개' },
      { key: 'D', meaningKo: 'IV형 — 지연성 (T세포 매개)' },
    ],
  },
  {
    id: 'anion-gap-concept',
    mnemonic: 'Anion Gap',
    topicKo: '음이온차 계산 개념',
    category: 'pathophys',
    items: [
      { key: '+', meaningKo: '주요 양이온: 나트륨' },
      { key: '-', meaningKo: '주요 음이온: 염소 + 중탄산' },
      { key: '=', meaningKo: '차이 = 측정 안 된 음이온의 추정치' },
    ],
  },
  {
    id: 'starling-forces',
    mnemonic: 'Starling Forces',
    topicKo: '모세혈관 액체 이동 결정 요인',
    category: 'pathophys',
    items: [
      { key: '1', meaningKo: '모세혈관 정수압' },
      { key: '2', meaningKo: '간질 정수압' },
      { key: '3', meaningKo: '혈장 교질삼투압' },
      { key: '4', meaningKo: '간질 교질삼투압' },
    ],
  },
  {
    id: 'oxygen-dissociation-shift',
    mnemonic: 'Right Shift',
    topicKo: '산소-헤모글로빈 해리곡선 우측 이동 요인',
    category: 'pathophys',
    items: [
      { key: 'C', meaningKo: '이산화탄소 증가' },
      { key: 'A', meaningKo: '산성도 증가 (pH 저하)' },
      { key: 'D', meaningKo: '2,3-DPG 증가' },
      { key: 'E', meaningKo: '온도 상승' },
    ],
  },
  {
    id: 'cell-injury-reversible',
    mnemonic: 'Reversible Injury',
    topicKo: '가역적 세포 손상의 특징',
    category: 'pathophys',
    items: [
      { key: '1', meaningKo: '세포 부종' },
      { key: '2', meaningKo: '지방 변성' },
      { key: '3', meaningKo: '리보솜 분리' },
      { key: '4', meaningKo: '막 수포 형성' },
    ],
  },
  {
    id: 'acid-base-direction',
    mnemonic: 'ROME',
    topicKo: '산-염기 일차 변화와 pH 방향',
    category: 'pathophys',
    items: [
      { key: 'R', meaningKo: '호흡성: 반대 방향 (Respiratory Opposite)' },
      { key: 'O', meaningKo: 'pH 와 PaCO2 가 반대로 움직임' },
      { key: 'M', meaningKo: '대사성: 같은 방향 (Metabolic Equal)' },
      { key: 'E', meaningKo: 'pH 와 중탄산이 같은 방향' },
    ],
  },
  {
    id: 'edema-mechanisms',
    mnemonic: 'Edema Mechanisms',
    topicKo: '부종 형성의 기전 범주',
    category: 'pathophys',
    items: [
      { key: '1', meaningKo: '정수압 증가' },
      { key: '2', meaningKo: '교질삼투압 감소' },
      { key: '3', meaningKo: '림프 폐쇄' },
      { key: '4', meaningKo: '혈관 투과성 증가' },
    ],
  },
];
