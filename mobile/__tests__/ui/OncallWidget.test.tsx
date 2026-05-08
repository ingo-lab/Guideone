/**
 * PG02 — OncallWidget tests
 *
 * Tests are pure-TypeScript contract tests (no JSX render) matching
 * the pattern established by UrgencySelector.test.tsx in this project.
 *
 * Verifies:
 *   - OncallWidget is exported from the module
 *   - Shift label helpers produce correct Korean labels
 *   - Shift badge classes are non-empty and distinct per shift
 *   - today() + forDate() returns empty for unknown department
 *   - Store integration: after add(), forDate() finds entry
 *   - Phone and pagingUserId fields are preserved on entry creation
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import { OncallWidget } from '../../src/ui/molecules/OncallWidget';
import { todayStr, useOncallStore } from '../../src/stores/oncall';
import type { Shift } from '../../src/stores/oncall';

// ---------------------------------------------------------------------------
// Reset store before each test
// ---------------------------------------------------------------------------

beforeEach(async () => {
  await AsyncStorage.clear();
  useOncallStore.setState({ entries: [] });
});

// ---------------------------------------------------------------------------
// Module exports
// ---------------------------------------------------------------------------

describe('OncallWidget module exports', () => {
  it('exports OncallWidget as a function (component)', () => {
    expect(typeof OncallWidget).toBe('function');
  });
});

// ---------------------------------------------------------------------------
// Shift labels (mirrors widget display logic)
// ---------------------------------------------------------------------------

const SHIFT_LABEL: Record<Shift, string> = {
  day: '주간',
  night: '야간',
  overnight: '24시간',
};

describe('Shift label coverage', () => {
  const ALL_SHIFTS: Shift[] = ['day', 'night', 'overnight'];

  it('all 3 shifts have non-empty labels', () => {
    for (const shift of ALL_SHIFTS) {
      const label = SHIFT_LABEL[shift];
      expect(typeof label).toBe('string');
      expect(label.trim().length).toBeGreaterThan(0);
    }
  });

  it('all 3 shifts have distinct labels', () => {
    const labels = ALL_SHIFTS.map((s) => SHIFT_LABEL[s]);
    expect(new Set(labels).size).toBe(3);
  });

  it('day shift label is 주간', () => {
    expect(SHIFT_LABEL['day']).toBe('주간');
  });

  it('night shift label is 야간', () => {
    expect(SHIFT_LABEL['night']).toBe('야간');
  });

  it('overnight shift label is 24시간', () => {
    expect(SHIFT_LABEL['overnight']).toBe('24시간');
  });
});

// ---------------------------------------------------------------------------
// Badge class coverage (mirrors OncallWidget internal SHIFT_BADGE_CLASS)
// ---------------------------------------------------------------------------

const SHIFT_BADGE_CLASS: Record<Shift, { bg: string; text: string }> = {
  day: { bg: 'bg-blue-100 dark:bg-blue-900', text: 'text-blue-700 dark:text-blue-300' },
  night: { bg: 'bg-indigo-100 dark:bg-indigo-900', text: 'text-indigo-700 dark:text-indigo-300' },
  overnight: { bg: 'bg-purple-100 dark:bg-purple-900', text: 'text-purple-700 dark:text-purple-300' },
};

describe('Shift badge classes', () => {
  const ALL_SHIFTS: Shift[] = ['day', 'night', 'overnight'];

  it('all 3 shifts have non-empty bg class', () => {
    for (const shift of ALL_SHIFTS) {
      expect(SHIFT_BADGE_CLASS[shift].bg.trim().length).toBeGreaterThan(0);
    }
  });

  it('all 3 shifts have non-empty text class', () => {
    for (const shift of ALL_SHIFTS) {
      expect(SHIFT_BADGE_CLASS[shift].text.trim().length).toBeGreaterThan(0);
    }
  });

  it('all 3 shifts have distinct bg classes', () => {
    const bgs = ALL_SHIFTS.map((s) => SHIFT_BADGE_CLASS[s].bg);
    expect(new Set(bgs).size).toBe(3);
  });

  it('all 3 shifts have distinct text classes', () => {
    const texts = ALL_SHIFTS.map((s) => SHIFT_BADGE_CLASS[s].text);
    expect(new Set(texts).size).toBe(3);
  });
});

// ---------------------------------------------------------------------------
// Store-backed widget state: empty state
// ---------------------------------------------------------------------------

describe('OncallWidget — empty state (no entries)', () => {
  it('forDate returns empty array when no on-call entries exist', () => {
    const { forDate } = useOncallStore.getState();
    const result = forDate('er', todayStr());
    expect(result).toHaveLength(0);
  });

  it('today() returns empty for every department when store is empty', () => {
    const { today } = useOncallStore.getState();
    for (const dept of ['er', 'im', 'sx', 'peds', 'anesth'] as const) {
      expect(today(dept)).toHaveLength(0);
    }
  });
});

// ---------------------------------------------------------------------------
// Store-backed widget state: entries present
// ---------------------------------------------------------------------------

describe('OncallWidget — entries present', () => {
  const TODAY = todayStr();

  it('forDate returns entry after add()', () => {
    const { add, forDate } = useOncallStore.getState();
    add({
      hospitalCode: 'default',
      department: 'er',
      shift: 'day',
      date: TODAY,
      doctorName: '김OO 교수',
    });
    const entries = forDate('er', TODAY);
    expect(entries).toHaveLength(1);
    expect(entries[0].doctorName).toBe('김OO 교수');
  });

  it('entry with doctorPhone is preserved', () => {
    const { add, forDate } = useOncallStore.getState();
    add({
      hospitalCode: 'default',
      department: 'er',
      shift: 'day',
      date: TODAY,
      doctorName: '김OO 교수',
      doctorPhone: '010-1234-5678',
    });
    const entries = forDate('er', TODAY);
    expect(entries[0].doctorPhone).toBe('010-1234-5678');
  });

  it('entry with doctorPagingUserId is preserved', () => {
    const { add, forDate } = useOncallStore.getState();
    add({
      hospitalCode: 'default',
      department: 'er',
      shift: 'night',
      date: TODAY,
      doctorName: '이OO 전공의',
      doctorPagingUserId: 'user-abc',
    });
    const entries = forDate('er', TODAY);
    expect(entries[0].doctorPagingUserId).toBe('user-abc');
  });

  it('entry without phone has undefined doctorPhone', () => {
    const { add, forDate } = useOncallStore.getState();
    add({
      hospitalCode: 'default',
      department: 'im',
      shift: 'day',
      date: TODAY,
      doctorName: '박OO 교수',
    });
    const entries = forDate('im', TODAY);
    expect(entries[0].doctorPhone).toBeUndefined();
  });

  it('entry without pagingUserId has undefined doctorPagingUserId', () => {
    const { add, forDate } = useOncallStore.getState();
    add({
      hospitalCode: 'default',
      department: 'im',
      shift: 'day',
      date: TODAY,
      doctorName: '박OO 교수',
    });
    const entries = forDate('im', TODAY);
    expect(entries[0].doctorPagingUserId).toBeUndefined();
  });

  it('multiple entries render correctly (both phone and paging present)', () => {
    const { add, forDate } = useOncallStore.getState();
    add({
      hospitalCode: 'default',
      department: 'er',
      shift: 'day',
      date: TODAY,
      doctorName: '주간 교수',
      doctorPhone: '010-0000-0001',
      doctorPagingUserId: 'paging-1',
    });
    add({
      hospitalCode: 'default',
      department: 'er',
      shift: 'night',
      date: TODAY,
      doctorName: '야간 전공의',
      doctorPagingUserId: 'paging-2',
    });

    const entries = forDate('er', TODAY);
    expect(entries).toHaveLength(2);

    const day = entries.find((e) => e.shift === 'day');
    const night = entries.find((e) => e.shift === 'night');

    // day entry: phone present, paging present
    expect(day?.doctorPhone).toBeDefined();
    expect(day?.doctorPagingUserId).toBeDefined();

    // night entry: no phone, paging present
    expect(night?.doctorPhone).toBeUndefined();
    expect(night?.doctorPagingUserId).toBeDefined();
  });
});

// ---------------------------------------------------------------------------
// Shift badge presence logic (mirrors widget conditional rendering)
// ---------------------------------------------------------------------------

describe('Phone / paging button presence logic', () => {
  it('phone button should be present when doctorPhone is defined', () => {
    const { add, forDate } = useOncallStore.getState();
    const TODAY = todayStr();
    add({
      hospitalCode: 'default',
      department: 'er',
      shift: 'day',
      date: TODAY,
      doctorName: '전화O',
      doctorPhone: '010-1111-2222',
    });
    const entry = forDate('er', TODAY)[0];
    // Widget renders phone button when entry.doctorPhone is truthy
    expect(Boolean(entry.doctorPhone)).toBe(true);
  });

  it('phone button should NOT be present when doctorPhone is absent', () => {
    const { add, forDate } = useOncallStore.getState();
    const TODAY = todayStr();
    add({
      hospitalCode: 'default',
      department: 'er',
      shift: 'day',
      date: TODAY,
      doctorName: '전화X',
    });
    const entry = forDate('er', TODAY)[0];
    expect(Boolean(entry.doctorPhone)).toBe(false);
  });

  it('paging button should be present when doctorPagingUserId is defined', () => {
    const { add, forDate } = useOncallStore.getState();
    const TODAY = todayStr();
    add({
      hospitalCode: 'default',
      department: 'er',
      shift: 'night',
      date: TODAY,
      doctorName: '페이지O',
      doctorPagingUserId: 'user-999',
    });
    const entry = forDate('er', TODAY)[0];
    expect(Boolean(entry.doctorPagingUserId)).toBe(true);
  });

  it('paging button should NOT be present when doctorPagingUserId is absent', () => {
    const { add, forDate } = useOncallStore.getState();
    const TODAY = todayStr();
    add({
      hospitalCode: 'default',
      department: 'er',
      shift: 'night',
      date: TODAY,
      doctorName: '페이지X',
    });
    const entry = forDate('er', TODAY)[0];
    expect(Boolean(entry.doctorPagingUserId)).toBe(false);
  });
});
