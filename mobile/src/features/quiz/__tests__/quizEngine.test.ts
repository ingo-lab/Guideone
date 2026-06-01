import {
  pickQuestions,
  scoreQuiz,
  type QuizQuestion,
} from '../quizEngine';

// ---------------------------------------------------------------------------
// Test fixtures — minimal deterministic bank (ids encode their index)
// ---------------------------------------------------------------------------

function makeQuestion(idx: number, topic: string, answerIndex = 0): QuizQuestion {
  return {
    id: `q${idx}`,
    topic,
    stem: `질문 ${idx}`,
    options: ['보기 A', '보기 B', '보기 C'],
    answerIndex,
    explanation: `설명 ${idx}`,
  };
}

const BANK: readonly QuizQuestion[] = [
  makeQuestion(0, '점수'),
  makeQuestion(1, '검사 수치'),
  makeQuestion(2, '술기'),
  makeQuestion(3, '점수'),
  makeQuestion(4, '검사 수치'),
];

describe('pickQuestions', () => {
  it('returns the first N questions when offset is omitted', () => {
    // Arrange / Act
    const picked = pickQuestions(BANK, 3);

    // Assert
    expect(picked.map((q) => q.id)).toEqual(['q0', 'q1', 'q2']);
  });

  it('is deterministic — same args yield identical order', () => {
    expect(pickQuestions(BANK, 3, 1)).toEqual(pickQuestions(BANK, 3, 1));
  });

  it('starts the slice at the given offset', () => {
    const picked = pickQuestions(BANK, 2, 2);
    expect(picked.map((q) => q.id)).toEqual(['q2', 'q3']);
  });

  it('wraps around the end of the bank', () => {
    // offset 4, count 3 → q4, q0, q1
    const picked = pickQuestions(BANK, 3, 4);
    expect(picked.map((q) => q.id)).toEqual(['q4', 'q0', 'q1']);
  });

  it('normalises an offset larger than the bank length', () => {
    // offset 6 ≡ 1 (mod 5) → q1, q2
    const picked = pickQuestions(BANK, 2, 6);
    expect(picked.map((q) => q.id)).toEqual(['q1', 'q2']);
  });

  it('clamps count to the bank size (no duplicates when count ≥ length)', () => {
    const picked = pickQuestions(BANK, 99);
    expect(picked).toHaveLength(BANK.length);
    expect(new Set(picked.map((q) => q.id)).size).toBe(BANK.length);
  });

  it('returns an empty array for a non-positive count', () => {
    expect(pickQuestions(BANK, 0)).toEqual([]);
    expect(pickQuestions(BANK, -3)).toEqual([]);
  });

  it('returns an empty array for an empty bank', () => {
    expect(pickQuestions([], 5)).toEqual([]);
  });

  it('does not mutate the source bank', () => {
    const snapshot = BANK.map((q) => q.id);
    pickQuestions(BANK, 3, 2);
    expect(BANK.map((q) => q.id)).toEqual(snapshot);
  });
});

describe('scoreQuiz', () => {
  const questions: readonly QuizQuestion[] = [
    makeQuestion(0, '점수', 1),
    makeQuestion(1, '검사 수치', 2),
    makeQuestion(2, '점수', 0),
  ];

  it('counts correct answers and totals', () => {
    // Arrange — q0 correct, q1 wrong, q2 correct
    const answers = [1, 0, 0];

    // Act
    const result = scoreQuiz(questions, answers);

    // Assert
    expect(result.total).toBe(3);
    expect(result.correct).toBe(2);
  });

  it('aggregates per-topic correct/total', () => {
    const answers = [1, 2, 1]; // q0 correct, q1 correct, q2 wrong
    const result = scoreQuiz(questions, answers);

    expect(result.perTopic).toEqual({
      점수: { correct: 1, total: 2 },
      '검사 수치': { correct: 1, total: 1 },
    });
  });

  it('treats null (unanswered) as incorrect', () => {
    const answers = [null, null, 0]; // only q2 correct
    const result = scoreQuiz(questions, answers);

    expect(result.correct).toBe(1);
    expect(result.perTopic['점수']).toEqual({ correct: 1, total: 2 });
    expect(result.perTopic['검사 수치']).toEqual({ correct: 0, total: 1 });
  });

  it('treats a missing answer entry as incorrect', () => {
    // answers shorter than questions — q2 has no entry
    const answers = [1, 2];
    const result = scoreQuiz(questions, answers);

    expect(result.total).toBe(3);
    expect(result.correct).toBe(2);
    expect(result.perTopic['점수']).toEqual({ correct: 1, total: 2 });
  });

  it('returns zeroed result for an empty quiz', () => {
    const result = scoreQuiz([], []);
    expect(result).toEqual({ total: 0, correct: 0, perTopic: {} });
  });

  it('scores a fully correct quiz', () => {
    const result = scoreQuiz(questions, [1, 2, 0]);
    expect(result.correct).toBe(3);
    expect(result.total).toBe(3);
  });
});
