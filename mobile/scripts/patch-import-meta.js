#!/usr/bin/env node
/**
 * Post-export patch: rewrite `import.meta.env` references in the static
 * web bundle so they are valid in classic <script> tags.
 *
 * Why: zustand v5's devtools middleware uses Vite-style `import.meta.env.MODE`
 * to detect production mode. Expo Router's static export emits the bundle
 * as a classic script (type=""), where `import.meta` is a SyntaxError.
 * Result: the entire bundle is rejected at parse time and React never
 * hydrates — users see only the SSR'd splash forever.
 *
 * Replacement is semantically equivalent:
 *   import.meta.env.MODE  →  "production"
 *   import.meta.env       →  ({MODE:"production"})
 *
 * Both keep the original truthy/equality checks intact.
 *
 * Run:
 *   node mobile/scripts/patch-import-meta.js [dist-dir]
 *
 * Default dist-dir is `mobile/dist`.
 */

const fs = require('fs');
const path = require('path');

const distDir = process.argv[2] || path.join(__dirname, '..', 'dist');
const jsDir = path.join(distDir, '_expo', 'static', 'js', 'web');

if (!fs.existsSync(jsDir)) {
  console.error(`[patch-import-meta] not found: ${jsDir}`);
  process.exit(1);
}

const files = fs
  .readdirSync(jsDir)
  .filter((f) => f.startsWith('entry-') && f.endsWith('.js'));

let totalReplacements = 0;
let totalFiles = 0;

for (const f of files) {
  const full = path.join(jsDir, f);
  let text = fs.readFileSync(full, 'utf8');
  const before = text.length;
  // Order matters: replace `.MODE` first so the broader pattern doesn't shadow it.
  const m1 = (text.match(/import\.meta\.env\.MODE/g) || []).length;
  text = text.replace(/import\.meta\.env\.MODE/g, '"production"');
  const m2 = (text.match(/import\.meta\.env/g) || []).length;
  text = text.replace(/import\.meta\.env/g, '({MODE:"production"})');
  const replaced = m1 + m2;
  if (replaced > 0) {
    fs.writeFileSync(full, text);
    console.log(
      `[patch-import-meta] ${f}: ${m1} .MODE + ${m2} .env → ${replaced} replacements (size ${before} → ${text.length})`,
    );
    totalReplacements += replaced;
    totalFiles += 1;
  }
}

console.log(
  `[patch-import-meta] done: ${totalReplacements} replacements across ${totalFiles} file(s)`,
);
