/**
 * persistMigrate 테스트 (MASTER_HARDENING_PLAN E2b)
 *
 * 핵심 불변식: 마이그레이션은 데이터를 절대 폐기하지 않는다.
 *  - 스텝 없는 버전 상승 = passthrough (기존 필드 보존)
 *  - 스텝 실패 = 원본 반환 (유실 0)
 *  - 최신/미래 버전 = no-op
 */

import { createMigrator, createSafeRehydrate } from '../persistMigrate';

// securityLog 스토어의 getState().addEntry 를 무해하게 만든다(로깅 부작용 격리).
jest.mock('@/stores/securityLog', () => ({
  useSecurityLogStore: {
    getState: () => ({ addEntry: jest.fn() }),
  },
}));

describe('createMigrator', () => {
  it('스텝 없는 버전 상승은 상태를 그대로 통과시킨다(데이터 보존)', () => {
    const migrate = createMigrator(1, {}, 'go.logbook.v1');
    const stored = { entries: [{ id: 'a' }, { id: 'b' }] };

    // 저장된 version 0 → 현재 1, 스텝 없음 → 동일 데이터 유지
    const result = migrate(stored, 0) as typeof stored;

    expect(result).toEqual(stored);
    expect(result.entries).toHaveLength(2);
  });

  it('정의된 스텝을 저장 버전부터 현재 버전까지 순차 적용한다', () => {
    const migrate = createMigrator(
      3,
      {
        2: (s) => ({ ...(s as object), addedInV2: true }),
        3: (s) => ({ ...(s as object), addedInV3: true }),
      },
      'test',
    );

    const result = migrate({ base: 1 }, 1) as Record<string, unknown>;

    expect(result).toEqual({ base: 1, addedInV2: true, addedInV3: true });
  });

  it('중간 스텝만 있어도 나머지 버전은 passthrough 로 건너뛴다', () => {
    const migrate = createMigrator(
      3,
      { 3: (s) => ({ ...(s as object), v3: true }) },
      'test',
    );

    // 저장 1 → 2(스텝없음, passthrough) → 3(스텝적용)
    const result = migrate({ keep: 'me' }, 1) as Record<string, unknown>;

    expect(result).toEqual({ keep: 'me', v3: true });
  });

  it('스텝이 던지면 원본을 반환한다(유실 0)', () => {
    const migrate = createMigrator(
      2,
      {
        2: () => {
          throw new Error('boom');
        },
      },
      'test',
    );

    const original = { entries: [1, 2, 3] };
    const result = migrate(original, 1);

    expect(result).toBe(original);
  });

  it('이미 최신이거나 미래(다운그레이드) 버전은 손대지 않는다', () => {
    const migrate = createMigrator(2, { 2: () => ({ mutated: true }) }, 'test');

    const atCurrent = { x: 1 };
    expect(migrate(atCurrent, 2)).toBe(atCurrent);

    const fromFuture = { y: 2 };
    expect(migrate(fromFuture, 5)).toBe(fromFuture);
  });
});

describe('createSafeRehydrate', () => {
  it('에러 없이 hydration 되면 아무 것도 던지지 않는다', () => {
    const handler = createSafeRehydrate('go.logbook.v1')();
    expect(() => handler({ entries: [] })).not.toThrow();
  });

  it('hydration 에러가 있어도 던지지 않는다(무음 크래시 방지)', () => {
    const handler = createSafeRehydrate('go.logbook.v1')();
    expect(() => handler(undefined, new Error('corrupt'))).not.toThrow();
  });
});
