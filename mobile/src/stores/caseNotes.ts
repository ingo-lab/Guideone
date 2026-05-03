import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/**
 * 환자 케이스 메모/필기 — Round 25.
 *
 * 디바이스 로컬 저장 (AsyncStorage). PHI 자동 마스킹 권고는 UI 단계에서.
 * 케이스마다 자유 텍스트 + 연결된 카드/가이드라인/계산기/점수 reference.
 *
 * Phase 1: Supabase sync (옵션) + 디바이스 간 동기화.
 * Phase 2: 손글씨/도면 (canvas) — Apple Pencil / S-Pen 지원.
 */

export interface CaseLink {
  kind: 'card' | 'guideline' | 'score' | 'calc';
  id: string;
  /** Snapshot label so the link survives if target gets renamed */
  label: string;
}

export interface CaseNote {
  id: string;
  title: string;
  body: string;
  /** Optional patient case alias (e.g. "M/61, 흉통, 응급실"). 환자 식별 X. */
  caseAlias?: string;
  /** Specialty tag — 순환기/감염/내과/신경/응급 etc */
  specialty?: string;
  links: CaseLink[];
  /**
   * Round 48 — set when the note was pre-populated from a calc/score result.
   * Used for deep-link back to the source tool and audit trail.
   */
  prefilledFrom?: {
    kind: 'calc' | 'score';
    code: string;
    /** Snapshot of the display result at time of creation (e.g. "24.2 kg/m²"). */
    resultText: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface CaseNotesState {
  byId: Record<string, CaseNote>;
  list: () => CaseNote[];
  upsert: (note: Omit<CaseNote, 'createdAt' | 'updatedAt'> & {
    createdAt?: string;
  }) => void;
  remove: (id: string) => void;
  addLink: (noteId: string, link: CaseLink) => void;
  clearAll: () => void;
}

export const useCaseNotesStore = create<CaseNotesState>()(
  persist(
    (set, get) => ({
      byId: {},
      list: () =>
        Object.values(get().byId).sort(
          (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        ),
      upsert: (note) => {
        const now = new Date().toISOString();
        set((s) => ({
          byId: {
            ...s.byId,
            [note.id]: {
              ...note,
              createdAt: note.createdAt ?? s.byId[note.id]?.createdAt ?? now,
              updatedAt: now,
            } as CaseNote,
          },
        }));
      },
      remove: (id) =>
        set((s) => {
          const next = { ...s.byId };
          delete next[id];
          return { byId: next };
        }),
      addLink: (noteId, link) =>
        set((s) => {
          const note = s.byId[noteId];
          if (!note) return s;
          // dedupe by kind+id
          if (note.links.some((l) => l.kind === link.kind && l.id === link.id)) return s;
          return {
            byId: {
              ...s.byId,
              [noteId]: {
                ...note,
                links: [...note.links, link],
                updatedAt: new Date().toISOString(),
              },
            },
          };
        }),
      clearAll: () => set({ byId: {} }),
    }),
    {
      name: 'guideone-case-notes',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

/** Quick-id generator (no UUID dep) */
export function newCaseNoteId(): string {
  return `case_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/** Lightweight PHI hint regex — encourage mask before save */
export function looksLikePhi(text: string): boolean {
  if (/\d{6}-?\d{7}/.test(text)) return true; // 주민번호
  if (/(M|H|N)\d{6,9}/i.test(text)) return true; // 병록번호 추정
  if (/[가-힣]{3}\s*\d/.test(text)) return true; // 한글 이름 + 번호
  return false;
}
