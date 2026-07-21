/**
 * HO04 — Patient Handoff Receive store.
 *
 * Manages the inbox of received transfer packets (전원 + 타과 이전).
 * Device-local persistence (AsyncStorage) — server PHI count = 0.
 *
 * Lifecycle:
 *   addPacket() — packet arrives (status='new')
 *   markReviewing(id) — user opens detail
 *   markAwaitingResponse(id) — user starts response
 *   markCompleted(id) — user closes
 *   ackStaleness() — runs on app focus, marks 24h+ as 'stale', 48h+ as 'expired'
 *   purgeExpired() — 30-day retention rule (PIPA-aligned)
 *
 * Future round (HO03 24h-encrypted packet):
 *   transport layer will hand off ReceivedPacket objects to addPacket().
 *   For Phase 0, addPacket() can also be called by the demo seed
 *   (mock packets to exercise the UI without HO03 plumbing).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { matchToGuidelines } from '@/features/handoff/receive/symptomMatcher';
import type { PacketStatus, ReceivedPacket } from '@/features/handoff/receive/types';
import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

// ---------------------------------------------------------------------------
// Stale / expired thresholds (PIPA + clinical practice)
// ---------------------------------------------------------------------------
const STALE_AFTER_MS = 24 * 60 * 60 * 1000; // 24h → 'stale'
const EXPIRED_AFTER_MS = 48 * 60 * 60 * 1000; // 48h → 'expired'
const PURGE_AFTER_MS = 30 * 24 * 60 * 60 * 1000; // 30d → auto-delete

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

interface HandoffReceivedState {
  packets: Record<string, ReceivedPacket>;

  /** Add a new packet. If id collides, overwrite (idempotent for HO03 retries). */
  addPacket: (packet: Omit<ReceivedPacket, 'matches' | 'matchesComputedAt'>) => void;

  /** Mark a packet as opened for review. Idempotent. */
  markReviewing: (id: string) => void;

  /** Mark response draft started. */
  markAwaitingResponse: (id: string) => void;

  /** Mark closed. */
  markCompleted: (id: string) => void;

  /**
   * Recompute symptom→guideline matches for a packet.
   * Called automatically by addPacket() and on demand from detail view.
   */
  refreshMatches: (id: string) => void;

  /**
   * Update status for stale/expired packets based on age.
   * Call on app focus/mount.
   */
  ackStaleness: () => void;

  /** Permanently delete packets older than 30 days. */
  purgeExpired: () => void;

  /** Selectors. */
  list: () => ReceivedPacket[];
  count: () => { total: number; new_: number; needsAttention: number };
  byStatus: (status: PacketStatus) => ReceivedPacket[];
}

