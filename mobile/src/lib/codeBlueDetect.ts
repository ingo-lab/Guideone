/**
 * PG01 — Code-Blue keyword detection
 *
 * Detects emergency/cardiac-arrest scenarios in paging message bodies.
 * If matched in compose.tsx, a blocking modal is shown requiring user
 * acknowledgement before submission:
 *   "119 또는 원내 코드 우선 호출하세요"
 *
 * Patterns cover Korean + English medical terminology per SPRINT_2_PLAN.md §3.4.
 *
 * This is a DETECTION-ONLY function. It produces no recommendation,
 * no clinical decision output, and no action verb — satisfying F350 SaMD guard.
 */

const CODE_BLUE_PATTERNS: RegExp[] = [
  // English patterns
  /code\s*blue/i,
  /code\s*red/i,
  /cardiac\s*arrest/i,
  /asystole/i,
  /respiratory\s*arrest/i,
  /unconscious/i,
  /not\s*responding/i,

  // Korean patterns — cardiac
  /심정지/,
  /심폐\s*정지/,
  /심폐정지/,
  /심박정지/,
  /무수축/,
  /심실세동/,

  // Korean patterns — respiratory
  /호흡\s*정지/,
  /호흡정지/,
  /무호흡/,

  // Korean patterns — consciousness
  /의식\s*없음/,
  /의식없음/,
  /의식\s*소실/,
  /의식소실/,
  /반응\s*없음/,
  /반응없음/,
  /졸도/,
  /기절/,

  // Code blue Korean transliterations
  /코드\s*블루/,
  /코드블루/,
];

/**
 * Returns true if the message body contains any code-blue or cardiac-arrest
 * pattern that should trigger the emergency-priority modal.
 */
export function detectCodeBlue(body: string): boolean {
  if (!body || body.trim().length === 0) return false;
  return CODE_BLUE_PATTERNS.some((pattern) => pattern.test(body));
}
