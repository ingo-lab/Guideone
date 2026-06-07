/**
 * 의국 노하우 layer — Round 25 / Round 27 갱신 / Round 28 댓글 추가.
 *
 * Phase 0: 로컬 demo notes (시드) + 사용자 작성 노트 (caseNotes 류 store).
 * 병원 카테고리 4종 (대학병원 / 종합병원 / 권역응급 / 전문병원).
 *
 * Phase 1 (M5): Supabase 백엔드 (TLS 1.3, AES-256 at rest, row-level
 *   security), 의사 면허 인증, 작성 권한. 댓글/대댓글 spam filter.
 * Phase 2 (M8): 즐겨찾기 collection 공유 + push 멘션.
 *
 * 보안 정책 (Phase 0):
 *  - 모든 사용자 데이터는 device-only (expo-secure-store / AsyncStorage)
 *  - PHI 입력 비권장 + 휴리스틱 감지 (looksLikePhi)
 *  - 시드 demo 데이터는 익명 + 병원 식별 정보 X
 */

import type { Segment } from '@/stores/auth';
import { ROLE_LABELS } from '@/data/communityDepartments';

export interface NoteComment {
  id: string;
  /** Issue #8: widened from the legacy 6-role union to the full 10-role
   *  auth Segment so student/intern/researcher/private can comment too. */
  segment: Segment;
  hospitalAlias: string;
  bodyKo: string;
  createdAt: string;
  upvotes?: number;
}

export interface CommunityNote {
  id: string;
  cardId?: string;
  guidelineId?: string;
  /** Issue #8: widened to the full 10-role auth Segment (was 6 roles). */
  segment: Segment;
  hospitalAlias: string;
  hospitalCategory: 'university' | 'general' | 'er' | 'specialty';
  /** Specialty department alias for filter — 순환기/감염/응급 etc */
  department?: string;
  bodyKo: string;
  upvotes: number;
  createdAt: string;
  kind: 'tip' | 'warning' | 'experience' | 'protocol';
  comments?: NoteComment[];
  // Round 44 extensions (optional for seed data)
  hashtags?: string[];
}

export const HOSPITAL_CATEGORIES = {
  university: { labelKo: '대학병원', emoji: '🏫', desc: '수련병원 (3차 종합)' },
  general: { labelKo: '종합병원', emoji: '🏨', desc: '300병상 이상' },
  er: { labelKo: '권역응급', emoji: '🚑', desc: 'EMS centre' },
  specialty: { labelKo: '전문병원', emoji: '🩺', desc: '단일 분야' },
} as const;

export const KIND_META = {
  tip: { labelKo: '노하우', emoji: '💡', tone: 'bg-amber-50 text-amber-700' },
  warning: { labelKo: '주의', emoji: '⚠️', tone: 'bg-rose-50 text-rose-700' },
  experience: { labelKo: '사례', emoji: '📋', tone: 'bg-blue-50 text-blue-700' },
  protocol: { labelKo: '프로토콜', emoji: '📐', tone: 'bg-violet-50 text-violet-700' },
} as const;

/**
 * Issue #8: now covers ALL 10 auth Segment roles (was 6). Re-exports the
 * shared ROLE_LABELS from communityDepartments so the feed/tips/compose
 * surfaces and this seed module stay in lock-step.
 */
export const SEGMENT_LABELS: Record<CommunityNote['segment'], string> = ROLE_LABELS;

