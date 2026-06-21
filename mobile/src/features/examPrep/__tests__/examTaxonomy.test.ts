/**
 * 본과 시험 택소노미 — 공개 과목/시험명 구조만(콘텐츠 0). F250 명사형.
 */
import {
  EXAM_TYPES,
  getExamType,
  examSubjects,
  progressKey,
} from '../examTaxonomy';

const BANNED_VERBS = ['처방', '권고', '시행', '투여', '처치'];

describe('examTaxonomy', () => {
  it('3종(기종평·임종평·국시) · id 고유', () => {
    expect(EXAM_TYPES.map((e) => e.id)).toEqual(['gijongpyeong', 'imjongpyeong', 'kmle']);
    expect(new Set(EXAM_TYPES.map((e) => e.id)).size).toBe(3);
  });

  it('기종평=기초 도메인, 해부/생리 포함', () => {
    const g = getExamType('gijongpyeong');
    expect(g?.domain).toBe('basic');
    expect(g?.shortKo).toBe('기종평');
    expect(g?.subjects).toContain('해부학');
    expect(g?.subjects).toContain('생리학');
  });

  it('임종평·국시=임상 도메인, 내과/외과 포함', () => {
    for (const id of ['imjongpyeong', 'kmle'] as const) {
      const e = getExamType(id);
      expect(['clinical', 'national']).toContain(e?.domain);
      expect(e?.subjects).toContain('내과');
      expect(e?.subjects).toContain('외과');
    }
  });

  it('getExamType: 미존재 → null', () => {
    expect(getExamType('nope')).toBeNull();
  });

  it('examSubjects: 미존재 → []', () => {
    expect(examSubjects('nope')).toEqual([]);
    expect(examSubjects('kmle').length).toBeGreaterThan(0);
  });

  it('progressKey: examType:subject', () => {
    expect(progressKey('kmle', '내과')).toBe('kmle:내과');
  });

  it('F250 — 과목/시험명에 액션 동사 없음(명사형)', () => {
    for (const e of EXAM_TYPES) {
      const all = [e.labelKo, e.shortKo, ...e.subjects].join(' ');
      for (const v of BANNED_VERBS) {
        expect(all).not.toContain(v);
      }
    }
  });
});
