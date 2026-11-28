/**
 * 과목 → 정전 교과서 매핑 — 서지 메타만(콘텐츠 0).
 */
import { subjectTextbooks, hasSubjectTextbook } from '../subjectTextbooks';
import { examSubjects } from '../examTaxonomy';

describe('subjectTextbooks', () => {
  it('내과 → 해리슨', () => {
    const tbs = subjectTextbooks('내과');
    expect(tbs.map((t) => t.id)).toEqual(['harrison22']);
    expect(tbs[0]?.titleKo).toBe('해리슨 내과학');
  });

  it('외과 → 사비스턴·슈워츠(2종)', () => {
    expect(subjectTextbooks('외과').map((t) => t.id)).toEqual([
      'sabiston21',
      'schwartz11',
    ]);
  });

  it('공백 정리', () => {
    expect(subjectTextbooks('  소아청소년과 ').map((t) => t.id)).toEqual(['nelson21']);
  });

  it('전용 교과서 없는 과목 → 빈 배열', () => {
    expect(subjectTextbooks('피부과')).toEqual([]);
    expect(subjectTextbooks('해부학')).toEqual([]);
    expect(hasSubjectTextbook('피부과')).toBe(false);
  });

  it('hasSubjectTextbook — 매핑 있으면 true', () => {
    expect(hasSubjectTextbook('산부인과')).toBe(true);
    expect(hasSubjectTextbook('응급의학과')).toBe(true);
  });

  it('매핑된 과목은 모두 임상 택소노미(국시)에 실재', () => {
    const clinical = new Set(examSubjects('kmle'));
    for (const subject of ['내과', '외과', '소아청소년과', '산부인과', '응급의학과']) {
      expect(clinical.has(subject)).toBe(true);
    }
  });
});
