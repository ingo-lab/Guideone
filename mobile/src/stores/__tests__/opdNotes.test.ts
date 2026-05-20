/**
 * opdNotes store tests — R195 Phase B
 *
 * Tests:
 *   1. upsert stores a note entry keyed by guidelineId
 *   2. get returns the stored note
 *   3. upsert with empty string removes the entry
 *   4. upsert truncates to 1000 chars
 *   5. remove deletes the entry
 *   6. clearAll wipes all entries
 *   7. updatedAt is an ISO 8601 string
 *   8. upsert is immutable — original state object not mutated
 */

import { act, renderHook } from '@testing-library/react-native';

import { useOpdNotesStore } from '../opdNotes';

beforeEach(() => {
  useOpdNotesStore.setState({ byGuidelineId: {} });
});

// ── 1. upsert stores a note ───────────────────────────────────────────────────

describe('opdNotes store — upsert', () => {
  it('stores a note keyed by guidelineId', () => {
    const { result } = renderHook(() => useOpdNotesStore());

    act(() => {
      result.current.upsert('C01', 'HTN 관련 참고 메모');
    });

    expect(result.current.byGuidelineId['C01']).toBeDefined();
    expect(result.current.byGuidelineId['C01'].text).toBe('HTN 관련 참고 메모');
    expect(result.current.byGuidelineId['C01'].guidelineId).toBe('C01');
  });

  it('overwrites an existing note for the same guidelineId', () => {
    const { result } = renderHook(() => useOpdNotesStore());

    act(() => {
      result.current.upsert('C01', '첫 번째 메모');
    });
    act(() => {
      result.current.upsert('C01', '두 번째 메모');
    });

    expect(result.current.byGuidelineId['C01'].text).toBe('두 번째 메모');
  });

  it('stores notes for multiple guidelineIds independently', () => {
    const { result } = renderHook(() => useOpdNotesStore());

    act(() => {
      result.current.upsert('C01', '고혈압 메모');
      result.current.upsert('C02', '당뇨병 메모');
    });

    expect(result.current.byGuidelineId['C01'].text).toBe('고혈압 메모');
    expect(result.current.byGuidelineId['C02'].text).toBe('당뇨병 메모');
  });
});

// ── 2. get returns stored note ────────────────────────────────────────────────

describe('opdNotes store — get', () => {
  it('returns the stored note for a given guidelineId', () => {
    const { result } = renderHook(() => useOpdNotesStore());

    act(() => {
      result.current.upsert('C01', '참고 메모');
    });

    expect(result.current.get('C01')).toBeDefined();
    expect(result.current.get('C01')?.text).toBe('참고 메모');
  });

  it('returns undefined for an unknown guidelineId', () => {
    const { result } = renderHook(() => useOpdNotesStore());
    expect(result.current.get('UNKNOWN')).toBeUndefined();
  });
});

// ── 3. empty string clears entry ──────────────────────────────────────────────

describe('opdNotes store — empty upsert clears entry', () => {
  it('removes the entry when upsert is called with empty string', () => {
    const { result } = renderHook(() => useOpdNotesStore());

    act(() => {
      result.current.upsert('C01', '메모');
    });
    expect(result.current.byGuidelineId['C01']).toBeDefined();

    act(() => {
      result.current.upsert('C01', '');
    });
    expect(result.current.byGuidelineId['C01']).toBeUndefined();
  });

  it('removes the entry when upsert is called with whitespace-only string', () => {
    const { result } = renderHook(() => useOpdNotesStore());

    act(() => {
      result.current.upsert('C01', '메모');
      result.current.upsert('C01', '   ');
    });

    expect(result.current.byGuidelineId['C01']).toBeUndefined();
  });
});

// ── 4. truncation at 1000 chars ───────────────────────────────────────────────

describe('opdNotes store — truncation', () => {
  it('truncates note text to 1000 characters', () => {
    const { result } = renderHook(() => useOpdNotesStore());
    const longText = 'a'.repeat(1500);

    act(() => {
      result.current.upsert('C01', longText);
    });

    expect(result.current.byGuidelineId['C01'].text.length).toBe(1000);
  });

  it('stores text shorter than 1000 chars unchanged', () => {
    const { result } = renderHook(() => useOpdNotesStore());
    const shortText = '짧은 메모';

    act(() => {
      result.current.upsert('C01', shortText);
    });

    expect(result.current.byGuidelineId['C01'].text).toBe(shortText);
  });
});

// ── 5. remove ─────────────────────────────────────────────────────────────────

describe('opdNotes store — remove', () => {
  it('removes the entry for a given guidelineId', () => {
    const { result } = renderHook(() => useOpdNotesStore());

    act(() => {
      result.current.upsert('C01', '메모');
      result.current.remove('C01');
    });

    expect(result.current.byGuidelineId['C01']).toBeUndefined();
  });

  it('does not affect other entries when removing', () => {
    const { result } = renderHook(() => useOpdNotesStore());

    act(() => {
      result.current.upsert('C01', '메모 1');
      result.current.upsert('C02', '메모 2');
      result.current.remove('C01');
    });

    expect(result.current.byGuidelineId['C01']).toBeUndefined();
    expect(result.current.byGuidelineId['C02'].text).toBe('메모 2');
  });
});

// ── 6. clearAll ───────────────────────────────────────────────────────────────

describe('opdNotes store — clearAll', () => {
  it('removes all entries', () => {
    const { result } = renderHook(() => useOpdNotesStore());

    act(() => {
      result.current.upsert('C01', '메모 1');
      result.current.upsert('C02', '메모 2');
      result.current.clearAll();
    });

    expect(Object.keys(result.current.byGuidelineId)).toHaveLength(0);
  });
});

// ── 7. ISO 8601 updatedAt ─────────────────────────────────────────────────────

describe('opdNotes store — updatedAt format', () => {
  it('stores updatedAt as a valid ISO 8601 string', () => {
    const { result } = renderHook(() => useOpdNotesStore());

    act(() => {
      result.current.upsert('C01', '메모');
    });

    const updatedAt = result.current.byGuidelineId['C01'].updatedAt;
    expect(updatedAt).toBeTruthy();
    expect(new Date(updatedAt).getTime()).not.toBeNaN();
  });
});

// ── 8. Immutability guard ─────────────────────────────────────────────────────

describe('opdNotes store — immutability', () => {
  it('returns a new byGuidelineId object on upsert (no mutation)', () => {
    const { result } = renderHook(() => useOpdNotesStore());

    act(() => {
      result.current.upsert('C01', '첫 메모');
    });
    const ref1 = result.current.byGuidelineId;

    act(() => {
      result.current.upsert('C02', '두 번째 메모');
    });
    const ref2 = result.current.byGuidelineId;

    expect(ref1).not.toBe(ref2);
  });
});
