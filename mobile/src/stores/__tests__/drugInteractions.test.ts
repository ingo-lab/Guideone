/**
 * DR06 — drugInteractions store 단위 테스트
 *
 * 검증 항목:
 *   - 초기 상태: selectedDrugs=[], recentChecks=[]
 *   - addDrug: 약물 ID 추가
 *   - addDrug: 이미 선택된 ID 는 중복 추가 없음 (idempotent)
 *   - removeDrug: 약물 ID 제거
 *   - clearDrugs: 전체 선택 초기화
 *   - getInteractions: 선택된 약물 조합의 상호작용 반환
 *   - getInteractions: 1개 이하 선택 시 [] 반환
 *   - addRecentCheck: 최근 확인 목록에 추가
 *   - addRecentCheck: 최대 10개 유지
 *   - addRecentCheck: 동일 조합은 맨 앞으로 이동 (중복 없음)
 *   - addRecentCheck: 1개 약물 입력 시 무시
 */

import { useDrugInteractionsStore } from '../drugInteractions';

// ---------------------------------------------------------------------------
// Reset store state before each test
// ---------------------------------------------------------------------------

beforeEach(() => {
  useDrugInteractionsStore.setState({
    selectedDrugs: [],
    recentChecks: [],
  });
});

// ---------------------------------------------------------------------------
// 초기 상태
// ---------------------------------------------------------------------------

