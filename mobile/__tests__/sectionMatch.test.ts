/**
 * sectionMatch.test.ts — 5 test cases for the section-level matching heuristic.
 *
 * These tests do NOT require network: all bodies are provided as in-memory mocks.
 * Catalog entries and body docs are minimal stubs designed to prove matching signal,
 * not to replicate real guideline content.
 */

import type { GuidelineIndexEntry } from '@/lib/api';
import type { GuidelineBodyDoc, GuidelineBodySection } from '@/lib/guidelineBody';
import {
  matchSections,
  parseQuery,
  extractVitals,
  buildChips,
} from '@/lib/match/sectionMatch';

// ---------------------------------------------------------------------------
// Minimal catalog stubs
// ---------------------------------------------------------------------------

function makeEntry(
  id: string,
  title_ko: string,
  specialty: string,
  region: 'kr' | 'us' | 'eu' | 'global' = 'kr',
  priority = 1,
): GuidelineIndexEntry {
  return {
    id,
    title_ko,
    title_en: title_ko,
    society: { code: id, name_ko: title_ko, name_en: title_ko },
    region,
    specialty,
    specialty_ko: specialty,
    publication_year: 2023,
    version: '2023',
    official_url: 'https://example.com',
    priority,
  };
}

const STEMI_ENTRY = makeEntry('STEMI_KR', '급성심근경색 진료지침', 'cardiology', 'kr', 1);
const HTN_ENTRY = makeEntry('HTN_KR', '한국 고혈압 진료지침', 'cardiology', 'kr', 2);
const SEPSIS_ENTRY = makeEntry('SEPSIS_INT', '패혈증 진료지침', 'emergency', 'global', 3);

function makeSection(heading: string, paragraphs: string[]): GuidelineBodySection {
  return { heading, paragraphs };
}

function makeBody(sections: GuidelineBodySection[]): GuidelineBodyDoc {
  return { sections, tier: 1 };
}

const STEMI_BODY: GuidelineBodyDoc = makeBody([
  makeSection('서론', ['급성 ST 상승 심근경색(STEMI)은 관상동맥 완전 폐색으로 발생한다.']),
  makeSection('재관류 치료', [
    'STEMI 환자에서 재관류 치료는 심근 손상을 최소화하기 위해 신속히 시행해야 한다.',
    '경피적 관상동맥중재술(PCI)이 우선 권고되며 Troponin 상승과 ST 상승을 동반한 경우 응급 PCI를 시행한다.',
  ]),
  makeSection('진단', [
    'ST상승형 심근경색 진단: 심전도(ECG)에서 2개 이상의 연속 유도에서 ST 상승, Troponin I(TnI) 상승.',
  ]),
  makeSection('항혈소판 치료', [
    '아스피린 162-325 mg을 즉시 투여하고 P2Y12 억제제를 병용한다.',
  ]),
]);

const HTN_BODY: GuidelineBodyDoc = makeBody([
  makeSection('고혈압의 정의', [
    '고혈압은 수축기 혈압 140 mmHg 이상 또는 이완기 혈압 90 mmHg 이상으로 정의한다.',
  ]),
  makeSection('목표혈압 및 치료 시작', [
    '일반 고혈압 환자의 목표혈압은 140/90 mmHg 미만이며, 뇌졸중 병력이 있는 경우 130/80 mmHg 미만으로 조절한다.',
    'BP 150/95를 보이는 환자에서 두통이 동반된 경우 고혈압 위기를 감별해야 한다.',
  ]),
  makeSection('약물 치료', [
    'ARB, ACEi, CCB, 이뇨제 등 1군 약제를 우선 사용한다.',
  ]),
]);

