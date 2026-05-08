/**
 * Rule: require-disclaimer-footer
 *
 * F120 enforcement — verifies that app screens in clinical paths render
 * <DisclaimerFooter /> somewhere in their JSX tree.
 *
 * Triggered for files matching:
 *   mobile/app/scores/**
 *   mobile/app/calc/**
 *   mobile/app/cards/**
 *   mobile/app/checklist/**
 *   mobile/app/notes/**
 *   mobile/app/bookmarks/**
 *
 * Skipped files (layout/utility, not clinical screens):
 *   _layout, index (tab index files), _sitemap, +not-found, modal,
 *   onboarding (enforced by Step gate, not this rule)
 *
 * Detection strategy:
 *   Walk all JSXOpeningElement nodes. If any has name "DisclaimerFooter",
 *   mark the file as compliant. If no default export found with JSX, skip.
 *   Report on the default export declaration if no DisclaimerFooter found.
 *
 * Applied via eslint.config.js `files` glob — this rule reports for every
 * file it is called on that matches the skip list negation.
 */

'use strict';

// Basenames that are exempted from the disclaimer requirement
const SKIP_BASENAMES = new Set([
  '_layout',
  'index',
  '_sitemap',
  '+not-found',
  'modal',
  'onboarding',
  'prepare',
  'lock',
  'data-export',
  'research',
  'updates',
  'compare',
  'auth',
  'search',
]);

function getBasename(filename) {
  // Strip directory and extension
  const parts = filename.replace(/\\/g, '/').split('/');
  const base = parts[parts.length - 1];
  return base.replace(/\.[^.]+$/, ''); // remove extension
}

/** @type {import('eslint').Rule.RuleModule} */
module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Require <DisclaimerFooter /> on all clinical app screens (F120)',
      category: 'GuideOne',
    },
    schema: [],
    messages: {
      missing:
        'F120 면책 footer 누락 — <DisclaimerFooter /> 추가 / DisclaimerFooter required for clinical screens',
    },
  },

  create(context) {
    const filename = context.getFilename ? context.getFilename() : (context.filename || '');
    const basename = getBasename(filename);

    // Skip non-clinical or exempted screens
    if (SKIP_BASENAMES.has(basename)) {
      return {};
    }

    let hasDisclaimerFooter = false;
    let defaultExportNode = null;
    let hasJsx = false;

    return {
      JSXOpeningElement(node) {
        hasJsx = true;
        const name = node.name;
        if (
          name.type === 'JSXIdentifier' && name.name === 'DisclaimerFooter'
        ) {
          hasDisclaimerFooter = true;
        }
        // Also match member expression: <UI.DisclaimerFooter />
        if (
          name.type === 'JSXMemberExpression' &&
          name.property &&
          name.property.name === 'DisclaimerFooter'
        ) {
          hasDisclaimerFooter = true;
        }
      },

      ExportDefaultDeclaration(node) {
        defaultExportNode = node;
      },

      'Program:exit'() {
        // Only report if the file has JSX (i.e. it's a screen, not a pure util)
        if (!hasJsx) return;
        if (!defaultExportNode) return;
        if (hasDisclaimerFooter) return;

        context.report({
          node: defaultExportNode,
          messageId: 'missing',
        });
      },
    };
  },
};
