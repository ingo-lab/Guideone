/**
 * examAnalysis.ts — 준비도 분석 캡스톤 (순수 집계).
 *
 * 본과 시험 학습 OS 의 두 축을 한 뷰로 합친다:
 *  - 시간축(망각): examPrepSummary → 시험일 기준 준비도·위험 카드수·D-day (FSRS).
 *  - 과목축(범위): aggregateExamProgress → 전체 회독(minPasses)·시작률·**병목 과목**.
 *
 * educere "분석"은 정답률 통계(점수 사후 보고). 여기 분석은 *행동 우선순위* — "지금 가장
 * 약한 곳 = 전체 회독을 끌어내리는 병목 과목" 을 짚어 개념 도감/회독으로 바로 잇는다.
 * 진단·처방이 아니라 본인 진도/스케줄의 재배열 신호(SaMD 비접촉).
 *
 * 저작권 0: 회독 횟수 + 스케줄 메타뿐(기출/문항 본문 0). PHI 0 · F250(명사형). 순수·결정적.
 */
import { examPrepSummary, type ExamPrepSummaryInput } from './examPrepSummary';
import { aggregateExamProgress, type SubjectProgress } from './examProgress';
import { examSubjects, progressKey, type ExamTypeId } from './examTaxonomy';

/** 병목 과목 — 전체 회독(minPasses)과 같은 회독에 머문 과목. */
export interface WeakSubject {
  subject: string;
  passes: number;
}

export interface ExamAnalysis {
  /** 목표시험 설정 여부. */
  hasExam: boolean;
  /** 시험까지 남은 일수. 미설정 null. */
  dDay: number | null;
  /** 시험일 예측 준비도 0–1(FSRS). */
  readiness: number;
  /** 시험 전 망각 위험 카드수. */
  atRiskCount: number;
  /** 전체 회독 = 가장 적게 본 과목의 회독수. */
  fullPasses: number;
  /** 시작한 과목 비율 0–100. */
  percentStarted: number;
  /** 병목 과목(전체 회독을 끌어내리는 = minPasses 에 머문 과목). 우선순위 순, 상한 maxWeak. */
  weakSubjects: readonly WeakSubject[];
}

const DEFAULT_MAX_WEAK = 5;

/**
 * 준비도 분석 산출 — examPrepSummary(시간축) + examProgress(과목축) 합성.
 * 결정적·순수. byKey 는 progressKey(examId, subject) → SubjectProgress.
 *
 * weakSubjects: 전체 회독(minPasses)에 머문 과목 = 병목. 모두 0회독이면 전 과목이 병목(=아직
 * 시작 안 함). 택소노미 순서를 우선순위로 보고 상한 maxWeak 까지 노출.
 */
export function buildExamAnalysis(
  summaryInput: ExamPrepSummaryInput,
  examId: ExamTypeId,
  byKey: Readonly<Record<string, SubjectProgress>>,
  maxWeak: number = DEFAULT_MAX_WEAK,
): ExamAnalysis {
  const summary = examPrepSummary(summaryInput);
  const progress = aggregateExamProgress(byKey, examId);

  const weakSubjects: WeakSubject[] = examSubjects(examId)
    .map((subject) => ({
      subject,
      passes: byKey[progressKey(examId, subject)]?.passes ?? 0,
    }))
    .filter((entry) => entry.passes === progress.minPasses)
    .slice(0, Math.max(0, maxWeak));

  return {
    hasExam: summary.hasExam,
    dDay: summary.dDay,
    readiness: summary.readiness,
    atRiskCount: summary.atRiskCount,
    fullPasses: progress.minPasses,
    percentStarted: progress.percentStarted,
    weakSubjects,
  };
}
