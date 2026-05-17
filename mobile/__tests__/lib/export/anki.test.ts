/**
 * F091 — buildAnkiTsv() unit tests
 *
 * Verifies:
 *   - Header row present
 *   - Each card row is tab-separated
 *   - Multiline content escaped to <br>
 *   - Tab characters in content replaced with spaces
 *   - Tags joined with single space
 *   - Empty cards array → header-only output
 */

import { buildAnkiTsv } from '../../../src/lib/export/anki';
import type { SrCard } from '../../../src/stores/srCards';

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

function makeSrCard(overrides: Partial<SrCard> = {}): SrCard {
  return {
    id: 'sr-test-001',
    cardType: 'score-case',
    refId: 'chads-vasc#case-0000000001',
    front: '울혈성 심부전 (C)(+) — CHA₂DS₂-VASc 점수는?',
    back: '1점 — 저위험 [CHA₂DS₂-VASc 기준]\n출처: Lip GY et al.\n[원본]: /scores/chads-vasc',
    stability: 0,
    difficulty: 0.3,
    reps: 0,
    lapses: 0,
    state: 'new',
    lastReview: 0,
    nextReview: Date.now(),
    createdAt: Date.now(),
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Header tests
// ---------------------------------------------------------------------------

describe('buildAnkiTsv() — header', () => {
  it('first line is the TSV header', () => {
    const tsv = buildAnkiTsv([]);
    const firstLine = tsv.split('\n')[0];
    expect(firstLine).toBe('front\tback\ttags\tdeck\tkind');
  });

  it('header contains exactly 5 tab-separated columns', () => {
    const tsv = buildAnkiTsv([]);
    const firstLine = tsv.split('\n')[0];
    const cols = firstLine.split('\t');
    expect(cols).toHaveLength(5);
    expect(cols).toEqual(['front', 'back', 'tags', 'deck', 'kind']);
  });
});

// ---------------------------------------------------------------------------
// Empty cards → header-only
// ---------------------------------------------------------------------------

describe('buildAnkiTsv() — empty input', () => {
  it('returns header-only TSV when cards array is empty', () => {
    const tsv = buildAnkiTsv([]);
    // Should be exactly the header line (trim removes trailing newline)
    const lines = tsv.trim().split('\n');
    expect(lines).toHaveLength(1);
    expect(lines[0]).toBe('front\tback\ttags\tdeck\tkind');
  });
});

// ---------------------------------------------------------------------------
// Row structure
// ---------------------------------------------------------------------------

describe('buildAnkiTsv() — card rows', () => {
  it('produces one data row per card (plus header)', () => {
    const cards = [
      makeSrCard(),
      makeSrCard({ id: 'sr-test-002', refId: 'qsofa#case-0000000002' }),
    ];
    const tsv = buildAnkiTsv(cards);
    const dataLines = tsv.trim().split('\n').slice(1); // skip header
    expect(dataLines).toHaveLength(2);
  });

  it('each card row has exactly 5 tab-separated columns', () => {
    const tsv = buildAnkiTsv([makeSrCard()]);
    const dataLine = tsv.trim().split('\n')[1];
    const cols = dataLine.split('\t');
    expect(cols).toHaveLength(5);
  });

  it('first column matches card front text (with escaping)', () => {
    const card = makeSrCard({ front: '심부전(+) — 점수는?' });
    const tsv = buildAnkiTsv([card]);
    const dataLine = tsv.trim().split('\n')[1];
    const cols = dataLine.split('\t');
    expect(cols[0]).toBe('심부전(+) — 점수는?');
  });

  it('deck column is always "GuideOne"', () => {
    const tsv = buildAnkiTsv([makeSrCard()]);
    const dataLine = tsv.trim().split('\n')[1];
    const cols = dataLine.split('\t');
    expect(cols[3]).toBe('GuideOne');
  });

  it('kind column matches card cardType', () => {
    const tsv = buildAnkiTsv([makeSrCard({ cardType: 'score-case' })]);
    const dataLine = tsv.trim().split('\n')[1];
    const cols = dataLine.split('\t');
    expect(cols[4]).toBe('score-case');
  });
});

// ---------------------------------------------------------------------------
// Newline escaping → <br>
// ---------------------------------------------------------------------------

describe('buildAnkiTsv() — newline escaping', () => {
  it('replaces newlines in back text with <br>', () => {
    const card = makeSrCard({
      back: '1점 — 저위험\n출처: 테스트\n[원본]: /scores/test',
    });
    const tsv = buildAnkiTsv([card]);
    const dataLine = tsv.trim().split('\n')[1];
    const cols = dataLine.split('\t');
    expect(cols[1]).toContain('<br>');
    expect(cols[1]).not.toMatch(/\n/);
  });

  it('replaces newlines in front text with <br>', () => {
    const card = makeSrCard({ front: '항목1\n항목2 — 점수는?' });
    const tsv = buildAnkiTsv([card]);
    const dataLine = tsv.trim().split('\n')[1];
    const cols = dataLine.split('\t');
    expect(cols[0]).toBe('항목1<br>항목2 — 점수는?');
  });
});

// ---------------------------------------------------------------------------
// Tab escaping → space
// ---------------------------------------------------------------------------

describe('buildAnkiTsv() — tab escaping', () => {
  it('replaces tab characters in front text with spaces', () => {
    const card = makeSrCard({ front: '항목\t추가항목 — 점수는?' });
    const tsv = buildAnkiTsv([card]);
    const dataLine = tsv.trim().split('\n')[1];
    const cols = dataLine.split('\t');
    // Front should have the tab replaced with space — no extra columns
    expect(cols[0]).toBe('항목 추가항목 — 점수는?');
    // Still exactly 5 columns
    expect(cols).toHaveLength(5);
  });

  it('replaces tab characters in back text with spaces', () => {
    const card = makeSrCard({ back: '1점\t저위험' });
    const tsv = buildAnkiTsv([card]);
    const dataLine = tsv.trim().split('\n')[1];
    const cols = dataLine.split('\t');
    expect(cols[1]).toBe('1점 저위험');
    expect(cols).toHaveLength(5);
  });
});

// ---------------------------------------------------------------------------
// Tags
// ---------------------------------------------------------------------------

describe('buildAnkiTsv() — tags', () => {
  it('tags column always starts with "guideone"', () => {
    const tsv = buildAnkiTsv([makeSrCard()]);
    const dataLine = tsv.trim().split('\n')[1];
    const tags = dataLine.split('\t')[2];
    expect(tags.startsWith('guideone')).toBe(true);
  });

  it('tags are joined with a single space', () => {
    const tsv = buildAnkiTsv([makeSrCard({ cardType: 'score-case' })]);
    const dataLine = tsv.trim().split('\n')[1];
    const tags = dataLine.split('\t')[2];
    // "guideone score-case" — two tags separated by single space
    expect(tags).toBe('guideone score-case');
  });

  it('tags column contains no double-spaces', () => {
    const tsv = buildAnkiTsv([makeSrCard()]);
    const dataLine = tsv.trim().split('\n')[1];
    const tags = dataLine.split('\t')[2];
    expect(tags).not.toContain('  ');
  });
});
