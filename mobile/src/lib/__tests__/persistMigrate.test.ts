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

// ---------------------------------------------------------------------------
// R301 (E2b-1) — 사용자 콘텐츠 store 5개: 레거시(무버전) 페이로드 rehydrate 시
// 모든 항목이 보존되는지(유실 0) 각 store 의 실제 persist 형태로 회귀 검증.
// ---------------------------------------------------------------------------
describe('E2b-1 — 사용자 콘텐츠 store 5개 유실 0 회귀', () => {
  it('caseNotes (guideone-case-notes): 무버전 byId 맵 보존', () => {
    const migrate = createMigrator(1, {}, 'guideone-case-notes');
    const legacy = {
      byId: {
        n1: { id: 'n1', title: '케이스1', body: '내용', links: [] },
        n2: { id: 'n2', title: '케이스2', body: '내용2', links: [] },
      },
    };
    const result = migrate(legacy, 0) as typeof legacy;
    expect(result).toEqual(legacy);
    expect(Object.keys(result.byId)).toHaveLength(2);
  });

  it('customChecklists (go.custom-checklists.v1): 무버전 checklists 배열 보존', () => {
    const migrate = createMigrator(1, {}, 'go.custom-checklists.v1');
    const legacy = {
      checklists: [
        { id: 'c1', titleKo: '인수인계', steps: [{ id: 's1', labelKo: '활력징후' }] },
      ],
    };
    const result = migrate(legacy, 0) as typeof legacy;
    expect(result).toEqual(legacy);
    expect(result.checklists).toHaveLength(1);
  });

  it('myTubes (go.my-tubes.v1): 무버전 tubes/recentSequences 보존', () => {
    const migrate = createMigrator(1, {}, 'go.my-tubes.v1');
    const legacy = {
      tubes: [{ id: 't1', name: '아침 회진', steps: [], traversals: ['2026-07-01T00:00:00.000Z'], createdAt: '2026-07-01T00:00:00.000Z' }],
      recentSequences: [[{ code: 'x' }]],
    };
    const result = migrate(legacy, 0) as typeof legacy;
    expect(result).toEqual(legacy);
    expect(result.tubes).toHaveLength(1);
  });

  it('ddayEvents (go.dday.v1): 무버전 events 배열 보존', () => {
    const migrate = createMigrator(1, {}, 'go.dday.v1');
    const legacy = {
      events: [{ id: 'd1', label: '전문의 시험', dateYmd: '2027-01-15', category: '시험' }],
    };
    const result = migrate(legacy, 0) as typeof legacy;
    expect(result).toEqual(legacy);
    expect(result.events).toHaveLength(1);
  });

  it('rotationProgress (rotation-progress-v1): 무버전 completedDepartments 보존', () => {
    const migrate = createMigrator(1, {}, 'rotation-progress-v1');
    const legacy = {
      completedDepartments: ['im', 'sx'],
      lastViewedDepartment: 'im',
    };
    const result = migrate(legacy, 0) as typeof legacy;
    expect(result).toEqual(legacy);
    expect(result.completedDepartments).toHaveLength(2);
  });
});
