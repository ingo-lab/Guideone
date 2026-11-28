/**
 * 회독 진도 집계 — 순수. 회독 횟수만(콘텐츠 0).
 */
import { aggregateExamProgress, type SubjectProgress } from '../examProgress';
import { examSubjects, progressKey } from '../examTaxonomy';

function mapFor(
  examId: 'kmle' | 'gijongpyeong',
  passesPerSubject: number,
): Record<string, SubjectProgress> {
  const out: Record<string, SubjectProgress> = {};
  for (const s of examSubjects(examId)) out[progressKey(examId, s)] = { passes: passesPerSubject };
  return out;
}

describe('aggregateExamProgress', () => {
  it('빈 진도 → 0 채움', () => {
    const r = aggregateExamProgress({}, 'kmle');
    expect(r.startedSubjects).toBe(0);
    expect(r.totalPasses).toBe(0);
    expect(r.minPasses).toBe(0);
    expect(r.percentStarted).toBe(0);
    expect(r.totalSubjects).toBeGreaterThan(0);
  });

  it('일부 과목만 → started·totalPasses·minPasses(0)·percentStarted', () => {
    const byKey = {
      [progressKey('kmle', '내과')]: { passes: 2 },
      [progressKey('kmle', '외과')]: { passes: 1 },
    };
    const r = aggregateExamProgress(byKey, 'kmle');
    expect(r.startedSubjects).toBe(2);
    expect(r.totalPasses).toBe(3);
    expect(r.minPasses).toBe(0); // 손 안 댄 과목 존재 → 전체 회독 floor 0
    expect(r.percentStarted).toBe(Math.round((2 / r.totalSubjects) * 100));
  });

  it('전 과목 회독 → minPasses=최소값, percentStarted 100', () => {
    const byKey = mapFor('gijongpyeong', 2);
    byKey[progressKey('gijongpyeong', '해부학')] = { passes: 1 };
    const r = aggregateExamProgress(byKey, 'gijongpyeong');
    expect(r.startedSubjects).toBe(r.totalSubjects);
    expect(r.minPasses).toBe(1);
    expect(r.percentStarted).toBe(100);
  });
});
