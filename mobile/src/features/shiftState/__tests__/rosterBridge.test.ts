import { oncallDutyEvents } from '../rosterBridge';
import type { OncallEntry } from '@/stores/oncall';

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

describe('oncallDutyEvents', () => {
  it('내 이름 포함 야간 엔트리 → 당직 DdayEvent', () => {
    expect(oncallDutyEvents([entry({ date: '2026-06-15' })], '김민수')).toEqual([
      { id: 'oncall:2026-06-15', label: '당직', dateYmd: '2026-06-15', category: '당직' },
    ]);
  });

  it('주간(day) shift 제외', () => {
    expect(oncallDutyEvents([entry({ shift: 'day' })], '김민수')).toEqual([]);
  });

  it('24시간(overnight) 포함', () => {
    expect(oncallDutyEvents([entry({ shift: 'overnight' })], '김민수')).toHaveLength(1);
  });

  it('이름 매칭 0 → []', () => {
    expect(oncallDutyEvents([entry({ doctorName: '박철수' })], '김민수')).toEqual([]);
  });

  it('myName 공백 → []', () => {
    expect(oncallDutyEvents([entry()], '  ')).toEqual([]);
  });

  it('같은 날짜 중복 → 1건', () => {
    const out = oncallDutyEvents(
      [entry({ date: '2026-06-15' }), entry({ date: '2026-06-15', shift: 'overnight' })],
      '김민수',
    );
    expect(out).toHaveLength(1);
  });

  it('정확 일치만 — 부분 이름은 매칭 0(동명이인 over-collection 방지)', () => {
    // 칩 피커가 full 이름("김민수 교수")을 넘기므로 exact 매칭이 옳다.
    expect(oncallDutyEvents([entry({ doctorName: '김민수 교수' })], '김민수')).toHaveLength(0);
    expect(oncallDutyEvents([entry({ doctorName: '김민수 교수' })], '김민수 교수')).toHaveLength(1);
  });
});
