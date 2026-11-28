/**
 * PG01 — Paging Store
 *
 * 4-tier urgency paging system (STAT / 긴급 / 콜부탁 / FYI) with 1-tap ack.
 * Replaces KakaoTalk read receipts with structured acknowledge states.
 *
 * Storage: AsyncStorage (device-local until E2E channel exists).
 * PHI: page bodies are stored locally only. No server-side storage until E2E channel.
 *
 * 5-layer SaMD guard:
 *   1) DisclaimerGate (one-time per session in compose screen)
 *   2) PagingBanner (permanent on all paging screens)
 *   3) Code-blue modal (keyword detection blocks send)
 *   4) ToS section reference in disclaimer text
 *   5) No recommendation/action verbs in any output (F350 ESLint rule)
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type Urgency = 'stat' | 'urgent' | 'callback' | 'fyi';

/** Sort weight for inbox ordering — lower = shown first */
export const URGENCY_SORT_ORDER: Record<Urgency, number> = {
  stat: 0,
  urgent: 1,
  callback: 2,
  fyi: 3,
};

export interface PagingMessage {
  id: string;
  channelId: string;
  fromUserId: string;
  toUserId: string;
  urgency: Urgency;
  /** PHI-redacted body (round-49 patterns when available) */
  body: string;
  createdAt: number;
  acknowledgedAt?: number;
  ackState?: 'pending' | 'working' | 'declined';
  declineReason?: string;
  /** ETA in minutes — 5, 15, or 30 */
  workingEtaMin?: number;
  escalatedAt?: number;
  audit: {
    channelKind: 'workspace' | 'direct';
    samdGuardShownAt?: number;
    codeBluePromptShownAt?: number;
  };
}

export interface PagingState {
  messages: PagingMessage[];
  /** Immutable audit log — never modified after append */
  _auditLog: readonly {
    timestamp: number;
    action: 'sent' | 'acked' | 'escalated';
    messageId: string;
    actorUserId: string;
    detail?: string;
  }[];

  sendPage: (params: {
    toUserId: string;
    urgency: Urgency;
    body: string;
    fromUserId?: string;
    channelId?: string;
  }) => PagingMessage;

  acknowledge: (
    id: string,
    state: 'working' | 'pending' | 'declined',
    etaMin?: number,
    reason?: string,
  ) => void;

  /** Selector — unacknowledged pages for the given recipient */
  inboxFor: (userId: string) => PagingMessage[];

  escalate: (id: string) => void;

  /** Returns a read-only copy of the audit log */
  auditLog: () => readonly PagingState['_auditLog'][number][];

  /** Record that the SaMD disclaimer gate was shown for compose session */
  recordSamdGuardShown: (messageId: string) => void;

  /** Record that code-blue prompt was shown */
  recordCodeBluePromptShown: (messageId: string) => void;
}

// ---------------------------------------------------------------------------
// PHI redaction helper (round-49 patterns)
// ---------------------------------------------------------------------------

const PHI_PATTERNS: [RegExp, string][] = [
  // Korean RRN (주민등록번호) — 6 digits, hyphen, 7 digits
  [/\d{6}-\d{7}/g, '[RRN 삭제]'],
  // Phone numbers
  [/\b0\d{1,2}-\d{3,4}-\d{4}\b/g, '[전화번호 삭제]'],
  // Names: 2-4 Hangul characters followed by a space then another word (heuristic)
  [/[가-힣]{2,4}(?=\s*(씨|님|환자|선생|교수|의사|간호사|환))/g, '[이름 삭제]'],
  // MRN patterns: 숫자 6-8자리 단독 (heuristic — may false-positive)
  [/(?<!\d)\d{6,8}(?!\d)/g, '[번호 삭제]'],
];

function redactPHI(body: string): string {
  let redacted = body;
  for (const [pattern, replacement] of PHI_PATTERNS) {
    redacted = redacted.replace(pattern, replacement);
  }
  return redacted;
}

// ---------------------------------------------------------------------------
// UUID helper (crypto-safe on native, fallback on web)
// ---------------------------------------------------------------------------

