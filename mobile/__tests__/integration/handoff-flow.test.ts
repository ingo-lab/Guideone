/**
 * HO01 — Handoff flow integration tests
 *
 * Validates:
 *   1. buildReferralHtml generates valid HTML from complete form data
 *   2. Server post count remains 0 (fetch is mocked and never called)
 *   3. Emergency flag produces emergency-specific content
 *   4. Attachment checkboxes render in HTML
 *   5. Disclaimer text present in generated HTML
 */

import { buildReferralHtml } from '../../src/features/handoff/pdfTemplate';
import type { ReferralFormData } from '../../src/features/handoff/pdfTemplate';

// ---------------------------------------------------------------------------
// Track server calls
// ---------------------------------------------------------------------------

let serverPostCount = 0;
const originalFetch = global.fetch;

beforeAll(() => {
  global.fetch = jest.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input.toString();
    // Count any non-Anthropic, non-localhost POST/PUT/PATCH as a server PHI post
    if (
      init?.method &&
      ['POST', 'PUT', 'PATCH'].includes(init.method.toUpperCase()) &&
      !url.includes('anthropic.com') &&
      !url.includes('localhost')
    ) {
      serverPostCount++;
    }
    // Default: return empty ok response
    return new Response('{}', { status: 200 });
  }) as jest.Mock;
});

afterAll(() => {
  global.fetch = originalFetch;
});

beforeEach(() => {
  serverPostCount = 0;
  (global.fetch as jest.Mock).mockClear();
});

// ---------------------------------------------------------------------------
// Test data
// ---------------------------------------------------------------------------

const COMPLETE_FORM_DATA: ReferralFormData = {
  // Section 1: Patient
  name: '홍길동',
  birth_date: '1980-01-01',
  sex: 'M',
  rrn_partial: '800101',
  address: '서울특별시 종로구',
  contact: '010-0000-0000',

  // Section 2: Referring doctor
  dr_name: '김의사',
  dr_license_no: '제 123456 호',
  referring_hospital: '○○병원',
  referring_hospital_code: '12345678',
  referring_dept: '내과',
  referring_date: '2026-05-08',
  referring_contact: '02-0000-0000',

  // Section 3: Receiving facility
  receiving_hospital: '○○대학교병원',
  receiving_hospital_code: '87654321',
  receiving_dept: '순환기내과',
  receiving_dr: '박교수',
  urgency: 'routine',

  // Section 4: Reason
  primary_diagnosis: '급성 심근경색 의증',
  icd10_code: 'I21',
  referral_reason: '상기 환자는 흉통 및 심전도 이상 소견으로 보다 전문적인 검사를 위하여 귀원에 의뢰합니다.',
  current_medications: 'Aspirin 100mg',
  allergy: '없음',
  vital_signs: 'BP 130/85 HR 78 SpO2 96%',

  // Section 5: Attachments
  attach_ecg: true,
  attach_cxr: true,
  attach_lab: false,
  attach_imaging: false,
  attach_pathology: false,
  attach_other: '처방전',
};

// ---------------------------------------------------------------------------
// HTML generation tests
// ---------------------------------------------------------------------------

describe('buildReferralHtml — routine flow', () => {
  let html: string;

  beforeAll(() => {
    html = buildReferralHtml(COMPLETE_FORM_DATA, false);
  });

  it('returns a non-empty string', () => {
    expect(typeof html).toBe('string');
    expect(html.length).toBeGreaterThan(100);
  });

  it('is valid HTML (has doctype + html tags)', () => {
    expect(html).toContain('<!DOCTYPE html>');
    expect(html).toContain('<html');
    expect(html).toContain('</html>');
  });

  it('contains patient name', () => {
    expect(html).toContain('홍길동');
  });

  it('contains referring hospital', () => {
    expect(html).toContain('○○병원');
  });

  it('contains receiving department', () => {
    expect(html).toContain('순환기내과');
  });

  it('contains primary diagnosis', () => {
    expect(html).toContain('급성 심근경색 의증');
  });

  it('contains referral reason text', () => {
    expect(html).toContain('전문적인 검사를 위하여 귀원에 의뢰합니다');
  });

  it('contains ECG checkbox (checked)', () => {
    expect(html).toContain('심전도');
  });

  it('contains F120 disclaimer text', () => {
    expect(html).toContain('교육·참고용');
  });

  it('does NOT contain emergency banner for routine', () => {
    expect(html).not.toContain('21조의2');
  });

  it('contains print button', () => {
    expect(html).toContain('인쇄');
  });

  it('contains 별지 제4호 reference', () => {
    expect(html).toContain('별지 제4호');
  });
});

// ---------------------------------------------------------------------------
// Emergency mode
// ---------------------------------------------------------------------------

describe('buildReferralHtml — emergency mode', () => {
  let html: string;

  beforeAll(() => {
    html = buildReferralHtml({ ...COMPLETE_FORM_DATA, urgency: 'emergency' }, true);
  });

  it('contains emergency law reference', () => {
    expect(html).toContain('21조의2');
  });

  it('contains red emergency banner', () => {
    expect(html).toContain('background:#dc2626');
  });

  it('mentions 즉시 송부', () => {
    expect(html).toContain('즉시 송부');
  });
});

// ---------------------------------------------------------------------------
// Server post count — must remain 0
// ---------------------------------------------------------------------------

describe('server PHI isolation', () => {
  it('building HTML triggers 0 server POST calls', async () => {
    // Simply calling buildReferralHtml is synchronous — no network
    buildReferralHtml(COMPLETE_FORM_DATA, false);
    expect(serverPostCount).toBe(0);
  });

  it('global fetch was never called during HTML generation', () => {
    buildReferralHtml(COMPLETE_FORM_DATA, false);
    expect(global.fetch).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// HTML escaping (XSS guard)
// ---------------------------------------------------------------------------

describe('HTML escaping', () => {
  it('escapes < > & in patient name', () => {
    const data: ReferralFormData = {
      ...COMPLETE_FORM_DATA,
      name: '<script>alert("xss")</script>',
    };
    const html = buildReferralHtml(data, false);
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });

  it('escapes & in diagnosis', () => {
    const data: ReferralFormData = {
      ...COMPLETE_FORM_DATA,
      primary_diagnosis: 'A & B',
    };
    const html = buildReferralHtml(data, false);
    expect(html).toContain('A &amp; B');
  });
});

// ---------------------------------------------------------------------------
// Attachment rendering
// ---------------------------------------------------------------------------

describe('attachment checkboxes', () => {
  it('checked attachments show ☑', () => {
    const html = buildReferralHtml({ ...COMPLETE_FORM_DATA, attach_ecg: true, attach_lab: false }, false);
    // The template uses ☑ for true and ☐ for false
    expect(html).toContain('☑');
    expect(html).toContain('☐');
  });

  it('all-false attachments show only ☐', () => {
    const data: ReferralFormData = {
      ...COMPLETE_FORM_DATA,
      attach_ecg: false,
      attach_cxr: false,
      attach_lab: false,
      attach_imaging: false,
      attach_pathology: false,
    };
    const html = buildReferralHtml(data, false);
    expect(html).not.toContain('☑');
  });
});
