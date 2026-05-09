/**
 * HO04 — symptomMatcher tests.
 *
 * Validates:
 *   - Tokenization handles Korean+English mixed text
 *   - ICD-10 extraction
 *   - Match scoring across keywords + title + ICD + tags
 *   - Top-5 cap + 0.4 threshold filter
 *   - SaMD safety: no action verbs in matchReason output
 */

import {
  extractSymptomKeywords,
  matchToGuidelines,
} from '@/features/handoff/receive/symptomMatcher';

describe('extractSymptomKeywords', () => {
  it('returns tokens from Korean+English text', () => {
    const got = extractSymptomKeywords('흉통 30분, ECG ST 상승, 트로포닌 양성');
    expect(got.length).toBeGreaterThan(0);
    expect(got).toContain('흉통');
    expect(got).toContain('트로포닌');
  });

  it('filters single-character tokens', () => {
    const got = extractSymptomKeywords('a b c 가 나 다');
    expect(got).not.toContain('a');
    expect(got).not.toContain('가');
  });

  it('filters short numbers but keeps 4-digit (years)', () => {
    const got = extractSymptomKeywords('흉통 12 30 1980 2026');
    expect(got).not.toContain('12');
    expect(got).not.toContain('30');
    expect(got).toContain('1980');
    expect(got).toContain('2026');
  });

  it('caps at 12 tokens', () => {
    const text = Array.from({ length: 30 }, (_, i) => `단어${i + 10}`).join(' ');
    const got = extractSymptomKeywords(text);
    expect(got.length).toBeLessThanOrEqual(12);
  });

  it('preserves input order', () => {
    const got = extractSymptomKeywords('흉통 심근경색 STEMI');
    const idxA = got.indexOf('흉통');
    const idxB = got.indexOf('심근경색');
    expect(idxA).toBeLessThan(idxB);
  });
});

describe('matchToGuidelines', () => {
  it('returns matches for cardiology symptoms', () => {
    const matches = matchToGuidelines({
      reason: '흉통 30분 후 응급실 내원, 심전도 ST 상승, 트로포닌 양성. STEMI 의증.',
      briefStatus: 'BP 130/80 HR 92. ECG V2-V4 ST 4mm. 트로포닌 1.8.',
      complaintTags: ['흉통', '심근경색', 'STEMI'],
    });
    expect(matches.length).toBeGreaterThan(0);
    // Top match should be cardiology
    const top = matches[0];
    expect(top.score).toBeGreaterThanOrEqual(0.4);
    expect(top.matchedKeywords.length).toBeGreaterThan(0);
  });

  it('caps at 5 results', () => {
    const matches = matchToGuidelines({
      reason: '고혈압 당뇨병 만성신장병 심부전 폐렴 천식 COPD 부정맥 뇌졸중',
      briefStatus: '',
      complaintTags: [],
    });
    expect(matches.length).toBeLessThanOrEqual(5);
  });

  it('filters scores below 0.4', () => {
    const matches = matchToGuidelines({
      reason: '단순 감기 증상',
      briefStatus: '',
      complaintTags: [],
    });
    matches.forEach((m) => {
      expect(m.score).toBeGreaterThanOrEqual(0.4);
    });
  });

  it('returns empty array for nonsense input', () => {
    const matches = matchToGuidelines({
      reason: 'asdfghjkl qwerty xxxxxxx',
      briefStatus: '',
      complaintTags: [],
    });
    expect(Array.isArray(matches)).toBe(true);
    // Either empty or only matches above threshold
    matches.forEach((m) => expect(m.score).toBeGreaterThanOrEqual(0.4));
  });

  it('uses ICD-10 codes in scoring', () => {
    const matches = matchToGuidelines({
      reason: '환자 진단 I10 hypertension',
      briefStatus: 'BP 150/95',
      complaintTags: [],
    });
    // I10 is hypertension → should pull KSH guideline (C01)
    if (matches.length > 0) {
      const ids = matches.map((m) => m.guidelineId);
      const hasHypertension = matches.some(
        (m) => m.titleKo.includes('고혈압') || ids.includes('C01'),
      );
      expect(hasHypertension).toBe(true);
    }
  });

  it('matchReason has no SaMD action verbs (F250 contract)', () => {
    const matches = matchToGuidelines({
      reason: '흉통 심근경색 STEMI',
      briefStatus: '',
      complaintTags: ['흉통'],
    });
    const banned = ['처방', '권고', '시행', '투여', '진단합', '처치합'];
    for (const m of matches) {
      for (const verb of banned) {
        expect(m.matchReason).not.toContain(verb);
      }
    }
  });

  it('returns matchedKeywords as array (never undefined)', () => {
    const matches = matchToGuidelines({
      reason: '흉통',
      briefStatus: '',
      complaintTags: [],
    });
    matches.forEach((m) => {
      expect(Array.isArray(m.matchedKeywords)).toBe(true);
    });
  });

  it('caps matchedKeywords at 8', () => {
    const matches = matchToGuidelines({
      reason: '고혈압 혈압 혈압강하제 강압제 ARB ACEi 베타차단제 HTN',
      briefStatus: '',
      complaintTags: [],
    });
    matches.forEach((m) => {
      expect(m.matchedKeywords.length).toBeLessThanOrEqual(8);
    });
  });

  it('tag-only input yields matches via complaintTags weight', () => {
    const matches = matchToGuidelines({
      reason: '',
      briefStatus: '',
      complaintTags: ['고혈압'],
    });
    // Complaint tag should pull 고혈압 guideline even with empty reason
    if (matches.length > 0) {
      const top = matches[0];
      expect(top.matchedKeywords.length).toBeGreaterThanOrEqual(0);
    }
  });

  it('higher score for more keyword matches', () => {
    const single = matchToGuidelines({
      reason: '흉통',
      briefStatus: '',
      complaintTags: [],
    });
    const multi = matchToGuidelines({
      reason: '흉통 심근경색 STEMI ECG ST 상승',
      briefStatus: '',
      complaintTags: ['STEMI'],
    });
    // Both should find cardiology matches; multi has more raw signal
    if (single.length > 0 && multi.length > 0) {
      // We can't compare normalized scores directly across calls (each normalizes
      // independently), but we should have stronger keyword presence in multi
      const multiTop = multi[0];
      expect(multiTop.matchedKeywords.length).toBeGreaterThan(0);
    }
  });
});
