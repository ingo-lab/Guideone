/**
 * phiMask security tests — Layer 5 extended coverage.
 *
 * Covers the new patterns added in the security hardening round:
 *   - PT- prefixed patient numbers
 *   - Physician name: case_note vs guideline context
 *   - No-dash Korean phone numbers
 *   - Unit token preservation (mmHg, mg/dL, CHA2DS2-VASc)
 *   - KCD chart serial numbers
 */

import { maskPHI } from '../../src/features/emr-vision/phiMask';

// ---------------------------------------------------------------------------
// PT- prefix patient ID
// ---------------------------------------------------------------------------

describe('PT- prefix patient number', () => {
  it('masks PT-XXXXXXXX format', () => {
    const r = maskPHI('환자 PT-12345678 내원');
    expect(r.masked).toBe('환자 [PATIENT_ID] 내원');
    const ids = r.redactedFields.filter((f) => f.kind === 'patient_id');
    expect(ids).toHaveLength(1);
  });

  it('masks PT-12345678 in sentence', () => {
    const r = maskPHI('등록번호 PT-99887766 확인');
    expect(r.masked).not.toContain('PT-99887766');
  });

  it('handles PT- with 6-digit suffix', () => {
    const r = maskPHI('PT-123456 진료');
    expect(r.masked).not.toContain('123456');
    expect(r.redactedFields.some((f) => f.kind === 'patient_id')).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Physician name: context-aware masking
// ---------------------------------------------------------------------------

describe('Physician name masking', () => {
  it('masks Dr. + Korean name in case_note context (default)', () => {
    const r = maskPHI('담당 Dr. 김철수 선생님');
    expect(r.masked).not.toContain('김철수');
    expect(r.redactedFields.some((f) => f.kind === 'physician')).toBe(true);
  });

  it('masks 담당의 + Korean name in case_note context', () => {
    const r = maskPHI('담당의 이영희 처방');
    expect(r.masked).not.toContain('이영희');
  });

  it('does NOT mask physician in guideline context (published authorship preserved)', () => {
    const r = maskPHI('저자: Prof. 박준혁 (서울대병원)', 'guideline');
    // Physician masking is skipped in guideline context
    expect(r.masked).toContain('박준혁');
    expect(r.redactedFields.filter((f) => f.kind === 'physician')).toHaveLength(0);
  });

  it('masks physician in all context (alias for case_note)', () => {
    const r = maskPHI('Dr. 최민준 처방', 'all');
    expect(r.masked).not.toContain('최민준');
  });
});

// ---------------------------------------------------------------------------
// No-dash Korean phone numbers
// ---------------------------------------------------------------------------

describe('No-dash phone numbers', () => {
  it('masks Seoul landline without dashes (0212345678)', () => {
    const r = maskPHI('전화번호 0212345678 문의');
    expect(r.masked).toBe('전화번호 [PHONE] 문의');
    expect(r.redactedFields.some((f) => f.kind === 'phone')).toBe(true);
  });

  it('masks mobile without dashes (01012345678)', () => {
    const r = maskPHI('연락: 01012345678 바람');
    expect(r.masked).not.toContain('01012345678');
    expect(r.redactedFields.some((f) => f.kind === 'phone')).toBe(true);
  });

  it('does not mask a short 7-digit number as phone', () => {
    const r = maskPHI('코드 1234567 참고');
    // Should not be flagged as phone (7 digits, no 0 prefix)
    const phones = r.redactedFields.filter((f) => f.kind === 'phone');
    expect(phones).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// Unit token preservation
// ---------------------------------------------------------------------------

describe('Unit token preservation', () => {
  it('does NOT mask mmHg in a blood pressure reading', () => {
    const r = maskPHI('BP 130/80 mmHg');
    expect(r.masked).toContain('mmHg');
    expect(r.masked).toBe('BP 130/80 mmHg');
  });

  it('does NOT mask mg/dL in a glucose reading', () => {
    const r = maskPHI('혈당 126 mg/dL');
    expect(r.masked).toContain('mg/dL');
  });

  it('does NOT mask CHA2DS2-VASc score label', () => {
    const r = maskPHI('CHA2DS2-VASc 점수 3점');
    expect(r.masked).toContain('CHA2DS2-VASc');
  });

  it('does NOT mask HbA1c value', () => {
    const r = maskPHI('HbA1c 7.2%');
    expect(r.masked).toContain('HbA1c');
    expect(r.masked).toContain('%');
  });

  it('preserves units while masking adjacent PHI', () => {
    const r = maskPHI('환자 010-1234-5678, eGFR 45 mL/min/1.73m²');
    expect(r.masked).not.toContain('010-1234-5678');
    expect(r.masked).toContain('eGFR');
  });
});

// ---------------------------------------------------------------------------
// KCD chart serial number
// ---------------------------------------------------------------------------

describe('KCD chart serial number', () => {
  it('masks I63-001234 KCD chart reference', () => {
    const r = maskPHI('차트 I63-001234 확인');
    expect(r.masked).not.toContain('I63-001234');
    expect(r.redactedFields.some((f) => f.kind === 'patient_id')).toBe(true);
  });

  it('masks J45.0-9876 style ICD chart code', () => {
    const r = maskPHI('진단 J45.0-9876 기록');
    expect(r.masked).not.toContain('J45.0-9876');
  });

  it('does NOT mask standalone ICD code without serial (I63 alone)', () => {
    const r = maskPHI('진단 I63 뇌경색');
    // Standalone ICD code without dash+serial should NOT be masked
    expect(r.masked).toContain('I63');
  });
});

// ---------------------------------------------------------------------------
// Original regression tests (carry-forward)
// ---------------------------------------------------------------------------

describe('Original phiMask cases', () => {
  it('redacts Korean RRN', () => {
    const r = maskPHI('환자 RRN 900101-1234567 입니다');
    expect(r.masked).toBe('환자 RRN [RRN] 입니다');
    expect(r.redactedFields[0]!.kind).toBe('rrn');
  });

  it('redacts mobile and landline with dashes', () => {
    const r = maskPHI('연락처: 010-1234-5678 또는 02-555-1212');
    expect(r.masked).toContain('[PHONE]');
    expect(r.masked).not.toMatch(/010-\d{4}-\d{4}/);
  });

  it('redacts email', () => {
    const r = maskPHI('Contact dr.kim@hospital.kr for follow-up');
    expect(r.masked).toBe('Contact [EMAIL] for follow-up');
  });

  it('handles empty / null-ish input safely', () => {
    expect(maskPHI('').masked).toBe('');
    // @ts-expect-error — defensive runtime check
    expect(maskPHI(undefined).masked).toBe('');
  });
});
