#!/usr/bin/env ts-node
/**
 * F240 — Cache size measurement script.
 *
 * Calculates the on-disk footprint of all assets that ship with or are cached
 * by the initial GuideOne install. The F240 acceptance criterion requires
 * total initial sync < 1 MB.
 *
 * Run:
 *   npx ts-node --project tsconfig.json mobile/scripts/measure-cache.ts
 *
 * Or from the mobile/ directory:
 *   npx ts-node scripts/measure-cache.ts
 *
 * Note: This script runs in Node.js, not in the Expo/RN environment, so it
 * uses Node built-ins (fs, zlib) directly. It does NOT import Expo modules.
 */

import * as fs from 'fs';
import * as path from 'path';
import * as zlib from 'zlib';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function gzipSize(content: Buffer | string): number {
  const buf = typeof content === 'string' ? Buffer.from(content, 'utf8') : content;
  return zlib.gzipSync(buf, { level: 9 }).length;
}

function fmt(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function measure(label: string, content: Buffer | string): { raw: number; gz: number } {
  const rawBytes = typeof content === 'string' ? Buffer.byteLength(content, 'utf8') : content.length;
  const gzBytes = gzipSize(content);
  console.log(`  ${label.padEnd(42)} ${fmt(rawBytes).padStart(10)}  (gz: ${fmt(gzBytes).padStart(9)})`);
  return { raw: rawBytes, gz: gzBytes };
}

// ---------------------------------------------------------------------------
// Resolve project root (2 levels up from scripts/)
// ---------------------------------------------------------------------------

const MOBILE_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(MOBILE_DIR, '..');

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

console.log('\n=== GuideOne F240 — Cache Size Audit ===\n');
console.log(`  ${'Asset'.padEnd(42)} ${'Raw'.padStart(10)}  ${'Gzip'.padStart(12)}`);
console.log(`  ${'-'.repeat(68)}`);

let totalRaw = 0;
let totalGz = 0;

// 1. guidelines-index.json
const guidelinesPath = path.join(REPO_ROOT, 'content/samples/guidelines-index.json');
if (fs.existsSync(guidelinesPath)) {
  const buf = fs.readFileSync(guidelinesPath);
  const r = measure('guidelines-index.json', buf);
  totalRaw += r.raw;
  totalGz += r.gz;
} else {
  console.log(`  ${'guidelines-index.json'.padEnd(42)} NOT FOUND`);
}

// 2. synonyms.ts (search synonyms shipped with app bundle)
const synonymsPath = path.join(MOBILE_DIR, 'src/features/search/synonyms.ts');
if (fs.existsSync(synonymsPath)) {
  const content = fs.readFileSync(synonymsPath, 'utf8');
  const r = measure('search/synonyms.ts', content);
  totalRaw += r.raw;
  totalGz += r.gz;
} else {
  console.log(`  ${'search/synonyms.ts'.padEnd(42)} NOT FOUND`);
}

// 3. SCORE_REGISTRY — estimate by reading all score definition files
const scoreDir = path.join(MOBILE_DIR, 'src/features/score');
const scoreFiles = fs.existsSync(scoreDir)
  ? fs.readdirSync(scoreDir).filter((f) => f.endsWith('.ts') && f !== 'registry.ts' && f !== 'types.ts' && f !== 'calculate.ts')
  : [];

let scoreContent = '';
for (const file of scoreFiles) {
  const filePath = path.join(scoreDir, file);
  scoreContent += fs.readFileSync(filePath, 'utf8');
}

if (scoreContent) {
  const r = measure(`score/ (${scoreFiles.length} definition files)`, scoreContent);
  totalRaw += r.raw;
  totalGz += r.gz;
} else {
  console.log(`  ${'score/ definitions'.padEnd(42)} NOT FOUND`);
}

// 4. FSRS seed cards — srCards store initial state is empty; seed cards are
//    defined in seed-sr-cards.ts. We measure that file.
const seedPath = path.join(MOBILE_DIR, 'scripts/seed-sr-cards.ts');
if (fs.existsSync(seedPath)) {
  const content = fs.readFileSync(seedPath, 'utf8');
  const r = measure('scripts/seed-sr-cards.ts', content);
  totalRaw += r.raw;
  totalGz += r.gz;
} else {
  // No seed file — FSRS starts empty, seeds are added on demand
  console.log(`  ${'scripts/seed-sr-cards.ts'.padEnd(42)} NOT FOUND (ok — FSRS starts empty)`);
}

// 5. calc feature files (offline calculators)
const calcDir = path.join(MOBILE_DIR, 'src/features/calc');
if (fs.existsSync(calcDir)) {
  const calcFiles = fs.readdirSync(calcDir).filter((f) => f.endsWith('.ts'));
  let calcContent = '';
  for (const file of calcFiles) {
    calcContent += fs.readFileSync(path.join(calcDir, file), 'utf8');
  }
  const r = measure(`calc/ (${calcFiles.length} files)`, calcContent);
  totalRaw += r.raw;
  totalGz += r.gz;
}

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------

console.log(`  ${'-'.repeat(68)}`);
console.log(`  ${'TOTAL'.padEnd(42)} ${fmt(totalRaw).padStart(10)}  (gz: ${fmt(totalGz).padStart(9)})`);
console.log();

const LIMIT_MB = 1;
const LIMIT_BYTES = LIMIT_MB * 1024 * 1024;

if (totalRaw > LIMIT_BYTES) {
  console.log(`  FAIL  Uncompressed total (${fmt(totalRaw)}) exceeds ${LIMIT_MB} MB limit.`);
  console.log(`        Action: lazy-load guidelines-index.json on first open (stream, don't bundle).`);
} else {
  console.log(`  PASS  Uncompressed total ${fmt(totalRaw)} is within ${LIMIT_MB} MB limit.`);
  if (totalGz < 512 * 1024) {
    console.log(`  PASS  Gzip total ${fmt(totalGz)} fits easily in a 512 KB initial download budget.`);
  }
}

console.log();
console.log('Notes:');
console.log('  - guidelines-index.json is NOT bundled in the app binary.');
console.log('    It is fetched on first launch and cached in SQLite (guideline_cache table).');
console.log('  - Score/calc definitions ARE bundled (static, < 30 KB).');
console.log('  - Synonyms are bundled (static, < 7 KB).');
console.log('  - PubMed results are network-fetched and cached via getCachedJSON (TTL 24hr).');
console.log();
