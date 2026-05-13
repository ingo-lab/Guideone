/**
 * R166a — guidelineChanges.ts unit tests.
 *
 * 검증 항목:
 *   1. 총 항목 수가 10개 이상
 *   2. 필수 필드 (id / guidelineId / society / publishedDate / versionLabel /
 *      department / departmentKo / summary / scopeTopics / sourceUrl /
 *      relevantSegments) 가 모두 비어있지 않음
 *   3. F250 audit — summary / scopeTopics 에 액션 동사 0회
 *      ("처방" / "투여" / "시행" / "권고" / "처치")
 *   4. sourceUrl 이 http(s):// 로 시작하는 유효한 형식
 *   5. publishedDate 가 YYYY-MM-DD ISO 형식
 *   6. department code 가 departmentPresets.ts 의 valid DepartmentCode
 *   7. relevantSegments 가 RelevantSegment union 값만 포함
 *   8. 모든 id 가 고유
 *   9. scopeTopics 가 배열 (길이 1 이상)
 *  10. getSortedChanges() 가 내림차순 날짜 정렬 반환
 *  11. getChangesByDepartment() 가 해당 department 만 반환
 *  12. getChangesForSegment() 가 해당 segment 포함 항목만 반환
 *  13. getUniqueSocieties() 가 중복 없는 정렬된 배열 반환
 */

import { ALL_DEPARTMENT_CODES } from '../departmentPresets';
import {
  GUIDELINE_CHANGES,
  getChangesByDepartment,
  getChangesForSegment,
  getSortedChanges,
  getUniqueSocieties,
  type GuidelineChange,
  type RelevantSegment,
} from '../guidelineChanges';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const F250_BANNED_WORDS = ['처방', '투여', '시행', '권고', '처치'];

const VALID_SEGMENTS: RelevantSegment[] = [
  'intern',
  'r1',
  'r2',
  'r3',
  'r4',
  'attending',
  'private',
  'researcher',
];

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// ---------------------------------------------------------------------------
// Helper
// ---------------------------------------------------------------------------

function assertF250(field: string, value: string, entryId: string): void {
  F250_BANNED_WORDS.forEach((word) => {
    if (value.includes(word)) {
      throw new Error(
        `F250 violation: entry "${entryId}" field "${field}" contains banned word "${word}"`,
      );
    }
  });
}

// ---------------------------------------------------------------------------
// Test 1 — 총 항목 수
// ---------------------------------------------------------------------------

it('GUIDELINE_CHANGES has at least 10 entries', () => {
  expect(GUIDELINE_CHANGES.length).toBeGreaterThanOrEqual(10);
});

// ---------------------------------------------------------------------------
// Test 2 — 필수 필드 비어있지 않음
// ---------------------------------------------------------------------------

it('every entry has non-empty required string fields', () => {
  for (const entry of GUIDELINE_CHANGES) {
    const stringFields: Array<keyof GuidelineChange> = [
      'id',
      'guidelineId',
      'society',
      'publishedDate',
      'versionLabel',
      'department',
      'departmentKo',
      'summary',
      'sourceUrl',
    ];
    for (const field of stringFields) {
      const val = entry[field];
      expect(typeof val).toBe('string');
      expect((val as string).length).toBeGreaterThan(0);
    }
    expect(Array.isArray(entry.scopeTopics)).toBe(true);
    expect(Array.isArray(entry.relevantSegments)).toBe(true);
  }
});

// ---------------------------------------------------------------------------
// Test 3 — F250 audit
// ---------------------------------------------------------------------------

it('F250: summary and scopeTopics contain no banned action words', () => {
  for (const entry of GUIDELINE_CHANGES) {
    assertF250('summary', entry.summary, entry.id);
    for (const topic of entry.scopeTopics) {
      assertF250('scopeTopics', topic, entry.id);
    }
  }
});

// ---------------------------------------------------------------------------
// Test 4 — sourceUrl 유효 형식
// ---------------------------------------------------------------------------

