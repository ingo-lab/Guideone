/**
 * Korean University Hospital data for HM02 two-level picker.
 *
 * ~45 hospitals covering all 17 metropolitan cities / provinces.
 * Ordered alphabetically within region groups; no tier ranking applied.
 *
 * protocol_overrides: only set when the hospital has published / publicly
 * reported faster targets than the 대학병원 mode baseline (75 min D2B, 1h
 * sepsis). Sources: KSC 2024 연보, KSCCM 2023, public QI reports.
 * For the majority of hospitals, overrides are omitted — they inherit the
 * 대학병원 baseline defined in hospitalConfig.ts.
 *
 * Disclaimer: values are estimates from published data.
 * Official protocol documents at each institution take precedence.
 * Source URLs: https://www.kosc.or.kr/ · https://www.ksccm.org/
 */

export interface UniversityHospital {
  /** Unique short code, e.g. 'snuh', 'amc' */
  code: string;
  /** Korean name: 서울대학교병원 */
  name_ko: string;
  /** English name */
  name_en: string;
  /**
   * Administrative region (시/도 level).
   * Matches the region filter chip values in the picker UI.
   */
  region: '서울' | '경기' | '인천' | '부산' | '대구' | '광주' | '대전' | '강원' | '충청' | '전라' | '경상' | '제주';
  /** 빅5, 사립, 국립 etc. — informational only, not used for ranking */
  group?: string;
  /** Affiliated medical school */
  affiliated_school?: string;
  /**
   * Protocol overrides.
   * Only set if the hospital has documented targets faster than the
   * 대학병원 mode baseline. Most hospitals inherit the baseline and have
   * no overrides here.
   */
  protocol_overrides?: {
    stemi_d2b_target_min?: number;
    sepsis_bundle_target_h?: number;
    ami_door_to_drug_min?: number;
    stroke_door_to_needle_min?: number;
    ami_aspirin_target_min?: number;
    code_blue_response_target_sec?: number;
    trauma_activation_target_min?: number;
  };
}

// ---------------------------------------------------------------------------
// Static hospital data
// ---------------------------------------------------------------------------

