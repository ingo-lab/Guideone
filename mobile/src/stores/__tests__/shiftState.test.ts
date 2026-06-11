import { effectiveManualState, useShiftStateStore } from '../shiftState';

describe('effectiveManualState (순수)', () => {
  it('오늘 설정한 상태 → 그대로 반환', () => {
    expect(effectiveManualState('oncall', '2026-06-11', '2026-06-11')).toBe('oncall');
  });

  it('어제 설정 → stale → null(자동 복귀)', () => {
    expect(effectiveManualState('off', '2026-06-10', '2026-06-11')).toBeNull();
  });

  it('미설정 → null', () => {
    expect(effectiveManualState(null, null, '2026-06-11')).toBeNull();
  });

  it('manualState 있어도 날짜 null 이면 무효', () => {
    expect(effectiveManualState('working', null, '2026-06-11')).toBeNull();
  });
});

describe('useShiftStateStore', () => {
  beforeEach(() => {
    useShiftStateStore.setState({ manualState: null, manualDate: null, setupHintDismissed: false });
  });

  it('setManual(state) → manualState + 오늘 날짜 기록', () => {
    useShiftStateStore.getState().setManual('oncall');
    const s = useShiftStateStore.getState();
    expect(s.manualState).toBe('oncall');
    expect(s.manualDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('setManual(null) → 초기화(자동 복귀)', () => {
    useShiftStateStore.getState().setManual('off');
    useShiftStateStore.getState().setManual(null);
    const s = useShiftStateStore.getState();
    expect(s.manualState).toBeNull();
    expect(s.manualDate).toBeNull();
  });

  it('dismissSetupHint → setupHintDismissed true(영구)', () => {
    useShiftStateStore.getState().dismissSetupHint();
    expect(useShiftStateStore.getState().setupHintDismissed).toBe(true);
  });
});