const SEPSIS_BODY: GuidelineBodyDoc = makeBody([
  makeSection('초기 평가', [
    '패혈증 의심 환자에서 qSOFA 2점 이상은 중증 패혈증을 시사하며 즉각 평가가 필요하다.',
    'WBC 상승, 발열(체온 38도 이상), 혈압 저하가 동반되면 패혈증을 강력히 의심해야 한다.',
  ]),
  makeSection('항생제 치료', [
    '패혈증 진단 후 1시간 이내에 광범위 항생제를 투여한다. 혈액 배양 후 즉시 시작.',
  ]),
  makeSection('수액 요법', [
    '초기 30 mL/kg crystalloid 수액을 3시간 이내에 투여한다.',
  ]),
]);

// ---------------------------------------------------------------------------
// Build test catalog and bodies map
// ---------------------------------------------------------------------------

const CATALOG: GuidelineIndexEntry[] = [STEMI_ENTRY, HTN_ENTRY, SEPSIS_ENTRY];

const BODIES = new Map<string, GuidelineBodyDoc>([
  ['STEMI_KR', STEMI_BODY],
  ['HTN_KR', HTN_BODY],
  ['SEPSIS_INT', SEPSIS_BODY],
]);

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('matchSections', () => {
  // Case 1: 흉통 + ST 상승 -> STEMI 가이드라인 §재관류 or §진단 1순위
  it('흉통 + ST elevation -> STEMI guideline 재관류/진단 섹션 1순위', () => {
    const query = '55세 남자 흉통 + ECG ST 상승, Troponin 상승';
    const results = matchSections(query, CATALOG, BODIES, 10);

    expect(results.length).toBeGreaterThan(0);

    // Top result must be from STEMI guideline
    const top = results[0];
    expect(top.guidelineId).toBe('STEMI_KR');

    // Heading should be 재관류 치료 or 진단 (both match ACS signals)
    const stemiHits = results.filter((r) => r.guidelineId === 'STEMI_KR');
    expect(stemiHits.length).toBeGreaterThanOrEqual(1);

    // Must contain a matched term related to ST or Troponin
    const allTerms = stemiHits.flatMap((r) => r.matchedTerms);
    const hasAcsSignal = allTerms.some(
      (t) =>
        t.toLowerCase().includes('stemi') ||
        t.toLowerCase().includes('troponin') ||
        t.toLowerCase().includes('st상승') ||
        t.toLowerCase().includes('재관류'),
    );
    expect(hasAcsSignal).toBe(true);
  });

  // Case 2: BP 150/95 + 두통 -> HTN guideline §치료 or §목표혈압
  it('BP 150/95 + 두통 -> HTN guideline 목표혈압 치료 섹션 상위', () => {
    const query = 'BP 150/95 + 두통 + 시야장애 호소';
    const results = matchSections(query, CATALOG, BODIES, 10);

    expect(results.length).toBeGreaterThan(0);

    const htnHits = results.filter((r) => r.guidelineId === 'HTN_KR');
    expect(htnHits.length).toBeGreaterThanOrEqual(1);

    // HTN guideline 목표혈압 섹션이 반드시 포함돼야 함
    const htnHeadings = htnHits.map((r) => r.heading);
    expect(htnHeadings.some((h) => h.includes('목표') || h.includes('치료') || h.includes('정의'))).toBe(true);
  });

  // Case 3: 발열 + WBC 14k + qSOFA 2 -> 패혈증 §초기 평가 상위
  it('발열 + WBC 14k + qSOFA 2 -> 패혈증 초기 평가 섹션 상위', () => {
    const query = '발열 39.2도, WBC 14k, qSOFA 2점, 혈압저하 BP 90/60';
    const results = matchSections(query, CATALOG, BODIES, 10);

    expect(results.length).toBeGreaterThan(0);

    const sepsisHits = results.filter((r) => r.guidelineId === 'SEPSIS_INT');
    expect(sepsisHits.length).toBeGreaterThanOrEqual(1);

    const topSepsis = sepsisHits[0];
    expect(topSepsis.heading).toBe('초기 평가');
  });

  // Case 4: 일반 증상 (ophthalmology — no relevant body) -> empty or very low score
  it('안과 외래 증상 -> no section match', () => {
    const query = '단순 안과 외래, 시력 검사 정상, 결막 이상 없음';
    const results = matchSections(query, CATALOG, BODIES, 10);
    // None of the 3 stub bodies cover ophthalmology
    // Score < 3 threshold means no results
    expect(results.length).toBe(0);
  });

  // Case 5: 정상 수치만 -> low score, STEMI/HTN/sepsis 가이드라인 불일치
  it('정상 수치만 입력 -> no high-score match', () => {
    const query = 'BP 118/76, HR 72, Temp 36.5, SpO2 98%, WBC 7.5k';
    const results = matchSections(query, CATALOG, BODIES, 10);
    // All vitals are normal -> no abnormal topic injection
    // Raw vital tokens may partially match, but score < 3
    // We just assert no STEMI or sepsis high-priority match
    const hasStemiOrSepsis = results.some(
      (r) => r.guidelineId === 'STEMI_KR' || r.guidelineId === 'SEPSIS_INT',
    );
    expect(hasStemiOrSepsis).toBe(false);
    // Score of any result must be low (< 6) if present
    if (results.length > 0) {
      expect(results[0].score).toBeLessThan(6);
    }
  });
});

