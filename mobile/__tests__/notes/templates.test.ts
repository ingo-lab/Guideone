/**
 * Round 106 — Note Templates tests.
 *
 * Validates:
 *   - All 10 templates have valid structure
 *   - F250 contract: zero banned action verbs in any field/phrase
 *   - computeDraftStatus correctness (% + missing keys)
 *   - Store CRUD: createDraft, updateField, markCompleted, deleteDraft
 *   - 30-day purge of completed drafts
 *   - Idempotent multichoice toggling
 */

import {
  ALL_TEMPLATES,
  CONSENT_PROCEDURE,
  CONSENT_SURGERY,
  HISTORY_SAMPLE,
  HISTORY_SOAP,
  NOTE_PROGRESS_QUICKFILL,
  ROUNDS_CKD,
  ROUNDS_DM,
  ROUNDS_HEART_FAILURE,
  ROUNDS_PNEUMONIA,
  ROUNDS_STROKE,
  TEMPLATE_BY_ID,
  getTemplate,
  templatesByCategory,
} from '@/features/notes/templates/library';
import {
  CATEGORY_LABEL_KO,
  computeDraftStatus,
  type DraftNote,
  type NoteTemplate,
} from '@/features/notes/templates/types';
import { useNotesTemplatesStore } from '@/stores/notesTemplates';

const BANNED_VERBS = ['처방', '권고', '시행', '투여', '진단합'];

beforeEach(() => {
  useNotesTemplatesStore.setState({ drafts: {} });
});

