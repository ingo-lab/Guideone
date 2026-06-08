/**
 * customChecklists Zustand store — 단위 테스트 (idea-collider #8 "내 체크리스트").
 *
 * 검증 항목:
 *   1. 초기 상태 — 빈 checklists
 *   2. create — 추가(newest-first) + id 반환 / 빈·PHI 거부
 *   3. rename — 제목 변경 / PHI·빈 거부 / 미존재 no-op
 *   4. addStep / editStep / removeStep — CRUD + PHI 거부 + 미존재 no-op
 *   5. moveStep — reorder up/down + 경계(맨위 up / 맨아래 down) no-op
 *   6. cap — 체크리스트 50개·단계 100개 상한
 *   7. PHI rejection — 제목·단계 모두 looksLikePhi 통과 못하면 저장 X
 *   8. removeChecklist
 *   9. 불변성 — set 시 새 배열 참조
 *  10. persist shape — checklists 만 partialize
 *
 * PHI 0. 순수 상태 + 퍼시스트. 모든 텍스트는 합성(환자 정보 아님).
 */

jest.mock('react-native-url-polyfill/auto', () => {});

import {
  MAX_CHECKLISTS,
  MAX_STEPS_PER_CHECKLIST,
  useCustomChecklistsStore,
} from '../customChecklists';

function resetStore() {
  useCustomChecklistsStore.setState((s) => ({ ...s, checklists: [] }));
}

beforeEach(resetStore);

function api() {
  return useCustomChecklistsStore.getState();
}

describe('customChecklists store — 초기 상태', () => {
  it('초기 checklists 는 빈 배열', () => {
    expect(api().checklists).toEqual([]);
  });
});

describe('create', () => {
  it('새 체크리스트를 추가하고 id 를 반환한다 (newest-first)', () => {
    const id1 = api().create('중심정맥관 준비');
    const id2 = api().create('당직 인수인계');
    expect(typeof id1).toBe('string');
    expect(typeof id2).toBe('string');
    const { checklists } = api();
    expect(checklists).toHaveLength(2);
    // 최신이 맨 앞
    expect(checklists[0].titleKo).toBe('당직 인수인계');
    expect(checklists[1].titleKo).toBe('중심정맥관 준비');
    expect(checklists[0].steps).toEqual([]);
    expect(typeof checklists[0].createdAt).toBe('number');
    expect(typeof checklists[0].updatedAt).toBe('number');
  });

  it('빈/공백 제목은 거부(null) + no-op', () => {
    expect(api().create('')).toBeNull();
    expect(api().create('   ')).toBeNull();
    expect(api().checklists).toHaveLength(0);
  });

  it('제목을 trim 한다', () => {
    api().create('  병동 루틴  ');
    expect(api().checklists[0].titleKo).toBe('병동 루틴');
  });
});

describe('rename', () => {
  it('제목을 변경한다', () => {
    const id = api().create('초안')!;
    expect(api().rename(id, '최종 제목')).toBe(true);
    expect(api().checklists[0].titleKo).toBe('최종 제목');
  });

  it('빈 제목은 거부(false)', () => {
    const id = api().create('원본')!;
    expect(api().rename(id, '  ')).toBe(false);
    expect(api().checklists[0].titleKo).toBe('원본');
  });

  it('미존재 id 는 no-op(false)', () => {
    expect(api().rename('nope', '제목')).toBe(false);
  });
});

