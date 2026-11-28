/**
 * securityLog — Layer 3 활동 로그 (Activity Log).
 *
 * 30일 보존 + hydration 시 자동 prune.
 * 모든 entry 는 phiMask 를 통과한 후 저장.
 * 웹의 IP 는 별도 동의 토글 기본 OFF (정통법 §28-2).
 *
 * 저장: AsyncStorage (보안 민감 아님 — 마스킹된 메타데이터만 보관).
 * PHI raw value 는 절대 저장 X.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { maskPHI } from '@/features/emr-vision/phiMask';
import { createMigrator } from '@/lib/persistMigrate';

export type SecurityEventKind =
  | 'pin_set'
  | 'pin_changed'
  | 'pin_failed'
  | 'pin_verified'
  | 'biometric_enrolled'
  | 'biometric_changed'
  | 'biometric_verified'
  | 'app_locked'
  | 'app_unlocked'
  | 'screen_shield_toggled'
  | 'settings_changed'
  | 'recovery_created'
  | 'recovery_used'
  | 'export_initiated'
  // MASTER_HARDENING_PLAN E2a — AppErrorBoundary 가 잡은 렌더 오류(PHI 0, name/message 요약만)
  | 'app_error';

export interface SecurityLogEntry {
  id: string;
  kind: SecurityEventKind;
  /** ISO timestamp. */
  at: string;
  /** PHI-masked detail string. Never contains raw patient data. */
  detail?: string;
  /** IP 주소 — 동의 시에만 기록, 기본 undefined. */
  ip?: string;
}

interface SecurityLogState {
  entries: SecurityLogEntry[];
  /** 웹 IP 기록 동의 여부 (기본 false). */
  ipConsentGranted: boolean;
  addEntry: (kind: SecurityEventKind, detail?: string) => void;
  pruneOldEntries: () => void;
  clearLog: () => void;
  setIpConsent: (v: boolean) => void;
}

const RETENTION_DAYS = 30;
const MAX_ENTRIES = 500; // hard cap to limit storage size

function nowIso(): string {
  return new Date().toISOString();
}

function generateId(): string {
  // Simple 8-char random ID (not cryptographic — just for list keys)
  return Math.random().toString(36).slice(2, 10);
}

function pruneEntries(entries: SecurityLogEntry[]): SecurityLogEntry[] {
  const cutoff = Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000;
  const pruned = entries.filter((e) => new Date(e.at).getTime() >= cutoff);
  // Also enforce hard cap (keep newest)
  if (pruned.length > MAX_ENTRIES) {
    return pruned.slice(pruned.length - MAX_ENTRIES);
  }
  return pruned;
}

export const useSecurityLogStore = create<SecurityLogState>()(
  persist(
    (set, get) => ({
      entries: [],
      ipConsentGranted: false,

      addEntry: (kind, detail) => {
        // PHI mask any detail before storing
        const safeDetail = detail ? maskPHI(detail).masked : undefined;
        const entry: SecurityLogEntry = {
          id: generateId(),
          kind,
          at: nowIso(),
          detail: safeDetail,
        };
        const existing = get().entries;
        const pruned = pruneEntries([...existing, entry]);
        set({ entries: pruned });
      },

      pruneOldEntries: () => {
        const pruned = pruneEntries(get().entries);
        set({ entries: pruned });
      },

      clearLog: () => set({ entries: [] }),

      setIpConsent: (v) => set({ ipConsentGranted: v }),
    }),
    {
      name: 'go.security_log',
      storage: createJSONStorage(() => AsyncStorage),
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate 표준화.
      // 보안 store: state 필드명 절대 변경 금지 — no-op passthrough only.
      // onRehydrateStorage 는 기존 prune-on-hydration 로직 그대로 유지
      // (createSafeRehydrate 로 교체하지 않음 — 30일 보존 정책 로직 보존).
      version: 1,
      migrate: createMigrator<SecurityLogState>(1, {}, 'go.security_log'),
      // Prune on hydration
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.entries = pruneEntries(state.entries);
        }
      },
    },
  ),
);