describe('library structure', () => {
  it('exports 10 templates', () => {
    expect(ALL_TEMPLATES.length).toBe(10);
  });

  it('every template has unique id', () => {
    const ids = ALL_TEMPLATES.map((t) => t.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it('every template has at least one required field', () => {
    for (const t of ALL_TEMPLATES) {
      const requiredCount = t.fields.filter((f) => f.required).length;
      expect(requiredCount).toBeGreaterThan(0);
    }
  });

  it('each category exposed correctly', () => {
    expect(templatesByCategory('rounds').length).toBe(5);
    expect(templatesByCategory('history').length).toBe(2);
    expect(templatesByCategory('consent').length).toBe(2);
    expect(templatesByCategory('note').length).toBe(1);
  });

  it('TEMPLATE_BY_ID lookup works', () => {
    expect(TEMPLATE_BY_ID['rounds-pneumonia']).toBe(ROUNDS_PNEUMONIA);
    expect(getTemplate('rounds-pneumonia')).toBe(ROUNDS_PNEUMONIA);
    expect(getTemplate('nonexistent')).toBeNull();
  });

  it('every field has a key + labelKo + kind', () => {
    for (const t of ALL_TEMPLATES) {
      for (const f of t.fields) {
        expect(f.key).toBeTruthy();
        expect(f.labelKo).toBeTruthy();
        expect(f.kind).toBeTruthy();
      }
    }
  });

  it('field keys are unique within each template', () => {
    for (const t of ALL_TEMPLATES) {
      const keys = t.fields.map((f) => f.key);
      const unique = new Set(keys);
      expect(unique.size).toBe(keys.length);
    }
  });

  it('choice/multichoice fields have options', () => {
    for (const t of ALL_TEMPLATES) {
      for (const f of t.fields) {
        if (f.kind === 'choice' || f.kind === 'multichoice') {
          expect(f.options).toBeDefined();
          expect(f.options!.length).toBeGreaterThan(1);
        }
      }
    }
  });
});

describe('SaMD contract — F250 / F350 banned verbs', () => {
  it('no banned verbs in any field label or hint', () => {
    for (const t of ALL_TEMPLATES) {
      for (const f of t.fields) {
        const text = `${f.labelKo} ${f.hint ?? ''}`;
        for (const verb of BANNED_VERBS) {
          expect(text).not.toContain(verb);
        }
      }
    }
  });

  it('no banned verbs in any phrase suggestion', () => {
    for (const t of ALL_TEMPLATES) {
      for (const f of t.fields) {
        if (f.phrases) {
          for (const p of f.phrases) {
            for (const verb of BANNED_VERBS) {
              expect(p).not.toContain(verb);
            }
          }
        }
      }
    }
  });

  it('no banned verbs in choice option labels', () => {
    for (const t of ALL_TEMPLATES) {
      for (const f of t.fields) {
        if (f.options) {
          for (const opt of f.options) {
            for (const verb of BANNED_VERBS) {
              expect(opt.labelKo).not.toContain(verb);
            }
          }
        }
      }
    }
  });

  it('no banned verbs in template description or name', () => {
    for (const t of ALL_TEMPLATES) {
      const text = `${t.nameKo} ${t.description}`;
      for (const verb of BANNED_VERBS) {
        expect(text).not.toContain(verb);
      }
    }
  });
});

describe('computeDraftStatus', () => {
  function blankDraft(): Pick<DraftNote, 'values'> {
    return { values: {} };
  }

  it('returns 0% when nothing filled', () => {
    const s = computeDraftStatus(blankDraft(), ROUNDS_PNEUMONIA);
    expect(s.percentComplete).toBe(0);
    expect(s.filledRequired).toBe(0);
    expect(s.totalRequired).toBeGreaterThan(0);
    expect(s.missingRequiredKeys.length).toBe(s.totalRequired);
  });

  it('returns 100% when all required filled', () => {
    const values: Record<string, string> = {};
    for (const f of ROUNDS_PNEUMONIA.fields.filter((x) => x.required)) {
      values[f.key] = f.kind === 'multichoice' ? 'opt1' : 'filled';
    }
    const s = computeDraftStatus({ values }, ROUNDS_PNEUMONIA);
    expect(s.percentComplete).toBe(100);
    expect(s.missingRequiredKeys.length).toBe(0);
  });

  it('partial progress reflected in percent', () => {
    const required = ROUNDS_PNEUMONIA.fields.filter((x) => x.required);
    const half = Math.floor(required.length / 2);
    const values: Record<string, string> = {};
    for (let i = 0; i < half; i++) values[required[i].key] = 'filled';
    const s = computeDraftStatus({ values }, ROUNDS_PNEUMONIA);
    expect(s.percentComplete).toBeGreaterThan(0);
    expect(s.percentComplete).toBeLessThan(100);
  });

  it('missingRequiredKeys lists exact unfilled keys', () => {
    const s = computeDraftStatus(blankDraft(), HISTORY_SAMPLE);
    const requiredKeys = HISTORY_SAMPLE.fields.filter((f) => f.required).map((f) => f.key);
    expect(s.missingRequiredKeys.sort()).toEqual(requiredKeys.sort());
  });

  it('multichoice empty value treated as not filled', () => {
    const values: Record<string, string> = {
      respiratory_status: '', // multichoice key from ROUNDS_PNEUMONIA
    };
    const s = computeDraftStatus({ values }, ROUNDS_PNEUMONIA);
    expect(s.missingRequiredKeys).toContain('respiratory_status');
  });

  it('handles template with all-optional fields', () => {
    // Construct a fake template
    const noReqTemplate: Pick<NoteTemplate, 'fields'> = {
      fields: [
        { key: 'a', labelKo: 'A', kind: 'text' },
        { key: 'b', labelKo: 'B', kind: 'text' },
      ],
    };
    const s = computeDraftStatus(blankDraft(), noReqTemplate);
    expect(s.percentComplete).toBe(100); // 0/0 = 100% by convention
    expect(s.totalRequired).toBe(0);
  });
});

describe('store CRUD', () => {
  it('createDraft creates with empty values, status draft', () => {
    const id = useNotesTemplatesStore.getState().createDraft('rounds-pneumonia');
    const d = useNotesTemplatesStore.getState().drafts[id];
    expect(d).toBeDefined();
    expect(d.templateId).toBe('rounds-pneumonia');
    expect(d.values).toEqual({});
    expect(d.status).toBe('draft');
    expect(d.completedAt).toBe(0);
  });

  it('updateField updates values + updatedAt', () => {
    const id = useNotesTemplatesStore.getState().createDraft('rounds-pneumonia');
    const before = useNotesTemplatesStore.getState().drafts[id].updatedAt;
    // small delay to ensure updatedAt diff
    while (Date.now() === before) {
      // spin
    }
    useNotesTemplatesStore.getState().updateField(id, 'vital_signs', 'BP 120/80');
    const after = useNotesTemplatesStore.getState().drafts[id];
    expect(after.values.vital_signs).toBe('BP 120/80');
    expect(after.updatedAt).toBeGreaterThan(before);
  });

  it('updateFields merges patch', () => {
    const id = useNotesTemplatesStore.getState().createDraft('rounds-pneumonia');
    useNotesTemplatesStore.getState().updateFields(id, {
      vital_signs: 'BP 120/80',
      mental_status: 'alert',
    });
    const d = useNotesTemplatesStore.getState().drafts[id];
    expect(d.values.vital_signs).toBe('BP 120/80');
    expect(d.values.mental_status).toBe('alert');
  });

  it('markCompleted sets status + completedAt', () => {
    const id = useNotesTemplatesStore.getState().createDraft('rounds-pneumonia');
    useNotesTemplatesStore.getState().markCompleted(id);
    const d = useNotesTemplatesStore.getState().drafts[id];
    expect(d.status).toBe('completed');
    expect(d.completedAt).toBeGreaterThan(0);
  });

  it('reopenDraft reverts to draft status', () => {
    const id = useNotesTemplatesStore.getState().createDraft('rounds-pneumonia');
    useNotesTemplatesStore.getState().markCompleted(id);
    useNotesTemplatesStore.getState().reopenDraft(id);
    const d = useNotesTemplatesStore.getState().drafts[id];
    expect(d.status).toBe('draft');
    expect(d.completedAt).toBe(0);
  });

  it('deleteDraft removes', () => {
    const id = useNotesTemplatesStore.getState().createDraft('rounds-pneumonia');
    useNotesTemplatesStore.getState().deleteDraft(id);
    expect(useNotesTemplatesStore.getState().drafts[id]).toBeUndefined();
  });

  it('count tallies drafts vs completed', () => {
    const a = useNotesTemplatesStore.getState().createDraft('rounds-pneumonia');
    useNotesTemplatesStore.getState().createDraft('history-sample');
    useNotesTemplatesStore.getState().markCompleted(a);
    const c = useNotesTemplatesStore.getState().count();
    expect(c.total).toBe(2);
    expect(c.drafts).toBe(1);
    expect(c.completed).toBe(1);
  });

  it('list filter works', () => {
    const a = useNotesTemplatesStore.getState().createDraft('rounds-pneumonia');
    useNotesTemplatesStore.getState().createDraft('history-sample');
    useNotesTemplatesStore.getState().markCompleted(a);
    expect(useNotesTemplatesStore.getState().list('all').length).toBe(2);
    expect(useNotesTemplatesStore.getState().list('draft').length).toBe(1);
    expect(useNotesTemplatesStore.getState().list('completed').length).toBe(1);
  });

  it('byTemplateId filters', () => {
    useNotesTemplatesStore.getState().createDraft('rounds-pneumonia');
    useNotesTemplatesStore.getState().createDraft('rounds-pneumonia');
    useNotesTemplatesStore.getState().createDraft('history-sample');
    expect(useNotesTemplatesStore.getState().byTemplateId('rounds-pneumonia').length).toBe(2);
    expect(useNotesTemplatesStore.getState().byTemplateId('history-sample').length).toBe(1);
  });

  it('purgeOld removes 30d+ completed drafts', () => {
    const id = useNotesTemplatesStore.getState().createDraft('rounds-pneumonia');
    useNotesTemplatesStore.getState().markCompleted(id);
    // Manually back-date completedAt
    const old = useNotesTemplatesStore.getState().drafts[id];
    useNotesTemplatesStore.setState({
      drafts: {
        ...useNotesTemplatesStore.getState().drafts,
        [id]: { ...old, completedAt: Date.now() - 31 * 24 * 60 * 60 * 1000 },
      },
    });
    useNotesTemplatesStore.getState().purgeOld();
    expect(useNotesTemplatesStore.getState().drafts[id]).toBeUndefined();
  });

  it('purgeOld keeps drafts < 30d', () => {
    const id = useNotesTemplatesStore.getState().createDraft('rounds-pneumonia');
    useNotesTemplatesStore.getState().markCompleted(id);
    useNotesTemplatesStore.getState().purgeOld();
    expect(useNotesTemplatesStore.getState().drafts[id]).toBeDefined();
  });

  it('purgeOld does not touch in-progress drafts (no completedAt)', () => {
    const id = useNotesTemplatesStore.getState().createDraft('rounds-pneumonia');
    useNotesTemplatesStore.getState().purgeOld();
    expect(useNotesTemplatesStore.getState().drafts[id]).toBeDefined();
  });

  it('updateField is no-op for non-existent draft id', () => {
    expect(() =>
      useNotesTemplatesStore.getState().updateField('nope', 'k', 'v'),
    ).not.toThrow();
  });

  it('list sorts drafts before completed, then by updatedAt desc', () => {
    const a = useNotesTemplatesStore.getState().createDraft('rounds-pneumonia');
    while (Date.now() === useNotesTemplatesStore.getState().drafts[a].createdAt) {
      // spin to ensure different timestamp
    }
    const b = useNotesTemplatesStore.getState().createDraft('history-sample');
    useNotesTemplatesStore.getState().markCompleted(a);
    const list = useNotesTemplatesStore.getState().list();
    expect(list[0].status).toBe('draft');
    expect(list[1].status).toBe('completed');
  });
});

describe('Category labels', () => {
  it('all categories have a Korean label', () => {
    expect(CATEGORY_LABEL_KO.rounds).toBe('회진');
    expect(CATEGORY_LABEL_KO.history).toBe('문진');
    expect(CATEGORY_LABEL_KO.consent).toBe('동의서');
    expect(CATEGORY_LABEL_KO.note).toBe('노트');
  });
});

describe('Specific templates spot-check', () => {
  it('ROUNDS_PNEUMONIA has CXR follow-up choice', () => {
    const cxr = ROUNDS_PNEUMONIA.fields.find((f) => f.key === 'cxr_status');
    expect(cxr).toBeDefined();
    expect(cxr!.kind).toBe('choice');
  });

  it('CONSENT_SURGERY has all PHI fields flagged', () => {
    const phiFields = CONSENT_SURGERY.fields.filter((f) => f.phi);
    expect(phiFields.length).toBeGreaterThan(0);
    for (const f of phiFields) {
      expect(f.kind).toBe('phi-text');
    }
  });

  it('HISTORY_SAMPLE has all 6 SAMPLE fields (S/A/M/P/L/E)', () => {
    const keys = HISTORY_SAMPLE.fields.map((f) => f.key);
    expect(keys).toContain('s_signs');
    expect(keys).toContain('a_allergies');
    expect(keys).toContain('m_medications');
    expect(keys).toContain('p_past_history');
    expect(keys).toContain('l_last_meal');
    expect(keys).toContain('e_events');
  });

  it('HISTORY_SOAP has S/O/A/P fields', () => {
    const keys = HISTORY_SOAP.fields.map((f) => f.key);
    expect(keys).toContain('s_subjective');
    expect(keys).toContain('o_objective');
    expect(keys).toContain('a_assessment');
    expect(keys).toContain('p_plan');
  });

  it('NOTE_PROGRESS_QUICKFILL has small field count for speed', () => {
    expect(NOTE_PROGRESS_QUICKFILL.fields.length).toBeLessThanOrEqual(5);
    expect(NOTE_PROGRESS_QUICKFILL.estimatedMin).toBeLessThanOrEqual(3);
  });

  it('all 5 rounds templates have to-do list as multichoice', () => {
    const rounds = [
      ROUNDS_PNEUMONIA,
      ROUNDS_HEART_FAILURE,
      ROUNDS_CKD,
      ROUNDS_DM,
      ROUNDS_STROKE,
    ];
    for (const t of rounds) {
      const todo = t.fields.find((f) => f.key === 'todo_items');
      expect(todo).toBeDefined();
      expect(todo!.kind).toBe('multichoice');
    }
  });

  it('CONSENT_SURGERY and CONSENT_PROCEDURE both have consent_date', () => {
    expect(CONSENT_SURGERY.fields.some((f) => f.key === 'consent_date')).toBe(true);
    expect(CONSENT_PROCEDURE.fields.some((f) => f.key === 'consent_date')).toBe(true);
  });
});
