/**
 * RS01 — sharing.ts unit tests
 *
 * Tests the NEW sharing service (distinct from the KR02 share.ts).
 * This module exposes buildSharePayload() and formatForClipboard().
 *
 * Coverage:
 *   1. buildSharePayload — correct payload shape for all content types
 *   2. buildSharePayload — deep link format (guideone:// scheme)
 *   3. buildSharePayload — webFallback contains guideone.app domain
 *   4. formatForClipboard — non-empty output
 *   5. formatForClipboard — includes the title
 *   6. formatForClipboard — includes "GuideOne" app name
 *   7. formatForClipboard — includes the deep link
 *   8. F250 guard — no banned action verbs in formatted output
 *   9. Edge case — empty title/summary handled gracefully
 *  10. Edge case — special characters in title don't break formatting
 *  11. Edge case — Korean characters preserved correctly
 */

import {
  buildSharePayload,
  formatForClipboard,
} from '../sharing';

import type { ShareableContentType, SharePayload } from '../sharing';

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const ALL_TYPES: ShareableContentType[] = [
  'guideline',
  'tip',
  'paper',
  'score',
  'drug',
  'protocol',
  'checklist',
  'collection',
];

function makePayload(overrides: Partial<SharePayload> = {}): SharePayload {
  return buildSharePayload(
    (overrides.type as ShareableContentType) ?? 'guideline',
    overrides.id ?? 'test-001',
    overrides.titleKo ?? '고혈압 임상 정보',
    overrides.summary ?? '수축기 혈압 140 mmHg 이상일 때 참고 자료',
  );
}

// ---------------------------------------------------------------------------
// 1. buildSharePayload — correct shape for each content type
// ---------------------------------------------------------------------------

describe('buildSharePayload — payload shape', () => {
  it('returns an object with all required fields', () => {
    const payload = makePayload();
    expect(payload).toHaveProperty('type');
    expect(payload).toHaveProperty('id');
    expect(payload).toHaveProperty('titleKo');
    expect(payload).toHaveProperty('summary');
    expect(payload).toHaveProperty('deepLink');
    expect(payload).toHaveProperty('webFallback');
  });

  it('preserves the provided type', () => {
    for (const type of ALL_TYPES) {
      const payload = buildSharePayload(type, 'abc', '제목', '요약');
      expect(payload.type).toBe(type);
    }
  });

  it('preserves the provided id', () => {
    const payload = buildSharePayload('score', 'CHA2DS2-VASC', '점수', '설명');
    expect(payload.id).toBe('CHA2DS2-VASC');
  });

  it('preserves the provided titleKo', () => {
    const payload = buildSharePayload('tip', 'tip-001', '임상 팁 제목', '요약');
    expect(payload.titleKo).toBe('임상 팁 제목');
  });

  it('preserves the provided summary', () => {
    const payload = buildSharePayload('paper', 'pmid-123', '논문 제목', '이 논문의 핵심 내용');
    expect(payload.summary).toBe('이 논문의 핵심 내용');
  });

  it('builds correct payload for type=guideline', () => {
    const payload = buildSharePayload('guideline', 'KSC-2024', '심장학회 가이드라인', '참고 내용');
    expect(payload.type).toBe('guideline');
    expect(payload.id).toBe('KSC-2024');
  });

  it('builds correct payload for type=drug', () => {
    const payload = buildSharePayload('drug', 'metformin', '메트포르민', '당뇨 참고 자료');
    expect(payload.type).toBe('drug');
    expect(payload.id).toBe('metformin');
  });

  it('builds correct payload for type=collection', () => {
    const payload = buildSharePayload('collection', 'col-007', '내과 컬렉션', '모음집 설명');
    expect(payload.type).toBe('collection');
    expect(payload.id).toBe('col-007');
  });
});

// ---------------------------------------------------------------------------
// 2. buildSharePayload — deep link format
// ---------------------------------------------------------------------------

