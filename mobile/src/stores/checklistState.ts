/**
 * F230 — Checklist State Store
 *
 * Stores per-disease check states device-locally via AsyncStorage.
 * Key pattern: `checklist:${diseaseId}:${userId|guest}`
 *
 * ZERO PHI — state is only boolean flags keyed by item index.
 * No patient name / ID / DOB fields exist.
 *
 * In-memory cache key: `${diseaseId}::${userId}` (composite, user-isolated)
 * AsyncStorage key:    `checklist:${diseaseId}:${userId}`
 *
 * API:
 *   load(diseaseId, userId)                     → populates cache
 *   setCheck(diseaseId, userId, itemKey, value) → updates cache + AsyncStorage
 *   resetAll(diseaseId, userId)                 → clears cache + AsyncStorage
 *   getChecks(diseaseId, userId)                → returns CheckMap from cache
 *
 * Note: this is intentionally NOT a persist-middleware store because the
 * AsyncStorage key includes a runtime userId, which cannot be determined
 * at store creation time. We manage reads/writes manually.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** itemKey = `${categoryIndex}:${itemIndex}` */
export type CheckKey = string;

export type CheckMap = Record<CheckKey, boolean>;

interface ChecklistState {
  /** In-memory cache: composite key `diseaseId::userId` → CheckMap */
  cache: Record<string, CheckMap>;

  /** Load checks from AsyncStorage into cache */
  load: (diseaseId: string, userId: string) => Promise<void>;

  /** Set a single item check value */
  setCheck: (diseaseId: string, userId: string, key: CheckKey, value: boolean) => Promise<void>;

  /** Reset all checks for a disease + user */
  resetAll: (diseaseId: string, userId: string) => Promise<void>;

  /** Get current check map for a disease+user (from cache) */
  getChecks: (diseaseId: string, userId: string) => CheckMap;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** AsyncStorage key */
function storageKey(diseaseId: string, userId: string): string {
  return `checklist:${diseaseId}:${userId}`;
}

/** In-memory cache composite key — isolates by userId */
function cacheKey(diseaseId: string, userId: string): string {
  return `${diseaseId}::${userId}`;
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useChecklistStore = create<ChecklistState>((set, get) => ({
  cache: {},

  async load(diseaseId, userId) {
    const sKey = storageKey(diseaseId, userId);
    const cKey = cacheKey(diseaseId, userId);
    try {
      const raw = await AsyncStorage.getItem(sKey);
      const parsed: CheckMap = raw ? (JSON.parse(raw) as CheckMap) : {};
      set((s) => ({
        cache: { ...s.cache, [cKey]: parsed },
      }));
    } catch {
      // Ignore parse errors — start fresh
      set((s) => ({
        cache: { ...s.cache, [cKey]: {} },
      }));
    }
  },

  async setCheck(diseaseId, userId, checkKey, value) {
    const cKey = cacheKey(diseaseId, userId);
    const existing = get().cache[cKey] ?? {};
    const next: CheckMap = { ...existing, [checkKey]: value };
    set((s) => ({
      cache: { ...s.cache, [cKey]: next },
    }));
    const sKey = storageKey(diseaseId, userId);
    await AsyncStorage.setItem(sKey, JSON.stringify(next));
  },

  async resetAll(diseaseId, userId) {
    const cKey = cacheKey(diseaseId, userId);
    set((s) => ({
      cache: { ...s.cache, [cKey]: {} },
    }));
    const sKey = storageKey(diseaseId, userId);
    await AsyncStorage.removeItem(sKey);
  },

  getChecks(diseaseId, userId) {
    const cKey = cacheKey(diseaseId, userId);
    return get().cache[cKey] ?? {};
  },
}));
