/**
 * 준비도 분석 캡스톤 — 시간축(준비도/위험) + 과목축(전체회독/병목) 합성(순수).
 * 저작권 0: 회독 횟수 + 스케줄 메타만(콘텐츠 0).
 */
import { buildExamAnalysis } from '../examAnalysis';
import { examSubjects, progressKey, type ExamTypeId } from '../examTaxonomy';
import type { ExamPrepSummaryInput } from '../examPrepSummary';
import type { SubjectProgress } from '../examProgress';

const NOW = 1_700_000_000_000;
const MS_PER_DAY = 86_400_000;

function summaryInput(over: Partial<ExamPrepSummaryInput> = {}): ExamPrepSummaryInput {
  return { examDateYmd: null, cards: [], nowMs: NOW, capacity: 50, ...over };
}

/** examId 의 과목 일부에 회독수를 부여한 byKey 빌더. */
function byKeyFor(
  examId: ExamTypeId,
  passesBySubject: Record<string, number>,
): Record<string, SubjectProgress> {
  const map: Record<string, SubjectProgress> = {};
  for (const [subject, passes] of Object.entries(passesBySubject)) {
    map[progressKey(examId, subject)] = { passes };
  }
  return map;
}

describe('buildExamAnalysis', () => {
  it('목표시험 미설정: hasExam=false·dDay=null, 회독 축은 그대로 집계', () => {
    const a = buildExamAnalysis(summaryInput(), 'kmle', byKeyFor('kmle', { 내과: 3 }));
    expect(a.hasExam).toBe(false);
    expect(a.dDay).toBeNull();
    expect(a.fullPasses).toBe(0); // 내과만 3회, 나머지 0 → 전체 회독 floor=0
  });

  it('병목 과목 = 전체 회독(minPasses)에 머문 과목만', () => {
    // 모든 과목 2회독, 내과만 1회독 → minPasses=1, 병목=내과
    const all: Record<string, number> = {};
    for (const s of examSubjects('imjongpyeong')) all[s] = 2;
    all['내과'] = 1;
    const a = buildExamAnalysis(summaryInput(), 'imjongpyeong', byKeyFor('imjongpyeong', all));
    expect(a.fullPasses).toBe(1);
    expect(a.weakSubjects.map((w) => w.subject)).toEqual(['내과']);
    expect(a.weakSubjects[0]?.passes).toBe(1);
  });

  it('전 과목 0회독: 모든 과목이 병목, 상한 maxWeak 까지', () => {
    const a = buildExamAnalysis(summaryInput(), 'gijongpyeong', {}, 3);
    expect(a.fullPasses).toBe(0);
    expect(a.percentStarted).toBe(0);
    expect(a.weakSubjects.length).toBe(3); // 상한 적용
  });

  it('목표시험 설정: D-day + 준비도(시험일 기준) 노출', () => {
    const examMs = NOW + 30 * MS_PER_DAY;
    const examDateYmd = new Date(examMs).toISOString().slice(0, 10);
    const a = buildExamAnalysis(
      summaryInput({
        examDateYmd,
        cards: [{ id: 'c1', stability: 5, lastReview: NOW }],
      }),
      'kmle',
      byKeyFor('kmle', { 내과: 1 }),
    );
    expect(a.hasExam).toBe(true);
    expect(typeof a.dDay).toBe('number');
    expect(a.readiness).toBeGreaterThanOrEqual(0);
    expect(a.readiness).toBeLessThanOrEqual(1);
  });

  it('maxWeak=0: 병목 노출 안 함(요약 수치는 유지)', () => {
    const a = buildExamAnalysis(summaryInput(), 'kmle', {}, 0);
    expect(a.weakSubjects).toEqual([]);
    expect(a.fullPasses).toBe(0);
  });
});
