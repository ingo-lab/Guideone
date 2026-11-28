/**
 * conceptAtlas.ts — 개념 도감: 과목 → 임상 가이드라인 검색 deep-link 지도.
 *
 * educere "해설 도감"은 문항별 해설 모음(콘텐츠 보유). 여기선 과목을 GuideOne 의 기존
 * 임상 가이드라인 검색(/search)으로 연결 — 시험 공부가 곧 임상 레퍼런스로 이어지는,
 * 당직/실습 본체와 한 앱인 GuideOne 만의 다리.
 *
 * 저작권 0: 과목명(공개) + 검색 쿼리(=과목명)뿐 — 기출/해설 본문 미접촉. 순수·결정적.
 * PHI 0 · SaMD 비접촉(네비게이션) · F250(명사형).
 */
import { examSubjects, type ExamTypeId } from './examTaxonomy';

export interface AtlasEntry {
  /** 과목명(공개). */
  subject: string;
  /** 가이드라인 검색 쿼리(= 과목명). /search?q= 로 deep-link. */
  query: string;
}

/** 과목 → 검색 쿼리. 공백 정리만. */
export function subjectQuery(subject: string): string {
  return subject.trim();
}

/** 시험 종류의 과목 도감 엔트리 목록. 미존재 시 []. */
export function buildSubjectAtlas(examId: ExamTypeId): AtlasEntry[] {
  return examSubjects(examId).map((subject) => ({
    subject,
    query: subjectQuery(subject),
  }));
}
