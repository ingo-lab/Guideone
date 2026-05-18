/**
 * F500 — Discharge Summary Zustand store (R188)
 *
 * Persists up to MAX_DRAFTS (30) discharge summary drafts via AsyncStorage.
 * Immutable update pattern — no direct mutations.
 *
 * PHI guard:
 *   - upsert() validates patientAlias via isPhiSafeAlias().
 *   - If validation fails, the draft is rejected (no store write).
 *   - redactPhi() is applied to section texts as a last-resort safety net.
 *
 * F250 compliance:
 *   - exportMarkdown() uses noun-based section headings from template.
 *   - No action verbs in any store output strings.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { isPhiSafeAlias, redactPhi } from '@/features/rounds/aliasGuard';
import {
  DISCHARGE_SECTION_ORDER,
  DISCHARGE_SECTION_TEMPLATES,
  SECTION_TEMPLATE_BY_ID,
} from '@/data/dischargeSummaryTemplate';
import type {
  DischargeSectionId,
  DischargeSummaryDraft,
  DischargeState,
  DischargeActions,
} from './types';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

export const MAX_DISCHARGE_DRAFTS = 30;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Build a fresh draft with all 8 sections empty. */
export function newDischargeDraft(): DischargeSummaryDraft {
  const now = new Date().toISOString();
  const sections = Object.fromEntries(
    DISCHARGE_SECTION_TEMPLATES.map((t) => [
      t.id,
      { text: '', collapsed: t.defaultCollapsed },
    ]),
  ) as DischargeSummaryDraft['sections'];

  return {
    id: `ds_${Date.now()}`,
    patientAlias: '',
    admissionDate: '',
    dischargeDate: '',
    ward: '',
    sections,
    createdAt: now,
    updatedAt: now,
  };
}

/** Export a draft as Markdown. Uses noun-based headings (F250). */
function buildMarkdown(draft: DischargeSummaryDraft): string {
  const admDate = draft.admissionDate || '미기재';
  const disDate = draft.dischargeDate || '미기재';
  const lines: string[] = [
    '# 퇴원 요약',
    '',
    `**별칭**: ${draft.patientAlias || '미기재'}`,
    `**병동**: ${draft.ward || '미기재'}`,
    `**입원일**: ${admDate}`,
    `**퇴원일**: ${disDate}`,
    '',
  ];

  for (const sectionId of DISCHARGE_SECTION_ORDER) {
    const tmpl = SECTION_TEMPLATE_BY_ID[sectionId];
    const content = draft.sections[sectionId];
    lines.push(tmpl.exportHeading);
    lines.push('');
    lines.push(content?.text?.trim() || '(미기재)');
    lines.push('');
  }

  lines.push('---');
  lines.push('');
  lines.push('> 본 요약은 임상 참고 정보이며 의료 행위를 대체하지 않습니다.');

  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

type DischargeStore = DischargeState & DischargeActions;

export const useDischargeStore = create<DischargeStore>()(
  persist(
    (set, get) => ({
      byId: {},
      orderedIds: [],

      upsert(draft) {
        // PHI validation on alias — reject if not safe
        if (draft.patientAlias && !isPhiSafeAlias(draft.patientAlias)) {
          return;
        }

        // Redact section texts as safety net
        const redactedSections = Object.fromEntries(
          DISCHARGE_SECTION_ORDER.map((sId) => {
            const content = draft.sections[sId];
            return [
              sId,
              {
                ...content,
                text: redactPhi(content?.text ?? ''),
              },
            ];
          }),
        ) as DischargeSummaryDraft['sections'];

        const safeDraft: DischargeSummaryDraft = {
          ...draft,
          sections: redactedSections,
          updatedAt: new Date().toISOString(),
        };

        set((state) => {
          const nextById = { ...state.byId, [safeDraft.id]: safeDraft };
          const nextOrderedIds = [
            safeDraft.id,
            ...state.orderedIds.filter((id) => id !== safeDraft.id),
          ];

          // Enforce MAX_DRAFTS cap — drop oldest
          while (nextOrderedIds.length > MAX_DISCHARGE_DRAFTS) {
            const oldId = nextOrderedIds.pop();
            if (oldId) {
              delete nextById[oldId];
            }
          }

          return { byId: nextById, orderedIds: nextOrderedIds };
        });
      },

      deleteDraft(id) {
        set((state) => {
          const nextById = { ...state.byId };
          delete nextById[id];
          return {
            byId: nextById,
            orderedIds: state.orderedIds.filter((i) => i !== id),
          };
        });
      },

      updateSection(id, sectionId, text) {
        const draft = get().byId[id];
        if (!draft) return;

        const safeText = redactPhi(text);
        const updatedDraft: DischargeSummaryDraft = {
          ...draft,
          sections: {
            ...draft.sections,
            [sectionId]: {
              ...draft.sections[sectionId],
              text: safeText,
            },
          },
          updatedAt: new Date().toISOString(),
        };

        set((state) => ({
          byId: { ...state.byId, [id]: updatedDraft },
        }));
      },

      toggleSection(id, sectionId) {
        const draft = get().byId[id];
        if (!draft) return;

        const updatedDraft: DischargeSummaryDraft = {
          ...draft,
          sections: {
            ...draft.sections,
            [sectionId]: {
              ...draft.sections[sectionId],
              collapsed: !draft.sections[sectionId]?.collapsed,
            },
          },
        };

        set((state) => ({
          byId: { ...state.byId, [id]: updatedDraft },
        }));
      },

      exportMarkdown(id) {
        const draft = get().byId[id];
        if (!draft) return '';
        return buildMarkdown(draft);
      },
    }),
    {
      name: 'discharge-drafts',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
