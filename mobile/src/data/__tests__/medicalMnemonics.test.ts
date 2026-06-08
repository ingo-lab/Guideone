/**
 * MN01 — medicalMnemonics.ts 시드 데이터 무결성 + SaMD/F250 경계 테스트.
 *
 * 검증 항목:
 *   1. 항목 수 30–50
 *   2. 모든 필드(id / mnemonic / topicKo / category / items[].key·meaningKo) non-empty
 *   3. id 중복 없음 · mnemonic 중복 없음
 *   4. category 값이 MNEMONIC_CATEGORY_META key 에 속함
 *   5. F250 — topicKo / meaningKo 에 금지 액션 동사 명령형 없음
 *      (처방/투여/복용/시행/권고/give/administer/start/treat)
 *   6. SaMD deny — 치료/기준 니모닉 (MONA / JONES / DUKE) 부재
 *   7. PHI 부재 (주민번호 / 실명 패턴)
 *   8. MNEMONIC_CATEGORY_ORDER 와 META 정합성 + 데이터 카테고리 커버
 */

import {
  MEDICAL_MNEMONICS,
  MNEMONIC_CATEGORY_META,
  MNEMONIC_CATEGORY_ORDER,
  type MnemonicCategory,
} from '../medicalMnemonics';

// ---------------------------------------------------------------------------
// F250 banned action-verb imperatives — 교육용 암기 보조는 절대 지시/액션으로
// 표현되어선 안 된다. 한국어 + 영어 액션 동사 모두 금지(대소문자 무시).
// ---------------------------------------------------------------------------

const F250_BANNED_KO = ['처방', '투여', '복용', '시행', '권고'] as const;
const F250_BANNED_EN = ['give', 'administer', 'start', 'treat'] as const;

// SaMD deny — 치료(MONA) / 진단 기준(JONES·DUKE) 니모닉은 절대 포함 X.
const DENY_MNEMONICS = ['MONA', 'JONES', 'DUKE'] as const;

const VALID_CATEGORIES = new Set<string>(Object.keys(MNEMONIC_CATEGORY_META));

// PHI patterns
const RESIDENT_ID_RE = /\d{6}-[1-4]\d{6}/; // 주민번호
const REAL_NAME_RE = /환자\s*[가-힣]{2,4}\s*(씨|님)/; // "환자 홍길동 씨"

// ---------------------------------------------------------------------------
// 1. Count 30–50
// ---------------------------------------------------------------------------

describe('MEDICAL_MNEMONICS — 항목 수', () => {
  test('배열이며 30–50 항목', () => {
    expect(Array.isArray(MEDICAL_MNEMONICS)).toBe(true);
    expect(MEDICAL_MNEMONICS.length).toBeGreaterThanOrEqual(30);
    expect(MEDICAL_MNEMONICS.length).toBeLessThanOrEqual(50);
  });
});

// ---------------------------------------------------------------------------
// 2. Required fields non-empty
// ---------------------------------------------------------------------------

