/**
 * R291 — parseRosterPaste: 붙여넣은 당직표 자유 텍스트 → 본인 당직 날짜 추출.
 * 순수·결정적(now 주입). PHI 0(날짜 + '당직' 라벨만). KST 일관.
 */
import { parseRosterPaste, weekdayLabelKo, selectNewDuties } from '../parseRosterPaste';

// KST 2026-06-10 12:00 기준(= UTC 03:00). 모든 케이스 공통.
const NOW = new Date('2026-06-10T03:00:00Z');

describe('parseRosterPaste', () => {
  it('1) ISO 다중 줄 → 날짜 추출, label 전부 "당직"', () => {
    const out = parseRosterPaste({
      text: '2026-06-15 당직\n2026-06-22 당직',
      now: NOW,
    });
    expect(out).toEqual([
      { dateYmd: '2026-06-15', label: '당직' },
      { dateYmd: '2026-06-22', label: '당직' },
    ]);
  });

  it('2) slash/dot 축약 + 연도 보정 + dedupe', () => {
    const out = parseRosterPaste({ text: '6/15\n6.22', now: NOW });
    expect(out.map((d) => d.dateYmd)).toEqual(['2026-06-15', '2026-06-22']);
  });

  it('3) myName 경계-단위 매칭만(부분일치 over-collection 0)', () => {
    const out = parseRosterPaste({
      text: '홍길동 6/15\n홍길동A 6/22\n박철수 6/29',
      myName: '홍길동',
      now: NOW,
    });
    expect(out.map((d) => d.dateYmd)).toEqual(['2026-06-15']);

    // 부분일치는 매칭 0 — "홍길동"이 "홍길동A" 안에 있어도 채택 X.
    expect(parseRosterPaste({ text: '홍길동A 6/15', myName: '홍길동', now: NOW })).toEqual([]);
    // 공백 포함 다단어 이름은 통째로 매칭.
    expect(
      parseRosterPaste({ text: '김민수 교수 6/15', myName: '김민수 교수', now: NOW }).map(
        (d) => d.dateYmd,
      ),
    ).toEqual(['2026-06-15']);
  });

  it('4) 과거(어제보다 전) 제외 + 같은 날짜 dedupe', () => {
    const out = parseRosterPaste({ text: '5/01\n6/15\n6/15', now: NOW });
    expect(out.map((d) => d.dateYmd)).toEqual(['2026-06-15']);
  });

  it('5) PHI/노이즈 안전 — 이름·차트·전화 토큰 0 보존', () => {
    const out = parseRosterPaste({
      text: '환자 김XX 차트1234 6/15\n010-1234-5678',
      now: NOW,
    });
    expect(out).toEqual([{ dateYmd: '2026-06-15', label: '당직' }]);
    // 차트번호·전화번호 숫자가 결과에 새지 않음.
    const serialized = JSON.stringify(out);
    expect(serialized).not.toContain('1234');
    expect(serialized).not.toContain('5678');
    expect(serialized).not.toContain('김');
  });

  it('6) 31개 상한 + 빈 입력 → []', () => {
    const many: string[] = [];
    for (let d = 11; d <= 30; d++) many.push(`6/${d}`); // 20건(미래)
    for (let d = 1; d <= 20; d++) many.push(`7/${d}`); // 20건(미래)
    const capped = parseRosterPaste({ text: many.join('\n'), now: NOW });
    expect(capped).toHaveLength(31);

    expect(parseRosterPaste({ text: '', now: NOW })).toEqual([]);
    expect(parseRosterPaste({ text: '   \n  ', now: NOW })).toEqual([]);
  });

  it('7) "D일" 표기 → 현재 월(KST) 가정', () => {
    const out = parseRosterPaste({ text: '15일 당직\n22일', now: NOW });
    expect(out.map((d) => d.dateYmd)).toEqual(['2026-06-15', '2026-06-22']);
  });

  it('8) 모든 반환 label 은 명사형 "당직"(F250)', () => {
    const out = parseRosterPaste({ text: '6/15\n6/22\n6/29', now: NOW });
    expect(out.every((d) => d.label === '당직')).toBe(true);
  });
});

describe('weekdayLabelKo (R292)', () => {
  it('알려진 날짜 → 정확한 한국어 요일', () => {
    expect(weekdayLabelKo('2026-06-15')).toBe('월'); // Monday
    expect(weekdayLabelKo('2026-06-20')).toBe('토'); // Saturday
    expect(weekdayLabelKo('2026-01-01')).toBe('목'); // Thursday
  });

  it('잘못된 날짜 → 빈 문자열', () => {
    expect(weekdayLabelKo('nope')).toBe('');
    expect(weekdayLabelKo('2026-13-01')).toBe(''); // 월 범위 밖
    expect(weekdayLabelKo('')).toBe('');
  });
});

describe('selectNewDuties (R296 멱등)', () => {
  const duty = (dateYmd: string) => ({ dateYmd, label: '당직' });

  it('existingDates 에 있는 날짜 제외 → 신규만', () => {
    const out = selectNewDuties(
      [duty('2026-06-15'), duty('2026-06-22')],
      new Set(['2026-06-15']),
    );
    expect(out).toEqual([{ dateYmd: '2026-06-22', label: '당직' }]);
  });

  it('전부 기존 → [] (재붙여넣기 멱등)', () => {
    const out = selectNewDuties(
      [duty('2026-06-15'), duty('2026-06-22')],
      new Set(['2026-06-15', '2026-06-22']),
    );
    expect(out).toEqual([]);
  });

  it('입력 내 중복도 1건으로 (existing 비어도)', () => {
    const out = selectNewDuties([duty('2026-06-15'), duty('2026-06-15')], new Set());
    expect(out).toEqual([{ dateYmd: '2026-06-15', label: '당직' }]);
  });

  it('existing 비고 중복 없으면 전부 통과 + 순서 유지', () => {
    const out = selectNewDuties([duty('2026-06-22'), duty('2026-06-15')], new Set());
    expect(out.map((d) => d.dateYmd)).toEqual(['2026-06-22', '2026-06-15']);
  });

  it('빈 입력 → []', () => {
    expect(selectNewDuties([], new Set(['2026-06-15']))).toEqual([]);
  });
});
