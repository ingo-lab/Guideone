/**
 * PG02 — On-Call Schedule Store
 *
 * Manages per-department on-call schedules. Replaces Excel rosters / KakaoTalk
 * pin messages. Device-local storage only (no PHI leaves device).
 *
 * Data model: OncallEntry per shift per date per department.
 * Import: paste Korean Excel/CSV format → parseCSV() → batch add.
 *
 * SaMD guard: store contains no recommendation verbs. Phone numbers
 * stored device-only. No patient data stored here.
 *
 * Persistence: AsyncStorage (matches paging / hospitalConfig pattern).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { DepartmentCode } from '@/data/departmentPresets';
import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type Shift = 'day' | 'night' | 'overnight';

export interface OncallEntry {
  id: string;
  /** Matches hospitalConfig HospitalCode — 'amc', 'snuh', etc. */
  hospitalCode: string;
  department: DepartmentCode;
  shift: Shift;
  /** YYYY-MM-DD */
  date: string;
  /** Anonymized OK — e.g. "김OO 교수" */
  doctorName: string;
  /** Optional phone — device-only, never synced */
  doctorPhone?: string;
  /** For in-app paging via PG01 */
  doctorPagingUserId?: string;
  /** Free-text notes — e.g. "응급실 전담" */
  notes?: string;
}

// ---------------------------------------------------------------------------
// CSV parse result
// ---------------------------------------------------------------------------

export interface CSVParseResult {
  entries: OncallEntry[];
  errors: { line: number; raw: string; reason: string }[];
}

// ---------------------------------------------------------------------------
// Shift hour ranges (for current() resolver)
// day:       06:00–17:59  (hour 6–17)
// night:     18:00–21:59  (hour 18–21)
// overnight: 22:00–05:59  (hour 22–23, 0–5)
// ---------------------------------------------------------------------------

const SHIFT_HOURS: Record<Shift, (h: number) => boolean> = {
  day: (h) => h >= 6 && h <= 17,
  night: (h) => h >= 18 && h <= 21,
  overnight: (h) => h >= 22 || h <= 5,
};

// ---------------------------------------------------------------------------
// UUID helper (matches paging.ts pattern)
// ---------------------------------------------------------------------------

function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

// ---------------------------------------------------------------------------
// Date helpers
// ---------------------------------------------------------------------------

/** Returns today's date string in YYYY-MM-DD (local time) */
export function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Returns date string for N days from today */
function dateOffsetStr(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// ---------------------------------------------------------------------------
// Korean department name → DepartmentCode map (for CSV import)
// ---------------------------------------------------------------------------

const KO_DEPT_MAP: Record<string, DepartmentCode> = {
  응급의학과: 'er',
  응급: 'er',
  EM: 'er',
  내과: 'im',
  IM: 'im',
  외과: 'sx',
  SX: 'sx',
  소아과: 'peds',
  소아청소년과: 'peds',
  PEDS: 'peds',
  마취과: 'anesth',
  마취통증의학과: 'anesth',
  ANESTH: 'anesth',
  정신과: 'psych',
  정신건강의학과: 'psych',
  PSYCH: 'psych',
  가정의학과: 'fm',
  FM: 'fm',
  인턴: 'intern',
  INTERN: 'intern',
};

const KO_SHIFT_MAP: Record<string, Shift> = {
  day: 'day',
  주간: 'day',
  day당직: 'day',
  night: 'night',
  야간: 'night',
  night당직: 'night',
  overnight: 'overnight',
  '24시간': 'overnight',
  '24h': 'overnight',
  전일: 'overnight',
};

// ---------------------------------------------------------------------------
// CSV parser
// ---------------------------------------------------------------------------

/**
 * Parses Korean Excel-paste CSV format:
 *   날짜,분과,Shift,당직,연락처[,pagingUserId][,notes]
 *
 * First row may be a header (detected by non-date first cell).
 * Invalid rows are collected in errors; valid rows are returned in entries.
 * hospitalCode defaults to 'default' — callers may override.
 */
export function parseCSV(
  csvText: string,
  hospitalCode = 'default',
): CSVParseResult {
  const result: CSVParseResult = { entries: [], errors: [] };
  const lines = csvText
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  for (let i = 0; i < lines.length; i++) {
    const lineNum = i + 1;
    const raw = lines[i];

    // Skip header row (first cell is not a date pattern)
    if (i === 0 && !/^\d{4}-\d{2}-\d{2}/.test(raw.split(',')[0].trim())) {
      continue;
    }

    const cols = raw.split(',').map((c) => c.trim());
    if (cols.length < 4) {
      result.errors.push({ line: lineNum, raw, reason: '컬럼 부족 (최소 4개: 날짜,분과,Shift,당직)' });
      continue;
    }

    const [dateRaw, deptRaw, shiftRaw, doctorRaw, phoneRaw, pagingRaw, notesRaw] = cols;

    // Validate date
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateRaw)) {
      result.errors.push({ line: lineNum, raw, reason: `날짜 형식 오류: "${dateRaw}" (YYYY-MM-DD 필요)` });
      continue;
    }

    // Resolve department
    const dept = KO_DEPT_MAP[deptRaw] ?? (deptRaw as DepartmentCode);
    const validDepts: DepartmentCode[] = ['er', 'im', 'sx', 'peds', 'anesth', 'psych', 'fm', 'intern', 'student'];
    if (!validDepts.includes(dept)) {
      result.errors.push({ line: lineNum, raw, reason: `알 수 없는 분과: "${deptRaw}"` });
      continue;
    }

    // Resolve shift
    const shift = KO_SHIFT_MAP[shiftRaw.toLowerCase()] ?? KO_SHIFT_MAP[shiftRaw];
    if (!shift) {
      result.errors.push({ line: lineNum, raw, reason: `알 수 없는 Shift: "${shiftRaw}" (day/night/overnight/주간/야간/24시간)` });
      continue;
    }

    if (!doctorRaw) {
      result.errors.push({ line: lineNum, raw, reason: '당직 의사명이 비어있음' });
      continue;
    }

    const entry: OncallEntry = {
      id: generateId(),
      hospitalCode,
      department: dept,
      shift,
      date: dateRaw,
      doctorName: doctorRaw,
    };

    if (phoneRaw) entry.doctorPhone = phoneRaw;
    if (pagingRaw) entry.doctorPagingUserId = pagingRaw;
    if (notesRaw) entry.notes = notesRaw;

    result.entries.push(entry);
  }

  return result;
}