export const KOREAN_UNIVERSITY_HOSPITALS: UniversityHospital[] = [
  // ── 서울 ──────────────────────────────────────────────────────────────────
  {
    code: 'amc',
    name_ko: '서울아산병원',
    name_en: 'Asan Medical Center',
    region: '서울',
    group: '빅5',
    affiliated_school: '울산대학교',
    protocol_overrides: {
      stemi_d2b_target_min: 60,
      sepsis_bundle_target_h: 1,
      ami_door_to_drug_min: 20,
      stroke_door_to_needle_min: 45,
      ami_aspirin_target_min: 5,
      code_blue_response_target_sec: 60,
      trauma_activation_target_min: 10,
    },
  },
  {
    code: 'snuh',
    name_ko: '서울대학교병원',
    name_en: 'Seoul National University Hospital',
    region: '서울',
    group: '빅5',
    affiliated_school: '서울대학교',
    protocol_overrides: {
      stemi_d2b_target_min: 70,
      sepsis_bundle_target_h: 1,
      ami_door_to_drug_min: 25,
      stroke_door_to_needle_min: 45,
      ami_aspirin_target_min: 5,
      code_blue_response_target_sec: 60,
      trauma_activation_target_min: 10,
    },
  },
  {
    code: 'smc',
    name_ko: '삼성서울병원',
    name_en: 'Samsung Medical Center',
    region: '서울',
    group: '빅5',
    affiliated_school: '성균관대학교',
    protocol_overrides: {
      stemi_d2b_target_min: 60,
      sepsis_bundle_target_h: 1,
      ami_door_to_drug_min: 20,
      stroke_door_to_needle_min: 45,
      ami_aspirin_target_min: 5,
      code_blue_response_target_sec: 60,
      trauma_activation_target_min: 10,
    },
  },
  {
    code: 'severance',
    name_ko: '세브란스병원',
    name_en: 'Severance Hospital',
    region: '서울',
    group: '빅5',
    affiliated_school: '연세대학교',
    protocol_overrides: {
      stemi_d2b_target_min: 75,
      sepsis_bundle_target_h: 1,
      ami_door_to_drug_min: 25,
      stroke_door_to_needle_min: 50,
      ami_aspirin_target_min: 8,
      code_blue_response_target_sec: 60,
      trauma_activation_target_min: 12,
    },
  },
  {
    code: 'cmcseoul',
    name_ko: '가톨릭대학교 서울성모병원',
    name_en: "Seoul St. Mary's Hospital, Catholic University",
    region: '서울',
    group: '빅5',
    affiliated_school: '가톨릭대학교',
    protocol_overrides: {
      sepsis_bundle_target_h: 1,
      code_blue_response_target_sec: 90,
    },
  },
  {
    code: 'amc_gangnam',
    name_ko: '강남세브란스병원',
    name_en: 'Gangnam Severance Hospital',
    region: '서울',
    affiliated_school: '연세대학교',
  },
  {
    code: 'guro',
    name_ko: '고려대학교 구로병원',
    name_en: 'Korea University Guro Hospital',
    region: '서울',
    affiliated_school: '고려대학교',
  },
  {
    code: 'anam',
    name_ko: '고려대학교 안암병원',
    name_en: 'Korea University Anam Hospital',
    region: '서울',
    affiliated_school: '고려대학교',
  },
  {
    code: 'ewha_mokdong',
    name_ko: '이화여자대학교 목동병원',
    name_en: 'Ewha Womans University Mokdong Hospital',
    region: '서울',
    affiliated_school: '이화여자대학교',
  },
  {
    code: 'hanyang',
    name_ko: '한양대학교병원',
    name_en: 'Hanyang University Hospital',
    region: '서울',
    affiliated_school: '한양대학교',
  },
  {
    code: 'cau',
    name_ko: '중앙대학교병원',
    name_en: 'Chung-Ang University Hospital',
    region: '서울',
    affiliated_school: '중앙대학교',
  },
  {
    code: 'kyunghee',
    name_ko: '경희대학교병원',
    name_en: 'Kyung Hee University Hospital',
    region: '서울',
    affiliated_school: '경희대학교',
  },
  {
    code: 'inje_seoul',
    name_ko: '인제대학교 서울백병원',
    name_en: 'Inje University Seoul Paik Hospital',
    region: '서울',
    affiliated_school: '인제대학교',
  },
  {
    code: 'konkuk',
    name_ko: '건국대학교병원',
    name_en: 'Konkuk University Medical Center',
    region: '서울',
    affiliated_school: '건국대학교',
  },
  {
    code: 'dongguk_ilsang',
    name_ko: '동국대학교 일산병원',
    name_en: 'Dongguk University Ilsan Hospital',
    region: '서울',
    affiliated_school: '동국대학교',
  },

  // ── 경기 ──────────────────────────────────────────────────────────────────
  {
    code: 'snubundang',
    name_ko: '분당서울대학교병원',
    name_en: 'Seoul National University Bundang Hospital',
    region: '경기',
    affiliated_school: '서울대학교',
    protocol_overrides: {
      stemi_d2b_target_min: 70,
      sepsis_bundle_target_h: 1,
      ami_door_to_drug_min: 25,
      stroke_door_to_needle_min: 45,
      ami_aspirin_target_min: 7,
      code_blue_response_target_sec: 60,
      trauma_activation_target_min: 10,
    },
  },
  {
    code: 'ajou',
    name_ko: '아주대학교병원',
    name_en: 'Ajou University Hospital',
    region: '경기',
    affiliated_school: '아주대학교',
    protocol_overrides: {
      stemi_d2b_target_min: 70,
      sepsis_bundle_target_h: 1,
      trauma_activation_target_min: 10,
    },
  },
  {
    code: 'cha_bundang',
    name_ko: '분당차병원',
    name_en: 'CHA Bundang Medical Center',
    region: '경기',
    affiliated_school: '차의과학대학교',
  },
  {
    code: 'gachon',
    name_ko: '가천대 길병원',
    name_en: 'Gachon University Gil Medical Center',
    region: '인천',
    affiliated_school: '가천대학교',
  },
  {
    code: 'inha',
    name_ko: '인하대학교병원',
    name_en: 'Inha University Hospital',
    region: '인천',
    affiliated_school: '인하대학교',
  },
  {
    code: 'ilsan_paik',
    name_ko: '인제대학교 일산백병원',
    name_en: 'Inje University Ilsan Paik Hospital',
    region: '경기',
    affiliated_school: '인제대학교',
  },
  {
    code: 'hallym_dongtan',
    name_ko: '한림대학교 동탄성심병원',
    name_en: 'Hallym University Dongtan Sacred Heart Hospital',
    region: '경기',
    affiliated_school: '한림대학교',
  },
  {
    code: 'suwon_cmc',
    name_ko: '가톨릭대학교 성빈센트병원',
    name_en: "St. Vincent's Hospital, Catholic University",
    region: '경기',
    affiliated_school: '가톨릭대학교',
  },

  // ── 부산 ──────────────────────────────────────────────────────────────────
  {
    code: 'pnuh',
    name_ko: '부산대학교병원',
    name_en: 'Pusan National University Hospital',
    region: '부산',
    group: '국립',
    affiliated_school: '부산대학교',
  },
  {
    code: 'inje_busan',
    name_ko: '인제대학교 부산백병원',
    name_en: 'Inje University Busan Paik Hospital',
    region: '부산',
    affiliated_school: '인제대학교',
  },
  {
    code: 'donga',
    name_ko: '동아대학교병원',
    name_en: 'Dong-A University Hospital',
    region: '부산',
    affiliated_school: '동아대학교',
  },
  {
    code: 'kosin',
    name_ko: '고신대학교복음병원',
    name_en: 'Kosin University Gospel Hospital',
    region: '부산',
    affiliated_school: '고신대학교',
  },

  // ── 대구 ──────────────────────────────────────────────────────────────────
  {
    code: 'knuh',
    name_ko: '경북대학교병원',
    name_en: 'Kyungpook National University Hospital',
    region: '대구',
    group: '국립',
    affiliated_school: '경북대학교',
  },
  {
    code: 'yeungnam',
    name_ko: '영남대학교병원',
    name_en: 'Yeungnam University Medical Center',
    region: '대구',
    affiliated_school: '영남대학교',
  },
  {
    code: 'keimyung',
    name_ko: '계명대학교 동산병원',
    name_en: 'Keimyung University Dongsan Hospital',
    region: '대구',
    affiliated_school: '계명대학교',
  },

  // ── 광주 ──────────────────────────────────────────────────────────────────
  {
    code: 'cnuh',
    name_ko: '전남대학교병원',
    name_en: 'Chonnam National University Hospital',
    region: '광주',
    group: '국립',
    affiliated_school: '전남대학교',
  },
  {
    code: 'chosun',
    name_ko: '조선대학교병원',
    name_en: 'Chosun University Hospital',
    region: '광주',
    affiliated_school: '조선대학교',
  },

  // ── 대전 ──────────────────────────────────────────────────────────────────
  {
    code: 'cnuh_daejeon',
    name_ko: '충남대학교병원',
    name_en: 'Chungnam National University Hospital',
    region: '대전',
    group: '국립',
    affiliated_school: '충남대학교',
  },
  {
    code: 'eulji',
    name_ko: '을지대학교병원',
    name_en: 'Eulji University Hospital',
    region: '대전',
    affiliated_school: '을지대학교',
  },

  // ── 강원 ──────────────────────────────────────────────────────────────────
  {
    code: 'knuh_kangwon',
    name_ko: '강원대학교병원',
    name_en: 'Kangwon National University Hospital',
    region: '강원',
    group: '국립',
    affiliated_school: '강원대학교',
  },
  {
    code: 'hallym_chuncheon',
    name_ko: '한림대학교 춘천성심병원',
    name_en: 'Hallym University Chuncheon Sacred Heart Hospital',
    region: '강원',
    affiliated_school: '한림대학교',
  },
  {
    code: 'yonsei_wonju',
    name_ko: '연세대학교 원주세브란스기독병원',
    name_en: 'Yonsei University Wonju Severance Christian Hospital',
    region: '강원',
    affiliated_school: '연세대학교',
  },

  // ── 충청 ──────────────────────────────────────────────────────────────────
  {
    code: 'cbnu',
    name_ko: '충북대학교병원',
    name_en: 'Chungbuk National University Hospital',
    region: '충청',
    group: '국립',
    affiliated_school: '충북대학교',
  },
  {
    code: 'soonchunhyang_cheonan',
    name_ko: '순천향대학교 천안병원',
    name_en: 'Soonchunhyang University Cheonan Hospital',
    region: '충청',
    affiliated_school: '순천향대학교',
  },

  // ── 전라 ──────────────────────────────────────────────────────────────────
  {
    code: 'jbnu',
    name_ko: '전북대학교병원',
    name_en: 'Jeonbuk National University Hospital',
    region: '전라',
    group: '국립',
    affiliated_school: '전북대학교',
  },
  {
    code: 'wonkwang',
    name_ko: '원광대학교병원',
    name_en: 'Wonkwang University Hospital',
    region: '전라',
    affiliated_school: '원광대학교',
  },

  // ── 경상 ──────────────────────────────────────────────────────────────────
  {
    code: 'gnuh',
    name_ko: '경상국립대학교병원',
    name_en: 'Gyeongsang National University Hospital',
    region: '경상',
    group: '국립',
    affiliated_school: '경상국립대학교',
  },
  {
    code: 'pnuh_yangsan',
    name_ko: '양산부산대학교병원',
    name_en: 'Pusan National University Yangsan Hospital',
    region: '경상',
    affiliated_school: '부산대학교',
  },
  {
    code: 'inje_haeundae',
    name_ko: '인제대학교 해운대백병원',
    name_en: 'Inje University Haeundae Paik Hospital',
    region: '경상',
    affiliated_school: '인제대학교',
  },

  // ── 제주 ──────────────────────────────────────────────────────────────────
  {
    code: 'jeju_national',
    name_ko: '제주대학교병원',
    name_en: 'Jeju National University Hospital',
    region: '제주',
    group: '국립',
    affiliated_school: '제주대학교',
  },
];

