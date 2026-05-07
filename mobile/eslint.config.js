// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

// GuideOne custom rules (F250 + F350)
const noMedicalActionVerbs = require('./eslint-rules/no-medical-action-verbs');
const requireDisclaimerFooter = require('./eslint-rules/require-disclaimer-footer');
const requireCitationSource = require('./eslint-rules/require-citation-source');
const maxQuoteLength = require('./eslint-rules/max-quote-length');

const guideonePlugin = {
  rules: {
    'no-medical-action-verbs': noMedicalActionVerbs,
    'require-disclaimer-footer': requireDisclaimerFooter,
    'require-citation-source': requireCitationSource,
    'max-quote-length': maxQuoteLength,
  },
};

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },

  // F250: Forbid action verbs in clinical feature files
  {
    files: [
      'src/features/score/**/*.{ts,tsx}',
      'src/features/checklist/**/*.{ts,tsx}',
      'src/features/calc/**/*.{ts,tsx}',
      'app/scores/**/*.{ts,tsx}',
      'app/calc/**/*.{ts,tsx}',
    ],
    plugins: { guideone: guideonePlugin },
    rules: {
      'guideone/no-medical-action-verbs': 'error',
    },
  },

  // F350: Require DisclaimerFooter on clinical app screens
  {
    files: [
      'app/scores/**/*.{ts,tsx}',
      'app/calc/**/*.{ts,tsx}',
      'app/(tabs)/cards/**/*.{ts,tsx}',
      'app/notes/**/*.{ts,tsx}',
      'app/bookmarks.tsx',
      'app/checklist/**/*.{ts,tsx}',
    ],
    plugins: { guideone: guideonePlugin },
    rules: {
      'guideone/require-disclaimer-footer': 'error',
    },
  },

  // Citation source URL requirement — score/checklist/calc data files
  {
    files: [
      'src/features/score/**/*.{ts,tsx}',
      'src/features/checklist/**/*.{ts,tsx}',
      'src/features/calc/**/*.{ts,tsx}',
      'content/**/*.{ts,tsx,json}',
    ],
    plugins: { guideone: guideonePlugin },
    rules: {
      'guideone/require-citation-source': 'error',
    },
  },

  // Max quote length — all clinical data and app files
  {
    files: [
      'src/features/score/**/*.{ts,tsx}',
      'src/features/checklist/**/*.{ts,tsx}',
      'src/features/calc/**/*.{ts,tsx}',
      'app/scores/**/*.{ts,tsx}',
      'app/calc/**/*.{ts,tsx}',
      'content/**/*.{ts,tsx}',
    ],
    plugins: { guideone: guideonePlugin },
    rules: {
      'guideone/max-quote-length': 'error',
    },
  },

  // Make guideone plugin available in test fixtures (so eslint-disable directives resolve)
  {
    files: ['eslint-rules/__tests__/**/*.{ts,tsx}'],
    plugins: { guideone: guideonePlugin },
    rules: {
      'guideone/no-medical-action-verbs': 'off',
      'guideone/require-disclaimer-footer': 'off',
      'guideone/require-citation-source': 'off',
      'guideone/max-quote-length': 'off',
    },
  },
]);
