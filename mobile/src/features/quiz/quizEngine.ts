/**
 * Quiz engine — pure, deterministic logic for the offline 학습 퀴즈 feature.
 *
 * No Math.random, no I/O, no network. Question selection is driven by an
 * explicit `offset` (with wrap-around) so picks stay reproducible and unit
 * testable. Scoring treats `null` / missing answers as incorrect.
 *
 * SaMD-safe: this module aggregates exam-prep MCQ outcomes only. It never
 * evaluates a patient and produces no diagnosis or treatment recommendation.
 */

export interface QuizQuestion {
  /** Stable identifier, unique within a bank. */
  id: string;
  /** Grouping label for per-topic scoring (e.g. '점수', '검사 수치', '술기'). */
  topic: string;
  /** Question text, noun-form and factual (no action verbs). */
  stem: string;
  /** 3–5 answer choices. */
  options: string[];
  /** Index into `options` of the correct choice. */
  answerIndex: number;
  /** Information-only rationale (no action verbs). */
  explanation: string;
}

export interface QuizTopicTally {
  correct: number;
  total: number;
}

export interface QuizResult {
  total: number;
  correct: number;
  perTopic: Record<string, QuizTopicTally>;
}

/**
 * Deterministically select `count` questions from `bank` starting at `offset`,
 * wrapping around the end of the bank.
 *
 * - `count` is clamped to `[0, bank.length]`, so the result never repeats a
 *   question even when the requested count exceeds the bank size.
 * - `offset` is normalised modulo the bank length, tolerating values larger
 *   than the bank.
 * - The source bank is never mutated.
 */
export function pickQuestions(
  bank: readonly QuizQuestion[],
  count: number,
  offset = 0,
): QuizQuestion[] {
  const size = bank.length;
  if (size === 0 || count <= 0) {
    return [];
  }

  const take = Math.min(Math.floor(count), size);
  const start = ((Math.floor(offset) % size) + size) % size;

  const picked: QuizQuestion[] = [];
  for (let i = 0; i < take; i += 1) {
    picked.push(bank[(start + i) % size]);
  }
  return picked;
}

/**
 * Score a completed quiz.
 *
 * `answers[i]` is the option index chosen for `questions[i]`; `null` or a
 * missing entry counts as unanswered (incorrect). Returns overall and
 * per-topic tallies.
 */
export function scoreQuiz(
  questions: readonly QuizQuestion[],
  answers: readonly (number | null)[],
): QuizResult {
  const perTopic: Record<string, QuizTopicTally> = {};
  let correct = 0;

  for (let i = 0; i < questions.length; i += 1) {
    const question = questions[i];
    const tally = perTopic[question.topic] ?? { correct: 0, total: 0 };
    tally.total += 1;

    const answer = answers[i];
    const isCorrect =
      answer !== null && answer !== undefined && answer === question.answerIndex;
    if (isCorrect) {
      tally.correct += 1;
      correct += 1;
    }

    perTopic[question.topic] = tally;
  }

  return {
    total: questions.length,
    correct,
    perTopic,
  };
}
