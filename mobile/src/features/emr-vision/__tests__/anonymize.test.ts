/**
 * anonymize.test.ts — tests for anonymizeAndExtract, maskPHI (new patterns),
 * and memoTemplate.
 *
 * Verifies:
 *  1. Korean patient name masking
 *  2. Ward/room number masking
 *  3. Chart/patient number masking (8-digit form)
 *  4. Korean medical terminology preserved (CHA2DS2-VASc, K+, mmHg, etc.)
 *  5. hashId determinism (same input → same hash)
 *  6. Physician name masking (Dr./Prof./담당의 forms)
 *  7. Prescription serial number masking
 *  8. No false-positive on pure medical values
 *  9. anonymizeAndExtract integration (mock path)
 * 10. memoTemplate structure
 */

import { maskPHI } from '../phiMask';
import { anonymizeAndExtract } from '../anonymize';
import { buildMemoTemplate } from '../memoTemplate';
import type { AnonymizedMemo } from '../types';
import type { CapturedImage } from '../types';

// ---------------------------------------------------------------------------
// maskPHI — new patterns
// ---------------------------------------------------------------------------

describe('maskPHI — Korean patient name patterns', () => {
  it('masks 성명: + Korean name', () => {
    const r = maskPHI('성명: 김영희 내원');
    expect(r.masked).not.toMatch(/김영희/);
    expect(r.masked).toContain('[NAME]');
    expect(r.redactedFields.some((f) => f.kind === 'name')).toBe(true);
  });

  it('masks 환자명: + Korean name', () => {
    const r = maskPHI('환자명: 홍길동 진단 고혈압');
    expect(r.masked).not.toMatch(/홍길동/);
    expect(r.masked).toContain('[NAME]');
  });

  it('masks 이름: + Korean name', () => {
    const r = maskPHI('이름: 이민준 나이 45세');
    expect(r.masked).not.toMatch(/이민준/);
    expect(r.masked).toContain('[NAME]');
  });

  it('masks "씨" suffix name form (홍길동씨)', () => {
    const r = maskPHI('홍길동씨 오늘 내원하셨습니다.');
    expect(r.masked).not.toMatch(/홍길동씨/);
    expect(r.redactedFields.some((f) => f.kind === 'name')).toBe(true);
  });

  it('does NOT mask single medical abbreviations as names', () => {
    const r = maskPHI('BP 130/80 HR 72 K 4.5 mmol/L SpO2 98%');
    expect(r.masked).toBe('BP 130/80 HR 72 K 4.5 mmol/L SpO2 98%');
    expect(r.redactedFields).toHaveLength(0);
  });
});

describe('maskPHI — ward/room patterns', () => {
  it('masks 병동 number forms (5A병동)', () => {
    const r = maskPHI('입원 병실: 5A병동 302호');
    expect(r.masked).not.toMatch(/5A병동/);
    expect(r.masked).toContain('[WARD]');
    expect(r.redactedFields.some((f) => f.kind === 'ward')).toBe(true);
  });

  it('masks room number forms (3-201호)', () => {
    const r = maskPHI('병실: 3-201호 배정');
    expect(r.masked).not.toMatch(/3-201호/);
    expect(r.masked).toContain('[WARD]');
  });

  it('does NOT mask clinical scores that contain numbers (CHA2DS2-VASc)', () => {
    const r = maskPHI('CHA2DS2-VASc score 3 CHADS2 2');
    // CHA2DS2-VASc should be preserved (no ward pattern match)
    expect(r.masked).toContain('CHA2DS2-VASc');
  });
});

describe('maskPHI — chart / patient number patterns', () => {
  it('masks PT-XXXXXXXX form (PT prefix)', () => {
    const r = maskPHI('환자번호: PT12345678 등록됨');
    expect(r.masked).not.toMatch(/PT12345678/);
    expect(r.masked).toContain('[PATIENT_ID]');
  });

  it('masks bare 8-digit patient number', () => {
    const r = maskPHI('차트번호 87654321 접수');
    expect(r.masked).not.toMatch(/87654321/);
    expect(r.masked).toContain('[PATIENT_ID]');
  });

  it('does NOT mask 4-digit year as patient ID', () => {
    const r = maskPHI('2024년 1월 HbA1c 7.2% 확인');
    // 2024 is only 4 digits, should NOT be masked as 8-digit patient number
    expect(r.masked).toContain('2024');
  });

  it('does NOT mask vital signs with digit sequences', () => {
    const r = maskPHI('BP 142/91 mmHg HR 88 bpm eGFR 52 mL');
    // None of these patterns should trigger patient_id mask
    expect(r.redactedFields.filter((f) => f.kind === 'patient_id')).toHaveLength(0);
  });
});

