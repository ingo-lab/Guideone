/**
 * F500 — Discharge Summary tests (R188)
 *
 * Covers:
 *   - Template structure: 8 sections, F250 audit on labels
 *   - Store: add draft, edit section, delete draft, max-30 cap
 *   - PHI guard: upsert rejects PHI-contaminated aliases
 *   - Markdown export: well-formed output, F250 compliant headings
 *
 * 14 tests total.
 */

import {
  DISCHARGE_SECTION_TEMPLATES,
  DISCHARGE_SECTION_ORDER,
  SECTION_TEMPLATE_BY_ID,
} from '../../../data/dischargeSummaryTemplate';
import type { DischargeSectionId } from '../types';
import { useDischargeStore, newDischargeDraft, MAX_DISCHARGE_DRAFTS } from '../store';

// AsyncStorage is mocked globally in jest.setup.ts — no local mock needed.

// Reset store between tests
beforeEach(() => {
  useDischargeStore.setState({ byId: {}, orderedIds: [] });
});

// ---------------------------------------------------------------------------
// Template structure tests
// ---------------------------------------------------------------------------

describe('dischargeSummaryTemplate — structure', () => {
  it('exports exactly 8 sections', () => {
    expect(DISCHARGE_SECTION_TEMPLATES).toHaveLength(8);
  });

  it('section order matches template array', () => {
    const templateIds = DISCHARGE_SECTION_TEMPLATES.map((t) => t.id);
    expect(DISCHARGE_SECTION_ORDER).toEqual(templateIds);
  });

  it('SECTION_TEMPLATE_BY_ID covers all 8 IDs', () => {
    for (const tmpl of DISCHARGE_SECTION_TEMPLATES) {
      expect(SECTION_TEMPLATE_BY_ID[tmpl.id]).toBeDefined();
      expect(SECTION_TEMPLATE_BY_ID[tmpl.id].id).toBe(tmpl.id);
    }
  });

  it('all section labels are non-empty strings', () => {
    for (const tmpl of DISCHARGE_SECTION_TEMPLATES) {
      expect(typeof tmpl.labelKo).toBe('string');
      expect(tmpl.labelKo.length).toBeGreaterThan(0);
    }
  });

  it('F250 audit — no action verbs in section labels', () => {
    const ACTION_VERBS = ['처방', '투여', '시행', '권고', '실시', '지시'];
    for (const tmpl of DISCHARGE_SECTION_TEMPLATES) {
      for (const verb of ACTION_VERBS) {
        expect(tmpl.labelKo).not.toContain(verb);
        expect(tmpl.exportHeading).not.toContain(verb);
      }
    }
  });

  it('all export headings start with ## ', () => {
    for (const tmpl of DISCHARGE_SECTION_TEMPLATES) {
      expect(tmpl.exportHeading.startsWith('## ')).toBe(true);
    }
  });
});

// ---------------------------------------------------------------------------
// Store tests
// ---------------------------------------------------------------------------

