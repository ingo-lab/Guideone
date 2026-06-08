/**
 * AB01 — medicalAbbreviations.ts 시드 데이터 무결성 테스트.
 *
 * 검증 항목:
 *   1. 합리적 항목 수 (≥120)
 *   2. 모든 필드(abbr / expansionEn / meaningKo / category) non-empty
 *   3. abbr 중복 키 없음
 *   4. category 값이 ABBREV_CATEGORY_META key 에 속함
 *   5. F250 — meaningKo / expansionEn 에 금지 액션 동사 명령형 없음
 *      (정의형 사전이므로 "처방/투여/시행/권고/처치" 등 명령형 표현 금지)
 *   6. PHI 부재 (주민번호 / 실명 패턴)
 *   7. ABBREV_CATEGORY_ORDER 와 META 정합성
 */

import {
  ABBREV_CATEGORY_META,
  ABBREV_CATEGORY_ORDER,
  MEDICAL_ABBREVIATIONS,
  type AbbrevCategory,
} from '../medicalAbbreviations';

// ---------------------------------------------------------------------------
// F250 banned action-verb imperatives — a definitions glossary must never
// frame an entry as an instruction. We ban the action verbs themselves.
// ---------------------------------------------------------------------------

const F250_BANNED = ['처방', '투여', '시행', '권고', '처치', '복용하세요', '하십시오'] as const;

const VALID_CATEGORIES = new Set<string>(Object.keys(ABBREV_CATEGORY_META));

// PHI patterns
const RESIDENT_ID_RE = /\d{6}-[1-4]\d{6}/; // 주민번호
const REAL_NAME_RE = /환자\s*[가-힣]{2,4}\s*(씨|님)/; // "환자 홍길동 씨"

// ---------------------------------------------------------------------------
// 1. Count
// ---------------------------------------------------------------------------

describe('MEDICAL_ABBREVIATIONS — 항목 수', () => {
  test('배열이며 ≥120 항목', () => {
    expect(Array.isArray(MEDICAL_ABBREVIATIONS)).toBe(true);
    expect(MEDICAL_ABBREVIATIONS.length).toBeGreaterThanOrEqual(120);
  });
});

// ---------------------------------------------------------------------------
// 2. Required fields non-empty
// ---------------------------------------------------------------------------

describe('스키마 — 모든 필드 non-empty', () => {
  MEDICAL_ABBREVIATIONS.forEach((e, i) => {
    test(`[${i}] "${e.abbr}" — abbr/expansionEn/meaningKo/category 모두 non-empty`, () => {
      expect(typeof e.abbr).toBe('string');
      expect(e.abbr.trim().length).toBeGreaterThan(0);

      expect(typeof e.expansionEn).toBe('string');
      expect(e.expansionEn.trim().length).toBeGreaterThan(0);

      expect(typeof e.meaningKo).toBe('string');
      expect(e.meaningKo.trim().length).toBeGreaterThan(0);

      expect(typeof e.category).toBe('string');
      expect(e.category.trim().length).toBeGreaterThan(0);
    });
  });
});

// ---------------------------------------------------------------------------
// 2b. alsoMeans (동음이의 대체 의미) — 선택적이지만, 존재하면 well-formed.
// ---------------------------------------------------------------------------

describe('스키마 — alsoMeans(동음이의) 항목 well-formed', () => {
  test('alsoMeans 는 (있다면) 배열이며 각 항목의 expansionEn/meaningKo 가 non-empty', () => {
    const violations: string[] = [];
    MEDICAL_ABBREVIATIONS.forEach((e) => {
      if (e.alsoMeans === undefined) return;
      if (!Array.isArray(e.alsoMeans)) {
        violations.push(`${e.abbr}: alsoMeans 가 배열이 아님`);
        return;
      }
      expect(e.alsoMeans.length).toBeGreaterThan(0);
      e.alsoMeans.forEach((alt, j) => {
        if (typeof alt.expansionEn !== 'string' || alt.expansionEn.trim().length === 0) {
          violations.push(`${e.abbr}.alsoMeans[${j}]: expansionEn empty`);
        }
        if (typeof alt.meaningKo !== 'string' || alt.meaningKo.trim().length === 0) {
          violations.push(`${e.abbr}.alsoMeans[${j}]: meaningKo empty`);
        }
        if (alt.category !== undefined) {
          if (typeof alt.category !== 'string' || !VALID_CATEGORIES.has(alt.category)) {
            violations.push(`${e.abbr}.alsoMeans[${j}]: invalid category "${alt.category}"`);
          }
        }
      });
    });
    expect(violations).toEqual([]);
  });

  test('alsoMeans 를 가진 항목이 최소 10개 이상 존재 (동음이의 커버리지)', () => {
    const withAlts = MEDICAL_ABBREVIATIONS.filter(
      (e) => e.alsoMeans !== undefined && e.alsoMeans.length > 0,
    );
    expect(withAlts.length).toBeGreaterThanOrEqual(10);
  });
});