export const COMMUNITY_NOTES: CommunityNote[] = [
  // ─────── STEMI / 순환기 ───────
  {
    id: 'note_stemi_door_to_balloon',
    cardId: 'card_stemi_reperfusion',
    segment: 'r3',
    hospitalAlias: '서울 대학병원',
    hospitalCategory: 'university',
    department: '순환기',
    kind: 'protocol',
    bodyKo: '실제 D2B 90분 맞추려면 ER 도착 즉시 cath lab 콜이 핵심. STEMI alert 띄우고 동시에 ASA/P2Y12 loading 받으면 평균 70분에 들어감. 심전도-콜 사이 5분 이내 목표.',
    upvotes: 42,
    createdAt: '2026-04-25T10:00:00Z',
    comments: [
      {
        id: 'cmt_stemi_d2b_1',
        segment: 'r4',
        hospitalAlias: '대학병원 B',
        bodyKo: '저희 의국도 똑같이 운영 중. EKG 찍히는 순간 팀장이 단톡에 사진 올리면 cath lab 팀이 동시 이동 시작. 실제 평균 D2B 68분.',
        createdAt: '2026-04-26T08:20:00Z',
        upvotes: 12,
      },
      {
        id: 'cmt_stemi_d2b_2',
        segment: 'attending',
        hospitalAlias: '권역응급의료센터 P',
        bodyKo: '전원 환자는 transferring EKG 미리 팩스 받아서 도착 전에 cath lab prep 해두면 더 단축 가능. 30분 이상 이득.',
        createdAt: '2026-04-26T11:45:00Z',
        upvotes: 18,
      },
      {
        id: 'cmt_stemi_d2b_3',
        segment: 'fellow',
        hospitalAlias: '서울 대학병원',
        bodyKo: 'Heparin bolus 타이밍도 중요 — 우리는 ER 에서 미리 줌. cath lab 진입 직전에 주면 drug 효과 늦을 수 있음.',
        createdAt: '2026-04-27T09:00:00Z',
        upvotes: 9,
      },
    ],
  },
  {
    id: 'note_stemi_transfer',
    cardId: 'card_stemi_reperfusion',
    segment: 'attending',
    hospitalAlias: '권역응급의료센터 G',
    hospitalCategory: 'er',
    department: '응급의학',
    kind: 'tip',
    bodyKo: 'PCI capable 병원까지 이송 120분 초과시 fibrinolytic 우선. heli vs ambulance 결정은 traffic + 거리. 전화로 cath lab 미리 콜 + EKG 사진 단톡 전송이 lifesaver.',
    upvotes: 35,
    createdAt: '2026-04-24T09:00:00Z',
  },
  {
    id: 'note_stemi_initial',
    cardId: 'card_stemi_initial_tx',
    segment: 'r2',
    hospitalAlias: '대학병원 B',
    hospitalCategory: 'university',
    department: '순환기',
    kind: 'tip',
    bodyKo: 'Aspirin 162-325 mg chewable 우선 (씹어 먹기). P2Y12는 ticagrelor 180 mg loading 이 mortality benefit. cath lab 갈 때 GI bleeding 과거력 확인 필수.',
    upvotes: 19,
    createdAt: '2026-04-22T11:00:00Z',
  },

  // ─────── Sepsis / 중환자 ───────
  {
    id: 'note_sepsis_lactate_recheck',
    cardId: 'card_sepsis_initial_resus',
    segment: 'r2',
    hospitalAlias: '대학병원 C ICU',
    hospitalCategory: 'university',
    department: '중환자',
    kind: 'protocol',
    bodyKo: 'Lactate 4 이상이면 30 mL/kg 빨리 들어가도 재측정 2시간 후 필수. 우리 의국은 ABGA q2h + lactate trend 보면서 inotrope 시작 timing 잡음.',
    upvotes: 28,
    createdAt: '2026-04-20T14:30:00Z',
    comments: [
      {
        id: 'cmt_sepsis_lactate_1',
        segment: 'r3',
        hospitalAlias: '대학병원 E',
        bodyKo: '저도 lactate clearance 10% 미만이면 조기 norepinephrine 시작하는 편입니다. ABGA 2시간 간격은 너무 촘촘하지 않나요? 저는 4시간이면 충분하다고 배웠는데.',
        createdAt: '2026-04-21T09:30:00Z',
        upvotes: 5,
      },
      {
        id: 'cmt_sepsis_lactate_2',
        segment: 'fellow',
        hospitalAlias: '대학병원 C ICU',
        bodyKo: 'Septic shock initial 48h 는 q2h 권장이에요. 이후 안정되면 q4-6h 로 늘림. Surviving Sepsis Campaign 2021 기준.',
        createdAt: '2026-04-21T14:00:00Z',
        upvotes: 14,
      },
      {
        id: 'cmt_sepsis_lactate_3',
        segment: 'attending',
        hospitalAlias: '권역응급의료센터 G',
        bodyKo: 'CPOT score 같이 모니터링하면 통증/불안으로 lactate 오르는 경우 구별 가능. sedation 조절 잊지 마세요.',
        createdAt: '2026-04-22T08:10:00Z',
        upvotes: 8,
      },
    ],
  },
  {
    id: 'note_sepsis_abx_timing',
    cardId: 'card_sepsis_empiric_abx',
    segment: 'r3',
    hospitalAlias: '서울 대학병원',
    hospitalCategory: 'university',
    department: '감염',
    kind: 'tip',
    bodyKo: '항생제 1시간 룰 — 우리는 ER 도착 시점이 아니라 sepsis "인지" 시점부터 카운트. blood culture 2 sets 먼저 빼고 즉시 broad spectrum.',
    upvotes: 31,
    createdAt: '2026-04-19T13:00:00Z',
  },
  {
    id: 'note_sepsis_steroid_decision',
    cardId: 'card_sepsis_caution_steroid',
    segment: 'fellow',
    hospitalAlias: '대학병원 E',
    hospitalCategory: 'university',
    department: '중환자',
    kind: 'experience',
    bodyKo: 'Hydrocortisone 200 mg/day는 Norepi > 0.25 mcg/kg/min 도달 후 고려. 너무 빨리 쓰면 hyperglycemia + 2차 감염 risk. ADRENAL trial 결과 기준.',
    upvotes: 16,
    createdAt: '2026-04-18T16:00:00Z',
  },

  // ─────── CAP / 호흡기 ───────
  {
    id: 'note_cap_curb65_judgment',
    cardId: 'card_cap_severity',
    segment: 'attending',
    hospitalAlias: '지방 종합병원 F',
    hospitalCategory: 'general',
    department: '호흡기',
    kind: 'experience',
    bodyKo: 'CURB-65 점수만 보지 말고 노쇠 노인은 CURB-1 도 입원 고려. 최근 케이스 — 점수 0이었는데 식사 거부 + 와상으로 외래 보냈다가 48시간 만에 ARDS 로 옴. 환자 baseline 평가 + 가족 supervisor 여부 같이 봐야 함.',
    upvotes: 51,
    createdAt: '2026-04-18T09:15:00Z',
    comments: [
      {
        id: 'cmt_cap_curb65_1',
        segment: 'r3',
        hospitalAlias: '대학병원 H',
        bodyKo: '맞아요. PSI (PORT score) 가 CURB-65 보다 노인 frailty 반영이 낫다는 연구도 있죠. 저도 CURB-65 낮아도 "먹을 수 있나 + 집에 케어 있나" 꼭 확인합니다.',
        createdAt: '2026-04-18T14:00:00Z',
        upvotes: 17,
      },
      {
        id: 'cmt_cap_curb65_2',
        segment: 'r1',
        hospitalAlias: '대학병원 K',
        bodyKo: 'ARDS 로 악화된 케이스 공유 감사합니다. 외래에서 24h 후 전화 follow-up 체크하는 게 안전장치가 될 것 같네요.',
        createdAt: '2026-04-19T10:30:00Z',
        upvotes: 6,
      },
      {
        id: 'cmt_cap_curb65_3',
        segment: 'fellow',
        hospitalAlias: '대학병원 E',
        bodyKo: '저희는 65세 이상 + 독거인 경우 CURB 점수 무관하게 입원 권유 원칙 세웠습니다. 재원비 부담이 있지만 안전 우선.',
        createdAt: '2026-04-20T08:45:00Z',
        upvotes: 11,
      },
      {
        id: 'cmt_cap_curb65_4',
        segment: 'attending',
        hospitalAlias: '지방 종합병원 F',
        bodyKo: '맞아요. 퇴원 기준보다 입원 기준을 낮추는 게 결국 비용도 절감됩니다. ICU 가는 것보다 일반 병동이 훨씬 저렴하니까요.',
        createdAt: '2026-04-20T15:00:00Z',
        upvotes: 22,
      },
    ],
  },
  {
    id: 'note_cap_atypical',
    cardId: 'card_cap_inpatient_abx',
    segment: 'r4',
    hospitalAlias: '대학병원 H',
    hospitalCategory: 'university',
    department: '감염',
    kind: 'tip',
    bodyKo: 'Cefri + azithromycin이 전형. 단, atypical 의심 (Mycoplasma/Legionella) 시 단독 levofloxacin 가능. 우리 병원은 Legionella urine antigen 함께 돌림.',
    upvotes: 22,
    createdAt: '2026-04-17T10:00:00Z',
  },

  // ─────── T2DM / 내분비 ───────
  {
    id: 'note_t2dm_sglt2_dehydration',
    cardId: 'card_t2dm_sglt2',
    segment: 'fellow',
    hospitalAlias: '내분비 전문병원 I',
    hospitalCategory: 'specialty',
    department: '내분비',
    kind: 'warning',
    bodyKo: 'SGLT2 시작 첫 1주 내 탈수/요로감염 증상 체크 강조. 노인은 처방시 가족분께 수분 섭취 강조 안 하면 1-2주 내 입원함. 우리 의국은 처방시 환자 phone consultation 1주 후 follow.',
    upvotes: 38,
    createdAt: '2026-04-15T11:00:00Z',
  },
  {
    id: 'note_t2dm_glp1_titration',
    cardId: 'card_t2dm_glp1',
    segment: 'attending',
    hospitalAlias: '대학병원 J',
    hospitalCategory: 'university',
    department: '내분비',
    kind: 'protocol',
    bodyKo: 'Semaglutide 0.25 → 0.5 → 1.0 mg 4주 간격 titration. nausea 심하면 다음 step skip 하지 말고 같은 용량 유지. 약 80% 환자가 GI 적응됨.',
    upvotes: 24,
    createdAt: '2026-04-14T12:00:00Z',
  },
  {
    id: 'note_t2dm_initial',
    cardId: 'card_t2dm_initial_tx',
    segment: 'r1',
    hospitalAlias: '대학병원 K',
    hospitalCategory: 'university',
    department: '내과',
    kind: 'tip',
    bodyKo: 'Metformin 500 mg bid 부터 시작 후 2주마다 증량. eGFR < 30 금기, 30-45 는 1000 mg/day 이하. CT 조영제 전후 48h hold.',
    upvotes: 15,
    createdAt: '2026-04-13T15:00:00Z',
  },

  // ─────── HTN / 고혈압 ───────
  {
    id: 'note_htn_morning_surge',
    cardId: 'card_htn_target',
    segment: 'r3',
    hospitalAlias: '대학병원 L',
    hospitalCategory: 'university',
    department: '내과',
    kind: 'tip',
    bodyKo: '진료실 혈압만 믿지 말고 ABPM 한 번 해보기. 가면고혈압/백의고혈압 자주 발견됨. 24h 평균 < 130/80 목표. 노인은 너무 낮추면 fall risk.',
    upvotes: 33,
    createdAt: '2026-03-30T10:10:00Z',
  },
  {
    id: 'note_htn_resistant_practical',
    cardId: 'card_htn_resistant',
    segment: 'fellow',
    hospitalAlias: '서울 대학병원',
    hospitalCategory: 'university',
    department: '순환기',
    kind: 'experience',
    bodyKo: 'Spironolactone 25 mg 추가 전에 처방 순응도 / 식이 / 알코올 체크 필수. 진짜 저항성은 5-10%. PA screening (aldo/renin ratio) 한번씩.',
    upvotes: 27,
    createdAt: '2026-03-28T11:30:00Z',
  },

  // ─────── AF / 부정맥 ───────
  {
    id: 'note_af_doac_renal',
    cardId: 'card_af_anticoag',
    segment: 'r4',
    hospitalAlias: '대학병원 N',
    hospitalCategory: 'university',
    department: '순환기',
    kind: 'protocol',
    bodyKo: 'CrCl < 30 일 때 Apixaban 2.5 mg bid 로 감량. Edoxaban 은 CrCl 15-50 에서 30 mg qd. 외래 처방시 신기능 매번 체크해야 보험 조정 안 걸림.',
    upvotes: 31,
    createdAt: '2026-04-12T16:45:00Z',
  },
  {
    id: 'note_af_rate_control',
    cardId: 'card_af_rate_rhythm',
    segment: 'attending',
    hospitalAlias: '서울 대학병원',
    hospitalCategory: 'university',
    department: '순환기',
    kind: 'tip',
    bodyKo: 'Rate control 우선 시도 (HR < 110). symptom 지속 또는 LV dysfunction 있으면 rhythm. 첫 발견 AF는 4주 anticoag 후 cardioversion 고려.',
    upvotes: 19,
    createdAt: '2026-04-11T14:00:00Z',
  },

  // ─────── PE ───────
  {
    id: 'note_pe_wells_practical',
    cardId: 'card_pe_pretest',
    segment: 'r2',
    hospitalAlias: '권역응급의료센터 P',
    hospitalCategory: 'er',
    department: '응급의학',
    kind: 'tip',
    bodyKo: 'Wells score 4점 이상이면 D-dimer 무시하고 바로 CTPA. 점수 0-1 + age-adjusted D-dimer 음성 = PE rule out 가능 (PERC 만족 시).',
    upvotes: 28,
    createdAt: '2026-04-10T08:30:00Z',
  },
  {
    id: 'note_pe_doac_choice',
    cardId: 'card_pe_anticoag',
    segment: 'fellow',
    hospitalAlias: '대학병원 Q',
    hospitalCategory: 'university',
    department: '순환기',
    kind: 'tip',
    bodyKo: 'Apixaban or rivaroxaban 가 standard. 첫 7-21일은 high-dose lead-in (apix 10mg bid x 7d, riva 15mg bid x 21d). 그 후 standard dose.',
    upvotes: 21,
    createdAt: '2026-04-09T13:00:00Z',
  },

  // ─────── COPD ───────
  {
    id: 'note_copd_steroid_taper',
    cardId: 'card_copd_aecopd_steroid',
    segment: 'attending',
    hospitalAlias: '대학병원 R',
    hospitalCategory: 'university',
    department: '호흡기',
    kind: 'experience',
    bodyKo: 'Prednisolone 40 mg × 5일 추천이지만 과거 long-term steroid 환자는 10일 + taper 가 안전. 발작 재발률 다름.',
    upvotes: 18,
    createdAt: '2026-04-05T13:20:00Z',
  },
  {
    id: 'note_copd_oxygen_target',
    cardId: 'card_copd_aecopd_o2',
    segment: 'r2',
    hospitalAlias: '권역응급의료센터 S',
    hospitalCategory: 'er',
    department: '응급의학',
    kind: 'warning',
    bodyKo: 'COPD AECOPD에 O2 100% 풀 주면 CO2 retention. 88-92% target nasal 2L 정도. NIPPV (BiPAP) 적극 고려.',
    upvotes: 25,
    createdAt: '2026-04-04T11:00:00Z',
  },

  // ─────── Stroke ───────
  {
    id: 'note_stroke_tnk',
    cardId: 'card_stroke_tpa',
    segment: 'fellow',
    hospitalAlias: '서울 대학병원',
    hospitalCategory: 'university',
    department: '신경과',
    kind: 'experience',
    bodyKo: 'Tenecteplase (TNK) 가 alteplase 보다 bolus 1회로 끝나서 transfer 가는 시간 절약됨. 대형병원 있는 권역응급의료센터부터 도입 중.',
    upvotes: 22,
    createdAt: '2026-04-02T19:00:00Z',
  },
  {
    id: 'note_stroke_window',
    cardId: 'card_stroke_window',
    segment: 'r3',
    hospitalAlias: '대학병원 U',
    hospitalCategory: 'university',
    department: '신경과',
    kind: 'tip',
    bodyKo: 'Last known well — 환자 본인 불가능하면 가족/목격자 확인. wake-up stroke는 MRI DWI/FLAIR mismatch로 5h 까지 IV thrombolysis 가능 (WAKE-UP trial).',
    upvotes: 17,
    createdAt: '2026-04-01T10:00:00Z',
  },

  // ─────── 가이드라인 attached (specialty notes) ───────
  {
    id: 'note_gl_kshs_practical',
    guidelineId: 'C01',
    segment: 'attending',
    hospitalAlias: '대한고혈압학회 회원',
    hospitalCategory: 'specialty',
    department: '순환기',
    kind: 'tip',
    bodyKo: 'KSHS 2022는 ACC/AHA 보다 conservative — < 140/90 1차. 65세 이상 frail 노인은 SBP 130-140 권장. 가이드라인 표 4.2 참고.',
    upvotes: 14,
    createdAt: '2026-04-26T09:00:00Z',
  },
  {
    id: 'note_gl_dm_practical',
    guidelineId: 'gl_t2dm_kda_2023',
    segment: 'fellow',
    hospitalAlias: '대학병원 J',
    hospitalCategory: 'university',
    department: '내분비',
    kind: 'tip',
    bodyKo: 'KDA 2023은 metformin first지만 ASCVD 또는 HF 동반시 SGLT2/GLP-1 우선 권장. 보험 급여는 metformin 사용 후 고려.',
    upvotes: 11,
    createdAt: '2026-04-23T15:00:00Z',
  },

  // ─────── Round 44 seed: 해시태그 포함 ───────
  {
    id: 'note_hashtag_sepsis_bundle',
    cardId: 'card_sepsis_initial_resus',
    segment: 'r3',
    hospitalAlias: '대학병원 V',
    hospitalCategory: 'university',
    department: '중환자',
    kind: 'protocol',
    bodyKo: '#패혈증 초기 1시간 bundle — blood culture 2 sets → 항생제 투여 → 30mL/kg 수액. #1시간룰 놓치지 마세요. Lactate > 4면 #중환자실 admission 강하게 고려.',
    upvotes: 44,
    createdAt: '2026-04-28T08:00:00Z',
    hashtags: ['패혈증', '1시간룰', '중환자실'],
    comments: [
      {
        id: 'cmt_sepsis_bundle_1',
        segment: 'attending',
        hospitalAlias: '서울 대학병원',
        bodyKo: '#패혈증 bundle 정착된 병원은 mortality 유의하게 낮죠. 간호팀 교육이 핵심입니다.',
        createdAt: '2026-04-28T10:00:00Z',
        upvotes: 7,
      },
    ],
  },
  {
    id: 'note_hashtag_ecg_quiz',
    segment: 'r2',
    hospitalAlias: '대학병원 W',
    hospitalCategory: 'university',
    department: '순환기',
    kind: 'experience',
    bodyKo: '#심전도 퀴즈: V1-V4 ST elevation + RBBB pattern — anterior STEMI vs Brugada? 둘 다 빠른 대처 필요. #Brugada 유발인자: 발열, 항부정맥제. #STEMI 와 감별 못 하면 큰일.',
    upvotes: 33,
    createdAt: '2026-04-27T14:30:00Z',
    hashtags: ['심전도', 'Brugada', 'STEMI'],
  },
  {
    id: 'note_hashtag_intern_tips',
    segment: 'r1',
    hospitalAlias: '지방 종합병원 Z',
    hospitalCategory: 'general',
    department: '내과',
    kind: 'tip',
    bodyKo: '#인턴팁 밤 당직 때 #활력징후 이상 콜 받으면 — 전화로 지시 X. 직접 가서 눈으로 확인 후 시니어 콜. 전화 처방은 항상 위험. #당직노하우',
    upvotes: 58,
    createdAt: '2026-04-26T22:00:00Z',
    hashtags: ['인턴팁', '활력징후', '당직노하우'],
  },
];

export function findNoteById(id: string): CommunityNote | undefined {
  return COMMUNITY_NOTES.find((n) => n.id === id);
}

export function notesForCard(cardId: string): CommunityNote[] {
  return COMMUNITY_NOTES.filter((n) => n.cardId === cardId).sort(
    (a, b) => b.upvotes - a.upvotes,
  );
}

export function notesForGuideline(guidelineId: string): CommunityNote[] {
  return COMMUNITY_NOTES.filter((n) => n.guidelineId === guidelineId).sort(
    (a, b) => b.upvotes - a.upvotes,
  );
}

export function notesByHospitalCategory(
  cat: CommunityNote['hospitalCategory'] | 'all',
): CommunityNote[] {
  if (cat === 'all') return [...COMMUNITY_NOTES].sort((a, b) => b.upvotes - a.upvotes);
  return COMMUNITY_NOTES.filter((n) => n.hospitalCategory === cat).sort(
    (a, b) => b.upvotes - a.upvotes,
  );
}
