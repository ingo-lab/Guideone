import { distinctDoctorNames, useOncallStore } from '../oncall';
import type { OncallEntry } from '../oncall';

function entry(over: Partial<OncallEntry> = {}): OncallEntry {
  return {
    id: 'x',
    hospitalCode: 'amc',
    department: 'im',
    shift: 'night',
    date: '2026-06-15',
    doctorName: '김민수',
    ...over,
  } as OncallEntry;
}

describe('distinctDoctorNames', () => {
  it('중복 제거 + 입력 순서 보존', () => {
    expect(
      distinctDoctorNames([
        entry({ doctorName: '김OO 교수' }),
        entry({ doctorName: '김OO 교수' }),
        entry({ doctorName: '이OO 전공의' }),
      ]),
    ).toEqual(['김OO 교수', '이OO 전공의']);
  });

  it('빈 배열 → []', () => {
    expect(distinctDoctorNames([])).toEqual([]);
  });

  it('공백 이름 제외', () => {
    expect(distinctDoctorNames([entry({ doctorName: '  ' })])).toEqual([]);
  });
});

describe('myRosterName', () => {
  beforeEach(() => useOncallStore.setState({ myRosterName: null }));

  it('setMyRosterName → trim 저장', () => {
    useOncallStore.getState().setMyRosterName('  김OO 교수 ');
    expect(useOncallStore.getState().myRosterName).toBe('김OO 교수');
  });

  it('공백/null → 해제', () => {
    useOncallStore.getState().setMyRosterName('김OO');
    useOncallStore.getState().setMyRosterName('   ');
    expect(useOncallStore.getState().myRosterName).toBeNull();
  });

  it('기본값 null(회귀 안전)', () => {
    expect(useOncallStore.getState().myRosterName).toBeNull();
  });
});