export const useHandoffReceivedStore = create<HandoffReceivedState>()(
  persist(
    (set, get) => ({
      packets: {},

      addPacket: (packet) => {
        const matches = matchToGuidelines({
          reason: packet.reason,
          briefStatus: packet.briefStatus,
          complaintTags: packet.complaintTags,
        });
        const full: ReceivedPacket = {
          ...packet,
          matches,
          matchesComputedAt: Date.now(),
        };
        set((s) => ({
          packets: { ...s.packets, [packet.id]: full },
        }));
      },

      markReviewing: (id) => {
        const p = get().packets[id];
        if (!p) return;
        if (p.status !== 'new' && p.status !== 'stale') return;
        const now = Date.now();
        set((s) => ({
          packets: {
            ...s.packets,
            [id]: {
              ...p,
              status: 'reviewing',
              firstOpenedAt: p.firstOpenedAt || now,
            },
          },
        }));
      },

      markAwaitingResponse: (id) => {
        const p = get().packets[id];
        if (!p) return;
        set((s) => ({
          packets: {
            ...s.packets,
            [id]: { ...p, status: 'awaiting_response' },
          },
        }));
      },

      markCompleted: (id) => {
        const p = get().packets[id];
        if (!p) return;
        set((s) => ({
          packets: {
            ...s.packets,
            [id]: {
              ...p,
              status: 'completed',
              completedAt: Date.now(),
            },
          },
        }));
      },

      refreshMatches: (id) => {
        const p = get().packets[id];
        if (!p) return;
        const matches = matchToGuidelines({
          reason: p.reason,
          briefStatus: p.briefStatus,
          complaintTags: p.complaintTags,
        });
        set((s) => ({
          packets: {
            ...s.packets,
            [id]: { ...p, matches, matchesComputedAt: Date.now() },
          },
        }));
      },

      ackStaleness: () => {
        const now = Date.now();
        const next: Record<string, ReceivedPacket> = {};
        let changed = false;
        for (const [id, p] of Object.entries(get().packets)) {
          // Skip already-final states
          if (p.status === 'completed' || p.status === 'expired') {
            next[id] = p;
            continue;
          }
          const age = now - p.receivedAt;
          let nextStatus: PacketStatus = p.status;
          if (age >= EXPIRED_AFTER_MS) nextStatus = 'expired';
          else if (age >= STALE_AFTER_MS && p.status === 'new') nextStatus = 'stale';
          if (nextStatus !== p.status) {
            next[id] = { ...p, status: nextStatus };
            changed = true;
          } else {
            next[id] = p;
          }
        }
        if (changed) set({ packets: next });
      },

      purgeExpired: () => {
        const now = Date.now();
        const next: Record<string, ReceivedPacket> = {};
        let removed = 0;
        for (const [id, p] of Object.entries(get().packets)) {
          if (now - p.receivedAt >= PURGE_AFTER_MS) {
            removed++;
            continue;
          }
          next[id] = p;
        }
        if (removed > 0) set({ packets: next });
      },

      list: () => {
        const all = Object.values(get().packets);
        // Sort: status priority then by received time (newest first)
        const STATUS_RANK: Record<PacketStatus, number> = {
          new: 1,
          stale: 2,
          reviewing: 3,
          awaiting_response: 4,
          completed: 5,
          expired: 6,
        };
        return all.sort((a, b) => {
          const sd = STATUS_RANK[a.status] - STATUS_RANK[b.status];
          if (sd !== 0) return sd;
          return b.receivedAt - a.receivedAt;
        });
      },

      count: () => {
        const all = Object.values(get().packets);
        let new_ = 0;
        let needsAttention = 0;
        for (const p of all) {
          if (p.status === 'new') new_++;
          if (p.status === 'new' || p.status === 'stale' || p.status === 'awaiting_response') {
            needsAttention++;
          }
        }
        return { total: all.length, new_, needsAttention };
      },

      byStatus: (status) => Object.values(get().packets).filter((p) => p.status === status),
    }),
    {
      name: 'go.handoffReceived.v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: createMigrator<HandoffReceivedState>(1, {}, 'go.handoffReceived.v1'),
      onRehydrateStorage: createSafeRehydrate<HandoffReceivedState>(
        'go.handoffReceived.v1',
      ),
    },
  ),
);

// ---------------------------------------------------------------------------
// Demo seed (Phase 0 — exercise UI without HO03 transport)
// ---------------------------------------------------------------------------

/**
 * Idempotent demo seed: 3 sample packets (1 new, 1 reviewing, 1 stale)
 * across both transfer kinds. Skipped if any packets already exist.
 */
