/**
 * Rule: no-medical-action-verbs
 *
 * F250 / SaMD avoidance — detects Korean clinical action verbs in JSX text
 * and string literals inside score/checklist/calc/app paths.
 *
 * Forbidden verbs (action form, not noun): 처방, 권고, 시행, 투여, 처치
 *
 * NOTE: 진단 is intentionally excluded — it doubles as a noun ("diagnosis")
 * and cannot be reliably distinguished from an action verb without full
 * morphological analysis. Use code review for 진단-as-verb patterns.
 *
 * Allowlisted contexts (no error raised):
 *   1. Comments — skipped by ESLint AST automatically
 *   2. `references` array values — citations may quote guideline names
 *   3. Strings containing the escape: // allowlist:
 *   4. Negation context: the full string contains a negation phrase
 *      that covers the verb (e.g. "권고를 제공하지 않습니다", "처방은 의료인 책임")
 *
 * Scope: applied via eslint.config.js `files` pattern — this rule fires for
 * files in score/, checklist/, calc/, app/scores/, app/calc/ only.
 */

'use strict';

// Action verbs only — 진단 excluded (noun/verb ambiguity)
const ACTION_VERBS = ['처방', '권고', '시행', '투여', '처치'];

/**
 * Negation patterns that, when present in the SAME string as the verb,
 * indicate a disclaimer ("this app does NOT do X") rather than a command.
 * We check the full string, not just a prefix window.
 */
const NEGATION_PATTERNS = [
  /제공하지\s*않/,
  /아닙니다/,
  /않습니다/,
  /없습니다/,
  /하지\s*않/,
  /임상\s*상태.*고려/,      // "처방은 임상 상태 고려 필요"
  /의료인\s*책임/,
  /의료진의\s*책임/,
  /판단해야/,
  /판단에\s*따라/,
  /책임입니다/,
];

/**
 * Check if a string value is allowlisted via explicit escape hatch.
 */
function hasAllowlistMarker(str) {
  return str.includes('// allowlist:');
}

/**
 * Check whether the string's context is negated (the verb is in a disclaimer,
 * not a clinical instruction).
 */
function isNegatedString(str) {
  return NEGATION_PATTERNS.some((re) => re.test(str));
}

/**
 * Walk up the AST to determine if this node sits inside a `references`
 * array property. Bibliographic citations may mention guideline names.
 */
function isInsideReferencesArray(node) {
  let cur = node.parent;
  while (cur) {
    if (
      cur.type === 'ArrayExpression' &&
      cur.parent &&
      cur.parent.type === 'Property' &&
      cur.parent.key &&
      (cur.parent.key.name === 'references' ||
        cur.parent.key.value === 'references')
    ) {
      return true;
    }
    cur = cur.parent;
  }
  return false;
}

/**
 * Returns the first forbidden verb found in `str` that is not exempt.
 * Returns null if clean.
 */
function findViolation(str) {
  if (hasAllowlistMarker(str)) return null;
  if (isNegatedString(str)) return null;
  for (const verb of ACTION_VERBS) {
    if (str.includes(verb)) return verb;
  }
  return null;
}

/** @type {import('eslint').Rule.RuleModule} */
module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Forbid Korean clinical action verbs in score/calc/app clinical components (F250 SaMD avoidance)',
      category: 'GuideOne',
    },
    schema: [],
    messages: {
      forbidden:
        "한국어 action verb '{{verb}}' 사용 — F250 SaMD 회피. references 인용 형태로 변경 / Korean action verb forbidden in clinical decision components",
    },
  },

  create(context) {
    function checkStringNode(node) {
      const str = node.value;
      if (typeof str !== 'string') return;
      if (isInsideReferencesArray(node)) return;
      const verb = findViolation(str);
      if (verb) {
        context.report({ node, messageId: 'forbidden', data: { verb } });
      }
    }

    return {
      Literal(node) {
        checkStringNode(node);
      },

      TemplateLiteral(node) {
        for (const quasi of node.quasis) {
          const str = quasi.value.cooked || quasi.value.raw;
          if (hasAllowlistMarker(str)) continue;
          if (isNegatedString(str)) continue;
          if (isInsideReferencesArray(node)) continue;
          const verb = findViolation(str);
          if (verb) {
            context.report({
              node: quasi,
              messageId: 'forbidden',
              data: { verb },
            });
          }
        }
      },

      // JSXText nodes (text between JSX tags)
      JSXText(node) {
        const str = node.value;
        if (hasAllowlistMarker(str)) return;
        if (isNegatedString(str)) return;
        const verb = findViolation(str);
        if (verb) {
          context.report({ node, messageId: 'forbidden', data: { verb } });
        }
      },
    };
  },
};
