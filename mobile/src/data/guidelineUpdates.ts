import type { UpdateEntry } from '@/stores/notifications';

/**
 * Demo update feed — Phase 0. 시험 후 Supabase `guideline_updates` 테이블로
 * 교체 예정. 학회별 RSS / changelog 수집 파이프라인은 guideline-pipeline-engineer
 * 가 담당.
 *
 * `id` 는 timeline 안정 키 (guidelineId + 발행일).
 */
export const GUIDELINE_UPDATES: UpdateEntry[] = [
  {
    id: 'u_kshs_2024_htn_2026q2',
    guidelineId: 'kshs_htn_2024',
    guidelineTitleKo: '대한고혈압학회 고혈압 진료지침',
    societyCode: 'KSHS',
    societyNameKo: '대한고혈압학회',
    kind: 'minor',
    summaryKo: '5월 errata — 표 4.2 참고치 단위 수정 (mmol/L → mg/dL).',
    publishedAt: '2026-04-22T00:00:00.000Z',
  },
  {
    id: 'u_esc_stemi_2026_addendum',
    guidelineId: 'esc_stemi_2023',
    guidelineTitleKo: 'ESC Guidelines for the management of acute coronary syndromes',
    societyCode: 'ESC',
    societyNameKo: 'European Society of Cardiology',
    kind: 'revised',
    summaryKo: '2026 addendum — primary PCI 시간 기준 90분 → 120분 완화 (rural 의료기관).',
    publishedAt: '2026-04-15T00:00:00.000Z',
    url: 'https://www.escardio.org',
  },
  {
    id: 'u_ksid_pneumonia_2026',
    guidelineId: 'ksid_cap_2024',
    guidelineTitleKo: '대한감염학회 지역사회 폐렴 진료지침',
    societyCode: 'KSID',
    societyNameKo: '대한감염학회',
    kind: 'new',
    summaryKo: '신규 — 노인 폐렴 항생제 선택 알고리즘 추가 (CURB-65 ≥ 2).',
    publishedAt: '2026-04-10T00:00:00.000Z',
  },
  {
    id: 'u_kda_dm_2026q2',
    guidelineId: 'kda_dm_2023',
    guidelineTitleKo: '대한당뇨병학회 당뇨병 진료지침',
    societyCode: 'KDA',
    societyNameKo: '대한당뇨병학회',
    kind: 'revised',
    summaryKo: 'SGLT2 inhibitor 1차 옵션 확대 — eGFR ≥ 25 → ≥ 20 mL/min.',
    publishedAt: '2026-04-03T00:00:00.000Z',
  },
  {
    id: 'u_ada_dm_2026',
    guidelineId: 'ada_standards_2024',
    guidelineTitleKo: 'ADA Standards of Care in Diabetes',
    societyCode: 'ADA',
    societyNameKo: 'American Diabetes Association',
    kind: 'revised',
    summaryKo: 'GLP-1 RA + insulin combo 권고 등급 상향 (B → A).',
    publishedAt: '2026-03-28T00:00:00.000Z',
    url: 'https://diabetesjournals.org',
  },
  {
    id: 'u_kafs_2026q1',
    guidelineId: 'ka_af_2024',
    guidelineTitleKo: '대한부정맥학회 심방세동 진료지침',
    societyCode: 'KAFS',
    societyNameKo: '대한부정맥학회',
    kind: 'minor',
    summaryKo: '용량 조정 표 갱신 — apixaban 신기능별 상세화.',
    publishedAt: '2026-03-20T00:00:00.000Z',
  },
  {
    id: 'u_idsa_uti_2026',
    guidelineId: 'idsa_uti_2010',
    guidelineTitleKo: 'IDSA Guidelines for Uncomplicated UTI',
    societyCode: 'IDSA',
    societyNameKo: 'Infectious Diseases Society of America',
    kind: 'new',
    summaryKo: '신규 — 재발성 UTI cranberry 보충제 메타분석 결과 반영.',
    publishedAt: '2026-03-12T00:00:00.000Z',
  },
];