it('every sourceUrl starts with https:// or http://', () => {
  for (const entry of GUIDELINE_CHANGES) {
    expect(entry.sourceUrl).toMatch(/^https?:\/\//);
  }
});

// ---------------------------------------------------------------------------
// Test 5 — publishedDate ISO format (YYYY-MM-DD)
// ---------------------------------------------------------------------------

it('every publishedDate matches YYYY-MM-DD format and is a valid date', () => {
  for (const entry of GUIDELINE_CHANGES) {
    expect(entry.publishedDate).toMatch(ISO_DATE_RE);
    const d = new Date(entry.publishedDate);
    expect(isNaN(d.getTime())).toBe(false);
  }
});

// ---------------------------------------------------------------------------
// Test 6 — department code 가 valid DepartmentCode
// ---------------------------------------------------------------------------

it('every department is a valid DepartmentCode from departmentPresets', () => {
  for (const entry of GUIDELINE_CHANGES) {
    expect(ALL_DEPARTMENT_CODES).toContain(entry.department);
  }
});

// ---------------------------------------------------------------------------
// Test 7 — relevantSegments 가 valid RelevantSegment 값만 포함
// ---------------------------------------------------------------------------

it('every relevantSegment value is a valid RelevantSegment and array is non-empty', () => {
  for (const entry of GUIDELINE_CHANGES) {
    expect(entry.relevantSegments.length).toBeGreaterThan(0);
    for (const seg of entry.relevantSegments) {
      expect(VALID_SEGMENTS).toContain(seg);
    }
  }
});

// ---------------------------------------------------------------------------
// Test 8 — 고유 id
// ---------------------------------------------------------------------------

it('all entry ids are unique', () => {
  const ids = GUIDELINE_CHANGES.map((e) => e.id);
  const unique = new Set(ids);
  expect(unique.size).toBe(ids.length);
});

// ---------------------------------------------------------------------------
// Test 9 — scopeTopics 배열 길이 1 이상
// ---------------------------------------------------------------------------

it('every entry has at least 1 scopeTopic', () => {
  for (const entry of GUIDELINE_CHANGES) {
    expect(entry.scopeTopics.length).toBeGreaterThanOrEqual(1);
  }
});

// ---------------------------------------------------------------------------
// Test 10 — getSortedChanges() 내림차순 날짜 정렬
// ---------------------------------------------------------------------------

it('getSortedChanges returns entries in descending publishedDate order', () => {
  const sorted = getSortedChanges();
  expect(sorted.length).toBe(GUIDELINE_CHANGES.length);
  for (let i = 0; i < sorted.length - 1; i++) {
    const curr = new Date(sorted[i].publishedDate).getTime();
    const next = new Date(sorted[i + 1].publishedDate).getTime();
    expect(curr).toBeGreaterThanOrEqual(next);
  }
});

// ---------------------------------------------------------------------------
// Test 11 — getChangesByDepartment() 필터 정확성
// ---------------------------------------------------------------------------

it('getChangesByDepartment returns only entries matching the given department', () => {
  const imEntries = getChangesByDepartment('im');
  expect(imEntries.length).toBeGreaterThan(0);
  for (const entry of imEntries) {
    expect(entry.department).toBe('im');
  }

  const anesthEntries = getChangesByDepartment('anesth');
  expect(anesthEntries.length).toBeGreaterThan(0);
  for (const entry of anesthEntries) {
    expect(entry.department).toBe('anesth');
  }
});

// ---------------------------------------------------------------------------
// Test 12 — getChangesForSegment() 필터 정확성
// ---------------------------------------------------------------------------

it('getChangesForSegment returns only entries that include the given segment', () => {
  const r2Entries = getChangesForSegment('r2');
  expect(r2Entries.length).toBeGreaterThan(0);
  for (const entry of r2Entries) {
    expect(entry.relevantSegments).toContain('r2');
  }

  const researcherEntries = getChangesForSegment('researcher');
  expect(researcherEntries.length).toBeGreaterThan(0);
  for (const entry of researcherEntries) {
    expect(entry.relevantSegments).toContain('researcher');
  }
});

// ---------------------------------------------------------------------------
// Test 13 — getUniqueSocieties() 중복 없는 정렬 배열
// ---------------------------------------------------------------------------

it('getUniqueSocieties returns a sorted array with no duplicates', () => {
  const societies = getUniqueSocieties();
  expect(societies.length).toBeGreaterThan(0);

  const unique = new Set(societies);
  expect(unique.size).toBe(societies.length);

  for (let i = 0; i < societies.length - 1; i++) {
    expect(societies[i].localeCompare(societies[i + 1], 'ko')).toBeLessThanOrEqual(0);
  }
});
