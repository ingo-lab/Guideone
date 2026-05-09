const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const repoRoot = path.resolve(__dirname, '..');

const config = getDefaultConfig(__dirname);

// Round 110 fix — Metro 가 mobile/ 밖의 파일 (repo-root content/) 을 bundle 할 수
// 있게 하려면 `watchFolders` 에 명시적으로 추가해야 함.
//   - Round 99~109: extraNodeModules alias + relative path 시도 모두 prod 에서 실패.
//   - 원인: Metro 는 project root 밖의 파일을 모듈 그래프에서 제외 (격리 동작).
//   - jest 는 moduleNameMapper 로 통과, dev (`expo start`) 는 watcher 가 잡아주는데
//     `expo export --platform web` 의 정적 번들에서만 broken — 전형적 dev/prod parity 버그.
//   - 해법: repo root 를 watchFolders 에 추가 → Expo monorepo 표준 패턴.
config.watchFolders = [
  ...(config.watchFolders ?? []),
  path.join(repoRoot, 'content'),
];

// node_modules 도 mobile/ 안에서만 찾도록 명시 (watchFolders 추가 후 안전장치)
config.resolver.nodeModulesPaths = [
  path.resolve(__dirname, 'node_modules'),
];

// EN02: resolve guideone-content alias to repo-root content/ directory.
// Jest uses moduleNameMapper; Metro uses extraNodeModules.
config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  'guideone-content': path.join(repoRoot, 'content'),
};

module.exports = withNativeWind(config, { input: './global.css' });
