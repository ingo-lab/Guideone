/**
 * subjectSubspecialties.ts — 시험 과목(한국어) → 세부분과(전공의 입도) 드릴다운.
 *
 * 개념 도감이 과목 단위 평면이라면, 내과·외과처럼 세부가 큰 과목은 분과 칩으로 한 단계 더 좁혀
 * 검색/개념을 정밀화한다(페르소나 r2-sx-004·att-im-002 지적: 전공의 세부분과 입도).
 *
 * 내과 세부분과는 specialtyTaxonomy(SPECIALTY_PARENT) 의 internal_medicine 자식과 정합 —
 * 단, 콘텐츠 fallback 으로 internal_medicine 에 매핑된 피부/안과(별도 과목)는 제외(정직).
 * 외과 세부는 24-code taxonomy 미수록(일반외과 하위) → 본과 표준 분류로 보완.
 *
 * 저작권 0: 공개 분과명 + 검색 쿼리(= 과목+분과)뿐, 본문 0. 순수·결정적. PHI 0 · SaMD 비접촉 · F250.
 */

export interface Subspecialty {
  /** 세부분과 라벨(specialty.tsx 피커와 일치, 한국어 명사). */
  labelKo: string;
  /** 가이드라인/개념 검색 쿼리(= 과목 + 분과). /search?q= 로 deep-link. */
  query: string;
  /** specialtyTaxonomy 코드(있으면) — taxonomy 정합성 추적용. */
  code?: string;
}

/** 내과 세부분과 — specialtyTaxonomy internal_medicine 자식(진성 내과 분과만). */
const INTERNAL_MEDICINE_SUBS: readonly { code: string; labelKo: string }[] = [
  { code: 'cardiology', labelKo: '순환기' },
  { code: 'pulmonology', labelKo: '호흡기' },
  { code: 'gastroenterology', labelKo: '소화기' },
  { code: 'nephrology', labelKo: '신장' },
  { code: 'endocrinology', labelKo: '내분비' },
  { code: 'infectious_disease', labelKo: '감염' },
  { code: 'hematology_oncology', labelKo: '혈액종양' },
  { code: 'rheumatology', labelKo: '류마티스' },
];

/** 외과 세부분과 — 24-code taxonomy 미수록(일반외과 하위) → 표준 분류 보완. */
const GENERAL_SURGERY_SUBS: readonly { labelKo: string }[] = [
  { labelKo: '위장관' },
  { labelKo: '대장항문' },
  { labelKo: '간담췌' },
  { labelKo: '혈관' },
  { labelKo: '유방내분비' },
];

const SUBJECT_SUBS: Readonly<
  Record<string, readonly { code?: string; labelKo: string }[]>
> = {
  내과: INTERNAL_MEDICINE_SUBS,
  외과: GENERAL_SURGERY_SUBS,
};

/** 과목 → 세부분과 목록. 세부가 없는 과목은 빈 배열. 순수: 입력 trim. */
export function subjectSubspecialties(subject: string): Subspecialty[] {
  const trimmed = subject.trim();
  const subs = SUBJECT_SUBS[trimmed] ?? [];
  return subs.map((s) => ({
    labelKo: s.labelKo,
    query: `${trimmed} ${s.labelKo}`,
    code: s.code,
  }));
}

/** 과목에 세부분과 드릴다운이 있는지(분과 칩 노출 여부). */
export function hasSubspecialties(subject: string): boolean {
  return subjectSubspecialties(subject).length > 0;
}
