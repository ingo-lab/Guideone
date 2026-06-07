/**
 * Issue #8 — communityDepartments.ts unit tests.
 *
 * Verifies:
 *   1. DEPARTMENTS — non-empty, unique, includes the legacy compose.tsx values.
 *   2. ROLE_LABELS — covers ALL 10 auth Segment roles, non-empty labels.
 *   3. ROLE_ORDER — matches ALL_SEGMENTS set (no missing/extra roles).
 *   4. SEGMENT_LABELS (communityNotes) — now identical to ROLE_LABELS (10 roles).
 *   5. matchesDepartment — 'all' wildcard, exact, substring (소아↔소아과), miss.
 */

import {
  DEPARTMENTS,
  ROLE_LABELS,
  ROLE_ORDER,
  matchesDepartment,
} from '../communityDepartments';
import { SEGMENT_LABELS } from '../communityNotes';
import { ALL_SEGMENTS, type Segment } from '@/stores/auth';

describe('DEPARTMENTS', () => {
  it('is a non-empty list', () => {
    expect(DEPARTMENTS.length).toBeGreaterThan(0);
  });

  it('has no duplicate entries', () => {
    const set = new Set<string>(DEPARTMENTS);
    expect(set.size).toBe(DEPARTMENTS.length);
  });

  it('preserves the legacy compose.tsx department values', () => {
    // Spot-check the values that existing seed posts are tagged with.
    for (const dept of ['내과', '순환기', '응급의학', '신경과', '중환자', '외과']) {
      expect(DEPARTMENTS).toContain(dept);
    }
  });
});

describe('ROLE_LABELS', () => {
  it('covers all 10 auth Segment roles', () => {
    for (const seg of ALL_SEGMENTS) {
      expect(ROLE_LABELS[seg]).toBeTruthy();
    }
    expect(Object.keys(ROLE_LABELS).sort()).toEqual([...ALL_SEGMENTS].sort());
  });

  it('includes the four roles missing from the legacy 6-role label map', () => {
    const newRoles: Segment[] = ['student', 'intern', 'researcher', 'private'];
    for (const r of newRoles) {
      expect(ROLE_LABELS[r]).toBeTruthy();
    }
  });
});

describe('ROLE_ORDER', () => {
  it('contains exactly the auth Segment roles (no missing / extra)', () => {
    expect([...ROLE_ORDER].sort()).toEqual([...ALL_SEGMENTS].sort());
  });
});

describe('SEGMENT_LABELS (communityNotes) is now the full role map', () => {
  it('covers all 10 roles via ROLE_LABELS', () => {
    for (const seg of ALL_SEGMENTS) {
      expect(SEGMENT_LABELS[seg]).toBe(ROLE_LABELS[seg]);
    }
  });
});

describe('matchesDepartment', () => {
  it("'all' matches anything, including undefined", () => {
    expect(matchesDepartment('all', '순환기')).toBe(true);
    expect(matchesDepartment('all', undefined)).toBe(true);
  });

  it('returns false when the row has no department and a filter is active', () => {
    expect(matchesDepartment('순환기', undefined)).toBe(false);
  });

  it('matches exactly', () => {
    expect(matchesDepartment('순환기', '순환기')).toBe(true);
  });

  it('matches via substring (소아 ↔ 소아과, 응급의학 ↔ 응급)', () => {
    expect(matchesDepartment('소아', '소아과')).toBe(true);
    expect(matchesDepartment('소아과', '소아')).toBe(true);
    expect(matchesDepartment('응급의학', '응급')).toBe(true);
    expect(matchesDepartment('응급', '응급의학')).toBe(true);
  });

  it('does not match unrelated departments', () => {
    expect(matchesDepartment('순환기', '외과')).toBe(false);
    expect(matchesDepartment('내과', '신경과')).toBe(false);
  });
});
