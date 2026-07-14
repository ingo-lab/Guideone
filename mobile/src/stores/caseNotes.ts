import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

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
  /**
   * Phase 3 — 의사 친화 metadata (backwards compatible; all optional).
   *
   * encounterDate: 실제 환자를 만난 날짜 (default: createdAt 날짜).
   * caseType:      사용한 임상 메모 템플릿 종류.
   * learningPoints: body_md 의 "## 학습 포인트" 섹션에서 자동 파싱된 항목들.
   *                 향후 검색·필터 용도로 활용.
   */
  encounterDate?: string;
  caseType?: 'encounter' | 'rounds' | 'differential' | 'reading';
  learningPoints?: string[];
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
        // Auto-extract learning points from "## 학습 포인트" section.
        // Caller may override by passing learningPoints explicitly.
        const autoPoints =
          note.learningPoints !== undefined
            ? note.learningPoints
            : extractLearningPoints(note.body ?? '');
        set((s) => {
          // Default encounterDate to existing value or today's date.
          const encounterDate =
            note.encounterDate ??
            s.byId[note.id]?.encounterDate ??
            now.slice(0, 10);
          return {
            byId: {
              ...s.byId,
              [note.id]: {
                ...note,
                encounterDate,
                learningPoints: autoPoints,
                createdAt: note.createdAt ?? s.byId[note.id]?.createdAt ?? now,
                updatedAt: now,
              } as CaseNote,
            },
          };
        });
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
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      // 기존 무버전 데이터(version 0)는 passthrough 로 보존(유실 0).
      version: 1,
      migrate: createMigrator<CaseNotesState>(1, {}, 'guideone-case-notes'),
      onRehydrateStorage: createSafeRehydrate<CaseNotesState>('guideone-case-notes'),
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

/**
 * "## 학습 포인트" 섹션에서 numbered list 항목을 파싱합니다.
 *
 * 지원 형식:
 *   1. 내용
 *   2. 내용
 *   - 내용  (bullet 도 허용)
 *
 * 빈 문자열 / placeholder 행 ("1.", "-") 은 제외합니다.
 * 향후 search / filter 에 사용.
 *
 * @param body - CaseNote.body (plain text or markdown)
 * @returns 학습 포인트 문자열 배열 (최대 10개)
 */
export function extractLearningPoints(body: string): string[] {
  if (!body) return [];

  const lines = body.split('\n');
  const points: string[] = [];
  let inSection = false;

  for (const raw of lines) {
    const line = raw.trim();

    // 다음 ## 헤딩이 나오면 섹션 종료
    if (line.startsWith('## ')) {
      if (inSection) break;
      if (line === '## 학습 포인트') {
        inSection = true;
      }
      continue;
    }

    if (!inSection) continue;

    // numbered list: "1. 내용" 또는 "1.내용"
    const numbered = line.match(/^\d+\.\s*(.+)/);
    if (numbered) {
      const content = numbered[1].trim();
      if (content) points.push(content);
      continue;
    }

    // bullet list: "- 내용" 또는 "* 내용"
    const bullet = line.match(/^[-*]\s+(.+)/);
    if (bullet) {
      const content = bullet[1].trim();
      if (content) points.push(content);
    }
  }

  return points.slice(0, 10);
}
