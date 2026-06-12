import { resolveShiftState, type ShiftStateInput } from '../resolveShiftState';

// KST helper: 10:00 KST = 01:00Z, 23:00 KST = 14:00Z (DST 없음).
const dayUtc = new Date('2026-06-11T01:00:00Z'); // KST 10시 (근무 시간대)
const nightUtc = new Date('2026-06-11T14:00:00Z'); // KST 23시 (당직 시간대)

function base(over: Partial<ShiftStateInput> = {}): ShiftStateInput {
  return { segment: 'r1', now: dayUtc, ...over };
}

describe('resolveShiftState', () => {
  describe('학생·연구자 = 근무 개념 N/A', () => {
    it('student → state null, override null', () => {
      const g = resolveShiftState(base({ segment: 'student', nightShiftActive: true }));
      expect(g.state).toBeNull();
      expect(g.contextOverride).toBeNull();
    });

    it('researcher → state null, override null (당직 토글 있어도 위임)', () => {
      const g = resolveShiftState(base({ segment: 'researcher', rosterShiftToday: 'night' }));
      expect(g.state).toBeNull();
      expect(g.contextOverride).toBeNull();
    });
  });

  describe('수동 교정(manual) — 최우선·확신', () => {
    it('manual oncall → oncall / manual / override oncall', () => {
      const g = resolveShiftState(base({ manualState: 'oncall' }));
      expect(g).toEqual({ state: 'oncall', source: 'manual', contextOverride: 'oncall' });
    });

    it('manual off → off / manual / override study', () => {
      const g = resolveShiftState(base({ manualState: 'off' }));
      expect(g).toEqual({ state: 'off', source: 'manual', contextOverride: 'study' });
    });

    it('manual working → working / manual / override null(시간 위임)', () => {
      const g = resolveShiftState(base({ manualState: 'working' }));
      expect(g).toEqual({ state: 'working', source: 'manual', contextOverride: null });
    });
  });

  describe('오늘 당직표(roster) — manual 다음 우선', () => {
    it('roster night → oncall / roster / override oncall', () => {
      const g = resolveShiftState(base({ rosterShiftToday: 'night' }));
      expect(g).toEqual({ state: 'oncall', source: 'roster', contextOverride: 'oncall' });
    });

    it('roster overnight → oncall / roster', () => {
      const g = resolveShiftState(base({ rosterShiftToday: 'overnight' }));
      expect(g.state).toBe('oncall');
      expect(g.source).toBe('roster');
    });

    it('roster day → working / roster / override null', () => {
      const g = resolveShiftState(base({ rosterShiftToday: 'day' }));
      expect(g).toEqual({ state: 'working', source: 'roster', contextOverride: null });
    });
  });

  describe('당직 모드 토글(nightshift) — roster 없을 때', () => {
    it('nightShiftActive → oncall / nightshift / override oncall', () => {
      const g = resolveShiftState(base({ nightShiftActive: true }));
      expect(g).toEqual({ state: 'oncall', source: 'nightshift', contextOverride: 'oncall' });
    });
  });

  describe('시간 기본값(time) — override null = 회귀 0', () => {
    it('근무 시간대(10시) → working / time / override null', () => {
      const g = resolveShiftState(base({ now: dayUtc }));
      expect(g).toEqual({ state: 'working', source: 'time', contextOverride: null });
    });

    it('당직 시간대(23시) → oncall / time / override null(라우팅은 기존 로직에 위임)', () => {
      const g = resolveShiftState(base({ now: nightUtc }));
      expect(g.state).toBe('oncall');
      expect(g.source).toBe('time');
      expect(g.contextOverride).toBeNull();
    });
  });

  describe('우선순위: manual > roster > nightshift > time', () => {
    it('manual 이 roster·nightshift 를 이긴다', () => {
      const g = resolveShiftState(
        base({ manualState: 'off', rosterShiftToday: 'night', nightShiftActive: true }),
      );
      expect(g.source).toBe('manual');
      expect(g.state).toBe('off');
    });

    it('roster 가 nightshift 를 이긴다', () => {
      const g = resolveShiftState(base({ rosterShiftToday: 'day', nightShiftActive: true }));
      expect(g.source).toBe('roster');
      expect(g.state).toBe('working');
    });
  });
});
