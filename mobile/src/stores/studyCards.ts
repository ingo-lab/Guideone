/**
 * R168 Track A — Study Cards Store (rewrite)
 *
 * 회진 종료 시 환자 카드 → 학습 카드 자동 추출.
 * 개인 학습 덱(personal study deck) — 진단·검사·결정 timeline + 분과 표준 reference.
 *
 * Persistence: secureStorage (expo-secure-store on native, IDB-AES on web), version 1.
 *
 * F250 guard: title/summary 에 액션 동사(처방·투여·권고·시행·진단) 포함 시 자동 redact.
 * PIPA: alias 기반 patient data 만 — 실명/MRN/RRN 없음.
 *
 * Backward-compat exports retained:
 *   - newStudyCardId() — still exported
 *   - studyCardKindLabel() — still exported
 *
 * Phase 1 (R168b/R168c 예정):
 *   - SR 통합 (lastReviewedAt / reviewCount → FSRS grading)
 *   - Cloud sync (Supabase)
 */

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';
import { secureStorage } from '@/lib/secureStorage';
import {
  applyReview,
  initialSrState,
  isDueToday,
  sortByDue,
  type ReviewRating,
  type SrState,
} from '@/lib/srAlgorithm';
import type { RoundsPatient, RoundsSession } from '@/features/rounds/types';

export type { ReviewRating, SrState };

// ---------------------------------------------------------------------------
// F250 — action verb redaction
// ---------------------------------------------------------------------------

/**
 * F250 banned action verbs — SaMD avoidance.
 * These verbs imply clinical decision-making; GuideOne outputs information only.
 */
const BANNED_ACTION_VERBS: readonly string[] = [
  '처방',
  '투여',
  '권고',
  '시행',
  '진단',
  '수술',
  '치료',
  '복용',
  '주입',
  '절제',
];

/**
 * Redact F250-banned action verbs from a string.
 * Each occurrence is replaced with '[정보]' (information noun-form placeholder).
 */
function redactActionVerbs(text: string): string {
  let out = text;
  for (const verb of BANNED_ACTION_VERBS) {
    out = out.replaceAll(verb, '[정보]');
  }
  return out;
}

/**
 * Returns true if text contains any F250-banned action verb.
 * Used in tests to verify compliance.
 */
export function hasActionVerb(text: string): boolean {
  return BANNED_ACTION_VERBS.some((verb) => text.includes(verb));
}

// ---------------------------------------------------------------------------
// Key decision extraction
// ---------------------------------------------------------------------------

/**
 * Clinical anchor keywords to scan note content.
 * Noun/abbreviation form only — F250 safe.
 * Source: common Korean residency clinical abbreviations.
 */
const KEY_DECISION_KEYWORDS: readonly string[] = [
  'DAPT', 'ECMO', 'echo', 'CT', 'MRI', 'PCI', 'CABG',
  'BNP', 'Troponin', 'Hb', 'Cr', 'INR', 'PT', 'aPTT',
  'NPO', 'DNR', 'ICU', 'ERCP', 'EGD', 'HD',
  'FFP', 'PLT', 'pRBC',
  'Lasix', 'Vancomycin', 'Meropenem', 'Ceftriaxone',
  '항응고', '항혈전', '스텐트', '판막', '삽관',
  '흉수', '복수', '투석', '이뇨',
];

/**
 * Scan patient notes for clinical keyword mentions.
 * Returns unique keywords found (preserving original casing from keyword list).
 */
