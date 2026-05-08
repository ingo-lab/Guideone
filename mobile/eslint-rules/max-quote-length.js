/**
 * Rule: max-quote-length
 *
 * Copyright safety guard — flags direct quotes longer than 15 Korean words
 * or 25 English words found in string literals that look like prose text,
 * NOT in a `references` array and NOT in clinical formula strings.
 *
 * Rationale: Reproducing >15 words verbatim from a Korean society guideline
 * body may constitute copyright infringement. Use paraphrase or a deep-link
 * (relatedGuidelineUrl) instead.
 *
 * Exemptions:
 *   1. `references` arrays — bibliographic citations (author-year-journal),
 *      not verbatim guideline text.
 *   2. Formula strings — strings containing clinical scoring symbols
 *      (+, ≥, ≤, ↑, ↓, %, →) with parenthesised point values like (1) or (3).
 *      These are our own formula descriptions, not quotes.
 *   3. Strings containing "allowlist: max-quote".
 *
 * Korean tokenization: split on whitespace + CJK punctuation boundaries.
 * English tokenization: split on whitespace.
 *
 * Scope: fires only on prose string literals > 120 characters that are
 * outside `references` arrays and don't look like formula strings.
 *
 * Limits (v1):
 *   Korean: 15 words
 *   English: 25 words
 */

'use strict';

const KO_MAX = 15;
const EN_MAX = 25;
const ALLOWLIST_MARKER = 'allowlist: max-quote';

/**
 * Clinical formula pattern: string has scored items like "(1)", "(3)", "↑",
 * "≥", "≤", "→" combined with "+". These are our own formula descriptions.
 */
const FORMULA_RE = /\([0-9.]+\).*\+|\+.*\([0-9.]+\)/;
const CLINICAL_SYMBOL_RE = /[≥≤↑↓→←%].*\([0-9]+\)|\([0-9]+\).*[≥≤↑↓→←%]/;

function isFormulaString(str) {
  return FORMULA_RE.test(str) || CLINICAL_SYMBOL_RE.test(str);
}

/**
 * Detect whether a string is predominantly Korean (CJK content).
 */
function isKorean(str) {
  const cjkCount = (str.match(/[㐀-鿿가-힯]/g) || []).length;
  return cjkCount > str.length * 0.1;
}

/**
 * Tokenize Korean text: split on whitespace and CJK punctuation.
 */
function tokenizeKorean(str) {
  return str
    .split(/[\s　、。，．「」『』！？：；…·]+/)
    .filter((t) => t.length > 0);
}

/**
 * Tokenize English text: split on whitespace.
 */
function tokenizeEnglish(str) {
  return str.split(/\s+/).filter((t) => t.length > 0);
}

function wordCount(str) {
  if (isKorean(str)) return tokenizeKorean(str).length;
  return tokenizeEnglish(str).length;
}

function exceedsLimit(str) {
  const count = wordCount(str);
  if (isKorean(str)) return count > KO_MAX;
  return count > EN_MAX;
}

/**
 * Walk up AST to determine if node is inside a `references` array.
 * Bibliographic citations (references) are explicitly exempt.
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

/** @type {import('eslint').Rule.RuleModule} */
module.exports = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Flag verbatim prose quotes exceeding 15 Korean or 25 English words (copyright safety)',
      category: 'GuideOne',
    },
    schema: [],
    messages: {
      tooLong:
        '직접 인용 15+ 단어 — 저작권 가드 (paraphrase 또는 deep-link) / Direct quote >15 words violates copyright safety',
    },
  },

  create(context) {
    function checkLiteral(node, str) {
      if (typeof str !== 'string') return;
      if (str.includes(ALLOWLIST_MARKER)) return;

      // Skip bibliographic citations in `references` arrays
      if (isInsideReferencesArray(node)) return;

      // Skip clinical formula strings (our own scoring formulas, not quotes)
      if (isFormulaString(str)) return;

      // Only check long strings (>120 chars) as a heuristic for quoted blocks
      if (str.length <= 120) return;

      if (!exceedsLimit(str)) return;

      context.report({ node, messageId: 'tooLong' });
    }

    return {
      Literal(node) {
        checkLiteral(node, node.value);
      },

      TemplateLiteral(node) {
        for (const quasi of node.quasis) {
          checkLiteral(quasi, quasi.value.cooked || quasi.value.raw);
        }
      },
    };
  },
};
