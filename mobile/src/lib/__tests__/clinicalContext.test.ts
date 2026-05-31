/**
 * clinicalContext.ts — 맥락 추론 순수 로직 테스트.
 * 시간은 항상 인자 주입(결정성). 추측은 프리셀렉트만 — 확신은 source 로 구분.
 */
import { resolveContext, type ContextMode } from '../clinicalContext';

const at = (iso: string) => new Date(iso);

describe('resolveContext — 수동 칩 우선', () => {
  it('manual 이 있으면 그대로, source=manual, confidence=1', () => {
    const c = resolveContext({ segment: 'r2', now: at('2026-05-30T14:00:00+09:00'), manual: 'study' });
    expect(c.mode).toBe<ContextMode>('study');
    expect(c.source).toBe('manual');
    expect(c.confidence).toBe(1);
  });
});

describe('resolveContext — 임상직 시간대 추론', () => {
  it('야간(22시)·임상직 → oncall', () => {
    const c = resolveContext({ segment: 'r2', now: at('2026-05-30T22:00:00+09:00') });
    expect(c.mode).toBe('oncall');
    expect(c.source).toBe('time');
  });

  it('아침(08시)·임상직 → rounds', () => {
    expect(resolveContext({ segment: 'intern', now: at('2026-05-30T08:00:00+09:00') }).mode).toBe('rounds');
  });

  it('낮(14시)·임상직 → opd', () => {
    expect(resolveContext({ segment: 'attending', now: at('2026-05-30T14:00:00+09:00') }).mode).toBe('opd');
  });
});

describe('resolveContext — 역할 우선 규칙', () => {
  it('연구자는 시간 무관 research', () => {
    expect(resolveContext({ segment: 'researcher', now: at('2026-05-30T22:00:00+09:00') }).mode).toBe('research');
  });

  it('학생은 임상 야간이어도 study', () => {
    expect(resolveContext({ segment: 'student', now: at('2026-05-30T22:00:00+09:00') }).mode).toBe('study');
  });

  it('확신 없는 추론은 confidence < 1', () => {
    expect(resolveContext({ segment: 'r2', now: at('2026-05-30T22:00:00+09:00') }).confidence).toBeLessThan(1);
  });
});

describe('resolveContext — 경계 시각(KST)', () => {
  it('07:00 KST → rounds (oncall 끝)', () => {
    expect(resolveContext({ segment: 'r2', now: at('2026-05-30T07:00:00+09:00') }).mode).toBe('rounds');
  });
  it('11:00 KST → opd (rounds 끝)', () => {
    expect(resolveContext({ segment: 'r2', now: at('2026-05-30T11:00:00+09:00') }).mode).toBe('opd');
  });
  it('21:00 KST → oncall (opd 끝)', () => {
    expect(resolveContext({ segment: 'r2', now: at('2026-05-30T21:00:00+09:00') }).mode).toBe('oncall');
  });
  it('06:59 KST → oncall', () => {
    expect(resolveContext({ segment: 'r2', now: at('2026-05-30T06:59:00+09:00') }).mode).toBe('oncall');
  });
});

describe('resolveContext — private 는 임상 family', () => {
  it('private 낮(14시) → opd', () => {
    expect(resolveContext({ segment: 'private', now: at('2026-05-30T14:00:00+09:00') }).mode).toBe('opd');
  });
});
