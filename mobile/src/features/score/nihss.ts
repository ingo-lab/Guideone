import type { ScoreDef } from './types';

/**
 * NIHSS — NIH Stroke Scale.
 * Brott T et al., Stroke 1989.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * NOTE: Tier labels are descriptive ONLY (무증상 / 경도 / 중등도 / 중등도-중증 / 중증).
 * No action text per spec §2.2 medical-device avoidance.
 *
 * ENCODING: NIHSS has 11 domains each with 3–5 point levels.
 * Each level is a separate ScoreItem. The clinician selects exactly ONE
 * option per domain (detailKo field labels the domain group). Total 0–42.
 *
 * Domains:
 *  1a LOC alertness        0–3
 *  1b LOC questions        0–2
 *  1c LOC commands         0–2
 *  2  Best gaze            0–2
 *  3  Visual fields        0–3
 *  4  Facial palsy         0–3
 *  5a Motor arm (L)        0–4
 *  5b Motor arm (R)        0–4
 *  6a Motor leg (L)        0–4
 *  6b Motor leg (R)        0–4
 *  7  Limb ataxia          0–2
 *  8  Sensory              0–2
 *  9  Best language        0–3
 * 10  Dysarthria           0–2
 * 11  Extinction/inattention 0–2
 */
export const NIHSS_DEF: ScoreDef = {
  code: 'nihss',
  nameKo: 'NIHSS (NIH 뇌졸중 척도)',
  nameEn: 'NIH Stroke Scale',
  category: 'neurology',
  categoryKo: '신경',
  description: '뇌졸중 중증도 평가 · 각 영역에서 하나씩 선택',
  source: 'Brott T et al., Stroke 1989',
  reviewedAt: null,
  relatedGuidelineUrl: 'https://www.stroke.org/',
  references: [
    'Brott T, Adams HP Jr, Olinger CP, et al. Measurements of acute cerebral infarction: a clinical examination scale. Stroke. 1989;20(7):864-870.',
    'Lyden P, Brott T, Tilley B, et al. Improved reliability of the NIH Stroke Scale using video training. NINDS TPA Stroke Study Group. Stroke. 1994;25(11):2220-2226.',
  ],
  items: [
    // ── 1a. 의식 수준 (LOC Alertness) ─────────────────────────────────
    {
      key: 'loc_0',
      labelKo: '1a. 완전히 각성',
      labelEn: '1a. LOC: Alert',
      weight: 0,
      detailKo: '의식 수준 그룹에서 하나만 선택 (1a)',
    },
    {
      key: 'loc_1',
      labelKo: '1a. 졸림 — 자극에 각성 가능',
      labelEn: '1a. LOC: Not alert, minor stimulation',
      weight: 1,
      detailKo: '의식 수준 그룹에서 하나만 선택 (1a)',
    },
    {
      key: 'loc_2',
      labelKo: '1a. 혼미 — 반복 자극 필요',
      labelEn: '1a. LOC: Not alert, requires repeated stimulation',
      weight: 2,
      detailKo: '의식 수준 그룹에서 하나만 선택 (1a)',
    },
    {
      key: 'loc_3',
      labelKo: '1a. 혼수 — 반응 없음',
      labelEn: '1a. LOC: Unresponsive',
      weight: 3,
      detailKo: '의식 수준 그룹에서 하나만 선택 (1a)',
    },
    // ── 1b. LOC 질문 (월·나이 답변) ────────────────────────────────────
    {
      key: 'loc_q_0',
      labelKo: '1b. 두 질문 모두 정확히 답변',
      labelEn: '1b. LOC questions: Both correct',
      weight: 0,
      detailKo: 'LOC 질문 그룹에서 하나만 선택 (1b)',
    },
    {
      key: 'loc_q_1',
      labelKo: '1b. 한 질문만 정확히 답변',
      labelEn: '1b. LOC questions: One correct',
      weight: 1,
      detailKo: 'LOC 질문 그룹에서 하나만 선택 (1b)',
    },
    {
      key: 'loc_q_2',
      labelKo: '1b. 두 질문 모두 틀림 또는 무응답',
      labelEn: '1b. LOC questions: Neither correct',
      weight: 2,
      detailKo: 'LOC 질문 그룹에서 하나만 선택 (1b)',
    },
    // ── 1c. LOC 명령 (눈 감기·주먹 쥐기) ──────────────────────────────
    {
      key: 'loc_c_0',
      labelKo: '1c. 두 명령 모두 수행',
      labelEn: '1c. LOC commands: Both correct',
      weight: 0,
      detailKo: 'LOC 명령 그룹에서 하나만 선택 (1c)',
    },
    {
      key: 'loc_c_1',
      labelKo: '1c. 한 명령만 수행',
      labelEn: '1c. LOC commands: One correct',
      weight: 1,
      detailKo: 'LOC 명령 그룹에서 하나만 선택 (1c)',
    },
    {
      key: 'loc_c_2',
      labelKo: '1c. 두 명령 모두 수행 못함',
      labelEn: '1c. LOC commands: Neither correct',
      weight: 2,
      detailKo: 'LOC 명령 그룹에서 하나만 선택 (1c)',
    },
    // ── 2. 최선 주시 ────────────────────────────────────────────────────
    {
      key: 'gaze_0',
      labelKo: '2. 정상 주시',
      labelEn: '2. Best gaze: Normal',
      weight: 0,
      detailKo: '최선 주시 그룹에서 하나만 선택 (2)',
    },
    {
      key: 'gaze_1',
      labelKo: '2. 부분 주시 마비',
      labelEn: '2. Best gaze: Partial gaze palsy',
      weight: 1,
      detailKo: '최선 주시 그룹에서 하나만 선택 (2)',
    },
    {
      key: 'gaze_2',
      labelKo: '2. 완전 주시 마비 또는 강직 편위',
      labelEn: '2. Best gaze: Forced deviation or total gaze paresis',
      weight: 2,
      detailKo: '최선 주시 그룹에서 하나만 선택 (2)',
    },
    // ── 3. 시야 ──────────────────────────────────────────────────────────
    {
      key: 'visual_0',
      labelKo: '3. 시야 이상 없음',
      labelEn: '3. Visual: No visual loss',
      weight: 0,
      detailKo: '시야 그룹에서 하나만 선택 (3)',
    },
    {
      key: 'visual_1',
      labelKo: '3. 부분 반맹',
      labelEn: '3. Visual: Partial hemianopia',
      weight: 1,
      detailKo: '시야 그룹에서 하나만 선택 (3)',
    },
    {
      key: 'visual_2',
      labelKo: '3. 완전 반맹',
      labelEn: '3. Visual: Complete hemianopia',
      weight: 2,
      detailKo: '시야 그룹에서 하나만 선택 (3)',
    },
    {
      key: 'visual_3',
      labelKo: '3. 양측 반맹 (피질 맹)',
      labelEn: '3. Visual: Bilateral hemianopia (cortical blindness)',
      weight: 3,
      detailKo: '시야 그룹에서 하나만 선택 (3)',
    },
    // ── 4. 안면 마비 ─────────────────────────────────────────────────────
    {
      key: 'facial_0',
      labelKo: '4. 정상 안면 운동',
      labelEn: '4. Facial palsy: Normal',
      weight: 0,
      detailKo: '안면 마비 그룹에서 하나만 선택 (4)',
    },
    {
      key: 'facial_1',
      labelKo: '4. 경미한 마비 (콧망울 평탄화 등)',
      labelEn: '4. Facial palsy: Minor',
      weight: 1,
      detailKo: '안면 마비 그룹에서 하나만 선택 (4)',
    },
    {
      key: 'facial_2',
      labelKo: '4. 부분 마비 (하부 안면 편측)',
      labelEn: '4. Facial palsy: Partial',
      weight: 2,
      detailKo: '안면 마비 그룹에서 하나만 선택 (4)',
    },
    {
      key: 'facial_3',
      labelKo: '4. 완전 마비 (상하부 모두)',
      labelEn: '4. Facial palsy: Complete (bilateral)',
      weight: 3,
      detailKo: '안면 마비 그룹에서 하나만 선택 (4)',
    },
    // ── 5a. 상지 운동 — 좌측 ─────────────────────────────────────────────
    {
      key: 'arm_l_0',
      labelKo: '5a. 좌측 팔 — 10초 유지 (정상)',
      labelEn: '5a. Motor arm L: No drift',
      weight: 0,
      detailKo: '좌측 상지 그룹에서 하나만 선택 (5a)',
    },
    {
      key: 'arm_l_1',
      labelKo: '5a. 좌측 팔 — 10초 내 하강 (부분 유지)',
      labelEn: '5a. Motor arm L: Drift',
      weight: 1,
      detailKo: '좌측 상지 그룹에서 하나만 선택 (5a)',
    },
    {
      key: 'arm_l_2',
      labelKo: '5a. 좌측 팔 — 중력 못이김 (일부 노력)',
      labelEn: '5a. Motor arm L: Some effort against gravity',
      weight: 2,
      detailKo: '좌측 상지 그룹에서 하나만 선택 (5a)',
    },
    {
      key: 'arm_l_3',
      labelKo: '5a. 좌측 팔 — 중력에 굴복 (움직임 없음)',
      labelEn: '5a. Motor arm L: No effort against gravity',
      weight: 3,
      detailKo: '좌측 상지 그룹에서 하나만 선택 (5a)',
    },
    {
      key: 'arm_l_4',
      labelKo: '5a. 좌측 팔 — 완전 마비',
      labelEn: '5a. Motor arm L: No movement',
      weight: 4,
      detailKo: '좌측 상지 그룹에서 하나만 선택 (5a)',
    },
    // ── 5b. 상지 운동 — 우측 ─────────────────────────────────────────────
    {
      key: 'arm_r_0',
      labelKo: '5b. 우측 팔 — 10초 유지 (정상)',
      labelEn: '5b. Motor arm R: No drift',
      weight: 0,
      detailKo: '우측 상지 그룹에서 하나만 선택 (5b)',
    },
    {
      key: 'arm_r_1',
      labelKo: '5b. 우측 팔 — 10초 내 하강 (부분 유지)',
      labelEn: '5b. Motor arm R: Drift',
      weight: 1,
      detailKo: '우측 상지 그룹에서 하나만 선택 (5b)',
    },
    {
      key: 'arm_r_2',
      labelKo: '5b. 우측 팔 — 중력 못이김 (일부 노력)',
      labelEn: '5b. Motor arm R: Some effort against gravity',
      weight: 2,
      detailKo: '우측 상지 그룹에서 하나만 선택 (5b)',
    },
    {
      key: 'arm_r_3',
      labelKo: '5b. 우측 팔 — 중력에 굴복 (움직임 없음)',
      labelEn: '5b. Motor arm R: No effort against gravity',
      weight: 3,
      detailKo: '우측 상지 그룹에서 하나만 선택 (5b)',
    },
    {
      key: 'arm_r_4',
      labelKo: '5b. 우측 팔 — 완전 마비',
      labelEn: '5b. Motor arm R: No movement',
      weight: 4,
      detailKo: '우측 상지 그룹에서 하나만 선택 (5b)',
    },
    // ── 6a. 하지 운동 — 좌측 ─────────────────────────────────────────────
    {
      key: 'leg_l_0',
      labelKo: '6a. 좌측 다리 — 5초 유지 (정상)',
      labelEn: '6a. Motor leg L: No drift',
      weight: 0,
      detailKo: '좌측 하지 그룹에서 하나만 선택 (6a)',
    },
    {
      key: 'leg_l_1',
      labelKo: '6a. 좌측 다리 — 5초 내 하강 (부분 유지)',
      labelEn: '6a. Motor leg L: Drift',
      weight: 1,
      detailKo: '좌측 하지 그룹에서 하나만 선택 (6a)',
    },
    {
      key: 'leg_l_2',
      labelKo: '6a. 좌측 다리 — 중력 못이김 (일부 노력)',
      labelEn: '6a. Motor leg L: Some effort against gravity',
      weight: 2,
      detailKo: '좌측 하지 그룹에서 하나만 선택 (6a)',
    },
    {
      key: 'leg_l_3',
      labelKo: '6a. 좌측 다리 — 중력에 굴복 (움직임 없음)',
      labelEn: '6a. Motor leg L: No effort against gravity',
      weight: 3,
      detailKo: '좌측 하지 그룹에서 하나만 선택 (6a)',
    },
    {
      key: 'leg_l_4',
      labelKo: '6a. 좌측 다리 — 완전 마비',
      labelEn: '6a. Motor leg L: No movement',
      weight: 4,
      detailKo: '좌측 하지 그룹에서 하나만 선택 (6a)',
    },
    // ── 6b. 하지 운동 — 우측 ─────────────────────────────────────────────
    {
      key: 'leg_r_0',
      labelKo: '6b. 우측 다리 — 5초 유지 (정상)',
      labelEn: '6b. Motor leg R: No drift',
      weight: 0,
      detailKo: '우측 하지 그룹에서 하나만 선택 (6b)',
    },
    {
      key: 'leg_r_1',
      labelKo: '6b. 우측 다리 — 5초 내 하강 (부분 유지)',
      labelEn: '6b. Motor leg R: Drift',
      weight: 1,
      detailKo: '우측 하지 그룹에서 하나만 선택 (6b)',
    },
    {
      key: 'leg_r_2',
      labelKo: '6b. 우측 다리 — 중력 못이김 (일부 노력)',
      labelEn: '6b. Motor leg R: Some effort against gravity',
      weight: 2,
      detailKo: '우측 하지 그룹에서 하나만 선택 (6b)',
    },
    {
      key: 'leg_r_3',
      labelKo: '6b. 우측 다리 — 중력에 굴복 (움직임 없음)',
      labelEn: '6b. Motor leg R: No effort against gravity',
      weight: 3,
      detailKo: '우측 하지 그룹에서 하나만 선택 (6b)',
    },
    {
      key: 'leg_r_4',
      labelKo: '6b. 우측 다리 — 완전 마비',
      labelEn: '6b. Motor leg R: No movement',
      weight: 4,
      detailKo: '우측 하지 그룹에서 하나만 선택 (6b)',
    },
    // ── 7. 사지 운동 실조 ─────────────────────────────────────────────────
    {
      key: 'ataxia_0',
      labelKo: '7. 실조 없음',
      labelEn: '7. Limb ataxia: Absent',
      weight: 0,
      detailKo: '사지 실조 그룹에서 하나만 선택 (7)',
    },
    {
      key: 'ataxia_1',
      labelKo: '7. 한 사지 실조',
      labelEn: '7. Limb ataxia: Present in one limb',
      weight: 1,
      detailKo: '사지 실조 그룹에서 하나만 선택 (7)',
    },
    {
      key: 'ataxia_2',
      labelKo: '7. 두 사지 실조',
      labelEn: '7. Limb ataxia: Present in two limbs',
      weight: 2,
      detailKo: '사지 실조 그룹에서 하나만 선택 (7)',
    },
    // ── 8. 감각 ─────────────────────────────────────────────────────────
    {
      key: 'sensory_0',
      labelKo: '8. 감각 정상',
      labelEn: '8. Sensory: Normal',
      weight: 0,
      detailKo: '감각 그룹에서 하나만 선택 (8)',
    },
    {
      key: 'sensory_1',
      labelKo: '8. 경도–중등도 감각 이상',
      labelEn: '8. Sensory: Mild-moderate loss',
      weight: 1,
      detailKo: '감각 그룹에서 하나만 선택 (8)',
    },
    {
      key: 'sensory_2',
      labelKo: '8. 중증 감각 이상 또는 무감각',
      labelEn: '8. Sensory: Severe or total loss',
      weight: 2,
      detailKo: '감각 그룹에서 하나만 선택 (8)',
    },
    // ── 9. 최선 언어 ──────────────────────────────────────────────────────
    {
      key: 'language_0',
      labelKo: '9. 언어 이상 없음',
      labelEn: '9. Best language: Normal',
      weight: 0,
      detailKo: '최선 언어 그룹에서 하나만 선택 (9)',
    },
    {
      key: 'language_1',
      labelKo: '9. 경도–중등도 실어증',
      labelEn: '9. Best language: Mild-moderate aphasia',
      weight: 1,
      detailKo: '최선 언어 그룹에서 하나만 선택 (9)',
    },
    {
      key: 'language_2',
      labelKo: '9. 중증 실어증',
      labelEn: '9. Best language: Severe aphasia',
      weight: 2,
      detailKo: '최선 언어 그룹에서 하나만 선택 (9)',
    },
    {
      key: 'language_3',
      labelKo: '9. 무언어 또는 전실어증',
      labelEn: '9. Best language: Mute, global aphasia',
      weight: 3,
      detailKo: '최선 언어 그룹에서 하나만 선택 (9)',
    },
    // ── 10. 구음 장애 ─────────────────────────────────────────────────────
    {
      key: 'dysarthria_0',
      labelKo: '10. 구음 장애 없음',
      labelEn: '10. Dysarthria: Normal',
      weight: 0,
      detailKo: '구음 장애 그룹에서 하나만 선택 (10)',
    },
    {
      key: 'dysarthria_1',
      labelKo: '10. 경도–중등도 구음 장애',
      labelEn: '10. Dysarthria: Mild-moderate',
      weight: 1,
      detailKo: '구음 장애 그룹에서 하나만 선택 (10)',
    },
    {
      key: 'dysarthria_2',
      labelKo: '10. 중증 구음 장애 또는 무언증',
      labelEn: '10. Dysarthria: Severe or anarthric',
      weight: 2,
      detailKo: '구음 장애 그룹에서 하나만 선택 (10)',
    },
    // ── 11. 소거 및 부주의 ────────────────────────────────────────────────
    {
      key: 'neglect_0',
      labelKo: '11. 이상 없음',
      labelEn: '11. Extinction/Inattention: No abnormality',
      weight: 0,
      detailKo: '소거·부주의 그룹에서 하나만 선택 (11)',
    },
    {
      key: 'neglect_1',
      labelKo: '11. 한 감각 양식에서 소거',
      labelEn: '11. Extinction/Inattention: Inattention in one modality',
      weight: 1,
      detailKo: '소거·부주의 그룹에서 하나만 선택 (11)',
    },
    {
      key: 'neglect_2',
      labelKo: '11. 두 감각 양식 이상에서 소거 또는 편측 무시',
      labelEn: '11. Extinction/Inattention: Profound hemi-inattention',
      weight: 2,
      detailKo: '소거·부주의 그룹에서 하나만 선택 (11)',
    },
  ],
  tiers: [
    {
      range: [0, 0],
      severity: 'low',
      labelKo: '무증상 (NIHSS 0)',
    },
    {
      range: [1, 4],
      severity: 'low',
      labelKo: '경도 (NIHSS 1–4)',
    },
    {
      range: [5, 15],
      severity: 'medium',
      labelKo: '중등도 (NIHSS 5–15)',
    },
    {
      range: [16, 20],
      severity: 'high',
      labelKo: '중등도-중증 (NIHSS 16–20)',
    },
    {
      range: [21, 42],
      severity: 'high',
      labelKo: '중증 (NIHSS 21–42)',
    },
  ],
};
