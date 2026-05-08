/**
 * Rule: require-citation-source
 *
 * Copyright safety — when a string literal mentions a Korean medical society
 * guideline (e.g. "대한심장학회 가이드라인"), a URL source must appear nearby
 * in the same file (within 200 chars in the raw source text).
 *
 * Pattern that triggers the check:
 *   String contains: \d{4} year + (학회|협회|Society|KSC|KSN|KAFM|KSN|KAHFM)
 *   AND  contains "가이드라인"
 *
 * The URL check is a file-level scan: if any string matching the citation
 * pattern is present and no URL (http|https) appears anywhere within the same
 * source file within 200 characters (in raw text), we report.
 *
 * This is a light v1 heuristic; false positives are suppressed by allowlist.
 *
 * Escape hatch: add a comment containing "allowlist: citation-source"
 * anywhere in the file to disable the check for that entire file.
 */

'use strict';

const SOCIETY_RE = /학회|협회|Society|KSC|KSN|KAFM|KAHFM/;
const YEAR_RE = /\d{4}/;
const GUIDELINE_WORD = '가이드라인';
const URL_PATTERN = /https?:\/\/[^\s'"`,)>]+/g;
const FILE_ALLOWLIST_MARKER = 'allowlist: citation-source';

/** @type {import('eslint').Rule.RuleModule} */
module.exports = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Require a URL source near any Korean society guideline citation string',
      category: 'GuideOne',
    },
    schema: [],
    messages: {
      missingUrl:
        '학회 가이드라인 인용 시 URL 출처 필수 / Society guideline citation requires source URL',
    },
  },

  create(context) {
    // Get full source text for proximity check
    const sourceCode = context.getSourceCode
      ? context.getSourceCode()
      : context.sourceCode;
    const fullText = sourceCode.getText();

    // File-level allowlist escape (in any comment)
    if (fullText.includes(FILE_ALLOWLIST_MARKER)) {
      return {};
    }

    // Collect all URL positions in the file for proximity check
    const urlPositions = [];
    const urlRe = new RegExp(URL_PATTERN.source, 'g');
    let m;
    while ((m = urlRe.exec(fullText)) !== null) {
      urlPositions.push(m.index);
    }

    function hasNearbyUrl(nodeStart) {
      for (const urlPos of urlPositions) {
        if (Math.abs(urlPos - nodeStart) <= 200) return true;
      }
      return false;
    }

    function isCitationString(str) {
      return (
        str.includes(GUIDELINE_WORD) &&
        SOCIETY_RE.test(str) &&
        YEAR_RE.test(str)
      );
    }

    function getNodeStart(node) {
      return node.range ? node.range[0] : node.start;
    }

    return {
      Literal(node) {
        if (typeof node.value !== 'string') return;
        if (!isCitationString(node.value)) return;
        if (hasNearbyUrl(getNodeStart(node))) return;

        context.report({ node, messageId: 'missingUrl' });
      },

      TemplateLiteral(node) {
        const raw = sourceCode.getText(node);
        if (!isCitationString(raw)) return;
        if (hasNearbyUrl(getNodeStart(node))) return;

        context.report({ node, messageId: 'missingUrl' });
      },
    };
  },
};
