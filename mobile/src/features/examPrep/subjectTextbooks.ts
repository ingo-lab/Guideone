/**
 * subjectTextbooks.ts — 시험 과목(한국어) → 정전(canonical) 교과서 매핑.
 *
 * 개념 도감에서 과목 → *바로 그 과목의 교과서 챕터*로 점프하기 위한 다리. educere 교과서가
 * 정적 목차 열람이라면, 여기선 시험 과목 택소노미와 교과서를 연결 — 공부 중 막히면 한 탭으로
 * 해당 과목의 표준 레퍼런스로.
 *
 * 저작권 0: 서지 메타(교과서명·판)와 deep-link 만 — 챕터 본문 0(textbookIndex 와 동일 원칙).
 * 전공 코드(영문) 대신 *교과서 단위* 매핑이라 본과 과목명에 정직하게 대응한다. 순수·결정적.
 * PHI 0 · SaMD 비접촉 · F250.
 */
import { TEXTBOOK_MAP, type TextbookInfo } from '@/data/textbookIndex';

/**
 * 과목(한국어) → 정전 교과서 id 목록. 전용 교과서가 8종 안에 있는 과목만 — 없으면 미수록(빈).
 * 과잉 주장 회피: 해리슨이 다 다룬다고 모든 내과계 과목에 붙이지 않는다.
 */
const SUBJECT_TO_TEXTBOOK_IDS: Readonly<Record<string, readonly string[]>> = {
  내과: ['harrison22'],
  가정의학과: ['harrison22'],
  외과: ['sabiston21', 'schwartz11'],
  흉부외과: ['sabiston21'],
  소아청소년과: ['nelson21'],
  정신건강의학과: ['stahl6'],
  산부인과: ['williams26'],
  마취통증의학과: ['miller9'],
  응급의학과: ['tintinalli9'],
};

/**
 * 과목 → 매핑된 교과서 메타 목록(최대 2). 미존재 과목/교과서면 빈 배열.
 * 순수: 입력 trim, 등록된 id 만 TEXTBOOK_MAP 으로 해석.
 */
export function subjectTextbooks(subject: string): TextbookInfo[] {
  const ids = SUBJECT_TO_TEXTBOOK_IDS[subject.trim()] ?? [];
  return ids
    .map((id) => TEXTBOOK_MAP[id])
    .filter((tb): tb is TextbookInfo => tb !== undefined);
}

/** 과목에 정전 교과서가 매핑돼 있는지(교과서 pill 노출 여부). */
export function hasSubjectTextbook(subject: string): boolean {
  return subjectTextbooks(subject).length > 0;
}