describe('addStep / editStep / removeStep', () => {
  it('단계를 추가한다', () => {
    const id = api().create('시술 준비')!;
    expect(api().addStep(id, '동의서 확인')).toBe(true);
    expect(api().addStep(id, '멸균 장갑 준비')).toBe(true);
    const cl = api().checklists[0];
    expect(cl.steps.map((s) => s.labelKo)).toEqual(['동의서 확인', '멸균 장갑 준비']);
    expect(typeof cl.steps[0].id).toBe('string');
  });

  it('빈 단계 라벨은 거부(false)', () => {
    const id = api().create('x')!;
    expect(api().addStep(id, '   ')).toBe(false);
    expect(api().checklists[0].steps).toHaveLength(0);
  });

  it('미존재 체크리스트에 단계 추가는 no-op(false)', () => {
    expect(api().addStep('nope', '단계')).toBe(false);
  });

  it('단계 라벨을 수정한다', () => {
    const id = api().create('x')!;
    api().addStep(id, '원래');
    const stepId = api().checklists[0].steps[0].id;
    expect(api().editStep(id, stepId, '수정됨')).toBe(true);
    expect(api().checklists[0].steps[0].labelKo).toBe('수정됨');
  });

  it('미존재 단계 수정은 no-op(false)', () => {
    const id = api().create('x')!;
    expect(api().editStep(id, 'nope', '값')).toBe(false);
  });

  it('단계를 삭제한다', () => {
    const id = api().create('x')!;
    api().addStep(id, 'a');
    api().addStep(id, 'b');
    const stepId = api().checklists[0].steps[0].id;
    expect(api().removeStep(id, stepId)).toBe(true);
    expect(api().checklists[0].steps.map((s) => s.labelKo)).toEqual(['b']);
  });

  it('미존재 단계 삭제는 no-op(false)', () => {
    const id = api().create('x')!;
    expect(api().removeStep(id, 'nope')).toBe(false);
  });
});

describe('moveStep — reorder + 경계', () => {
  function setup3() {
    const id = api().create('x')!;
    api().addStep(id, 'a');
    api().addStep(id, 'b');
    api().addStep(id, 'c');
    const ids = api().checklists[0].steps.map((s) => s.id);
    return { id, ids };
  }

  it('단계를 위로 한 칸 이동', () => {
    const { id, ids } = setup3();
    api().moveStep(id, ids[1], 'up'); // b ↑ → b,a,c
    expect(api().checklists[0].steps.map((s) => s.labelKo)).toEqual(['b', 'a', 'c']);
  });

  it('단계를 아래로 한 칸 이동', () => {
    const { id, ids } = setup3();
    api().moveStep(id, ids[1], 'down'); // b ↓ → a,c,b
    expect(api().checklists[0].steps.map((s) => s.labelKo)).toEqual(['a', 'c', 'b']);
  });

  it('맨 위에서 up 은 변화 없음(경계)', () => {
    const { id, ids } = setup3();
    api().moveStep(id, ids[0], 'up');
    expect(api().checklists[0].steps.map((s) => s.labelKo)).toEqual(['a', 'b', 'c']);
  });

  it('맨 아래에서 down 은 변화 없음(경계)', () => {
    const { id, ids } = setup3();
    api().moveStep(id, ids[2], 'down');
    expect(api().checklists[0].steps.map((s) => s.labelKo)).toEqual(['a', 'b', 'c']);
  });

  it('미존재 단계 이동은 변화 없음', () => {
    const { id } = setup3();
    api().moveStep(id, 'nope', 'up');
    expect(api().checklists[0].steps.map((s) => s.labelKo)).toEqual(['a', 'b', 'c']);
  });
});

describe('cap (상한)', () => {
  it('체크리스트는 MAX_CHECKLISTS 초과 시 create 가 null', () => {
    for (let i = 0; i < MAX_CHECKLISTS; i++) {
      expect(api().create(`cl-${i}`)).not.toBeNull();
    }
    expect(api().checklists).toHaveLength(MAX_CHECKLISTS);
    expect(api().create('over')).toBeNull();
    expect(api().checklists).toHaveLength(MAX_CHECKLISTS);
  });

  it('단계는 MAX_STEPS_PER_CHECKLIST 초과 시 addStep 이 false', () => {
    const id = api().create('x')!;
    for (let i = 0; i < MAX_STEPS_PER_CHECKLIST; i++) {
      expect(api().addStep(id, `step-${i}`)).toBe(true);
    }
    expect(api().checklists[0].steps).toHaveLength(MAX_STEPS_PER_CHECKLIST);
    expect(api().addStep(id, 'over')).toBe(false);
    expect(api().checklists[0].steps).toHaveLength(MAX_STEPS_PER_CHECKLIST);
  });

  it('MAX 상수가 양의 정수로 export 된다', () => {
    expect(Number.isInteger(MAX_CHECKLISTS)).toBe(true);
    expect(MAX_CHECKLISTS).toBeGreaterThan(0);
    expect(Number.isInteger(MAX_STEPS_PER_CHECKLIST)).toBe(true);
    expect(MAX_STEPS_PER_CHECKLIST).toBeGreaterThan(0);
  });
});

