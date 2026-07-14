/**
 * ddayEvents — "수련 D-day 카운터" Zustand store (idea-collider #12).
 *
 * 수련 라이프사이클의 개인 일정(전문의 시험·학회 초록 마감·로테이션 종료·당직·
 * 휴가 등)까지 남은 일수를 추적하는 디바이스 로컬 카운터. 환자 데이터·임상 권고
 * 아님 — 어디까지나 사용자 본인의 개인 일정.
 *
 * 디바이스 로컬(AsyncStorage). PHI 0:
 *   - label 은 user-generated 자유 텍스트 → 추가/수정 시 looksLikePhi 로 가드.
 *     PHI 감지 시 거부(no-op + false) → 해당 텍스트는 절대 저장하지 않음.
 *   - dateYmd 는 isValidYmd 통과분만 저장(잘못된 날짜 거부).
 *
 * SaMD 비접촉: 순수 CRUD + 표시. 앱은 일정을 권고·생성하지 않음. 일정은 사용자 입력.
 * F250: 저장/표시 라벨은 명사형(일정·남은 일수·D-day) — 액션 동사 없음.
 *
 * 퍼시스트 패턴은 @/stores/callLog / @/stores/customChecklists 와 동일
 * (createJSONStorage + AsyncStorage + partialize).
 *
 * 루프 안전: 셀렉터는 primitive(`events` 배열 참조) 또는 안정 메서드만 반환.
 * `events` 는 add/edit/remove 가 실제로 일어난 시점에만 새 배열 → useSyncExternalStore
 * 안정적. 변화 없는 작업(PHI 거부·잘못된 날짜·미존재·cap 초과)은 동일 state 반환.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { isValidYmd } from '@/features/dday/ddayCalc';
import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';
import { looksLikePhi } from '@/stores/caseNotes';

/** 일정 상한. 초과 시 add() 는 no-op(false). */
export const MAX_DDAY_EVENTS = 100;

/** 단일 D-day 일정. PHI 없음 — label 은 looksLikePhi 통과분만. */
export interface DdayEvent {
  /** 로컬 고유 id(UUID dep 없이 생성). */
  id: string;
  /** 일정 이름(사용자 자유 텍스트, 비-PHI). */
  label: string;
  /** 대상 날짜 'YYYY-MM-DD'(isValidYmd 통과분만). */
  dateYmd: string;
  /** 일정 분류(시험/학회/로테이션/당직/휴가/기타 등 명사형). */
  category: string;
}

export interface DdayEventsState {
  /** 보유 일정. 정렬은 표시 단계(sortEventsByUpcoming)에서 — 저장은 입력 순. */
  events: DdayEvent[];

  /**
   * 새 일정 추가. PHI label / 잘못된 날짜 / cap 초과 시 no-op + false.
   * 성공 시 true.
   */
  add: (label: string, dateYmd: string, category: string) => boolean;

  /**
   * 기존 일정 수정. PHI label / 잘못된 날짜 / 미존재 시 no-op + false.
   * 성공 시 true.
   */
  edit: (id: string, label: string, dateYmd: string, category: string) => boolean;

  /** 일정 1건 제거. 미존재 시 변화 없음. */
  remove: (id: string) => void;
}

/** UUID dep 없이 로컬 고유 id 생성. */
function newDdayId(): string {
  return `dday_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/** 빈 카테고리는 '기타'로 정규화. */
function normalizeCategory(category: string): string {
  return category.trim() || '기타';
}

/**
 * label·dateYmd 가 저장 가능한지 판정 + 정규화 label 반환.
 * 저장 불가(빈 label / PHI / 잘못된 날짜)면 null.
 */
function acceptInput(label: string, dateYmd: string): string | null {
  const trimmed = label.trim();
  if (!trimmed) return null; // 빈 label 거부
  if (looksLikePhi(trimmed)) return null; // PHI 거부 — 절대 저장 X
  if (!isValidYmd(dateYmd)) return null; // 잘못된 날짜 거부
  return trimmed;
}

export const useDdayEventsStore = create<DdayEventsState>()(
  persist(
    (set, get) => ({
      events: [],

      add: (label, dateYmd, category) => {
        const cleanLabel = acceptInput(label, dateYmd);
        if (cleanLabel === null) return false;
        if (get().events.length >= MAX_DDAY_EVENTS) return false;

        const event: DdayEvent = {
          id: newDdayId(),
          label: cleanLabel,
          dateYmd,
          category: normalizeCategory(category),
        };
        set((s) => ({ events: [...s.events, event] }));
        return true;
      },

      edit: (id, label, dateYmd, category) => {
        const cleanLabel = acceptInput(label, dateYmd);
        if (cleanLabel === null) return false;
        let changed = false;
        set((s) => {
          const next = s.events.map((e) => {
            if (e.id !== id) return e;
            changed = true;
            return {
              ...e,
              label: cleanLabel,
              dateYmd,
              category: normalizeCategory(category),
            };
          });
          return changed ? { events: next } : s;
        });
        return changed;
      },

      remove: (id) =>
        set((s) => {
          const next = s.events.filter((e) => e.id !== id);
          return next.length === s.events.length ? s : { events: next };
        }),
    }),
    {
      name: 'go.dday.v1',
      storage: createJSONStorage(() => AsyncStorage),
      // 메서드는 직렬화에서 자동 제외되고 rehydrate 시 초기 정의로 병합됨.
      partialize: (s) => ({ events: s.events }) as DdayEventsState,
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      // 기존 무버전 데이터(version 0)는 passthrough 로 보존(유실 0).
      version: 1,
      migrate: createMigrator<DdayEventsState>(1, {}, 'go.dday.v1'),
      onRehydrateStorage: createSafeRehydrate<DdayEventsState>('go.dday.v1'),
    },
  ),
);
