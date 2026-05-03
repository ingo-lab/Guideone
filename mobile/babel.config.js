module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      [
        'babel-preset-expo',
        {
          jsxImportSource: 'nativewind',
          // Fix: Metro resolves zustand/middleware to the .mjs ESM build which contains
          // `import.meta.env` references. On web, babel-preset-expo's import-meta plugin
          // is a no-op unless this flag is enabled, leaving `import.meta` in the classic
          // <script defer> bundle and causing a SyntaxError that silently kills hydration.
          // With unstable_transformImportMeta: true, all `import.meta` → `globalThis.__ExpoImportMetaRegistry`.
          unstable_transformImportMeta: true,
        },
      ],
      'nativewind/babel',
    ],
  };
};
