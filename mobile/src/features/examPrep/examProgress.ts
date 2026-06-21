/**
 * examProgress.ts — 회독(pass-count) 진도 집계 (순수).
 *
 * educere "1회독"은 단순 카운터. 통찰: **전체 회독 = 가장 적게 본 과목의 회독수**(minPasses).
 * 약점 과목이 전체 회독을 끌어내려, "내 진짜 회독은 N회"가 정직하게 드러난다.
 *
 * 저작권 0: 회독 *횟수*만 — 시험/문항 본문 미접촉. PHI 0 · SaMD 비접촉 · F250.
 */
import { examSubjects, progressKey, type ExamTypeId } from './examTaxonomy';

/** 과목별 진도 — 회독 횟수만. */
export interface SubjectProgress {
  /** 회독 수(몇 번 봤는지). */
  passes: number;
}

export interface ExamProgressSummary {
  totalSubjects: number;
  /** passes ≥ 1 인 과목 수. */
  startedSubjects: number;
  /** 전체 회독 합. */
  totalPasses: number;
  /** 가장 적게 본 과목의 회독 = 전체 회독 floor(0 가능). */
  minPasses: number;
  /** 시작한 과목 비율 0–100. */
  percentStarted: number;
}

/**
 * 시험 종류의 과목 진도 집계. byKey 는 progressKey(examId, subject) → SubjectProgress.
 * 순수·결정적. 과목 없으면 0 채움.
 */
export function aggregateExamProgress(
  byKey: Readonly<Record<string, SubjectProgress>>,
  examId: ExamTypeId,
): ExamProgressSummary {
  const subjects = examSubjects(examId);
  const total = subjects.length;
  if (total === 0) {
    return {
      totalSubjects: 0,
      startedSubjects: 0,
      totalPasses: 0,
      minPasses: 0,
      percentStarted: 0,
    };
  }

  let started = 0;
  let totalPasses = 0;
  let minPasses = Infinity;
  for (const subject of subjects) {
    const passes = byKey[progressKey(examId, subject)]?.passes ?? 0;
    if (passes >= 1) started += 1;
    totalPasses += passes;
    if (passes < minPasses) minPasses = passes;
  }

  return {
    totalSubjects: total,
    startedSubjects: started,
    totalPasses,
    minPasses: minPasses === Infinity ? 0 : minPasses,
    percentStarted: Math.round((started / total) * 100),
  };
}