function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback for older environments
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const usePagingStore = create<PagingState>()(
  persist(
    (set, get) => ({
      messages: [],
      _auditLog: [],

      sendPage: ({ toUserId, urgency, body, fromUserId = 'current-user', channelId }) => {
        const now = Date.now();
        const id = generateId();
        const resolvedChannelId = channelId ?? `direct:${fromUserId}:${toUserId}`;

        const message: PagingMessage = {
          id,
          channelId: resolvedChannelId,
          fromUserId,
          toUserId,
          urgency,
          body: redactPHI(body),
          createdAt: now,
          audit: {
            channelKind: 'direct',
          },
        };

        const auditEntry = {
          timestamp: now,
          action: 'sent' as const,
          messageId: id,
          actorUserId: fromUserId,
          detail: `urgency=${urgency}`,
        };

        set((s) => ({
          messages: [...s.messages, message],
          _auditLog: [...s._auditLog, auditEntry],
        }));

        return message;
      },

      acknowledge: (id, state, etaMin, reason) => {
        const now = Date.now();
        const currentUser = 'current-user';

        set((s) => {
          const idx = s.messages.findIndex((m) => m.id === id);
          if (idx === -1) return s;

          const updated = { ...s.messages[idx] };
          updated.ackState = state;
          updated.acknowledgedAt = now;
          if (state === 'working' && etaMin !== undefined) {
            updated.workingEtaMin = etaMin;
          }
          if (state === 'declined' && reason !== undefined) {
            updated.declineReason = reason;
          }

          const messages = [...s.messages];
          messages[idx] = updated;

          const auditEntry = {
            timestamp: now,
            action: 'acked' as const,
            messageId: id,
            actorUserId: currentUser,
            detail: `state=${state}${etaMin ? ` eta=${etaMin}min` : ''}${reason ? ` reason=${reason}` : ''}`,
          };

          return {
            messages,
            _auditLog: [...s._auditLog, auditEntry],
          };
        });
      },

      inboxFor: (userId) => {
        const { messages } = get();
        return messages
          .filter((m) => m.toUserId === userId && !m.ackState)
          .sort((a, b) => {
            const urgencyDiff = URGENCY_SORT_ORDER[a.urgency] - URGENCY_SORT_ORDER[b.urgency];
            if (urgencyDiff !== 0) return urgencyDiff;
            return b.createdAt - a.createdAt;
          });
      },

      escalate: (id) => {
        const now = Date.now();
        const currentUser = 'system';

        set((s) => {
          const idx = s.messages.findIndex((m) => m.id === id);
          if (idx === -1) return s;

          const updated = { ...s.messages[idx], escalatedAt: now };
          const messages = [...s.messages];
          messages[idx] = updated;

          const auditEntry = {
            timestamp: now,
            action: 'escalated' as const,
            messageId: id,
            actorUserId: currentUser,
            detail: 'manual or auto 5-min STAT/urgent escalation',
          };

          return {
            messages,
            _auditLog: [...s._auditLog, auditEntry],
          };
        });
      },

      auditLog: () => {
        // Return a frozen copy — callers cannot mutate
        return Object.freeze([...get()._auditLog]);
      },

      recordSamdGuardShown: (messageId) => {
        const now = Date.now();
        set((s) => {
          const idx = s.messages.findIndex((m) => m.id === messageId);
          if (idx === -1) return s;
          const updated = {
            ...s.messages[idx],
            audit: { ...s.messages[idx].audit, samdGuardShownAt: now },
          };
          const messages = [...s.messages];
          messages[idx] = updated;
          return { messages };
        });
      },

      recordCodeBluePromptShown: (messageId) => {
        const now = Date.now();
        set((s) => {
          const idx = s.messages.findIndex((m) => m.id === messageId);
          if (idx === -1) return s;
          const updated = {
            ...s.messages[idx],
            audit: { ...s.messages[idx].audit, codeBluePromptShownAt: now },
          };
          const messages = [...s.messages];
          messages[idx] = updated;
          return { messages };
        });
      },
    }),
    {
      name: 'go.paging',
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist messages and audit log — session state is excluded
      partialize: (s) => ({
        messages: s.messages,
        _auditLog: s._auditLog,
      }),
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      version: 1,
      migrate: createMigrator<PagingState>(1, {}, 'go.paging'),
      onRehydrateStorage: createSafeRehydrate<PagingState>('go.paging'),
    },
  ),
);