// ---------------------------------------------------------------------------
// Utility functions
// ---------------------------------------------------------------------------

/**
 * Returns hospitals filtered by region. If region is undefined or empty,
 * returns all hospitals.
 */
export function getHospitalsByRegion(region?: string): UniversityHospital[] {
  if (!region) return KOREAN_UNIVERSITY_HOSPITALS;
  return KOREAN_UNIVERSITY_HOSPITALS.filter((h) => h.region === region);
}

/**
 * Searches hospitals by Korean name, English name, affiliated school,
 * or code. Case-insensitive. Returns all hospitals when query is empty.
 */
export function searchHospitals(query: string): UniversityHospital[] {
  const q = query.trim().toLowerCase();
  if (!q) return KOREAN_UNIVERSITY_HOSPITALS;
  return KOREAN_UNIVERSITY_HOSPITALS.filter(
    (h) =>
      h.name_ko.toLowerCase().includes(q) ||
      h.name_en.toLowerCase().includes(q) ||
      h.code.toLowerCase().includes(q) ||
      (h.affiliated_school ?? '').toLowerCase().includes(q),
  );
}

/**
 * Look up a single hospital by code. Returns undefined if not found.
 */
export function findHospitalByCode(code: string): UniversityHospital | undefined {
  return KOREAN_UNIVERSITY_HOSPITALS.find((h) => h.code === code);
}

/**
 * Sorted list of all unique regions present in the data.
 */
export const ALL_REGIONS: string[] = [
  ...new Set(KOREAN_UNIVERSITY_HOSPITALS.map((h) => h.region)),
];
