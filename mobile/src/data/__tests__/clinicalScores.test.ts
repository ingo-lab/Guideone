/**
 * Round 165 — clinicalScores.ts unit tests
 *
 * 검증 항목:
 *   1. 모든 score 가 필수 필드 (nameKo / range / sourceUrl) 를 가짐
 *   2. sourceUrl 이 한국 학회 도메인 (https://*.or.kr 패턴)
 *   3. F250 audit: description / whenToUse 에 액션 동사 0회
 *      ("처방" / "투여" / "시행" / "권고" / "처치")
 *   4. getClinicalScore / getClinicalScores 헬퍼 동작
 *   5. scoresByOption 매핑의 id 가 모두 CLINICAL_SCORES 에 존재함
 */

import {
  CLINICAL_SCORES,
  getClinicalScore,
  getClinicalScores,
  type ClinicalScore,
} from '../clinicalScores';
import { PRESETS } from '../displayStatusPresets';

// ---------------------------------------------------------------------------
// F250 금지 단어
// ---------------------------------------------------------------------------

const F250_BANNED_WORDS = ['처방', '투여', '시행', '권고', '처치'];

function assertF250(field: string, value: string, scoreId: string): void {
  F250_BANNED_WORDS.forEach((word) => {
    if (value.includes(word)) {
      throw new Error(
        `F250 violation: score "${scoreId}" field "${field}" contains banned word "${word}" — value: "${value}"`,
      );
    }
  });
}

// ---------------------------------------------------------------------------
// 1. 필수 필드 존재 여부
// ---------------------------------------------------------------------------

describe('CLINICAL_SCORES — 필수 필드', () => {
  const entries = Object.entries(CLINICAL_SCORES) as [string, ClinicalScore][];

  test('CLINICAL_SCORES 에 최소 9개 항목 존재', () => {
    expect(entries.length).toBeGreaterThanOrEqual(9);
  });

  test.each(entries)('"%s" — id 가 키와 일치', (_key, score) => {
    expect(score.id).toBe(_key);
  });

  test.each(entries)('"%s" — nameKo 비어있지 않음', (_key, score) => {
    expect(score.nameKo.trim().length).toBeGreaterThan(0);
  });

  test.each(entries)('"%s" — nameEn 비어있지 않음', (_key, score) => {
    expect(score.nameEn.trim().length).toBeGreaterThan(0);
  });

  test.each(entries)('"%s" — range 비어있지 않음', (_key, score) => {
    expect(score.range.trim().length).toBeGreaterThan(0);
  });

  test.each(entries)('"%s" — sourceUrl 비어있지 않음', (_key, score) => {
    expect(score.sourceUrl.trim().length).toBeGreaterThan(0);
  });

  test.each(entries)('"%s" — description 비어있지 않음', (_key, score) => {
    expect(score.description.trim().length).toBeGreaterThan(0);
  });

  test.each(entries)('"%s" — whenToUse 비어있지 않음', (_key, score) => {
    expect(score.whenToUse.trim().length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// 2. sourceUrl 한국 학회 도메인 검증
// ---------------------------------------------------------------------------

describe('CLINICAL_SCORES — sourceUrl 한국 학회 도메인', () => {
  const entries = Object.entries(CLINICAL_SCORES) as [string, ClinicalScore][];
  // 허용: https:// + .or.kr / .ac.kr / .go.kr
  const KOREAN_DOMAIN_RE = /^https:\/\/.+\.(or|ac|go)\.kr/;

  test.each(entries)('"%s" — sourceUrl 이 한국 도메인 패턴 충족', (_key, score) => {
    expect(KOREAN_DOMAIN_RE.test(score.sourceUrl)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 3. F250 audit
// ---------------------------------------------------------------------------

describe('F250 audit — description / whenToUse 액션 동사 금지', () => {
  const entries = Object.entries(CLINICAL_SCORES) as [string, ClinicalScore][];

  test.each(entries)('"%s" description — F250 준수', (key, score) => {
    expect(() => assertF250('description', score.description, key)).not.toThrow();
  });

  test.each(entries)('"%s" whenToUse — F250 준수', (key, score) => {
    expect(() => assertF250('whenToUse', score.whenToUse, key)).not.toThrow();
  });
});

// ---------------------------------------------------------------------------
// 4. getClinicalScore / getClinicalScores 헬퍼
// ---------------------------------------------------------------------------

describe('getClinicalScore', () => {
  test('알려진 ID 로 점수 반환', () => {
    const score = getClinicalScore('nihss');
    expect(score).toBeDefined();
    expect(score?.id).toBe('nihss');
    expect(score?.nameKo).toBe('NIHSS');
  });

  test('알 수 없는 ID → undefined 반환', () => {
    expect(getClinicalScore('nonexistent-score-xyz')).toBeUndefined();
  });
});

describe('getClinicalScores', () => {
  test('여러 ID 배열 → ClinicalScore 배열 반환 (순서 보존)', () => {
    const scores = getClinicalScores(['qsofa', 'news2']);
    expect(scores).toHaveLength(2);
    expect(scores[0].id).toBe('qsofa');
    expect(scores[1].id).toBe('news2');
  });

  test('빈 배열 입력 → 빈 배열 반환', () => {
    expect(getClinicalScores([])).toHaveLength(0);
  });

  test('존재하지 않는 ID 는 조용히 건너뜀', () => {
    const scores = getClinicalScores(['nihss', 'bogus-id-xyz', 'ktv']);
    expect(scores).toHaveLength(2);
    expect(scores.map((s) => s.id)).toEqual(['nihss', 'ktv']);
  });
});

// ---------------------------------------------------------------------------
// 5. scoresByOption 매핑 — 참조 id 가 CLINICAL_SCORES 에 존재
// ---------------------------------------------------------------------------

describe('displayStatusPresets scoresByOption — 참조 id 유효성', () => {
  Object.entries(PRESETS).forEach(([presetId, preset]) => {
    if (!preset.scoresByOption) return;

    Object.entries(preset.scoresByOption).forEach(([option, refs]) => {
      refs.forEach((ref) => {
        test(`preset "${presetId}" / option "${option}" / "${ref.id}" — CLINICAL_SCORES 에 존재`, () => {
          expect(CLINICAL_SCORES[ref.id as keyof typeof CLINICAL_SCORES]).toBeDefined();
        });

        test(`preset "${presetId}" / option "${option}" / "${ref.id}" — nameKo 카탈로그와 일치`, () => {
          const catalogScore = CLINICAL_SCORES[ref.id as keyof typeof CLINICAL_SCORES];
          if (catalogScore) {
            expect(ref.nameKo).toBe(catalogScore.nameKo);
          }
        });
      });
    });
  });
});
