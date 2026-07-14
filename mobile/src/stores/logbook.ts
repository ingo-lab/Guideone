/**
 * logbook — "자동 수련 로그북" Zustand store (Round 215).
 *
 * 전공의·실습생의 손으로 쓰던 수련 logbook 마찰을 0 으로. 사용자가 도구
 * (점수·계산기·용량 참고)를 "열" 때마다 기존 tool-open 이벤트에 piggyback 해
 * append-only 로 자동 기록. 별도 "기록" 버튼·수동 입력 없음(passive).
 *
 * 디바이스 로컬. PHI 0: {toolCode, category, optional 비-PHI dxTag, at} 만 저장.
 * 환자 식별자·계산 입력/결과·가이드라인 본문 절대 저장 X.
 *
 * F250: "내 활동"·"분과별 집계"는 사용량 정보(명사형)일 뿐 임상 권고 아님.
 *
 * 퍼시스트 패턴은 @/stores/recentCalcs 와 동일(createJSONStorage + AsyncStorage).
 *
 * 루프 안전: 셀렉터는 primitive(`entries` 배열 참조) 또는 안정 메서드만 반환.
 * `entries` 는 record/clear 시점에만 새 배열 → useSyncExternalStore 안정적.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { LogbookEntry } from '@/features/logbook/aggregate';
import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';
import { looksLikePhi } from '@/stores/caseNotes';

/** 로그북 상한. 초과 시 가장 오래된(앞쪽) 항목 폐기. */
export const MAX_LOGBOOK_ENTRIES = 2000;

export interface LogbookState {
  /** append-only 기록(oldest-first). cap 초과 시 앞에서 폐기. */
  entries: LogbookEntry[];
  /**
   * 도구 열림 1건 기록. PHI 없음 — code / category / (선택) 비-PHI dxTag 만.
   * cap 적용.
   */
  record: (toolCode: string, category: string, dxTag?: string) => void;
  /** 전체 기록 비우기. */
  clear: () => void;
}

export const useLogbookStore = create<LogbookState>()(
  persist(
    (set) => ({
      entries: [],

      record: (toolCode, category, dxTag) =>
        set((s) => {
          const code = toolCode.trim();
          if (!code) return s;
          const cat = category.trim() || '기타';
          const rawTag = dxTag?.trim();
          // R254 보안 하드닝(defense-in-depth): dxTag 는 비-PHI 진단 라벨만 허용.
          // PHI 유사 입력이면 태그만 폐기(도구 열림 기록 자체는 유지). callLog.ward 와 동일 패턴.
          const tag = rawTag && !looksLikePhi(rawTag) ? rawTag : undefined;
          const entry: LogbookEntry = {
            toolCode: code,
            category: cat,
            at: Date.now(),
            ...(tag ? { dxTag: tag } : {}),
          };
          const next = [...s.entries, entry];
          if (next.length > MAX_LOGBOOK_ENTRIES) {
            // 가장 오래된(앞) 항목부터 폐기.
            next.splice(0, next.length - MAX_LOGBOOK_ENTRIES);
          }
          return { entries: next };
        }),

      clear: () => set({ entries: [] }),
    }),
    {
      name: 'go.logbook.v1',
      storage: createJSONStorage(() => AsyncStorage),
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      // 기존 무버전 데이터(version 0)는 passthrough 로 보존(유실 0). 이후 스키마
      // 변경 시 migrations 맵에 스텝을 추가하면 순차 적용된다.
      version: 1,
      migrate: createMigrator<LogbookState>(1, {}, 'go.logbook.v1'),
      onRehydrateStorage: createSafeRehydrate<LogbookState>('go.logbook.v1'),
      // 메서드는 직렬화에서 자동 제외되고 rehydrate 시 초기 정의로 병합됨.
      partialize: (s) => ({ entries: s.entries }) as LogbookState,
    },
  ),
);
