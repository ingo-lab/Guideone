/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  setupFiles: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': ['<rootDir>/src/$1', '<rootDir>/$1'],
    // EN02: resolve content JSON from repo root into Jest module graph
    '^guideone-content/(.*)$': '<rootDir>/../content/$1',
    // Mock react-native-svg so lucide-react-native icons render as no-op Views in tests
    '^react-native-svg$': '<rootDir>/__mocks__/react-native-svg.js',
    // expo-clipboard is not installed as a native package — stub for RS01 share tests
    '^expo-clipboard$': '<rootDir>/__mocks__/expo-clipboard.js',
  },
  testMatch: [
    '**/__tests__/**/*.test.ts',
    '**/__tests__/**/*.test.tsx',
    '**/tests/**/*.test.ts',
    '**/tests/**/*.test.tsx',
    '**/__tests__/**/*.spec.ts',
    '**/__tests__/**/*.spec.tsx',
    '**/?(*.)+(spec|test).[tj]s?(x)',
  ],
  testPathIgnorePatterns: ['/node_modules/', '/.expo/', '/.expo-web-export/', '/dist/'],
  // Extend jest-expo's transformIgnorePatterns to include lucide-react-native
  transformIgnorePatterns: [
    '/node_modules/(?!(.pnpm|react-native|@react-native|@react-native-community|expo|@expo|@expo-google-fonts|react-navigation|@react-navigation|@sentry/react-native|native-base|lucide-react-native))',
    '/node_modules/react-native-reanimated/plugin/',
  ],
};
