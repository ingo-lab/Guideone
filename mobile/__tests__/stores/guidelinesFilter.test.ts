/**
 * GL02 — guidelinesFilter store tests (Round 124)
 *
 * Verifies:
 *   - Default activeType is '가이드라인' (BUG-GL02-A fix)
 *   - setActiveType updates state correctly
 *   - Persist key is 'guidelines-filter-v1'
 *   - All valid ContentType values are accepted (type safety)
 */

import { useGuidelinesFilterStore } from '../../src/stores/guidelinesFilter';
import type { ContentType } from '../../src/ui/molecules/TypeFilterBar';

// ---------------------------------------------------------------------------
// Reset store before each test
// ---------------------------------------------------------------------------

beforeEach(() => {
  useGuidelinesFilterStore.setState({ activeType: '가이드라인' });
});

// ---------------------------------------------------------------------------
// Default value (BUG-GL02-A)
// ---------------------------------------------------------------------------

describe('default value', () => {
  it('initialises activeType to "가이드라인" (not "전체")', () => {
    // Re-create with bare initial state to confirm the store default.
    useGuidelinesFilterStore.setState(
      useGuidelinesFilterStore.getInitialState(),
    );
    const { activeType } = useGuidelinesFilterStore.getState();
    expect(activeType).toBe('가이드라인');
  });
});

// ---------------------------------------------------------------------------
// setActiveType setter
// ---------------------------------------------------------------------------

describe('setActiveType()', () => {
  it('updates activeType to "점수"', () => {
    const { setActiveType } = useGuidelinesFilterStore.getState();
    setActiveType('점수');
    expect(useGuidelinesFilterStore.getState().activeType).toBe('점수');
  });

  it('updates activeType to "보험"', () => {
    const { setActiveType } = useGuidelinesFilterStore.getState();
    setActiveType('보험');
    expect(useGuidelinesFilterStore.getState().activeType).toBe('보험');
  });

  it('round-trips through all 6 ContentType values without error', () => {
    const types: ContentType[] = ['전체', '가이드라인', '점수', '보험', '약물', '학습'];
    const { setActiveType } = useGuidelinesFilterStore.getState();
    for (const t of types) {
      setActiveType(t);
      expect(useGuidelinesFilterStore.getState().activeType).toBe(t);
    }
  });
});

// ---------------------------------------------------------------------------
// Persist key (BUG-GL02-B)
// ---------------------------------------------------------------------------

describe('persist key', () => {
  it('uses storage key "guidelines-filter-v1"', () => {
    // Access the internal persist options via the Zustand persist API.
    const persistOptions = (
      useGuidelinesFilterStore as unknown as {
        persist: { getOptions: () => { name: string } };
      }
    ).persist.getOptions();
    expect(persistOptions.name).toBe('guidelines-filter-v1');
  });
});
