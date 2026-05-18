/**
 * F500 — Discharge Summary Template data (R188)
 *
 * 8 sections with F250-compliant labels, placeholder text, and
 * export titles for Markdown output.
 *
 * F250 compliance:
 *   - All labels are nouns/compound nouns describing information type.
 *   - No action verbs (처방, 시행, 투여, 권고).
 *   - Placeholder text uses "예: ..." form so it is clearly sample-only.
 *
 * Section ordering follows standard Korean clinical practice
 * (입원 → 경과 → 검사 → 진단 → 처치 → 약물 → 외래 → 안내).
 */

import type { DischargeSectionId } from '@/features/discharge/types';

export interface SectionTemplate {
  id: DischargeSectionId;
  /** Short display label (Korean). */
  labelKo: string;
  /** Emoji icon for section header. */
  icon: string;
  /** Placeholder text shown in empty TextInput. */
  placeholder: string;
  /** Markdown heading for export. */
  exportHeading: string;
  /** Whether collapsed by default. */
  defaultCollapsed: boolean;
}

export const DISCHARGE_SECTION_TEMPLATES: SectionTemplate[] = [
  {
    id: 'admission_reason',
    labelKo: '입원 사유',
    icon: '🏥',
    placeholder: '예: 호흡 곤란, 발열 3일 경과, 흉통 주訴',
    exportHeading: '## 입원 사유',
    defaultCollapsed: false,
  },
  {
    id: 'hospital_course',
    labelKo: '입원 중 경과',
    icon: '📋',
    placeholder: '예: 입원 1일차 — 산소 보충 시작, 3일차 호전 소견',
    exportHeading: '## 입원 중 경과',
    defaultCollapsed: false,
  },
  {
    id: 'lab_findings',
    labelKo: '검사 결과 요약',
    icon: '🔬',
    placeholder: '예: WBC 14.2, CRP 8.7 → 퇴원 시 WBC 7.1, CRP 1.2',
    exportHeading: '## 검사 결과 요약',
    defaultCollapsed: false,
  },
  {
    id: 'diagnosis_list',
    labelKo: '진단 목록',
    icon: '📌',
    placeholder: '예: 주진단 — 지역사회획득폐렴\n부진단 — 제2형 당뇨',
    exportHeading: '## 진단 목록',
    defaultCollapsed: false,
  },
  {
    id: 'procedure_list',
    labelKo: '처치 목록',
    icon: '⚕️',
    placeholder: '예: 흉부 X선 × 3회, 심전도, 기관지경 검사',
    exportHeading: '## 처치 목록',
    defaultCollapsed: true,
  },
  {
    id: 'medication_list',
    labelKo: '퇴원 약물 목록',
    icon: '💊',
    placeholder: '예: 아목시실린/클라불라네이트 500/125 mg 경구',
    exportHeading: '## 퇴원 약물 목록',
    defaultCollapsed: false,
  },
  {
    id: 'followup_plan',
    labelKo: '외래 추적 계획',
    icon: '📅',
    placeholder: '예: 2주 후 외래 재진, 흉부 X선 추적 예정',
    exportHeading: '## 외래 추적 계획',
    defaultCollapsed: false,
  },
  {
    id: 'patient_instructions',
    labelKo: '환자 안내 사항',
    icon: '📝',
    placeholder: '예: 발열, 호흡 곤란 악화 시 의료진 상담 권장',
    exportHeading: '## 환자 안내 사항',
    defaultCollapsed: true,
  },
];

/** All 8 section IDs in display order. */
export const DISCHARGE_SECTION_ORDER: DischargeSectionId[] = DISCHARGE_SECTION_TEMPLATES.map(
  (t) => t.id,
);

/** Lookup map: sectionId → template. */
export const SECTION_TEMPLATE_BY_ID: Record<DischargeSectionId, SectionTemplate> =
  Object.fromEntries(DISCHARGE_SECTION_TEMPLATES.map((t) => [t.id, t])) as Record<
    DischargeSectionId,
    SectionTemplate
  >;
