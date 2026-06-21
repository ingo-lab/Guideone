/**
 * 개념 도감 — 과목 → 검색 쿼리 매핑(순수). 공개 과목명만(콘텐츠 0).
 */
import { buildSubjectAtlas, subjectQuery } from '../conceptAtlas';
import { examSubjects } from '../examTaxonomy';

describe('conceptAtlas', () => {
  it('subjectQuery: 공백 정리', () => {
    expect(subjectQuery('  내과  ')).toBe('내과');
  });

  it('buildSubjectAtlas: 과목별 엔트리(query=과목명)', () => {
    const atlas = buildSubjectAtlas('kmle');
    expect(atlas.length).toBe(examSubjects('kmle').length);
    expect(atlas[0]).toEqual({ subject: '내과', query: '내과' });
    expect(atlas.every((e) => e.subject === e.query)).toBe(true);
  });

  it('기종평 = 기초 과목 도감', () => {
    const atlas = buildSubjectAtlas('gijongpyeong');
    expect(atlas.map((e) => e.subject)).toContain('해부학');
  });
});
