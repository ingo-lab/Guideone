/**
 * F210 — p95 latency test for guideline search.
 *
 * Loads the full 665-guideline catalog from the content samples directory,
 * builds the MiniSearch index, then runs 100 representative Korean medical
 * keyword searches and asserts that the 95th-percentile latency is < 200ms.
 *
 * Timing uses Date.now() (1ms resolution is sufficient; the target is 200ms).
 */

import { buildSearchIndex, searchAll } from '@/features/search/searchEngine';
import type { GuidelineIndexEntry } from '@/lib/api';

// Load the local catalog — 665 entries, metadata-only.
// Use require() so Jest can resolve the JSON without ESM transform issues.
const catalogRaw = require('../../../content/samples/guidelines-index.json') as {
  guidelines: GuidelineIndexEntry[];
};

// ── Korean medical keyword sample (diverse coverage across specialties) ──────
const QUERIES = [
  // Cardiology
  '고혈압', '당뇨병', 'STEMI', '심방세동', '심부전', '이상지질혈증', '관상동맥',
  // Pulmonology
  '폐렴', 'COPD', '천식', '결핵', '패혈증', '급성호흡부전',
  // GI / Hepatology
  '위장관', '간경화', '크론병', '궤양성대장염', '위암',
  // Neurology
  '뇌졸중', '간질', '파킨슨', '치매', '두통',
  // Nephrology / Rheumatology
  '만성신장병', 'CKD', '루푸스', '류마티스관절염', '통풍',
  // Endocrinology
  '갑상선', '골다공증', '비만',
  // Oncology / Hematology
  '폐암', '유방암', '대장암', '빈혈', '림프종',
  // Infectious disease
  '패혈증', 'HIV', 'COVID',
  // Emergency / ICU
  'qSOFA', 'GCS', 'APACHE', '심폐소생술', 'CPR',
  // Pediatrics / OB
  '소아폐렴', '선천성심장병', '임신중독증',
  // Miscellaneous English acronyms that should synonym-expand
  'MI', 'ACS', 'AF', 'HF', 'DM', 'HTN', 'CKD', 'DVT', 'PE', 'SIRS',
  // Additional Korean terms
  '혈압', '혈당', '지질', '콜레스테롤', '심근경색', '부정맥',
  '신부전', '간염', '감염', '항생제', '이뇨제', '베타차단제',
  '칼슘차단제', 'ACE억제제', '스타틴', '아스피린', '헤파린',
];

// Pad / trim to exactly 100 queries by cycling through the list.
function buildQueryList(count: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    out.push(QUERIES[i % QUERIES.length]);
  }
  return out;
}

function percentile(sorted: number[], p: number): number {
  const idx = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, idx)];
}

describe('F210 — search p95 latency', () => {
  beforeAll(() => {
    // Provide minimal stubs for cards + insurance so buildSearchIndex works.
    const stubGuideline = {
      id: 'STUB',
      society: { code: 'stub', name_ko: '스텁학회', name_en: 'Stub', region: 'kr' as const },
      title_ko: '스텁 가이드라인',
      title_en: 'Stub Guideline',
      topic_code: 'stub',
      version: '2024',
      published_at: '2024-01-01',
    };

    buildSearchIndex({
      cards: [],
      guideline: stubGuideline,
      insurance: [],
      guidelinesIndex: catalogRaw.guidelines,
    });
  });

  it('index loads 665 guidelines', () => {
    expect(catalogRaw.guidelines).toHaveLength(665);
  });

  it('p95 search latency < 200ms across 100 diverse Korean medical queries', () => {
    const queries = buildQueryList(100);
    const latencies: number[] = [];

    for (const q of queries) {
      const start = Date.now();
      const results = searchAll(q);
      const elapsed = Date.now() - start;
      latencies.push(elapsed);

      // Sanity: every query must return ≥ 0 results (no crash).
      expect(Array.isArray(results)).toBe(true);
    }

    const sorted = [...latencies].sort((a, b) => a - b);
    const p50 = percentile(sorted, 50);
    const p95 = percentile(sorted, 95);
    const p99 = percentile(sorted, 99);
    const max = sorted[sorted.length - 1];

    // Log for CI visibility.
    console.log(
      `[F210 latency] p50=${p50}ms  p95=${p95}ms  p99=${p99}ms  max=${max}ms  n=${latencies.length}`,
    );

    expect(p95).toBeLessThan(200);
  });

  it.each([
    // [query, minResults, description]
    ['고혈압', 3, '대한고혈압학회 + 관련 가이드라인'],
    ['당뇨병', 3, '대한당뇨병학회 + ADA + KDIGO'],
    ['STEMI', 1, 'AHA/ACC + 대한심장학회'],
    ['패혈증', 1, 'SCCM Surviving Sepsis + 관련 학회'],
    ['위장관', 1, '소화기 synonym 확장 → 대한소화기학회 계열'],
    ['심부전', 1, '대한심장학회 HF 가이드라인'],
    ['폐렴', 1, '호흡기 가이드라인'],
    ['뇌졸중', 1, '대한뇌졸중학회'],
  ] as [string, number, string][])(
    '"%s" returns ≥ %d results within 200ms (%s)',
    (query, minResults) => {
      const start = Date.now();
      const results = searchAll(query);
      const elapsed = Date.now() - start;

      expect(elapsed).toBeLessThan(200);
      expect(results.length).toBeGreaterThanOrEqual(minResults);
    },
  );
});