function extractKeyDecisions(notes: RoundsPatient['notes']): string[] {
  const found = new Set<string>();
  const allContent = notes.map((n) => n.content).join('\n').toLowerCase();

  for (const kw of KEY_DECISION_KEYWORDS) {
    if (allContent.includes(kw.toLowerCase())) {
      found.add(kw);
    }
  }

  return Array.from(found);
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** Discriminated union for the kind of study card. */
export type StudyCardKind =
  | 'rounds-case'
  | 'guideline-change'
  | 'score'
  | 'drug';

/** Source entity kind from which the card was extracted. */
export type StudyCardSourceKind =
  | 'rounds-patient'
  | 'guideline'
  | 'score'
  | 'drug';

export interface StudyCardReference {
  /** 사람이 읽을 수 있는 레이블 */
  label: string;
  /** Deep-link URL — 학회 사이트 / 가이드라인 링크 (content 없음) */
  url: string;
}

export interface StudyCard {
  id: string;
  /** 카드 종류 — 회진 case / 가이드 변경 / 점수 / 약물 */
  kind: StudyCardKind;
  /** 카드 제목 — 명사형, F250-safe */
  title: string;
  /** 1-2 문장 요약 — 명사형, F250-safe */
  summary: string;
  /** Source entity kind */
  sourceKind: StudyCardSourceKind;
  /** Source entity ID */
  sourceId: string;
  /** 분과 코드 (optional) */
  specialty?: string;
  /** 진단명 (optional) */
  diagnosis?: string;
  /** 핵심 결정 앵커 키워드 (optional) */
  keyDecisions?: string[];
  /** 분과 표준 reference deep link (optional) */
  references?: StudyCardReference[];
  /** ISO datetime */
  createdAt: string;
  /**
   * FSRS-4.5 spaced-repetition state.
   * Set on creation; updated by markReviewed().
   * Optional for backward-compat with cards created before R169.
   */
  srState?: SrState;
  /** @deprecated R168 legacy field — use srState.lastReviewedAt instead */
  lastReviewedAt?: string;
  /** @deprecated R168 legacy field — use srState.reviewCount instead */
  reviewCount?: number;
}

// ---------------------------------------------------------------------------
// Store interface
// ---------------------------------------------------------------------------

interface StudyCardsState {
  byId: Record<string, StudyCard>;

  /**
   * 회진 환자 → 학습 카드 자동 생성.
   * 회진 종료 시 자동 호출 (rounds/end.tsx).
   * Returns the generated card id.
   */
  createFromRoundsPatient: (patient: RoundsPatient, session: RoundsSession) => string;

  /**
   * Generic 카드 생성 (guideline-change / score / drug 등).
   * F250 redaction applied to title + summary.
   * Returns the generated card id.
   */
  create: (card: Omit<StudyCard, 'id' | 'createdAt'>) => string;

  /** 카드 삭제 */
  remove: (id: string) => void;

  /** 전체 카드 목록 (생성 역순) */
  list: () => StudyCard[];

  /** kind 별 필터 (생성 역순) */
  filterByKind: (kind: StudyCardKind) => StudyCard[];

  /**
   * FSRS 복습 결과 적용.
   * applyReview() 호출 → 새 srState 저장 → lastReviewedAt 동기화.
   */
  markReviewed: (cardId: string, rating: ReviewRating) => void;

  /**
   * 오늘 복습 대상 카드 목록 (nextReviewAt <= 오늘 끝).
   * sortByDue 순서: 오늘 due 먼저, 가장 오래된 순.
   */
  getDueCards: (now?: Date) => StudyCard[];

  /** 오늘 복습 대상 카드 수. */
  getDueCount: (now?: Date) => number;
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/** Quick-id generator (no UUID dep) */
export function newStudyCardId(): string {
  return `sc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Build a PHI-safe, F250-safe title from RoundsPatient fields.
 *
 * Format: "<alias> [displayStatus] [diagnosis]"
 * - alias = 침대번호 + 초성 + hashtag — PHI zero.
 * - displayStatus omitted when absent.
 * - Action verbs redacted.
 */
function buildPatientTitle(patient: RoundsPatient): string {
  const parts: string[] = [patient.alias];
  if (patient.displayStatus) parts.push(patient.displayStatus);
  if (patient.diagnosis) parts.push(patient.diagnosis);
  return redactActionVerbs(parts.join(' ').trim());
}

/**
 * Build a PHI-safe, F250-safe summary.
 *
 * Includes:
 *   - diagnosis label
 *   - key vitals (BP / HR / SpO2) if present
 *   - first note snippet (≤60 chars)
 *
 * Falls back to alias when everything else is absent.
 */
function buildPatientSummary(patient: RoundsPatient): string {
  const parts: string[] = [];

  if (patient.diagnosis) {
    parts.push(`진단: ${patient.diagnosis}`);
  }

  if (patient.vitals) {
    const v = patient.vitals;
    const vitalParts: string[] = [];
    if (v.bp) vitalParts.push(`BP ${v.bp}`);
    if (v.hr !== undefined) vitalParts.push(`HR ${v.hr}`);
    if (v.spo2 !== undefined) vitalParts.push(`SpO2 ${v.spo2}%`);
    if (vitalParts.length > 0) parts.push(vitalParts.join(', '));
  }

  const firstNote = patient.notes[0];
  if (firstNote) {
    const snippet = firstNote.content.slice(0, 60).trim();
    if (snippet) parts.push(snippet);
  }

  const raw = parts.join(' · ').trim() || patient.alias;
  return redactActionVerbs(raw);
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useStudyCardsStore = create<StudyCardsState>()(
  persist(
    (set, get) => ({
      byId: {},

      createFromRoundsPatient: (patient, session) => {
        const id = newStudyCardId();

        const title = buildPatientTitle(patient);
        const summary = buildPatientSummary(patient);
        const keyDecisions = extractKeyDecisions(patient.notes);

        // Deduplicate references by URL (deep links only — no guideline content)
        const seenUrls = new Set<string>();
        const references: StudyCardReference[] = patient.guidelineLookups
          .filter((l) => {
            if (seenUrls.has(l.url)) return false;
            seenUrls.add(l.url);
            return true;
          })
          .map((l) => ({ label: l.guidelineNameKo, url: l.url }));

        const card: StudyCard = {
          id,
          kind: 'rounds-case',
          title,
          summary,
          sourceKind: 'rounds-patient',
          sourceId: patient.id,
          specialty: patient.department ?? session.departmentCode ?? undefined,
          diagnosis: patient.diagnosis || undefined,
          keyDecisions: keyDecisions.length > 0 ? keyDecisions : undefined,
          references: references.length > 0 ? references : undefined,
          createdAt: new Date().toISOString(),
          srState: initialSrState(),
        };

        set((s) => ({ byId: { ...s.byId, [id]: card } }));
        return id;
      },

      create: (cardData) => {
        const id = newStudyCardId();

        const card: StudyCard = {
          ...cardData,
          id,
          title: redactActionVerbs(cardData.title),
          summary: redactActionVerbs(cardData.summary),
          createdAt: new Date().toISOString(),
          srState: cardData.srState ?? initialSrState(),
        };

        set((s) => ({ byId: { ...s.byId, [id]: card } }));
        return id;
      },

      remove: (id) => {
        set((s) => {
          const next = { ...s.byId };
          delete next[id];
          return { byId: next };
        });
      },

      list: () =>
        Object.values(get().byId).sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        ),

      filterByKind: (kind) =>
        Object.values(get().byId)
          .filter((c) => c.kind === kind)
          .sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          ),

      markReviewed: (cardId, rating) => {
        const card = get().byId[cardId];
        if (!card) return;

        const currentSr = card.srState ?? initialSrState();
        const newSr = applyReview(currentSr, rating);

        set((s) => ({
          byId: {
            ...s.byId,
            [cardId]: {
              ...card,
              srState: newSr,
              // Keep legacy field in sync for backward-compat display
              lastReviewedAt: newSr.lastReviewedAt,
              reviewCount: newSr.reviewCount,
            },
          },
        }));
      },

      getDueCards: (now) => {
        const cards = Object.values(get().byId);
        const due = cards.filter((c) => isDueToday(c.srState ?? initialSrState(), now));
        return sortByDue(due) as StudyCard[];
      },

      getDueCount: (now) => {
        return Object.values(get().byId).filter(
          (c) => isDueToday(c.srState ?? initialSrState(), now),
        ).length;
      },
    }),
    {
      name: 'go.study.cards',
      storage: createJSONStorage(() => secureStorage),
      version: 1,
      migrate: createMigrator<StudyCardsState>(1, {}, 'go.study.cards'),
      onRehydrateStorage: createSafeRehydrate<StudyCardsState>('go.study.cards'),
    },
  ),
);

// ---------------------------------------------------------------------------
// Utility exports (backward-compat + UI helpers)
// ---------------------------------------------------------------------------

/** 학습 카드 kind 별 표시 레이블 (F250: 명사형) */
export function studyCardKindLabel(kind: StudyCardKind): string {
  switch (kind) {
    case 'rounds-case':
      return '회진 케이스';
    case 'guideline-change':
      return '가이드라인 변경';
    case 'score':
      return '임상 점수';
    case 'drug':
      return '약물 정보';
  }
}
