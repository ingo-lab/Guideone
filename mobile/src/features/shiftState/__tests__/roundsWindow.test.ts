import { resolveRoundsWindow, type RoundsWindowInput } from '../roundsWindow';

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** KST(UTC+9) 기준 hour:minute 를 절대 UTC ms Date 로 변환 — 러너 TZ 무관·결정적. */
function kst(hour: number, minute = 0): Date {
  return new Date(Date.UTC(2026, 5, 11, hour, minute) - KST_OFFSET_MS);
}

function base(over: Partial<RoundsWindowInput> = {}): RoundsWindowInput {
  return { now: kst(9, 0), shiftState: 'working', ...over };
}

describe('resolveRoundsWindow', () => {
  describe('기본 config(09:00–10:30, 리드타임 30분)', () => {
    it('회진 시작 정각(09:00) → in-rounds / minutesToStart 0', () => {
      const r = resolveRoundsWindow(base({ now: kst(9, 0) }));
      expect(r).toEqual({ state: 'in-rounds', minutesToStart: 0 });
    });

    it('회진 종료 정각(10:30) → none(종료 정각 제외)', () => {
      const r = resolveRoundsWindow(base({ now: kst(10, 30) }));
      expect(r).toEqual({ state: 'none', minutesToStart: null });
    });

    it('회진 시작 1분 전(08:59) → pre-rounds / minutesToStart 1', () => {
      const r = resolveRoundsWindow(base({ now: kst(8, 59) }));
      expect(r).toEqual({ state: 'pre-rounds', minutesToStart: 1 });
    });

    it('회진 시작 1분 후(09:01) → in-rounds', () => {
      const r = resolveRoundsWindow(base({ now: kst(9, 1) }));
      expect(r.state).toBe('in-rounds');
      expect(r.minutesToStart).toBe(0);
    });

    it('pre-rounds 경계 정각(08:30, 리드타임 30분) → pre-rounds / minutesToStart 30', () => {
      const r = resolveRoundsWindow(base({ now: kst(8, 30) }));
      expect(r).toEqual({ state: 'pre-rounds', minutesToStart: 30 });
    });

    it('pre-rounds 경계 직전(08:29) → none', () => {
      const r = resolveRoundsWindow(base({ now: kst(8, 29) }));
      expect(r).toEqual({ state: 'none', minutesToStart: null });
    });

    it('회진 시간대 밖 낮 시간(14:00) → none / minutesToStart null', () => {
      const r = resolveRoundsWindow(base({ now: kst(14, 0) }));
      expect(r).toEqual({ state: 'none', minutesToStart: null });
    });
  });

  describe('working 이 아니면 항상 none', () => {
    it('oncall → none', () => {
      const r = resolveRoundsWindow(base({ shiftState: 'oncall', now: kst(9, 15) }));
      expect(r).toEqual({ state: 'none', minutesToStart: null });
    });

    it('off → none', () => {
      const r = resolveRoundsWindow(base({ shiftState: 'off', now: kst(9, 15) }));
      expect(r).toEqual({ state: 'none', minutesToStart: null });
    });

    it('shiftState null(학생·연구자) → none', () => {
      const r = resolveRoundsWindow(base({ shiftState: null, now: kst(9, 15) }));
      expect(r).toEqual({ state: 'none', minutesToStart: null });
    });
  });

  describe('커스텀 config 시각', () => {
    it('회진 08:00–09:00, 리드타임 15분: 07:50 → pre-rounds / minutesToStart 10', () => {
      const r = resolveRoundsWindow(
        base({ now: kst(7, 50), roundsStartHour: 8, roundsEndHour: 9, preRoundsLeadMin: 15 }),
      );
      expect(r).toEqual({ state: 'pre-rounds', minutesToStart: 10 });
    });

    it('회진 08:00–09:00: 08:30 → in-rounds', () => {
      const r = resolveRoundsWindow(
        base({ now: kst(8, 30), roundsStartHour: 8, roundsEndHour: 9 }),
      );
      expect(r.state).toBe('in-rounds');
    });

    it('회진 08:00–09:00: 09:00 정각 → none(종료 정각 제외)', () => {
      const r = resolveRoundsWindow(
        base({ now: kst(9, 0), roundsStartHour: 8, roundsEndHour: 9 }),
      );
      expect(r).toEqual({ state: 'none', minutesToStart: null });
    });
  });

  describe('자정 넘김 방어', () => {
    it('roundsEndHour < roundsStartHour(비정상 config) → crash 없이 none', () => {
      const r = resolveRoundsWindow(
        base({ now: kst(23, 30), roundsStartHour: 23, roundsEndHour: 1 }),
      );
      expect(r).toEqual({ state: 'none', minutesToStart: null });
    });

    it('roundsEndHour === roundsStartHour(0분 구간) → none', () => {
      const r = resolveRoundsWindow(
        base({ now: kst(9, 0), roundsStartHour: 9, roundsEndHour: 9 }),
      );
      expect(r).toEqual({ state: 'none', minutesToStart: null });
    });
  });
});