describe('PHI rejection', () => {
  // 주민번호 패턴 — looksLikePhi 가 거부해야 함.
  const PHI_TITLE = '901231-1234567 환자';
  // 한글 이름 + 번호 패턴.
  const PHI_STEP = '홍길동 3 확인';

  it('PHI 제목으로는 create 가 null + 저장 X', () => {
    expect(api().create(PHI_TITLE)).toBeNull();
    expect(api().checklists).toHaveLength(0);
  });

  it('PHI 제목으로는 rename 이 false + 원본 유지', () => {
    const id = api().create('정상 제목')!;
    expect(api().rename(id, PHI_TITLE)).toBe(false);
    expect(api().checklists[0].titleKo).toBe('정상 제목');
  });

  it('PHI 단계 라벨은 addStep 이 false + 저장 X', () => {
    const id = api().create('x')!;
    expect(api().addStep(id, PHI_STEP)).toBe(false);
    expect(api().checklists[0].steps).toHaveLength(0);
  });

  it('PHI 단계 라벨은 editStep 이 false + 원본 유지', () => {
    const id = api().create('x')!;
    api().addStep(id, '정상 단계');
    const stepId = api().checklists[0].steps[0].id;
    expect(api().editStep(id, stepId, PHI_STEP)).toBe(false);
    expect(api().checklists[0].steps[0].labelKo).toBe('정상 단계');
  });
});

describe('removeChecklist', () => {
  it('체크리스트를 삭제한다', () => {
    const id1 = api().create('a')!;
    api().create('b');
    api().removeChecklist(id1);
    expect(api().checklists.map((c) => c.titleKo)).toEqual(['b']);
  });

  it('미존재 삭제는 no-op', () => {
    api().create('a');
    api().removeChecklist('nope');
    expect(api().checklists).toHaveLength(1);
  });
});

describe('getChecklist', () => {
  it('id 로 단일 체크리스트를 조회한다', () => {
    const id = api().create('조회 대상')!;
    expect(api().getChecklist(id)?.titleKo).toBe('조회 대상');
    expect(api().getChecklist('nope')).toBeUndefined();
  });
});

describe('불변성', () => {
  it('create 는 새 배열 참조를 만든다', () => {
    const before = api().checklists;
    api().create('x');
    expect(api().checklists).not.toBe(before);
  });

  it('addStep 은 대상 체크리스트의 새 steps 배열을 만든다', () => {
    const id = api().create('x')!;
    const beforeSteps = api().checklists[0].steps;
    api().addStep(id, 'a');
    expect(api().checklists[0].steps).not.toBe(beforeSteps);
  });
});

describe('persist shape', () => {
  it('직렬화 가능한 checklists 필드 구조를 가진다', () => {
    api().create('x');
    const { checklists } = api();
    const serializable = JSON.parse(JSON.stringify({ checklists }));
    expect(serializable.checklists).toHaveLength(1);
    expect(serializable.checklists[0]).toHaveProperty('id');
    expect(serializable.checklists[0]).toHaveProperty('titleKo');
    expect(serializable.checklists[0]).toHaveProperty('steps');
    expect(serializable.checklists[0]).toHaveProperty('createdAt');
    expect(serializable.checklists[0]).toHaveProperty('updatedAt');
  });
});
