/**
 * customChecklists — "내 체크리스트" Zustand store (idea-collider #8).
 *
 * 사용자가 자기 말로 만드는 재사용 가능한 체크리스트(시술 준비·인수인계·병동 루틴)를
 * 만들고 기존 "집중 리더"(hands-free focus reader, R227)로 실행. 앱에는 번들 질환
 * 체크리스트·인수인계 템플릿만 있었고 사용자 제작 체크리스트는 없었음 — 이를 채움.
 *
 * 디바이스 로컬(AsyncStorage). PHI 0:
 *   - 제목·단계 라벨은 user-generated → 추가/수정 시 looksLikePhi 로 가드.
 *   - PHI 감지 시 거부(no-op + false 반환) → 해당 텍스트는 절대 저장하지 않음.
 *
 * SaMD 비접촉: 순수 CRUD + 표시. 앱은 임상 단계를 생성·권고하지 않음. 단계는 사용자 말.
 * F250: 앱 제공 UI 문자열은 명사형(만들기/단계/추가/실행/저장/삭제) — 액션 동사 없음.
 *
 * 퍼시스트 패턴은 @/stores/recentCalcs / @/stores/logbook 와 동일
 * (createJSONStorage + AsyncStorage + partialize).
 *
 * 루프 안전: 셀렉터는 primitive(`checklists` 배열 참조) 또는 안정 메서드만 반환.
 * `checklists` 는 변경(create/rename/...)이 실제로 일어난 시점에만 새 배열 →
 * useSyncExternalStore 안정적. 변화 없는 작업(PHI 거부·존재 X·경계)은 동일 state 반환.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';
import {
  MAX_CHECKLISTS,
  MAX_STEPS_PER_CHECKLIST,
  isMeaningful,
  moveStepInArray,
  newChecklistId,
  newStepId,
  normalizeLabel,
  type CustomChecklist,
  type CustomChecklistStep,
  type MoveDir,
} from '@/features/customChecklists/model';
import { looksLikePhi } from '@/stores/caseNotes';

// Re-export model caps/types so consumers can import from the store module too.
export {
  MAX_CHECKLISTS,
  MAX_STEPS_PER_CHECKLIST,
  type CustomChecklist,
  type CustomChecklistStep,
  type MoveDir,
} from '@/features/customChecklists/model';

export interface CustomChecklistsState {
  /** 보유 체크리스트(newest-first by createdAt 유지). */
  checklists: CustomChecklist[];

  /**
   * 새 체크리스트 생성. PHI / 빈 제목 / cap 초과 시 null 반환(no-op).
   * 성공 시 새 id 반환.
   */
  create: (titleKo: string) => string | null;

  /** 제목 변경. PHI / 빈 제목 / 미존재 시 false(no-op). 성공 시 true. */
  rename: (id: string, titleKo: string) => boolean;

  /** 단계 추가. PHI / 빈 라벨 / 미존재 / step cap 초과 시 false(no-op). */
  addStep: (id: string, labelKo: string) => boolean;

  /** 단계 라벨 수정. PHI / 빈 라벨 / 미존재 시 false(no-op). */
  editStep: (id: string, stepId: string, labelKo: string) => boolean;

  /** 단계 삭제. 미존재 시 false(no-op). */
  removeStep: (id: string, stepId: string) => boolean;

  /** 단계 한 칸 이동(up/down). 경계·미존재 시 변화 없음. */
  moveStep: (id: string, stepId: string, dir: MoveDir) => void;

  /** 체크리스트 삭제. */
  removeChecklist: (id: string) => void;

  /** id 로 단일 체크리스트 조회(없으면 undefined). 리더에서 사용. */
  getChecklist: (id: string) => CustomChecklist | undefined;
}

/**
 * 입력 텍스트가 저장 가능한지(비어 있지 않음 + PHI 아님) 판정 + 정규화 텍스트 반환.
 * 저장 불가면 null.
 */
function acceptText(raw: string): string | null {
  const label = normalizeLabel(raw);
  if (!isMeaningful(label)) return null;
  if (looksLikePhi(label)) return null; // PHI 거부 — 절대 저장 X
  return label;
}

