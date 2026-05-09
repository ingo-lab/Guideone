/**
 * HO01 — referral-form-template.json data validation tests
 *
 * Validates that the 별지 제4호 template JSON has:
 *   - Exactly 5 sections
 *   - All required fields properly typed
 *   - PHI fields flagged correctly
 *   - AI-assist enabled field present in reason section
 */

import formTemplate from '../../../content/samples/referral-form-template.json';

// ---------------------------------------------------------------------------
// Types (mirrors the JSON schema)
// ---------------------------------------------------------------------------

interface FieldDef {
  id: string;
  label: string;
  required: boolean;
  type: string;
  phi: boolean;
  anonymize_hint?: string;
  placeholder?: string;
  max_length?: number;
  options?: Array<{ value: string; label: string }>;
  ai_assist?: boolean;
}

interface SectionDef {
  id: string;
  label_ko: string;
  order: number;
  fields: FieldDef[];
}

interface FormTemplate {
  _form_id: string;
  _form_name_ko: string;
  _legal_basis: string;
  _legal_url: string;
  _emergency_law_ref: string;
  _copyright_status: string;
  sections: SectionDef[];
}

const template = formTemplate as FormTemplate;

// ---------------------------------------------------------------------------
// Top-level structure
// ---------------------------------------------------------------------------

describe('referral-form-template.json top-level', () => {
  it('has _form_id "byeoljisa-04"', () => {
    expect(template._form_id).toBe('byeoljisa-04');
  });

  it('has _legal_basis referencing 별지 제4호', () => {
    expect(template._legal_basis).toContain('별지 제4호');
  });

  it('has _emergency_law_ref mentioning 21조의2', () => {
    expect(template._emergency_law_ref).toContain('21조의2');
  });

  it('has _copyright_status mentioning public domain', () => {
    expect(template._copyright_status).toContain('public domain');
  });

  it('has exactly 5 sections', () => {
    expect(template.sections).toHaveLength(5);
  });
});

// ---------------------------------------------------------------------------
// Section IDs
// ---------------------------------------------------------------------------

const EXPECTED_SECTION_IDS = [
  'patient_info',
  'referring_dr',
  'receiving_facility',
  'reason',
  'attachments',
];

describe('section IDs', () => {
  it('has all 5 expected section IDs', () => {
    const ids = template.sections.map((s) => s.id);
    for (const expectedId of EXPECTED_SECTION_IDS) {
      expect(ids).toContain(expectedId);
    }
  });

  it('sections have sequential order 1-5', () => {
    const orders = template.sections.map((s) => s.order).sort((a, b) => a - b);
    expect(orders).toEqual([1, 2, 3, 4, 5]);
  });
});

// ---------------------------------------------------------------------------
// Required fields
// ---------------------------------------------------------------------------

describe('required fields are properly typed', () => {
  for (const section of template.sections) {
    describe(`section: ${section.id}`, () => {
      for (const field of section.fields) {
        it(`field "${field.id}" has valid type`, () => {
          expect(['text', 'date', 'select', 'textarea', 'checkbox']).toContain(field.type);
        });

        it(`field "${field.id}" has string label`, () => {
          expect(typeof field.label).toBe('string');
          expect(field.label.length).toBeGreaterThan(0);
        });

        it(`field "${field.id}" has boolean required`, () => {
          expect(typeof field.required).toBe('boolean');
        });

        it(`field "${field.id}" has boolean phi`, () => {
          expect(typeof field.phi).toBe('boolean');
        });

        if (field.type === 'select') {
          it(`select field "${field.id}" has options array`, () => {
            expect(Array.isArray(field.options)).toBe(true);
            expect(field.options!.length).toBeGreaterThan(0);
          });
        }
      }
    });
  }
});

// ---------------------------------------------------------------------------
// PHI fields
// ---------------------------------------------------------------------------

describe('PHI fields flagged correctly', () => {
  const patientSection = template.sections.find((s) => s.id === 'patient_info');
  const EXPECTED_PHI_FIELDS = ['name', 'birth_date', 'rrn_partial', 'address', 'contact'];

  it('patient_info section exists', () => {
    expect(patientSection).toBeDefined();
  });

  for (const phiId of EXPECTED_PHI_FIELDS) {
    it(`field "${phiId}" is marked phi:true`, () => {
      const field = patientSection?.fields.find((f) => f.id === phiId);
      expect(field).toBeDefined();
      expect(field?.phi).toBe(true);
    });

    it(`PHI field "${phiId}" has anonymize_hint`, () => {
      const field = patientSection?.fields.find((f) => f.id === phiId);
      if (field && field.phi) {
        expect(typeof field.anonymize_hint).toBe('string');
        expect(field.anonymize_hint!.length).toBeGreaterThan(0);
      }
    });
  }

  it('doctor fields in referring_dr are NOT phi', () => {
    const drSection = template.sections.find((s) => s.id === 'referring_dr');
    for (const field of drSection?.fields ?? []) {
      expect(field.phi).toBe(false);
    }
  });
});

// ---------------------------------------------------------------------------
// AI assist
// ---------------------------------------------------------------------------

describe('AI assist field', () => {
  it('reason section has a field with ai_assist:true', () => {
    const reasonSection = template.sections.find((s) => s.id === 'reason');
    const aiField = reasonSection?.fields.find((f) => f.ai_assist === true);
    expect(aiField).toBeDefined();
    expect(aiField?.id).toBe('referral_reason');
  });
});

// ---------------------------------------------------------------------------
// Required fields count sanity
// ---------------------------------------------------------------------------

describe('required field counts by section', () => {
  it('patient_info has at least 3 required fields', () => {
    const section = template.sections.find((s) => s.id === 'patient_info')!;
    const requiredCount = section.fields.filter((f) => f.required).length;
    expect(requiredCount).toBeGreaterThanOrEqual(3);
  });

  it('referring_dr has at least 4 required fields', () => {
    const section = template.sections.find((s) => s.id === 'referring_dr')!;
    const requiredCount = section.fields.filter((f) => f.required).length;
    expect(requiredCount).toBeGreaterThanOrEqual(4);
  });

  it('receiving_facility has at least 3 required fields', () => {
    const section = template.sections.find((s) => s.id === 'receiving_facility')!;
    const requiredCount = section.fields.filter((f) => f.required).length;
    expect(requiredCount).toBeGreaterThanOrEqual(3);
  });

  it('reason section has at least 2 required fields', () => {
    const section = template.sections.find((s) => s.id === 'reason')!;
    const requiredCount = section.fields.filter((f) => f.required).length;
    expect(requiredCount).toBeGreaterThanOrEqual(2);
  });

  it('attachments section has 0 required fields (all optional)', () => {
    const section = template.sections.find((s) => s.id === 'attachments')!;
    const requiredCount = section.fields.filter((f) => f.required).length;
    expect(requiredCount).toBe(0);
  });
});