// ---------------------------------------------------------------------------
// 3. No duplicate abbr keys
// ---------------------------------------------------------------------------

describe('abbr 중복 없음', () => {
  test('모든 abbr 가 고유함', () => {
    const seen = new Map<string, number>();
    MEDICAL_ABBREVIATIONS.forEach((e) => {
      seen.set(e.abbr, (seen.get(e.abbr) ?? 0) + 1);
    });
    const dups = [...seen.entries()].filter(([, n]) => n > 1).map(([k, n]) => `${k} ×${n}`);
    expect(dups).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 4. Category enum
// ---------------------------------------------------------------------------

describe('category — 유효한 값만', () => {
  test('모든 category 가 ABBREV_CATEGORY_META 에 정의됨', () => {
    const invalid = MEDICAL_ABBREVIATIONS.filter((e) => !VALID_CATEGORIES.has(e.category)).map(
      (e) => `${e.abbr}: "${e.category}"`,
    );
    expect(invalid).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 5. F250 — no imperative action verbs in definitions
// ---------------------------------------------------------------------------

describe('F250 — meaningKo / expansionEn 에 금지 액션 동사 없음', () => {
  test('meaningKo sweep — 위반 없음', () => {
    const violations: string[] = [];
    MEDICAL_ABBREVIATIONS.forEach((e) => {
      F250_BANNED.forEach((word) => {
        if (e.meaningKo.includes(word)) {
          violations.push(`${e.abbr} meaningKo: "${word}"`);
        }
      });
    });
    expect(violations).toEqual([]);
  });

  test('expansionEn sweep — 한국어 금지어 없음', () => {
    const violations: string[] = [];
    MEDICAL_ABBREVIATIONS.forEach((e) => {
      F250_BANNED.forEach((word) => {
        if (e.expansionEn.includes(word)) {
          violations.push(`${e.abbr} expansionEn: "${word}"`);
        }
      });
    });
    expect(violations).toEqual([]);
  });

  test('alsoMeans sweep — 동음이의 대체 의미에도 금지 액션 동사 없음', () => {
    const violations: string[] = [];
    MEDICAL_ABBREVIATIONS.forEach((e) => {
      (e.alsoMeans ?? []).forEach((alt, j) => {
        F250_BANNED.forEach((word) => {
          if (alt.meaningKo.includes(word)) {
            violations.push(`${e.abbr}.alsoMeans[${j}] meaningKo: "${word}"`);
          }
          if (alt.expansionEn.includes(word)) {
            violations.push(`${e.abbr}.alsoMeans[${j}] expansionEn: "${word}"`);
          }
        });
      });
    });
    expect(violations).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 6. PHI absence
// ---------------------------------------------------------------------------

describe('PHI — 주민번호 / 실명 패턴 없음', () => {
  test('abbr + expansionEn + meaningKo (+ alsoMeans) 전수 검사', () => {
    const violations: string[] = [];
    MEDICAL_ABBREVIATIONS.forEach((e) => {
      const altBlob = (e.alsoMeans ?? [])
        .map((alt) => `${alt.expansionEn} ${alt.meaningKo}`)
        .join(' ');
      const blob = `${e.abbr} ${e.expansionEn} ${e.meaningKo} ${altBlob}`;
      if (RESIDENT_ID_RE.test(blob) || REAL_NAME_RE.test(blob)) {
        violations.push(e.abbr);
      }
    });
    expect(violations).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 7. Category metadata integrity
// ---------------------------------------------------------------------------

describe('카테고리 메타데이터 정합성', () => {
  test('ABBREV_CATEGORY_ORDER 의 모든 key 가 META 에 존재', () => {
    ABBREV_CATEGORY_ORDER.forEach((c: AbbrevCategory) => {
      expect(ABBREV_CATEGORY_META[c]).toBeDefined();
      expect(ABBREV_CATEGORY_META[c].ko.length).toBeGreaterThan(0);
      expect(ABBREV_CATEGORY_META[c].en.length).toBeGreaterThan(0);
    });
  });

  test('ORDER 에 중복 없음 + META key 와 동일 집합', () => {
    expect(new Set(ABBREV_CATEGORY_ORDER).size).toBe(ABBREV_CATEGORY_ORDER.length);
    expect([...ABBREV_CATEGORY_ORDER].sort()).toEqual(Object.keys(ABBREV_CATEGORY_META).sort());
  });

  test('데이터에 등장하는 모든 카테고리가 ORDER 에 포함됨', () => {
    const present = new Set(MEDICAL_ABBREVIATIONS.map((e) => e.category));
    const missing = [...present].filter((c) => !ABBREV_CATEGORY_ORDER.includes(c as AbbrevCategory));
    expect(missing).toEqual([]);
  });
});
