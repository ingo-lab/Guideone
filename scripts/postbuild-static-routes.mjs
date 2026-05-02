#!/usr/bin/env node
/**
 * Round 43 — postbuild step that makes dynamic-param routes addressable by
 * direct URL on a plain static server (e.g. `npx serve` without --single).
 *
 * Why: Expo Router emits `legal/[type].html`, `calc/[code].html`, etc. as
 * a single template per dynamic segment. A plain static server then serves
 * `legal/privacy.html` only if a file by that exact name exists. This script
 * copies the dynamic template to the most-common slugs, so `/legal/privacy`,
 * `/calc/cha2ds2_vasc`, etc. resolve directly without a SPA fallback.
 *
 * For unknown slugs (e.g. a brand-new guideline ID): the SPA hydrates from
 * the template HTML and the React router resolves the actual content. This
 * postbuild only makes the COMMON paths first-class.
 *
 * Idempotent: re-running re-creates the same files.
 *
 * Run: `node scripts/postbuild-static-routes.mjs` after `expo export -p web`.
 */
import { readFile, writeFile, copyFile, mkdir, access } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'mobile', 'dist');

// Map: dynamic template path → list of concrete slugs to mint.
const ROUTES = {
  'legal/[type].html': ['privacy', 'terms', 'disclaimer'],
  // `(tabs)` group routes — dist nests them.
  '(tabs)/guidelines/[id].html': [], // populated below from catalog
  '(tabs)/cards/[id].html': ['stemi-diagnosis', 'stemi-tx', 'sepsis-bundle'],
  '(tabs)/insurance/[code].html': ['EDI-001', 'EDI-002'],
  '(tabs)/notes/[id].html': [],
  '(tabs)/community/[id].html': [],
  'calc/[code].html': [],
  'scores/[code].html': [],
  'community/note/[id].html': [], // populated below from communityNotes seed
};

// Pull common slugs from the catalog so direct guideline URLs work.
async function loadCatalogIds() {
  try {
    const raw = await readFile(
      path.join(ROOT, 'content/samples/guidelines-index.json'),
      'utf8',
    );
    const data = JSON.parse(raw);
    return (data.guidelines || []).map((g) => g.id).filter(Boolean);
  } catch {
    return [];
  }
}

async function loadCalcCodes() {
  // Read the registry source for codes — pure regex match.
  try {
    const files = [
      'mobile/src/features/calc/extras.ts',
      'mobile/src/features/calc/extras2.ts',
      'mobile/src/features/calc/extras3.ts',
      'mobile/src/features/calc/extras4.ts',
      'mobile/src/features/calc/bmi.ts',
      'mobile/src/features/calc/bsaMosteller.ts',
      'mobile/src/features/calc/egfrCkdEpi.ts',
    ];
    const codes = new Set();
    for (const f of files) {
      try {
        const t = await readFile(path.join(ROOT, f), 'utf8');
        for (const m of t.matchAll(/code:\s*['"]([a-zA-Z0-9_-]+)['"]/g)) {
          codes.add(m[1]);
        }
      } catch {}
    }
    return [...codes];
  } catch {
    return [];
  }
}

async function loadNoteIds() {
  try {
    const t = await readFile(
      path.join(ROOT, 'mobile/src/data/communityNotes.ts'),
      'utf8',
    );
    const ids = new Set();
    for (const m of t.matchAll(/id:\s*'(note_[a-zA-Z0-9_]+)'/g)) {
      ids.add(m[1]);
    }
    return [...ids];
  } catch {
    return [];
  }
}

async function loadScoreCodes() {
  // Lighter heuristic: scan score registry directory.
  try {
    const files = [
      'mobile/src/features/score/cha2ds2vasc.ts',
      'mobile/src/features/score/wells.ts',
      'mobile/src/features/score/heartScore.ts',
      'mobile/src/features/score/curb65.ts',
      'mobile/src/features/score/qsofa.ts',
      'mobile/src/features/score/timi.ts',
    ];
    const codes = new Set();
    for (const f of files) {
      try {
        const t = await readFile(path.join(ROOT, f), 'utf8');
        for (const m of t.matchAll(/code:\s*['"]([a-zA-Z0-9_-]+)['"]/g)) {
          codes.add(m[1]);
        }
      } catch {}
    }
    return [...codes];
  } catch {
    return [];
  }
}

async function fileExists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  if (!existsSync(DIST)) {
    console.error(`✗ DIST not found: ${DIST}`);
    process.exit(1);
  }

  // Augment dynamic slug lists from runtime sources.
  ROUTES['(tabs)/guidelines/[id].html'] = await loadCatalogIds();
  ROUTES['calc/[code].html'] = await loadCalcCodes();
  ROUTES['scores/[code].html'] = await loadScoreCodes();
  ROUTES['community/note/[id].html'] = await loadNoteIds();

  let made = 0;
  let missing = 0;

  for (const [tmplRel, slugs] of Object.entries(ROUTES)) {
    const tmpl = path.join(DIST, tmplRel);
    if (!(await fileExists(tmpl))) {
      console.warn(`  skip — template missing: ${tmplRel}`);
      missing += 1;
      continue;
    }
    const dirRel = path.dirname(tmplRel);
    const targetDir = path.join(DIST, dirRel);
    await mkdir(targetDir, { recursive: true });

    for (const slug of slugs) {
      const target = path.join(targetDir, `${slug}.html`);
      await copyFile(tmpl, target);
      made += 1;
    }
    console.log(`  ${tmplRel}  →  ${slugs.length} slugs`);
  }

  console.log(`\nWrote ${made} concrete-slug HTMLs.${missing ? `  Missing templates: ${missing}` : ''}`);
}

await main();