describe('maskPHI — physician name patterns', () => {
  it('masks Dr. + Korean name', () => {
    const r = maskPHI('담당의: Dr.박진수 서명');
    expect(r.masked).not.toMatch(/박진수/);
    expect(r.masked).toContain('[PHYSICIAN]');
    expect(r.redactedFields.some((f) => f.kind === 'physician')).toBe(true);
  });

  it('masks 주치의 + Korean name', () => {
    const r = maskPHI('주치의 김철수 회진');
    expect(r.masked).not.toMatch(/김철수/);
    expect(r.masked).toContain('[PHYSICIAN]');
  });

  it('masks Prof. + Korean name', () => {
    const r = maskPHI('Prof.이정아 지도');
    expect(r.masked).not.toMatch(/이정아/);
    expect(r.masked).toContain('[PHYSICIAN]');
  });
});

describe('maskPHI — prescription serial number', () => {
  it('masks 처방번호 + digits', () => {
    const r = maskPHI('처방번호: 2024010001 발행');
    expect(r.masked).not.toMatch(/2024010001/);
    expect(r.masked).toContain('[RX_ID]');
    expect(r.redactedFields.some((f) => f.kind === 'prescription_id')).toBe(true);
  });

  it('masks Rx# form', () => {
    const r = maskPHI('Rx#123456 처방됨');
    expect(r.masked).not.toMatch(/123456/);
    expect(r.masked).toContain('[RX_ID]');
  });
});

