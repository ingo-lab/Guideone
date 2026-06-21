/**
 * 과목 → 세부분과 드릴다운 — 공개 분과명·검색 쿼리만(콘텐츠 0).
 * 내과 세부는 specialtyTaxonomy 와 정합(SPECIALTY_PARENT 검증).
 */
import {
  subjectSubspecialties,
  hasSubspecialties,
} from '../subjectSubspecialties';
import { SPECIALTY_PARENT } from '@/data/specialtyTaxonomy';

describe('subjectSubspecialties', () => {
  it('내과 → 8개 세부분과, query=과목+분과', () => {
    const subs = subjectSubspecialties('내과');
    expect(subs).toHaveLength(8);
    expect(subs.map((s) => s.labelKo)).toContain('순환기');
    expect(subs.map((s) => s.labelKo)).toContain('신장');
    expect(subs[0]?.query).toBe('내과 순환기');
  });

  it('외과 → 표준 세부 분류(위장관·간담췌·혈관 등)', () => {
    const labels = subjectSubspecialties('외과').map((s) => s.labelKo);
    expect(labels).toContain('간담췌');
    expect(labels).toContain('혈관');
  });

  it('공백 정리', () => {
    expect(subjectSubspecialties('  내과 ')[0]?.query).toBe('내과 순환기');
  });

  it('세부 없는 과목 → 빈 배열', () => {
    expect(subjectSubspecialties('피부과')).toEqual([]);
    expect(hasSubspecialties('피부과')).toBe(false);
    expect(hasSubspecialties('내과')).toBe(true);
  });

  it('내과 세부분과 코드는 모두 specialtyTaxonomy 의 internal_medicine 자식', () => {
    for (const sub of subjectSubspecialties('내과')) {
      expect(sub.code).toBeDefined();
      expect(SPECIALTY_PARENT[sub.code!]).toBe('internal_medicine');
    }
  });

  it('피부/안과는 내과 세부에서 제외(별도 과목 — taxonomy fallback 미반영)', () => {
    const labels = subjectSubspecialties('내과').map((s) => s.labelKo);
    expect(labels).not.toContain('피부');
    expect(labels).not.toContain('안과');
  });
});