// ---------------------------------------------------------------------------
// parseQuery unit tests
// ---------------------------------------------------------------------------

describe('parseQuery', () => {
  it('extracts 흉통 -> includes ACS topic tokens', () => {
    const p = parseQuery('흉통 호소 30분');
    expect(p.topics).toContain('흉통');
    expect(p.topics).toContain('급성관상동맥증후군');
  });

  it('extracts ST상승 -> STEMI composite injected', () => {
    const p = parseQuery('흉통 + ST상승 + Troponin 상승');
    expect(p.topics).toContain('STEMI');
    expect(p.topics).toContain('재관류');
  });

  it('qSOFA -> 패혈증 initial eval topics', () => {
    const p = parseQuery('qSOFA 2점 발열');
    expect(p.topics.some((t) => t.toLowerCase().includes('패혈증') || t.toLowerCase().includes('초기평가'))).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// extractVitals unit tests
// ---------------------------------------------------------------------------

describe('extractVitals', () => {
  it('BP 150/95 -> abnormal, label 고혈압', () => {
    const vs = extractVitals('BP 150/95');
    expect(vs.length).toBeGreaterThan(0);
    const bp = vs.find((v) => v.name === 'BP');
    expect(bp?.abnormal).toBe(true);
    expect(bp?.abnormalLabel).toBe('고혈압');
  });

  it('HR 110 -> abnormal, label 빈맥', () => {
    const vs = extractVitals('HR 110 bpm');
    const hr = vs.find((v) => v.name === 'HR');
    expect(hr?.abnormal).toBe(true);
    expect(hr?.abnormalLabel).toBe('빈맥');
  });

  it('HR 72 -> normal, not abnormal', () => {
    const vs = extractVitals('HR 72');
    const hr = vs.find((v) => v.name === 'HR');
    expect(hr?.abnormal).toBe(false);
  });

  it('Temp 39.2 -> abnormal, label 발열', () => {
    const vs = extractVitals('Temp 39.2');
    const t = vs.find((v) => v.name === 'Temp');
    expect(t?.abnormal).toBe(true);
    expect(t?.abnormalLabel).toBe('발열');
  });

  it('WBC 14k -> abnormal, label 백혈구증가증', () => {
    const vs = extractVitals('WBC 14k');
    const wbc = vs.find((v) => v.name === 'WBC');
    expect(wbc?.abnormal).toBe(true);
    expect(wbc?.abnormalLabel).toBe('백혈구증가증');
  });
});

// ---------------------------------------------------------------------------
// buildChips unit tests
// ---------------------------------------------------------------------------

describe('buildChips', () => {
  it('BP 150/95 input -> BP chip appears', () => {
    const p = parseQuery('BP 150/95 두통');
    const chips = buildChips(p, 'BP 150/95 두통');
    expect(chips.some((c) => c.startsWith('BP 150/95'))).toBe(true);
  });
});