export function seedHandoffReceivedIfEmpty(): void {
  const state = useHandoffReceivedStore.getState();
  if (state.list().length > 0) return;

  const now = Date.now();
  const HOUR = 60 * 60 * 1000;

  const seedPackets: Array<Omit<ReceivedPacket, 'matches' | 'matchesComputedAt'>> = [
    // STEMI 응급 전원 (within 1h — fresh)
    {
      id: 'demo-stemi-001',
      receivedAt: now - 0.5 * HOUR,
      createdAt: now - 0.7 * HOUR,
      kind: 'inter_hospital',
      urgency: 'stat',
      patient: {
        nameMasked: '홍ㄱㄷ',
        birthMasked: '1962-**-**',
        sex: 'M',
        addressMasked: '서울 강남',
      },
      sender: {
        doctorNameKoMasked: '김ㅇㅇ 전공의',
        facility: '강남세브란스병원 응급의학과',
        contactPhone: '010-XXXX-1234',
        licenseTier: 'physician',
      },
      receiving: {
        name: '서울아산병원',
        department: '심혈관내과',
        receivingDoctorNameMasked: '본인',
      },
      reason:
        '62세 남성, 흉통 발생 30분 후 응급실 내원. 심전도 V2-V4 ST 상승 4mm. 트로포닌 양성. STEMI 의증, 응급 PCI 필요하여 전원 의뢰합니다.',
      briefStatus:
        'BP 130/80 HR 92 SpO2 97% 의식 명료. Aspirin 300mg 투약 완료. ECG 첨부 (12-lead). 트로포닌-I 1.8 ng/mL.',
      complaintTags: ['흉통', '심근경색', 'STEMI', '응급'],
      attachmentRefs: ['ECG_12lead_anonymized.jpg', 'troponin_lab.pdf'],
      status: 'new',
      firstOpenedAt: 0,
      completedAt: 0,
    },
    // CKD 외래 타과 이전 (3h ago — needs review)
    {
      id: 'demo-ckd-002',
      receivedAt: now - 3 * HOUR,
      createdAt: now - 3.5 * HOUR,
      kind: 'inter_department',
      urgency: 'urgent',
      patient: {
        nameMasked: '이ㅁㅅ',
        birthMasked: '1958-**-**',
        sex: 'F',
      },
      sender: {
        doctorNameKoMasked: '박ㅇㅇ 전문의',
        facility: '내분비내과 외래',
        licenseTier: 'physician',
      },
      receiving: {
        name: '신장내과',
        department: '신장내과 외래',
      },
      reason:
        '67세 여성, 당뇨병성 신증 진행. eGFR 32 mL/min/1.73m² 로 감소. 단백뇨 (UPCR 2.1 g/g). 신장내과 협진 의뢰.',
      briefStatus:
        'BP 142/85 (가정 측정 평균). HbA1c 7.6%. Cr 1.9 (이전 1.4). 부종 ankle 1+. 약물: metformin 1000mg, telmisartan 80mg, dapagliflozin 10mg.',
      complaintTags: ['만성신장병', '당뇨병', '단백뇨', 'CKD', 'DM'],
      attachmentRefs: ['lab_history_3y.pdf', 'urine_pcr.pdf'],
      status: 'new',
      firstOpenedAt: 0,
      completedAt: 0,
    },
    // 폐렴 입원 환자 (12h ago — stale risk)
    {
      id: 'demo-pneumonia-003',
      receivedAt: now - 12 * HOUR,
      createdAt: now - 12.5 * HOUR,
      kind: 'inter_department',
      urgency: 'callback',
      patient: {
        nameMasked: '최ㅈㅎ',
        birthMasked: '1971-**-**',
        sex: 'M',
      },
      sender: {
        doctorNameKoMasked: '정ㅇㅇ 전공의',
        facility: '내과 병동 5W',
        licenseTier: 'physician',
      },
      receiving: {
        name: '호흡기내과',
        department: '호흡기내과 병동',
      },
      reason:
        '54세 남성, COPD 기저, 발열 38.5°C 와 객담 증가로 입원. CXR 우하엽 침윤. CURB-65 2점. 항생제 시작 36시간 후에도 발열 지속. 호흡기내과 협진 의뢰.',
      briefStatus:
        'BP 110/65 HR 105 RR 24 Temp 38.7°C SpO2 91% (RA). WBC 13.2, CRP 184. ABGA pH 7.36 PaCO2 48 PaO2 62. 현재 ceftriaxone 2g IV q24h + azithromycin 500mg IV q24h.',
      complaintTags: ['폐렴', 'COPD', '발열', '호흡곤란'],
      attachmentRefs: ['CXR_admission.jpg', 'ABGA_serial.pdf'],
      status: 'new',
      firstOpenedAt: 0,
      completedAt: 0,
    },
  ];

  for (const p of seedPackets) {
    state.addPacket(p);
  }
}