describe('maskPHI — preserves Korean medical terminology', () => {
  it('preserves CHA2DS2-VASc, K+, mmHg, mmol/L, mg/dL unchanged', () => {
    const input =
      'CHA2DS2-VASc 3점, K+ 4.8 mmol/L, HbA1c 8.2%, eGFR 48 mL/min, Cr 1.5 mg/dL, BP 130/80 mmHg';
    const r = maskPHI(input);
    expect(r.masked).toContain('CHA2DS2-VASc');
    expect(r.masked).toContain('K+');
    expect(r.masked).toContain('mmHg');
    expect(r.masked).toContain('mmol/L');
    expect(r.masked).toContain('HbA1c');
    expect(r.masked).toContain('eGFR');
    expect(r.redactedFields).toHaveLength(0);
  });

  it('preserves ICD-10 codes (I10, E11.9, N18.3)', () => {
    const input = 'Dx: HTN I10, DM E11.9, CKD N18.3';
    const r = maskPHI(input);
    expect(r.masked).toContain('I10');
    expect(r.masked).toContain('E11.9');
    expect(r.masked).toContain('N18.3');
    expect(r.redactedFields).toHaveLength(0);
  });

  it('preserves drug names and dosage', () => {
    const input = 'metformin 500mg bid, amlodipine 5mg qd, furosemide 40mg';
    const r = maskPHI(input);
    expect(r.masked).toBe(input);
    expect(r.redactedFields).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// anonymizeAndExtract — integration (mock path)
// ---------------------------------------------------------------------------

describe('anonymizeAndExtract', () => {
  const mockImage: CapturedImage = {
    uri: 'mock://test',
    width: 1080,
    height: 1440,
    capturedAt: Date.now(),
  };

  it('returns AnonymizedMemo with maskedText, hashId, fields, source', async () => {
    const result = await anonymizeAndExtract(mockImage, {
      forceMock: true,
      deviceSaltOverride: 'test_salt_v1',
    });
    expect(result.maskedText).toBeDefined();
    expect(typeof result.maskedText).toBe('string');
    expect(result.hashId).toMatch(/^emr_[0-9a-f]{12}$/);
    expect(result.fields.length).toBeGreaterThan(0);
    expect(result.source).toBe('mock');
    expect(result.durationMs).toBeGreaterThanOrEqual(0);
  });

  it('hashId is deterministic — same mock input and salt yields same hash', async () => {
    const SALT = 'determinism_test_salt';
    const r1 = await anonymizeAndExtract(mockImage, {
      forceMock: true,
      deviceSaltOverride: SALT,
    });
    const r2 = await anonymizeAndExtract(mockImage, {
      forceMock: true,
      deviceSaltOverride: SALT,
    });
    expect(r1.hashId).toBe(r2.hashId);
  });

  it('hashId differs when salt differs', async () => {
    const r1 = await anonymizeAndExtract(mockImage, {
      forceMock: true,
      deviceSaltOverride: 'salt_A',
    });
    const r2 = await anonymizeAndExtract(mockImage, {
      forceMock: true,
      deviceSaltOverride: 'salt_B',
    });
    expect(r1.hashId).not.toBe(r2.hashId);
  });

  it('mock masked text contains no raw RRN or phone', async () => {
    const result = await anonymizeAndExtract(mockImage, {
      forceMock: true,
      deviceSaltOverride: 'test_salt',
    });
    // Mock raw text: 'RRN 900101-1234567' and '010-1234-5678' should be gone.
    expect(result.maskedText).not.toMatch(/\d{6}-\d{7}/);
    expect(result.maskedText).not.toMatch(/010-\d{4}-\d{4}/);
  });

  it('suggestedTitle is a non-empty string', async () => {
    const result = await anonymizeAndExtract(mockImage, {
      forceMock: true,
      deviceSaltOverride: 'test_salt',
    });
    expect(typeof result.suggestedTitle).toBe('string');
    expect(result.suggestedTitle.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// memoTemplate — structure check
// ---------------------------------------------------------------------------

describe('buildMemoTemplate', () => {
  const fakeMemo: AnonymizedMemo = {
    maskedText: '[V/S] BP 142/91 (H) HR 88\n[Dx] HTN I10',
    fields: [
      { kind: 'vital', key: 'BP', value: '142/91', unit: 'mmHg', flag: 'H', confidence: 0.93 },
      { kind: 'vital', key: 'HR', value: '88', unit: 'bpm', confidence: 0.96 },
      { kind: 'diagnosis', key: 'HTN', value: 'I10', confidence: 0.85 },
    ],
    redactedFields: [
      { kind: 'name', start: 0, end: 5, replacement: '[NAME]' },
    ],
    hashId: 'emr_abc123def456',
    suggestedTitle: 'EMR 메모 — 순환기',
    durationMs: 400,
    source: 'mock',
  };

  it('markdown contains required section headings', () => {
    const { markdown } = buildMemoTemplate(fakeMemo);
    expect(markdown).toContain('## 환자 정보');
    expect(markdown).toContain('## 주증상');
    expect(markdown).toContain('## 활력 징후');
    expect(markdown).toContain('## 진단');
    expect(markdown).toContain('## 임상 의문');
    expect(markdown).toContain('## 마스킹된 원문');
  });

  it('contains hashId in patient section', () => {
    const { markdown } = buildMemoTemplate(fakeMemo);
    expect(markdown).toContain('emr_abc123def456');
  });

  it('title matches suggestedTitle', () => {
    const { title } = buildMemoTemplate(fakeMemo);
    expect(title).toBe('EMR 메모 — 순환기');
  });

  it('contains disclaimer footer', () => {
    const { markdown } = buildMemoTemplate(fakeMemo);
    expect(markdown).toContain('GuideOne');
    expect(markdown).toContain('진료 판단은 의료진의 책임');
  });

  it('includes guideline match when provided', () => {
    const matches = [
      {
        guideline: {
          id: 'C01',
          title_ko: '한국 고혈압 진료지침',
          society: { code: 'ksh', name_ko: '대한고혈압학회', name_en: 'KSH' },
          region: 'kr' as const,
          specialty: 'cardiology',
          specialty_ko: '순환기',
          publication_year: 2022,
          version: '2022',
          official_url: 'https://example.com/htn',
          icd10_codes: ['I10'],
          keywords_ko: ['고혈압'],
        },
        score: 8,
        matchedTerms: ['I10', '고혈압'],
      },
    ];
    const { markdown } = buildMemoTemplate(fakeMemo, matches);
    expect(markdown).toContain('한국 고혈압 진료지침');
    expect(markdown).toContain('관련 가이드라인');
  });
});