describe('스키마 — 모든 필드 non-empty', () => {
  MEDICAL_MNEMONICS.forEach((e, i) => {
    test(`[${i}] "${e.mnemonic}" — id/mnemonic/topicKo/category non-empty`, () => {
      expect(typeof e.id).toBe('string');
      expect(e.id.trim().length).toBeGreaterThan(0);

      expect(typeof e.mnemonic).toBe('string');
      expect(e.mnemonic.trim().length).toBeGreaterThan(0);

      expect(typeof e.topicKo).toBe('string');
      expect(e.topicKo.trim().length).toBeGreaterThan(0);

      expect(typeof e.category).toBe('string');
      expect(e.category.trim().length).toBeGreaterThan(0);
    });

    test(`[${i}] "${e.mnemonic}" — items 비어있지 않고 각 항목 key/meaningKo non-empty`, () => {
      expect(Array.isArray(e.items)).toBe(true);
      expect(e.items.length).toBeGreaterThan(0);
      e.items.forEach((it) => {
        expect(typeof it.key).toBe('string');
        expect(it.key.trim().length).toBeGreaterThan(0);
        expect(typeof it.meaningKo).toBe('string');
        expect(it.meaningKo.trim().length).toBeGreaterThan(0);
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 3. No duplicate ids / mnemonics
// ---------------------------------------------------------------------------

describe('id / mnemonic 중복 없음', () => {
  test('모든 id 가 고유함', () => {
    const seen = new Map<string, number>();
    MEDICAL_MNEMONICS.forEach((e) => seen.set(e.id, (seen.get(e.id) ?? 0) + 1));
    const dups = [...seen.entries()].filter(([, n]) => n > 1).map(([k, n]) => `${k} ×${n}`);
    expect(dups).toEqual([]);
  });

  test('모든 mnemonic 이 고유함', () => {
    const seen = new Map<string, number>();
    MEDICAL_MNEMONICS.forEach((e) => seen.set(e.mnemonic, (seen.get(e.mnemonic) ?? 0) + 1));
    const dups = [...seen.entries()].filter(([, n]) => n > 1).map(([k, n]) => `${k} ×${n}`);
    expect(dups).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 4. Category enum
// ---------------------------------------------------------------------------

describe('category — 유효한 값만', () => {
  test('모든 category 가 MNEMONIC_CATEGORY_META 에 정의됨', () => {
    const invalid = MEDICAL_MNEMONICS.filter((e) => !VALID_CATEGORIES.has(e.category)).map(
      (e) => `${e.mnemonic}: "${e.category}"`,
    );
    expect(invalid).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 5. F250 — no imperative action verbs in topicKo / meaningKo
// ---------------------------------------------------------------------------

describe('F250 — topicKo / meaningKo 에 금지 액션 동사 없음', () => {
  test('한국어 액션 동사 sweep — 위반 없음', () => {
    const violations: string[] = [];
    MEDICAL_MNEMONICS.forEach((e) => {
      F250_BANNED_KO.forEach((word) => {
        if (e.topicKo.includes(word)) {
          violations.push(`${e.mnemonic} topicKo: "${word}"`);
        }
        e.items.forEach((it) => {
          if (it.meaningKo.includes(word)) {
            violations.push(`${e.mnemonic} [${it.key}] meaningKo: "${word}"`);
          }
        });
      });
    });
    expect(violations).toEqual([]);
  });

  test('영어 액션 동사 sweep (대소문자 무시) — 위반 없음', () => {
    const violations: string[] = [];
    MEDICAL_MNEMONICS.forEach((e) => {
      const topic = e.topicKo.toLowerCase();
      F250_BANNED_EN.forEach((word) => {
        if (topic.includes(word)) {
          violations.push(`${e.mnemonic} topicKo: "${word}"`);
        }
        e.items.forEach((it) => {
          if (it.meaningKo.toLowerCase().includes(word)) {
            violations.push(`${e.mnemonic} [${it.key}] meaningKo: "${word}"`);
          }
        });
      });
    });
    expect(violations).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 6. SaMD deny — treatment/criteria mnemonics absent
// ---------------------------------------------------------------------------

describe('SaMD 경계 — 치료/진단기준 니모닉 부재', () => {
  test('MONA / JONES / DUKE 가 mnemonic 또는 id 에 존재하지 않음', () => {
    const present = MEDICAL_MNEMONICS.flatMap((e) => {
      const m = e.mnemonic.toUpperCase();
      const id = e.id.toUpperCase();
      return DENY_MNEMONICS.filter(
        (deny) => m === deny || m.includes(deny) || id.includes(deny),
      ).map((deny) => `${deny} (in ${e.mnemonic})`);
    });
    expect(present).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 7. PHI absence
// ---------------------------------------------------------------------------

describe('PHI — 주민번호 / 실명 패턴 없음', () => {
  test('mnemonic + topicKo + items 전수 검사', () => {
    const violations: string[] = [];
    MEDICAL_MNEMONICS.forEach((e) => {
      const blob = `${e.mnemonic} ${e.topicKo} ${e.items
        .map((it) => `${it.key} ${it.meaningKo}`)
        .join(' ')}`;
      if (RESIDENT_ID_RE.test(blob) || REAL_NAME_RE.test(blob)) {
        violations.push(e.mnemonic);
      }
    });
    expect(violations).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 8. Category metadata integrity
// ---------------------------------------------------------------------------

describe('카테고리 메타데이터 정합성', () => {
  test('MNEMONIC_CATEGORY_ORDER 의 모든 key 가 META 에 존재', () => {
    MNEMONIC_CATEGORY_ORDER.forEach((c: MnemonicCategory) => {
      expect(MNEMONIC_CATEGORY_META[c]).toBeDefined();
      expect(MNEMONIC_CATEGORY_META[c].ko.length).toBeGreaterThan(0);
      expect(MNEMONIC_CATEGORY_META[c].en.length).toBeGreaterThan(0);
    });
  });

  test('ORDER 에 중복 없음 + META key 와 동일 집합', () => {
    expect(new Set(MNEMONIC_CATEGORY_ORDER).size).toBe(MNEMONIC_CATEGORY_ORDER.length);
    expect([...MNEMONIC_CATEGORY_ORDER].sort()).toEqual(
      Object.keys(MNEMONIC_CATEGORY_META).sort(),
    );
  });

  test('데이터에 등장하는 모든 카테고리가 ORDER 에 포함됨', () => {
    const present = new Set(MEDICAL_MNEMONICS.map((e) => e.category));
    const missing = [...present].filter(
      (c) => !MNEMONIC_CATEGORY_ORDER.includes(c as MnemonicCategory),
    );
    expect(missing).toEqual([]);
  });
});
