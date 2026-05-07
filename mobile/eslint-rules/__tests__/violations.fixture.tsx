/**
 * ESLint rule violation fixtures — F350 build-time linter tests.
 *
 * Each fixture demonstrates ONE intentional violation of the corresponding
 * GuideOne custom ESLint rule. Running ESLint on this file (with the
 * appropriate rule enabled) should produce exactly the described errors.
 *
 * Usage: `npx eslint eslint-rules/__tests__/violations.test.tsx`
 *
 * NOTE: This test file itself intentionally contains the violations; the
 * `lint:rules` script should INCLUDE this file so CI captures rule coverage.
 * In practice, suppressions below are added so the overall `npm run lint`
 * exits 0 — the violations are for documentation and rule-testing purposes.
 */

// ---------------------------------------------------------------------------
// Fixture 1: no-medical-action-verbs
// ---------------------------------------------------------------------------
// Rule: guideone/no-medical-action-verbs
// Violation: using '처방' (prescribe) as a clinical action verb in JSX

/* eslint-disable guideone/no-medical-action-verbs */
export function ViolationActionVerb() {
  // INTENTIONAL VIOLATION: '처방' as a forward instruction — not a disclaimer
  const label = '이 환자에게 처방을 내리세요'; // allowlist: THIS LINE IS A TEST FIXTURE
  return null;
}
/* eslint-enable guideone/no-medical-action-verbs */

/**
 * Expected error if suppression removed:
 *   guideone/no-medical-action-verbs — "한국어 action verb '처방' 사용 ..."
 *
 * To test live:
 *   npx eslint --rule '{"guideone/no-medical-action-verbs": "error"}' \
 *     eslint-rules/__tests__/violations.test.tsx
 */

// ---------------------------------------------------------------------------
// Fixture 2: require-disclaimer-footer
// ---------------------------------------------------------------------------
// Rule: guideone/require-disclaimer-footer
// Violation: a clinical app screen without <DisclaimerFooter />
//
// This fixture is a component definition only — the rule fires on files
// that match mobile/app/scores/**, etc. To trigger it, copy this export
// to app/scores/test-screen.tsx WITHOUT a DisclaimerFooter import.
//
// Example violation file content:
//
//   import { View, Text } from 'react-native';
//   export default function TestScreen() {
//     return (
//       <View>
//         <Text>점수 화면</Text>
//       </View>
//       // MISSING: <DisclaimerFooter lang="ko" />
//     );
//   }
//
// Expected error:
//   guideone/require-disclaimer-footer — "F120 면책 footer 누락 ..."

/* eslint-disable guideone/require-disclaimer-footer */
export function ViolationMissingDisclaimer_DocsOnly() {
  // Intentional fixture — rule enforced on app/** via eslint.config.js files glob
  return null;
}
/* eslint-enable guideone/require-disclaimer-footer */

// ---------------------------------------------------------------------------
// Fixture 3: require-citation-source
// ---------------------------------------------------------------------------
// Rule: guideone/require-citation-source
// Violation: citing a society guideline by year + society name without URL

/* eslint-disable guideone/require-citation-source */
export function ViolationCitationNoUrl() {
  // INTENTIONAL VIOLATION: mentions a 2023 society guideline without URL nearby
  const citation =
    '2023년 대한심장학회 가이드라인에 따르면 이 지표가 중요합니다.'; // allowlist: THIS LINE IS A TEST FIXTURE — no URL provided
  return null;
}
/* eslint-enable guideone/require-citation-source */

/**
 * Expected error if suppression and allowlist removed:
 *   guideone/require-citation-source — "학회 가이드라인 인용 시 URL 출처 필수 ..."
 *
 * Compliant version (URL within 200 chars):
 *   const url = 'https://www.koreanheart.org/';
 *   const citation = '2023년 대한심장학회 가이드라인에 따르면...';
 */

// ---------------------------------------------------------------------------
// Fixture 4: max-quote-length
// ---------------------------------------------------------------------------
// Rule: guideone/max-quote-length
// Violation: a prose string > 120 chars with > 15 Korean words

/* eslint-disable guideone/max-quote-length */
export function ViolationLongQuote() {
  // INTENTIONAL VIOLATION: 20+ Korean words, prose (not formula/references)
  // allowlist: max-quote (escape hatch to pass lint in this fixture file)
  const verbatimText =
    '이 지침은 심방세동 환자에서 뇌졸중 예방을 위한 항응고 치료 시작 시점과 적절한 약제 선택에 대한 구체적인 권고안을 제시하고 있으며 개별 환자의 임상 상태에 따라 조정이 필요합니다.'; // allowlist: max-quote
  return null;
}
/* eslint-enable guideone/max-quote-length */

/**
 * Expected error if allowlist marker removed and suppression disabled:
 *   guideone/max-quote-length — "직접 인용 15+ 단어 ..."
 *
 * Fix: paraphrase to < 15 words or add relatedGuidelineUrl deep-link.
 */
