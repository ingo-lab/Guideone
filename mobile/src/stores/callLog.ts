/**
 * callLog — "당직 콜 지진계" Zustand store (idea-collider #3).
 *
 * 당직 중 받은 콜·호출을 임상의 본인이 1-tap 으로 남기는 append-only 기록.
 * 보이지 않던 당직 업무량을 패턴·근거자료로 가시화하기 위한 개인 로그.
 *
 * ⚠️ 이 store 는 @/stores/oncall (당직 *로스터* — 누가 당직인가) 와 다름.
 * 여기 기록되는 것은 "내가 받은 콜" 임. oncall.ts 는 절대 건드리지 않음.
 *
 * 디바이스 로컬. PHI 0: {id, at, optional 비-PHI ward 라벨, 고정 enum category,
 * optional severity} 만 저장. 환자 성명·주민번호·차트번호 절대 X.
 * ward 자유 입력은 @/stores/caseNotes 의 looksLikePhi 통과분만 허용(아니면 drop).
 *
 * F250: category 는 명사형 enum(CALL_CATEGORIES) 만. "사유별 집계"는 업무량
 * 정보일 뿐 임상 권고 아님. 액션 동사 없음.
 *
 * 퍼시스트 패턴은 @/stores/logbook 와 동일(createJSONStorage + AsyncStorage).
 *
 * 루프 안전: 셀렉터는 primitive(`events` 배열 참조) 또는 안정 메서드만 반환.
 * `events` 는 log/remove/clear 시점에만 새 배열 → useSyncExternalStore 안정적.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { CallEvent, CallSeverity } from '@/features/callLog/aggregate';
import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';
import { looksLikePhi } from '@/stores/caseNotes';

/** 콜 기록 상한. 초과 시 가장 오래된(앞쪽) 항목 폐기. */
export const MAX_CALL_EVENTS = 1000;

/** log() 보조 옵션 — 모두 선택. */
export interface LogCallOptions {
  /** 비-PHI 병동/구역 라벨(예: '7병동', 'ER'). looksLikePhi 통과분만 저장. */
  ward?: string;
  /** 심각도. */
  severity?: CallSeverity;
}

export interface CallLogState {
  /** append-only 콜 기록(oldest-first). cap 초과 시 앞에서 폐기. */
  events: CallEvent[];
  /**
   * 콜 1건 기록. `at` 은 호출 시점 Date.now() 로 스탬프.
   * PHI 없음 — category(enum) / (선택) 비-PHI ward / severity 만.
   * ward 가 PHI 로 의심되면(looksLikePhi) drop(미저장). cap 적용.
   */
  log: (category: string, opts?: LogCallOptions) => void;
  /** 특정 콜 1건 제거. */
  remove: (id: string) => void;
  /** 전체 기록 비우기. */
  clear: () => void;
}

/** UUID dep 없이 로컬 고유 id 생성. */
function newCallId(): string {
  return `call_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export const useCallLogStore = create<CallLogState>()(
  persist(
    (set) => ({
      events: [],

      log: (category, opts) =>
        set((s) => {
          const cat = category.trim() || '기타';
          // ward: 비-PHI 짧은 라벨만. PHI 의심 시 drop(저장 안 함).
          const wardRaw = opts?.ward?.trim();
          const ward = wardRaw && !looksLikePhi(wardRaw) ? wardRaw : undefined;
          const event: CallEvent = {
            id: newCallId(),
            at: Date.now(),
            category: cat,
            ...(ward ? { ward } : {}),
            ...(opts?.severity ? { severity: opts.severity } : {}),
          };
          const next = [...s.events, event];
          if (next.length > MAX_CALL_EVENTS) {
            // 가장 오래된(앞) 항목부터 폐기.
            next.splice(0, next.length - MAX_CALL_EVENTS);
          }
          return { events: next };
        }),

      remove: (id) => set((s) => ({ events: s.events.filter((e) => e.id !== id) })),

      clear: () => set({ events: [] }),
    }),
    {
      name: 'go.call-log.v1',
      storage: createJSONStorage(() => AsyncStorage),
      // 메서드는 직렬화에서 자동 제외되고 rehydrate 시 초기 정의로 병합됨.
      partialize: (s) => ({ events: s.events }) as CallLogState,
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      version: 1,
      migrate: createMigrator<CallLogState>(1, {}, 'go.call-log.v1'),
      onRehydrateStorage: createSafeRehydrate<CallLogState>('go.call-log.v1'),
    },
  ),
);