describe('초기 상태', () => {
  it('selectedDrugs 가 빈 배열', () => {
    const { selectedDrugs } = useDrugInteractionsStore.getState();
    expect(selectedDrugs).toEqual([]);
  });

  it('recentChecks 가 빈 배열', () => {
    const { recentChecks } = useDrugInteractionsStore.getState();
    expect(recentChecks).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// addDrug
// ---------------------------------------------------------------------------

describe('addDrug', () => {
  it('새 약물 ID 추가', () => {
    useDrugInteractionsStore.getState().addDrug('warfarin');
    const { selectedDrugs } = useDrugInteractionsStore.getState();
    expect(selectedDrugs).toContain('warfarin');
  });

  it('여러 약물 추가 가능', () => {
    useDrugInteractionsStore.getState().addDrug('warfarin');
    useDrugInteractionsStore.getState().addDrug('ibuprofen');
    const { selectedDrugs } = useDrugInteractionsStore.getState();
    expect(selectedDrugs).toContain('warfarin');
    expect(selectedDrugs).toContain('ibuprofen');
    expect(selectedDrugs).toHaveLength(2);
  });

  it('이미 선택된 ID 재추가 시 중복 없음 (idempotent)', () => {
    useDrugInteractionsStore.getState().addDrug('warfarin');
    useDrugInteractionsStore.getState().addDrug('warfarin');
    const { selectedDrugs } = useDrugInteractionsStore.getState();
    const occurrences = selectedDrugs.filter((id) => id === 'warfarin').length;
    expect(occurrences).toBe(1);
  });

  it('idempotent 호출 시 배열 참조 동일', () => {
    useDrugInteractionsStore.getState().addDrug('warfarin');
    const before = useDrugInteractionsStore.getState().selectedDrugs;
    useDrugInteractionsStore.getState().addDrug('warfarin');
    const after = useDrugInteractionsStore.getState().selectedDrugs;
    expect(after).toBe(before);
  });
});

// ---------------------------------------------------------------------------
// removeDrug
// ---------------------------------------------------------------------------

describe('removeDrug', () => {
  it('선택된 약물 제거', () => {
    useDrugInteractionsStore.getState().addDrug('warfarin');
    useDrugInteractionsStore.getState().addDrug('ibuprofen');
    useDrugInteractionsStore.getState().removeDrug('warfarin');
    const { selectedDrugs } = useDrugInteractionsStore.getState();
    expect(selectedDrugs).not.toContain('warfarin');
    expect(selectedDrugs).toContain('ibuprofen');
  });

  it('존재하지 않는 ID 제거 시 오류 없음', () => {
    expect(() => {
      useDrugInteractionsStore.getState().removeDrug('nonexistent');
    }).not.toThrow();
  });

  it('제거 후 목록 길이 감소', () => {
    useDrugInteractionsStore.getState().addDrug('warfarin');
    useDrugInteractionsStore.getState().addDrug('ibuprofen');
    useDrugInteractionsStore.getState().removeDrug('ibuprofen');
    expect(useDrugInteractionsStore.getState().selectedDrugs).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// clearDrugs
// ---------------------------------------------------------------------------

describe('clearDrugs', () => {
  it('선택된 모든 약물 초기화', () => {
    useDrugInteractionsStore.getState().addDrug('warfarin');
    useDrugInteractionsStore.getState().addDrug('ibuprofen');
    useDrugInteractionsStore.getState().clearDrugs();
    const { selectedDrugs } = useDrugInteractionsStore.getState();
    expect(selectedDrugs).toEqual([]);
  });

  it('빈 상태에서 clearDrugs 호출 시 오류 없음', () => {
    expect(() => {
      useDrugInteractionsStore.getState().clearDrugs();
    }).not.toThrow();
    expect(useDrugInteractionsStore.getState().selectedDrugs).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// getInteractions
// ---------------------------------------------------------------------------

describe('getInteractions', () => {
  it('알려진 상호작용 조합 — 결과 반환', () => {
    useDrugInteractionsStore.getState().addDrug('warfarin');
    useDrugInteractionsStore.getState().addDrug('ibuprofen');
    const interactions = useDrugInteractionsStore.getState().getInteractions();
    expect(interactions.length).toBeGreaterThanOrEqual(1);
  });

  it('1개 약물만 선택 시 [] 반환', () => {
    useDrugInteractionsStore.getState().addDrug('warfarin');
    const interactions = useDrugInteractionsStore.getState().getInteractions();
    expect(interactions).toEqual([]);
  });

  it('선택 없을 시 [] 반환', () => {
    const interactions = useDrugInteractionsStore.getState().getInteractions();
    expect(interactions).toEqual([]);
  });

  it('상호작용 없는 조합 — [] 반환', () => {
    useDrugInteractionsStore.getState().addDrug('amoxicillin');
    useDrugInteractionsStore.getState().addDrug('ceftriaxone');
    const interactions = useDrugInteractionsStore.getState().getInteractions();
    expect(interactions).toEqual([]);
  });

  it('상호작용 결과에 severity 필드 포함', () => {
    useDrugInteractionsStore.getState().addDrug('warfarin');
    useDrugInteractionsStore.getState().addDrug('ibuprofen');
    const interactions = useDrugInteractionsStore.getState().getInteractions();
    expect(interactions[0]).toHaveProperty('severity');
    expect(interactions[0]).toHaveProperty('descriptionKo');
    expect(interactions[0]).toHaveProperty('clinicalNote');
  });
});

// ---------------------------------------------------------------------------
// addRecentCheck
// ---------------------------------------------------------------------------

describe('addRecentCheck', () => {
  it('약물 조합 추가', () => {
    useDrugInteractionsStore.getState().addRecentCheck(['warfarin', 'ibuprofen']);
    const { recentChecks } = useDrugInteractionsStore.getState();
    expect(recentChecks).toHaveLength(1);
  });

  it('최근 추가 항목이 맨 앞', () => {
    useDrugInteractionsStore.getState().addRecentCheck(['warfarin', 'ibuprofen']);
    useDrugInteractionsStore.getState().addRecentCheck(['lithium', 'furosemide']);
    const { recentChecks } = useDrugInteractionsStore.getState();
    expect(recentChecks[0]).toContain('lithium');
  });

  it('1개 약물 조합 입력 시 무시', () => {
    useDrugInteractionsStore.getState().addRecentCheck(['warfarin']);
    const { recentChecks } = useDrugInteractionsStore.getState();
    expect(recentChecks).toHaveLength(0);
  });

  it('빈 배열 입력 시 무시', () => {
    useDrugInteractionsStore.getState().addRecentCheck([]);
    const { recentChecks } = useDrugInteractionsStore.getState();
    expect(recentChecks).toHaveLength(0);
  });

  it('동일 조합 재추가 시 맨 앞으로 이동, 중복 없음', () => {
    useDrugInteractionsStore.getState().addRecentCheck(['warfarin', 'ibuprofen']);
    useDrugInteractionsStore.getState().addRecentCheck(['lithium', 'furosemide']);
    useDrugInteractionsStore.getState().addRecentCheck(['warfarin', 'ibuprofen']);
    const { recentChecks } = useDrugInteractionsStore.getState();
    expect(recentChecks).toHaveLength(2);
    const first = recentChecks[0];
    expect(first).toContain('warfarin');
    expect(first).toContain('ibuprofen');
  });

  it('순서가 다른 동일 조합도 중복 처리', () => {
    useDrugInteractionsStore.getState().addRecentCheck(['warfarin', 'ibuprofen']);
    useDrugInteractionsStore.getState().addRecentCheck(['ibuprofen', 'warfarin']);
    const { recentChecks } = useDrugInteractionsStore.getState();
    expect(recentChecks).toHaveLength(1);
  });

  it('정확히 10개에서 추가 시 오래된 항목 제거', () => {
    const pairs: string[][] = [
      ['warfarin', 'ibuprofen'],
      ['lithium', 'furosemide'],
      ['lisinopril', 'spironolactone'],
      ['morphine', 'diazepam'],
      ['metformin', 'prednisolone'],
      ['digoxin', 'amiodarone'],
      ['clopidogrel', 'omeprazole'],
      ['tramadol', 'metronidazole'],
      ['simvastatin', 'fluconazole'],
      ['vancomycin', 'furosemide'],
    ];
    for (const pair of pairs) {
      useDrugInteractionsStore.getState().addRecentCheck(pair);
    }
    expect(useDrugInteractionsStore.getState().recentChecks).toHaveLength(10);

    // 11번째 추가
    useDrugInteractionsStore.getState().addRecentCheck(['warfarin', 'metronidazole']);
    const { recentChecks } = useDrugInteractionsStore.getState();
    expect(recentChecks).toHaveLength(10);
    // 가장 최근 항목이 맨 앞
    expect(recentChecks[0]).toContain('warfarin');
    expect(recentChecks[0]).toContain('metronidazole');
  });
});

// ---------------------------------------------------------------------------
// persist key
// ---------------------------------------------------------------------------

describe('persist key', () => {
  it('storage key 가 "go.drugInteractions.v1"', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const name = (useDrugInteractionsStore as any).persist?.getOptions?.()?.name
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ?? (useDrugInteractionsStore as any)._name;
    expect(String(name ?? '')).toBe('go.drugInteractions.v1');
  });
});
