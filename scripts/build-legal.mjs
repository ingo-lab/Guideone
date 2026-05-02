#!/usr/bin/env node
// Build mobile/src/legal/content.ts from policies/*.md.
// Run after editing policy markdown files.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const FILES = {
  privacy: 'policies/privacy-policy-ko.md',
  terms: 'policies/terms-of-service-ko.md',
  disclaimer: 'policies/medical-disclaimer-ko.md',
};

const TITLES = {
  privacy: '개인정보처리방침',
  terms: '서비스 이용약관',
  disclaimer: '의료 면책 고지',
};

const out = [
  '// AUTO-GENERATED from policies/*.md — do not edit by hand.',
  '// Regenerate via `node scripts/build-legal.mjs`',
  '',
  'export type LegalKey = "privacy" | "terms" | "disclaimer";',
  'export interface LegalDoc {',
  '  key: LegalKey;',
  '  title: string;',
  '  updated: string;',
  '  effective: string;',
  '  markdown: string;',
  '}',
  '',
];

const entries = [];
for (const [k, rel] of Object.entries(FILES)) {
  const md = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const updated = (md.match(/최종 개정일\*\*:\s*([\d-]+)/) || [])[1] || '';
  const effective = (md.match(/시행일\*\*:\s*([^\n]+)/) || [])[1] || '';
  const escaped = md.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
  out.push(`const ${k}Md = \`${escaped}\`;`);
  entries.push(
    `  ${k}: { key: "${k}", title: ${JSON.stringify(TITLES[k])}, updated: ${JSON.stringify(updated)}, effective: ${JSON.stringify(effective)}, markdown: ${k}Md },`,
  );
}

out.push('');
out.push('export const LEGAL_DOCS: Record<LegalKey, LegalDoc> = {');
out.push(...entries);
out.push('};');
out.push('');

const target = path.join(ROOT, 'mobile/src/legal/content.ts');
fs.writeFileSync(target, out.join('\n'));
console.log(`[build-legal] wrote ${path.relative(ROOT, target)}`);
