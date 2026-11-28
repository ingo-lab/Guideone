/**
 * restorability 테스트 (조각노트 Shard Note, idea-collider R305)
 *
 * 불변식:
 *  - caseType 없음/미매칭 → canonical 헤더 null(배지 숨김)
 *  - 헤더 존재 + 실질 내용 → filled
 *  - 헤더 없음 / placeholder만(빈 줄·번호만·불릿만·미체크) → missing
 *  - nextHint = missing 중 canonical 순서상 첫 번째
 */
import {
  canonicalHeadersFor,
  computeRestorability,
  stripHeaderMarkdown,
} from '../restorability';

describe('canonicalHeadersFor', () => {
  it('caseType 없으면 null', () => {
    expect(canonicalHeadersFor(undefined)).toBeNull();
  });

  it('매칭 안 되는 caseType 이면 null', () => {
    expect(canonicalHeadersFor('unknown-type')).toBeNull();
  });

  it('encounter → 4개 헤더', () => {
    const headers = canonicalHeadersFor('encounter');
    expect(headers).toHaveLength(4);
    expect(headers).toContain('## 환자 양상');
  });

  it('reading → 3개 헤더', () => {
    const headers = canonicalHeadersFor('reading');
    expect(headers).toHaveLength(3);
  });
});

describe('computeRestorability', () => {
  const headers = ['## A', '## B', '## C'] as const;

  it('빈 body → 전부 missing, ratio 0', () => {
    const result = computeRestorability('', headers);
    expect(result.filled).toHaveLength(0);
    expect(result.missing).toEqual(['## A', '## B', '## C']);
    expect(result.ratio).toBe(0);
    expect(result.nextHint).toBe('## A');
  });

  it('실질 내용 있는 헤더는 filled', () => {
    const body = '## A\n실제 내용\n\n## B\n\n## C\n';
    const result = computeRestorability(body, headers);
    expect(result.filled).toEqual(['## A']);
    expect(result.missing).toEqual(['## B', '## C']);
    expect(result.ratio).toBeCloseTo(1 / 3);
  });

  it('번호만("1.")·불릿만("-")·미체크 체크박스는 미기입 취급', () => {
    const body = '## A\n1.\n\n## B\n-\n\n## C\n- [ ]\n';
    const result = computeRestorability(body, headers);
    expect(result.filled).toHaveLength(0);
    expect(result.missing).toEqual(['## A', '## B', '## C']);
  });

  it('실제 번호 내용은 filled', () => {
    const body = '## A\n1. 실제 학습 포인트\n';
    const result = computeRestorability(body, headers);
    expect(result.filled).toEqual(['## A']);
  });

  it('모두 채워지면 ratio 1, nextHint null', () => {
    const body = '## A\n내용1\n\n## B\n내용2\n\n## C\n내용3\n';
    const result = computeRestorability(body, headers);
    expect(result.ratio).toBe(1);
    expect(result.nextHint).toBeNull();
  });

  it('헤더 배열이 비어있으면 ratio 1(division-by-zero 방지)', () => {
    const result = computeRestorability('아무 내용', []);
    expect(result.ratio).toBe(1);
    expect(result.nextHint).toBeNull();
  });

  it('마지막 섹션(다음 헤더 없음)도 정상 스캔', () => {
    const body = '## A\n\n## B\n\n## C\n마지막 섹션 내용';
    const result = computeRestorability(body, headers);
    expect(result.filled).toEqual(['## C']);
  });
});

describe('stripHeaderMarkdown', () => {
  it('## 접두어 제거', () => {
    expect(stripHeaderMarkdown('## 학습 포인트')).toBe('학습 포인트');
  });

  it('## 없으면 그대로', () => {
    expect(stripHeaderMarkdown('제목만')).toBe('제목만');
  });
});