describe('buildSharePayload — deepLink format', () => {
  it('deep link starts with "guideone://"', () => {
    const payload = makePayload();
    expect(payload.deepLink).toMatch(/^guideone:\/\//);
  });

  it('deep link contains the content type', () => {
    for (const type of ALL_TYPES) {
      const payload = buildSharePayload(type, 'some-id', '제목', '요약');
      expect(payload.deepLink).toContain(type);
    }
  });

  it('deep link contains the content id', () => {
    const payload = buildSharePayload('score', 'WELLS-PE-score', '점수 이름', '요약');
    expect(payload.deepLink).toContain('WELLS-PE-score');
  });

  it('deep link is a non-empty string', () => {
    const payload = makePayload();
    expect(typeof payload.deepLink).toBe('string');
    expect(payload.deepLink.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// 3. buildSharePayload — webFallback contains guideone.app
// ---------------------------------------------------------------------------

describe('buildSharePayload — webFallback', () => {
  it('webFallback contains "guideone.app"', () => {
    const payload = makePayload();
    expect(payload.webFallback).toContain('guideone.app');
  });

  it('webFallback is a valid URL starting with "https://"', () => {
    const payload = makePayload();
    expect(payload.webFallback).toMatch(/^https:\/\//);
  });

  it('webFallback contains the content type', () => {
    for (const type of ALL_TYPES) {
      const payload = buildSharePayload(type, 'x', '제목', '요약');
      expect(payload.webFallback).toContain(type);
    }
  });

  it('webFallback contains the content id', () => {
    const payload = buildSharePayload('checklist', 'checklist-abc', '체크리스트', '설명');
    expect(payload.webFallback).toContain('checklist-abc');
  });
});

// ---------------------------------------------------------------------------
// 4-7. formatForClipboard — output content
// ---------------------------------------------------------------------------

describe('formatForClipboard — output', () => {
  it('returns a non-empty string', () => {
    const result = formatForClipboard(makePayload());
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('includes the content title', () => {
    const payload = buildSharePayload('guideline', 'g-001', '고혈압 가이드라인 참고', '요약');
    const result = formatForClipboard(payload);
    expect(result).toContain('고혈압 가이드라인 참고');
  });

  it('includes "GuideOne" app name', () => {
    const result = formatForClipboard(makePayload());
    expect(result).toContain('GuideOne');
  });

  it('includes the deep link', () => {
    const payload = makePayload();
    const result = formatForClipboard(payload);
    expect(result).toContain(payload.deepLink);
  });

  it('includes the webFallback URL', () => {
    const payload = makePayload();
    const result = formatForClipboard(payload);
    expect(result).toContain(payload.webFallback);
  });
});

// ---------------------------------------------------------------------------
// 8. F250 guard — no banned action verbs in clipboard output
// ---------------------------------------------------------------------------

describe('formatForClipboard — F250 SaMD content guards', () => {
  const BANNED_VERBS = ['처방', '투여', '권고', '시행', '진단', '처치'];

  it('formatted output contains none of the banned action verbs', () => {
    for (const type of ALL_TYPES) {
      const payload = buildSharePayload(type, 'test-id', '임상 정보 참고 자료', '핵심 내용 요약');
      const result = formatForClipboard(payload);

      for (const verb of BANNED_VERBS) {
        expect(result).not.toContain(verb);
      }
    }
  });

  it('does not contain "처방" in any variant', () => {
    const result = formatForClipboard(makePayload());
    expect(result).not.toContain('처방');
  });

  it('does not contain "권고" in any variant', () => {
    const result = formatForClipboard(makePayload());
    expect(result).not.toContain('권고');
  });

  it('does not contain "시행" in any variant', () => {
    const result = formatForClipboard(makePayload());
    expect(result).not.toContain('시행');
  });

  it('does not contain "투여" in any variant', () => {
    const result = formatForClipboard(makePayload());
    expect(result).not.toContain('투여');
  });

  it('does not contain "진단" in any variant', () => {
    const result = formatForClipboard(makePayload());
    expect(result).not.toContain('진단');
  });

  it('does not contain "처치" in any variant', () => {
    const result = formatForClipboard(makePayload());
    expect(result).not.toContain('처치');
  });
});

// ---------------------------------------------------------------------------
// 9. Edge case — empty title / summary handled gracefully
// ---------------------------------------------------------------------------

describe('buildSharePayload — edge cases', () => {
  it('handles empty title without throwing', () => {
    expect(() => buildSharePayload('score', 'id-001', '', '요약')).not.toThrow();
  });

  it('handles empty summary without throwing', () => {
    expect(() => buildSharePayload('tip', 'tip-002', '제목', '')).not.toThrow();
  });

  it('handles both empty title and summary without throwing', () => {
    expect(() => buildSharePayload('paper', 'paper-003', '', '')).not.toThrow();
  });

  it('formatForClipboard handles empty-title payload without throwing', () => {
    const payload = buildSharePayload('score', 'id-999', '', '');
    expect(() => formatForClipboard(payload)).not.toThrow();
  });

  it('formatForClipboard still returns a string for empty-title payload', () => {
    const payload = buildSharePayload('drug', 'drug-x', '', '');
    const result = formatForClipboard(payload);
    expect(typeof result).toBe('string');
  });
});

// ---------------------------------------------------------------------------
// 10. Edge case — special characters in title
// ---------------------------------------------------------------------------

describe('buildSharePayload — special characters in title', () => {
  it('handles title with parentheses', () => {
    const payload = buildSharePayload('score', 'cha2', 'CHA₂DS₂-VASc (점수)', '설명');
    expect(payload.titleKo).toBe('CHA₂DS₂-VASc (점수)');
    expect(() => formatForClipboard(payload)).not.toThrow();
  });

  it('handles title with angle brackets and slash', () => {
    const payload = buildSharePayload('protocol', 'prot-1', 'STEMI > 90분 <이상>', '설명');
    expect(payload.titleKo).toBe('STEMI > 90분 <이상>');
    expect(() => formatForClipboard(payload)).not.toThrow();
  });

  it('handles title with Korean + English mixed', () => {
    const payload = buildSharePayload('guideline', 'gl-mix', 'HbA1c 당화혈색소 목표치 참고', '설명');
    const result = formatForClipboard(payload);
    expect(result).toContain('HbA1c 당화혈색소 목표치 참고');
  });

  it('handles title with special unicode characters', () => {
    const payload = buildSharePayload('score', 'sc-u', '♥ 심방세동 점수 (AF)', '설명');
    expect(() => formatForClipboard(payload)).not.toThrow();
  });
});

// ---------------------------------------------------------------------------
// 11. Edge case — Korean characters preserved correctly
// ---------------------------------------------------------------------------

describe('buildSharePayload — Korean character preservation', () => {
  it('titleKo is preserved exactly in the payload', () => {
    const title = '급성 심근경색 임상 참고 자료 (STEMI)';
    const payload = buildSharePayload('guideline', 'stemi-gl', title, '설명');
    expect(payload.titleKo).toBe(title);
  });

  it('Korean title appears in clipboard output without corruption', () => {
    const title = '심부전 참고 정보 — 박출률 감소형';
    const payload = buildSharePayload('guideline', 'hf-gl', title, '설명');
    const result = formatForClipboard(payload);
    expect(result).toContain(title);
  });

  it('formatForClipboard returns a string for Korean-only payload', () => {
    const summary = '좌심실 박출률 40% 미만 참고 정보 모음';
    const payload = buildSharePayload('collection', 'col-hf', '컬렉션', summary);
    const result = formatForClipboard(payload);
    expect(typeof result).toBe('string');
  });

  it('deep link and webFallback remain URL-safe regardless of Korean title', () => {
    const payload = buildSharePayload('tip', 'tip-001', '한국어 긴 제목입니다', '요약 내용');
    expect(payload.deepLink).toMatch(/^guideone:\/\//);
    expect(payload.webFallback).toMatch(/^https:\/\//);
  });
});