// ---------------------------------------------------------------------------
// Store state & actions
// ---------------------------------------------------------------------------

interface OncallState {
  entries: OncallEntry[];

  /** Parse and batch-add from CSV text. Returns parse result (entries + errors). */
  importFromCSV: (csvText: string, hospitalCode?: string) => CSVParseResult;

  /** Add a single entry. Returns the generated id. */
  add: (entry: Omit<OncallEntry, 'id'>) => string;

  /** Remove by id. No-op if not found. */
  remove: (id: string) => void;

  /** Patch an existing entry. No-op if not found. */
  update: (id: string, patch: Partial<Omit<OncallEntry, 'id'>>) => void;

  /** Returns all entries for a department on today's date */
  today: (department: DepartmentCode) => OncallEntry[];

  /** Returns all entries for a department on tomorrow's date */
  tomorrow: (department: DepartmentCode) => OncallEntry[];

  /** Returns entries for a department over the next 7 days (today inclusive) */
  weekAhead: (department: DepartmentCode) => OncallEntry[];

  /** Returns entries for a department on a specific date */
  forDate: (department: DepartmentCode, date: string) => OncallEntry[];

  /**
   * Returns entries that match the current time's shift.
   * If shift is specified, filters to that shift; otherwise resolves from clock.
   */
  current: (department: DepartmentCode, shift?: Shift) => OncallEntry[];

  /** 당직표에서 본인을 식별하는 이름(익명 표기 포함). null=미설정 → displayName 매칭. */
  myRosterName: string | null;
  /** 본인 roster 이름 설정. 공백/null → 해제. */
  setMyRosterName: (name: string | null) => void;
}

/** 당직표 엔트리에서 중복 제거된 의사명 목록(입력 순서 보존). "내 이름" 피커용. */
export function distinctDoctorNames(entries: readonly OncallEntry[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const e of entries) {
    const n = e.doctorName.trim();
    if (n && !seen.has(n)) {
      seen.add(n);
      out.push(n);
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useOncallStore = create<OncallState>()(
  persist(
    (set, get) => ({
      entries: [],
      myRosterName: null,

      importFromCSV: (csvText, hospitalCode = 'default') => {
        const result = parseCSV(csvText, hospitalCode);
        if (result.entries.length > 0) {
          set((s) => ({ entries: [...s.entries, ...result.entries] }));
        }
        return result;
      },

      add: (entryWithoutId) => {
        const id = generateId();
        const entry: OncallEntry = { id, ...entryWithoutId };
        set((s) => ({ entries: [...s.entries, entry] }));
        return id;
      },

      remove: (id) => {
        set((s) => ({ entries: s.entries.filter((e) => e.id !== id) }));
      },

      update: (id, patch) => {
        set((s) => ({
          entries: s.entries.map((e) => (e.id === id ? { ...e, ...patch } : e)),
        }));
      },

      setMyRosterName: (name) =>
        set({ myRosterName: name && name.trim() ? name.trim() : null }),

      today: (department) => {
        const date = todayStr();
        return get().entries.filter(
          (e) => e.department === department && e.date === date,
        );
      },

      tomorrow: (department) => {
        const date = dateOffsetStr(1);
        return get().entries.filter(
          (e) => e.department === department && e.date === date,
        );
      },

      weekAhead: (department) => {
        const dates = Array.from({ length: 7 }, (_, i) => dateOffsetStr(i));
        const dateSet = new Set(dates);
        return get().entries.filter(
          (e) => e.department === department && dateSet.has(e.date),
        );
      },

      forDate: (department, date) => {
        return get().entries.filter(
          (e) => e.department === department && e.date === date,
        );
      },

      current: (department, shift) => {
        const date = todayStr();
        const entries = get().entries.filter(
          (e) => e.department === department && e.date === date,
        );

        if (shift) {
          return entries.filter((e) => e.shift === shift);
        }

        // Auto-resolve shift from current hour
        const h = new Date().getHours();
        const resolvedShift = (Object.entries(SHIFT_HOURS) as [Shift, (h: number) => boolean][]).find(
          ([, fn]) => fn(h),
        )?.[0];

        if (!resolvedShift) return entries;
        return entries.filter((e) => e.shift === resolvedShift);
      },
    }),
    {
      name: 'go.oncall.v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: createMigrator<OncallState>(1, {}, 'go.oncall.v1'),
      onRehydrateStorage: createSafeRehydrate<OncallState>('go.oncall.v1'),
    },
  ),
);
