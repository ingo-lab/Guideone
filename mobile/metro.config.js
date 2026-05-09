const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// EN02: resolve guideone-content alias to repo-root content/ directory.
// Jest uses moduleNameMapper; Metro uses extraNodeModules.
config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  'guideone-content': path.resolve(__dirname, '..', 'content'),
};

module.exports = withNativeWind(config, { input: './global.css' });