describe('useDischargeStore', () => {
  it('upsert adds a draft ordered most-recent-first', () => {
    const draft = newDischargeDraft();
    useDischargeStore.getState().upsert(draft);

    const state = useDischargeStore.getState();
    expect(state.byId[draft.id]).toBeDefined();
    expect(state.orderedIds[0]).toBe(draft.id);
  });

  it('upsert rejects draft with PHI alias (RRN pattern)', () => {
    const draft = { ...newDischargeDraft(), patientAlias: '880101-1234567' };
    useDischargeStore.getState().upsert(draft);

    const state = useDischargeStore.getState();
    expect(state.byId[draft.id]).toBeUndefined();
  });

  it('upsert accepts PHI-safe alias', () => {
    const draft = { ...newDischargeDraft(), patientAlias: '침대7 ㄱ' };
    useDischargeStore.getState().upsert(draft);

    const state = useDischargeStore.getState();
    expect(state.byId[draft.id]).toBeDefined();
    expect(state.byId[draft.id].patientAlias).toBe('침대7 ㄱ');
  });

  it('deleteDraft removes draft and orderedId', () => {
    const draft = newDischargeDraft();
    useDischargeStore.getState().upsert(draft);
    useDischargeStore.getState().deleteDraft(draft.id);

    const state = useDischargeStore.getState();
    expect(state.byId[draft.id]).toBeUndefined();
    expect(state.orderedIds).not.toContain(draft.id);
  });

  it('updateSection updates text immutably', () => {
    const draft = newDischargeDraft();
    useDischargeStore.getState().upsert(draft);

    const sectionId: DischargeSectionId = 'admission_reason';
    useDischargeStore.getState().updateSection(draft.id, sectionId, '호흡 곤란');

    const updated = useDischargeStore.getState().byId[draft.id];
    expect(updated.sections[sectionId].text).toBe('호흡 곤란');
    // Original draft must not be mutated
    expect(draft.sections[sectionId].text).toBe('');
  });

  it('toggleSection flips collapsed state', () => {
    const draft = newDischargeDraft();
    useDischargeStore.getState().upsert(draft);

    const sectionId: DischargeSectionId = 'admission_reason';
    const initialCollapsed = useDischargeStore.getState().byId[draft.id].sections[sectionId].collapsed;

    useDischargeStore.getState().toggleSection(draft.id, sectionId);

    const afterToggle = useDischargeStore.getState().byId[draft.id].sections[sectionId].collapsed;
    expect(afterToggle).toBe(!initialCollapsed);
  });

  it('enforces max 30 drafts — oldest is dropped on overflow', () => {
    const store = useDischargeStore.getState();
    const ids: string[] = [];

    for (let i = 0; i <= MAX_DISCHARGE_DRAFTS; i++) {
      const d = { ...newDischargeDraft(), id: `ds_test_${i}` };
      store.upsert(d);
      ids.push(d.id);
    }

    const state = useDischargeStore.getState();
    expect(state.orderedIds).toHaveLength(MAX_DISCHARGE_DRAFTS);
    // First inserted (oldest) should be evicted
    expect(state.byId[ids[0]]).toBeUndefined();
  });

  it('upsert on existing id updates without duplicating orderedIds', () => {
    const draft = newDischargeDraft();
    useDischargeStore.getState().upsert(draft);
    useDischargeStore.getState().upsert({ ...draft, ward: '내과 3W' });

    const state = useDischargeStore.getState();
    expect(state.orderedIds.filter((id) => id === draft.id)).toHaveLength(1);
    expect(state.byId[draft.id].ward).toBe('내과 3W');
  });

  it('exportMarkdown returns non-empty string for saved draft', () => {
    const draft = { ...newDischargeDraft(), patientAlias: '침대7 ㄱ' };
    useDischargeStore.getState().upsert(draft);

    const md = useDischargeStore.getState().exportMarkdown(draft.id);
    expect(typeof md).toBe('string');
    expect(md.length).toBeGreaterThan(0);
    expect(md).toContain('# 퇴원 요약');
  });

  it('exportMarkdown returns empty string for unknown id', () => {
    const md = useDischargeStore.getState().exportMarkdown('does_not_exist');
    expect(md).toBe('');
  });

  it('exportMarkdown contains F250-compliant disclaimer', () => {
    const draft = newDischargeDraft();
    useDischargeStore.getState().upsert(draft);
    const md = useDischargeStore.getState().exportMarkdown(draft.id);
    expect(md).toContain('임상 참고 정보');
    expect(md).toContain('의료 행위를 대체하지 않습니다');
  });
});

// ---------------------------------------------------------------------------
// newDischargeDraft helper
// ---------------------------------------------------------------------------

describe('newDischargeDraft', () => {
  it('creates a draft with all 8 sections', () => {
    const draft = newDischargeDraft();
    const sectionIds = Object.keys(draft.sections);
    expect(sectionIds).toHaveLength(8);
    for (const tmpl of DISCHARGE_SECTION_TEMPLATES) {
      expect(draft.sections[tmpl.id as DischargeSectionId]).toBeDefined();
    }
  });

  it('id starts with ds_ prefix', () => {
    const draft = newDischargeDraft();
    expect(draft.id.startsWith('ds_')).toBe(true);
  });
});
