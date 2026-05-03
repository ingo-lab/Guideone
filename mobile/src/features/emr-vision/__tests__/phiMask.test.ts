import { maskPHI } from '../phiMask';

describe('maskPHI', () => {
  it('redacts a Korean RRN (주민등록번호)', () => {
    const r = maskPHI('환자 RRN 900101-1234567 입니다');
    expect(r.masked).toBe('환자 RRN [RRN] 입니다');
    expect(r.redactedFields).toHaveLength(1);
    expect(r.redactedFields[0].kind).toBe('rrn');
  });

  it('redacts mobile and landline phone numbers', () => {
    const r = maskPHI('연락처: 010-1234-5678 또는 02-555-1212');
    expect(r.masked).toContain('[PHONE]');
    expect(r.masked).not.toMatch(/010-\d{4}-\d{4}/);
    expect(r.masked).not.toMatch(/02-\d{3}-\d{4}/);
    const phones = r.redactedFields.filter((f) => f.kind === 'phone');
    expect(phones.length).toBeGreaterThanOrEqual(2);
  });

  it('redacts email addresses', () => {
    const r = maskPHI('Contact dr.kim@hospital.kr for follow-up');
    expect(r.masked).toBe('Contact [EMAIL] for follow-up');
    expect(r.redactedFields[0].kind).toBe('email');
  });

  it('redacts mixed PHI in one string and reports each kind', () => {
    const input =
      '김환자 010-9999-1234 / 800505-2345678 / id contact@x.co / 등록번호 M12345678';
    const r = maskPHI(input);
    const kinds = new Set(r.redactedFields.map((f) => f.kind));
    expect(kinds.has('phone')).toBe(true);
    expect(kinds.has('rrn')).toBe(true);
    expect(kinds.has('email')).toBe(true);
    expect(kinds.has('patient_id')).toBe(true);
    // None of the original sensitive substrings should survive.
    expect(r.masked).not.toMatch(/010-9999-1234/);
    expect(r.masked).not.toMatch(/800505-2345678/);
    expect(r.masked).not.toMatch(/contact@x\.co/);
    expect(r.masked).not.toMatch(/M12345678/);
  });

  it('returns input unchanged when nothing matches', () => {
    const input = 'BP 130/80 HR 72 — no identifiers here';
    const r = maskPHI(input);
    expect(r.masked).toBe(input);
    expect(r.redactedFields).toHaveLength(0);
  });

  it('handles empty / null-ish input safely', () => {
    expect(maskPHI('').masked).toBe('');
    // @ts-expect-error — defensive runtime check
    expect(maskPHI(undefined).masked).toBe('');
  });
});
