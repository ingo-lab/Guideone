/**
 * PG02 — On-call store tests
 *
 * Verifies:
 *   - importFromCSV valid → entries added
 *   - importFromCSV invalid line → error reported, valid lines still added
 *   - today() returns matching entries
 *   - weekAhead() returns 7-day range
 *   - current() resolves shift correctly (9am=day, 22:00=night, 00:30=overnight)
 *   - add/remove/update mutations
 *   - parseCSV standalone: header skip, Korean dept/shift names
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import { parseCSV, todayStr, useOncallStore } from '../../src/stores/oncall';

// ---------------------------------------------------------------------------
// Reset store before each test
// ---------------------------------------------------------------------------

beforeEach(async () => {
  await AsyncStorage.clear();
  useOncallStore.setState({ entries: [] });
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function dateOffset(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const TODAY = todayStr();

// ---------------------------------------------------------------------------
// parseCSV (standalone, no store side-effects)
// ---------------------------------------------------------------------------

describe('parseCSV()', () => {
  it('skips header row when first cell is not a date', () => {
    const csv = `날짜,분과,Shift,당직,연락처
${TODAY},er,day,김OO 교수,010-1234-5678`;
    const result = parseCSV(csv);
    expect(result.entries).toHaveLength(1);
    expect(result.errors).toHaveLength(0);
  });

  it('does not skip first row when it is already a data row', () => {
    const csv = `${TODAY},er,day,김OO 교수,010-1234-5678`;
    const result = parseCSV(csv);
    expect(result.entries).toHaveLength(1);
    expect(result.errors).toHaveLength(0);
  });

  it('resolves Korean dept name to DepartmentCode', () => {
    const csv = `${TODAY},응급의학과,day,김OO 교수,`;
    const result = parseCSV(csv);
    expect(result.entries).toHaveLength(1);
    expect(result.entries[0].department).toBe('er');
  });

  it('resolves Korean shift name 주간 to day', () => {
    const csv = `${TODAY},er,주간,김OO 교수,`;
    const result = parseCSV(csv);
    expect(result.entries[0].shift).toBe('day');
  });

  it('resolves 야간 to night', () => {
    const csv = `${TODAY},er,야간,이OO 전공의,`;
    const result = parseCSV(csv);
    expect(result.entries[0].shift).toBe('night');
  });

  it('resolves 24시간 to overnight', () => {
    const csv = `${TODAY},er,24시간,박OO 교수,`;
    const result = parseCSV(csv);
    expect(result.entries[0].shift).toBe('overnight');
  });

  it('reports error for invalid date format on a non-first row', () => {
    // First row is a valid header (skipped). Second row has a bad date.
    const csv = `날짜,분과,Shift,당직,연락처
05/09,er,day,김OO 교수,`;
    const result = parseCSV(csv);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].reason).toContain('날짜 형식');
    expect(result.entries).toHaveLength(0);
  });

  it('reports error for unknown department', () => {
    const csv = `${TODAY},전혀모르는과,day,김OO 교수,`;
    const result = parseCSV(csv);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].reason).toContain('알 수 없는 분과');
  });

  it('reports error for unknown shift', () => {
    const csv = `${TODAY},er,알수없는shift,김OO 교수,`;
    const result = parseCSV(csv);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].reason).toContain('알 수 없는 Shift');
  });

  it('reports error for empty doctor name', () => {
    const csv = `${TODAY},er,day,,`;
    const result = parseCSV(csv);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].reason).toContain('의사명');
  });

  it('reports error for fewer than 4 columns', () => {
    const csv = `${TODAY},er,day`;
    const result = parseCSV(csv);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].reason).toContain('컬럼 부족');
  });

  it('captures optional phone, pagingUserId, notes', () => {
    const csv = `${TODAY},er,day,김OO 교수,010-1234-5678,user-abc,응급실 전담`;
    const result = parseCSV(csv);
    const entry = result.entries[0];
    expect(entry.doctorPhone).toBe('010-1234-5678');
    expect(entry.doctorPagingUserId).toBe('user-abc');
    expect(entry.notes).toBe('응급실 전담');
  });

  it('partial invalid — valid lines still returned, errors collected', () => {
    const csv = `날짜,분과,Shift,당직,연락처
${TODAY},er,day,김OO 교수,
BAD_DATE,er,day,이OO 전공의,
${TODAY},내과,야간,박OO 교수,`;
    const result = parseCSV(csv);
    expect(result.entries).toHaveLength(2);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].line).toBe(3); // line 3 (header=1, first data=2, bad=3)
  });

  it('assigns distinct generated ids to each entry', () => {
    const csv = `${TODAY},er,day,김OO 교수,
${TODAY},er,night,이OO 전공의,`;
    const result = parseCSV(csv);
    expect(result.entries[0].id).not.toBe(result.entries[1].id);
  });
});

// ---------------------------------------------------------------------------
// importFromCSV (store method)
// ---------------------------------------------------------------------------

describe('importFromCSV()', () => {
  it('adds valid entries to the store', () => {
    const csv = `${TODAY},er,day,김OO 교수,
${TODAY},er,night,이OO 전공의,`;

    const { importFromCSV } = useOncallStore.getState();
    const result = importFromCSV(csv);

    expect(result.entries).toHaveLength(2);
    expect(result.errors).toHaveLength(0);
    expect(useOncallStore.getState().entries).toHaveLength(2);
  });

  it('adds valid entries even when some lines have errors', () => {
    const csv = `${TODAY},er,day,김OO 교수,
BAD,er,day,이OO,`;

    const { importFromCSV } = useOncallStore.getState();
    const result = importFromCSV(csv);

    expect(result.entries).toHaveLength(1);
    expect(result.errors).toHaveLength(1);
    expect(useOncallStore.getState().entries).toHaveLength(1);
  });

  it('does not add any entries when all lines are invalid', () => {
    const csv = `BAD_DATE,er,day,김OO,`;
    const { importFromCSV } = useOncallStore.getState();
    importFromCSV(csv);
    expect(useOncallStore.getState().entries).toHaveLength(0);
  });

  it('applies hospitalCode parameter to all entries', () => {
    const csv = `${TODAY},er,day,김OO 교수,`;
    const { importFromCSV } = useOncallStore.getState();
    importFromCSV(csv, 'amc');
    const entries = useOncallStore.getState().entries;
    expect(entries[0].hospitalCode).toBe('amc');
  });
});

// ---------------------------------------------------------------------------
// add / remove / update
// ---------------------------------------------------------------------------

describe('add()', () => {
  it('returns a non-empty id string', () => {
    const { add } = useOncallStore.getState();
    const id = add({
      hospitalCode: 'default',
      department: 'er',
      shift: 'day',
      date: TODAY,
      doctorName: '김OO 교수',
    });
    expect(typeof id).toBe('string');
    expect(id.length).toBeGreaterThan(0);
  });

  it('stores the entry', () => {
    const { add } = useOncallStore.getState();
    const id = add({
      hospitalCode: 'default',
      department: 'im',
      shift: 'night',
      date: TODAY,
      doctorName: '이OO 전공의',
    });
    const stored = useOncallStore.getState().entries.find((e) => e.id === id);
    expect(stored?.doctorName).toBe('이OO 전공의');
    expect(stored?.department).toBe('im');
  });
});

describe('remove()', () => {
  it('removes an entry by id', () => {
    const { add, remove } = useOncallStore.getState();
    const id = add({ hospitalCode: 'default', department: 'er', shift: 'day', date: TODAY, doctorName: '김OO' });
    expect(useOncallStore.getState().entries).toHaveLength(1);
    remove(id);
    expect(useOncallStore.getState().entries).toHaveLength(0);
  });

  it('is a no-op for unknown id', () => {
    const { add, remove } = useOncallStore.getState();
    add({ hospitalCode: 'default', department: 'er', shift: 'day', date: TODAY, doctorName: '김OO' });
    remove('nonexistent');
    expect(useOncallStore.getState().entries).toHaveLength(1);
  });
});

describe('update()', () => {
  it('patches doctor name', () => {
    const { add, update } = useOncallStore.getState();
    const id = add({ hospitalCode: 'default', department: 'er', shift: 'day', date: TODAY, doctorName: '김OO' });
    update(id, { doctorName: '최OO 교수' });
    const entry = useOncallStore.getState().entries.find((e) => e.id === id);
    expect(entry?.doctorName).toBe('최OO 교수');
  });

  it('is a no-op for unknown id', () => {
    const { add, update } = useOncallStore.getState();
    add({ hospitalCode: 'default', department: 'er', shift: 'day', date: TODAY, doctorName: '김OO' });
    update('nonexistent', { doctorName: '변경됨' });
    const entries = useOncallStore.getState().entries;
    expect(entries.every((e) => e.doctorName !== '변경됨')).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// today() selector
// ---------------------------------------------------------------------------

describe('today()', () => {
  it('returns entries for today only', () => {
    const { add, today } = useOncallStore.getState();
    add({ hospitalCode: 'default', department: 'er', shift: 'day', date: TODAY, doctorName: '김OO' });
    add({ hospitalCode: 'default', department: 'er', shift: 'day', date: '2020-01-01', doctorName: '이OO' });

    const result = today('er');
    expect(result).toHaveLength(1);
    expect(result[0].doctorName).toBe('김OO');
  });

  it('filters by department', () => {
    const { add, today } = useOncallStore.getState();
    add({ hospitalCode: 'default', department: 'er', shift: 'day', date: TODAY, doctorName: '김OO' });
    add({ hospitalCode: 'default', department: 'im', shift: 'day', date: TODAY, doctorName: '이OO' });

    expect(today('er')).toHaveLength(1);
    expect(today('im')).toHaveLength(1);
    expect(today('sx')).toHaveLength(0);
  });

  it('returns all shifts for today', () => {
    const { add, today } = useOncallStore.getState();
    add({ hospitalCode: 'default', department: 'er', shift: 'day', date: TODAY, doctorName: 'A' });
    add({ hospitalCode: 'default', department: 'er', shift: 'night', date: TODAY, doctorName: 'B' });
    add({ hospitalCode: 'default', department: 'er', shift: 'overnight', date: TODAY, doctorName: 'C' });

    expect(today('er')).toHaveLength(3);
  });
});

// ---------------------------------------------------------------------------
// weekAhead() selector
// ---------------------------------------------------------------------------

describe('weekAhead()', () => {
  it('returns entries for today and the next 6 days (7 total days)', () => {
    const { add, weekAhead } = useOncallStore.getState();

    // Add one entry each for days 0..6 and one outside (day 7)
    for (let i = 0; i <= 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      add({ hospitalCode: 'default', department: 'er', shift: 'day', date: dateStr, doctorName: `Dr.${i}` });
    }

    const result = weekAhead('er');
    expect(result).toHaveLength(7);
  });

  it('excludes entries outside the 7-day window', () => {
    const { add, weekAhead } = useOncallStore.getState();
    add({ hospitalCode: 'default', department: 'er', shift: 'day', date: '2020-01-01', doctorName: 'Past' });
    const result = weekAhead('er');
    expect(result).toHaveLength(0);
  });

  it('filters by department', () => {
    const { add, weekAhead } = useOncallStore.getState();
    add({ hospitalCode: 'default', department: 'er', shift: 'day', date: TODAY, doctorName: '김OO' });
    add({ hospitalCode: 'default', department: 'im', shift: 'day', date: TODAY, doctorName: '이OO' });

    expect(weekAhead('er')).toHaveLength(1);
    expect(weekAhead('im')).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// current() — shift resolution by hour
// ---------------------------------------------------------------------------

describe('current()', () => {
  // We inject entries for today and check that current() returns the right one
  // by mocking Date.getHours via a fixed date.

  it('explicit shift parameter bypasses hour resolution', () => {
    const { add, current } = useOncallStore.getState();
    add({ hospitalCode: 'default', department: 'er', shift: 'day', date: TODAY, doctorName: '주간 의사' });
    add({ hospitalCode: 'default', department: 'er', shift: 'night', date: TODAY, doctorName: '야간 의사' });

    const dayResult = current('er', 'day');
    expect(dayResult).toHaveLength(1);
    expect(dayResult[0].doctorName).toBe('주간 의사');

    const nightResult = current('er', 'night');
    expect(nightResult).toHaveLength(1);
    expect(nightResult[0].doctorName).toBe('야간 의사');
  });

  it('returns only entries for today (not other dates)', () => {
    const { add, current } = useOncallStore.getState();
    add({ hospitalCode: 'default', department: 'er', shift: 'day', date: '2020-01-01', doctorName: '과거' });
    add({ hospitalCode: 'default', department: 'er', shift: 'day', date: TODAY, doctorName: '오늘' });

    const result = current('er', 'day');
    expect(result).toHaveLength(1);
    expect(result[0].doctorName).toBe('오늘');
  });

  it('hour 9 resolves to day shift when no explicit shift given', () => {
    const { add } = useOncallStore.getState();
    add({ hospitalCode: 'default', department: 'er', shift: 'day', date: TODAY, doctorName: '주간' });
    add({ hospitalCode: 'default', department: 'er', shift: 'night', date: TODAY, doctorName: '야간' });

    // Mock Date to return hour 9
    const OrigDate = global.Date;
    class MockDate9 extends OrigDate {
      getHours() { return 9; }
    }
    global.Date = MockDate9 as DateConstructor;

    const result = useOncallStore.getState().current('er');
    expect(result).toHaveLength(1);
    expect(result[0].doctorName).toBe('주간');

    global.Date = OrigDate;
  });

  it('hour 20 resolves to night shift', () => {
    const { add } = useOncallStore.getState();
    add({ hospitalCode: 'default', department: 'er', shift: 'day', date: TODAY, doctorName: '주간' });
    add({ hospitalCode: 'default', department: 'er', shift: 'night', date: TODAY, doctorName: '야간' });

    const OrigDate = global.Date;
    class MockDate20 extends OrigDate {
      getHours() { return 20; }
    }
    global.Date = MockDate20 as DateConstructor;

    const result = useOncallStore.getState().current('er');
    expect(result).toHaveLength(1);
    expect(result[0].doctorName).toBe('야간');

    global.Date = OrigDate;
  });

  it('hour 23 resolves to overnight shift', () => {
    const { add } = useOncallStore.getState();
    add({ hospitalCode: 'default', department: 'er', shift: 'overnight', date: TODAY, doctorName: '24시간' });
    add({ hospitalCode: 'default', department: 'er', shift: 'day', date: TODAY, doctorName: '주간' });

    const OrigDate = global.Date;
    class MockDate23 extends OrigDate {
      getHours() { return 23; }
    }
    global.Date = MockDate23 as DateConstructor;

    const result = useOncallStore.getState().current('er');
    expect(result).toHaveLength(1);
    expect(result[0].doctorName).toBe('24시간');

    global.Date = OrigDate;
  });

  it('hour 2 (early morning) resolves to overnight shift', () => {
    const { add } = useOncallStore.getState();
    add({ hospitalCode: 'default', department: 'er', shift: 'overnight', date: TODAY, doctorName: '새벽 당직' });

    const OrigDate = global.Date;
    class MockDate2 extends OrigDate {
      getHours() { return 2; }
    }
    global.Date = MockDate2 as DateConstructor;

    const result = useOncallStore.getState().current('er');
    expect(result).toHaveLength(1);
    expect(result[0].doctorName).toBe('새벽 당직');

    global.Date = OrigDate;
  });

  it('returns empty array when no entries match today + department', () => {
    const { current } = useOncallStore.getState();
    expect(current('sx', 'day')).toHaveLength(0);
  });
});