export const useCustomChecklistsStore = create<CustomChecklistsState>()(
  persist(
    (set, get) => ({
      checklists: [],

      create: (titleKo) => {
        const title = acceptText(titleKo);
        if (title === null) return null;
        if (get().checklists.length >= MAX_CHECKLISTS) return null;

        const now = Date.now();
        const id = newChecklistId();
        const next: CustomChecklist = {
          id,
          titleKo: title,
          steps: [],
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ checklists: [next, ...s.checklists] }));
        return id;
      },

      rename: (id, titleKo) => {
        const title = acceptText(titleKo);
        if (title === null) return false;
        let changed = false;
        set((s) => {
          const next = s.checklists.map((cl) => {
            if (cl.id !== id) return cl;
            changed = true;
            return { ...cl, titleKo: title, updatedAt: Date.now() };
          });
          return changed ? { checklists: next } : s;
        });
        return changed;
      },

      addStep: (id, labelKo) => {
        const label = acceptText(labelKo);
        if (label === null) return false;
        let changed = false;
        set((s) => {
          const next = s.checklists.map((cl) => {
            if (cl.id !== id) return cl;
            if (cl.steps.length >= MAX_STEPS_PER_CHECKLIST) return cl; // cap
            changed = true;
            const step: CustomChecklistStep = { id: newStepId(), labelKo: label };
            return { ...cl, steps: [...cl.steps, step], updatedAt: Date.now() };
          });
          return changed ? { checklists: next } : s;
        });
        return changed;
      },

      editStep: (id, stepId, labelKo) => {
        const label = acceptText(labelKo);
        if (label === null) return false;
        let changed = false;
        set((s) => {
          const next = s.checklists.map((cl) => {
            if (cl.id !== id) return cl;
            const steps = cl.steps.map((st) => {
              if (st.id !== stepId) return st;
              changed = true;
              return { ...st, labelKo: label };
            });
            return changed ? { ...cl, steps, updatedAt: Date.now() } : cl;
          });
          return changed ? { checklists: next } : s;
        });
        return changed;
      },

      removeStep: (id, stepId) => {
        let changed = false;
        set((s) => {
          const next = s.checklists.map((cl) => {
            if (cl.id !== id) return cl;
            const steps = cl.steps.filter((st) => st.id !== stepId);
            if (steps.length === cl.steps.length) return cl; // 미존재
            changed = true;
            return { ...cl, steps, updatedAt: Date.now() };
          });
          return changed ? { checklists: next } : s;
        });
        return changed;
      },

      moveStep: (id, stepId, dir) =>
        set((s) => {
          let changed = false;
          const next = s.checklists.map((cl) => {
            if (cl.id !== id) return cl;
            const steps = moveStepInArray(cl.steps, stepId, dir);
            // 내용 동일(경계·미존재)이면 변화로 치지 않음 → 불필요한 set 회피.
            const isSameOrder =
              steps.length === cl.steps.length &&
              steps.every((st, i) => st.id === cl.steps[i].id);
            if (isSameOrder) return cl;
            changed = true;
            return { ...cl, steps, updatedAt: Date.now() };
          });
          return changed ? { checklists: next } : s;
        }),

      removeChecklist: (id) =>
        set((s) => {
          const next = s.checklists.filter((cl) => cl.id !== id);
          return next.length === s.checklists.length ? s : { checklists: next };
        }),

      getChecklist: (id) => get().checklists.find((cl) => cl.id === id),
    }),
    {
      name: 'go.custom-checklists.v1',
      storage: createJSONStorage(() => AsyncStorage),
      // 메서드는 직렬화에서 자동 제외되고 rehydrate 시 초기 정의로 병합됨.
      partialize: (s) => ({ checklists: s.checklists }) as CustomChecklistsState,
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      // 기존 무버전 데이터(version 0)는 passthrough 로 보존(유실 0).
      version: 1,
      migrate: createMigrator<CustomChecklistsState>(1, {}, 'go.custom-checklists.v1'),
      onRehydrateStorage: createSafeRehydrate<CustomChecklistsState>(
        'go.custom-checklists.v1',
      ),
    },
  ),
);
