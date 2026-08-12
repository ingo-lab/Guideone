/**
 * contentReports — Round 334 (Phase 0)
 *
 * Local-first Zustand store for UGC content reports (CM05).
 *
 * Persist key:  go.contentReports.v1
 * Storage:      expo-secure-store (iOS Keychain / Android Keystore)
 *
 * Auto-hide policy (CM05 §3.3):
 *   reason === 'phi' | 'copyright'  →  1-report immediate hide of the target thread.
 *   All other reasons               →  open report; admin action required to hide.
 *
 * fileReport returns { report, autoHide } so the caller can surface a notice.
 * When autoHide && targetType === 'thread', this store calls
 * useCommunityThreadsStore.getState().hideThread() directly.
 */

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { secureStorage } from '@/lib/secureStorage';
import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';
import type { ContentReport, ReportReason } from '@/features/communityHospital/types';
import { useCommunityThreadsStore } from '@/stores/communityThreads';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const STORE_VERSION = 1;
const PERSIST_KEY = 'go.contentReports.v1';

/** Reasons that trigger immediate auto-hide of the reported content. */
const AUTO_HIDE_REASONS: ReadonlySet<ReportReason> = new Set<ReportReason>([
  'phi',
  'copyright',
]);

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export interface FileReportInput {
  targetType: ContentReport['targetType'];
  targetId: string;
  reason: ReportReason;
  reporterUserId: string;
  note?: string;
}

export interface FileReportResult {
  report: ContentReport;
  /** true when the target was immediately hidden due to reason. */
  autoHide: boolean;
}

export interface ContentReportsState {
  reports: ContentReport[];
  /**
   * File a content report.
   * Returns { report, autoHide }.
   * If autoHide && targetType === 'thread', the target thread is hidden
   * via useCommunityThreadsStore.getState().hideThread().
   */
  fileReport: (input: FileReportInput) => FileReportResult;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function newReportId(): string {
  return `rep_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useContentReportsStore = create<ContentReportsState>()(
  persist(
    (set) => ({
      reports: [],

      fileReport: (input) => {
        const report: ContentReport = {
          id: newReportId(),
          targetType: input.targetType,
          targetId: input.targetId,
          reporterUserId: input.reporterUserId,
          note: input.note ?? null,
          reason: input.reason,
          status: 'open',
          createdAt: nowIso(),
        };

        set((s) => ({ reports: [...s.reports, report] }));

        const autoHide = AUTO_HIDE_REASONS.has(input.reason);

        if (autoHide && input.targetType === 'thread') {
          useCommunityThreadsStore
            .getState()
            .hideThread(input.targetId, `auto_hide:${input.reason}`);
        }

        return { report, autoHide };
      },
    }),
    {
      name: PERSIST_KEY,
      storage: createJSONStorage(() => secureStorage),
      version: STORE_VERSION,
      migrate: createMigrator<ContentReportsState>(STORE_VERSION, {}, PERSIST_KEY),
      onRehydrateStorage: createSafeRehydrate<ContentReportsState>(PERSIST_KEY),
    },
  ),
);
