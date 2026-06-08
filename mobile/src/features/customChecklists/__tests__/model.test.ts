/**
 * customChecklists/model.test.ts — "내 체크리스트" 순수 모델 단위 테스트.
 *
 * 검증:
 *   - normalizeLabel: trim · 길이 상한 · 비문자열 방어
 *   - isMeaningful: 빈/공백 판정
 *   - moveStepInArray: up/down · 경계 · 미존재 · 입력 불변
 *   - id 생성기: 고유 prefix
 */

import {
  MAX_LABEL_LEN,
  isMeaningful,
  moveStepInArray,
  newChecklistId,
  newStepId,
  normalizeLabel,
} from '../model';

describe('normalizeLabel', () => {
  test('trim 한다', () => {
    expect(normalizeLabel('  abc  ')).toBe('abc');
  });

  test('길이 상한으로 자른다', () => {
    const long = 'x'.repeat(MAX_LABEL_LEN + 50);
    expect(normalizeLabel(long)).toHaveLength(MAX_LABEL_LEN);
  });

  test('비문자열은 빈 문자열', () => {
    expect(normalizeLabel(null)).toBe('');
    expect(normalizeLabel(undefined)).toBe('');
    expect(normalizeLabel(42)).toBe('');
  });
});

describe('isMeaningful', () => {
  test('비어있지 않은 텍스트는 true', () => {
    expect(isMeaningful('abc')).toBe(true);
  });

  test('빈/공백은 false', () => {
    expect(isMeaningful('')).toBe(false);
    expect(isMeaningful('   ')).toBe(false);
    expect(isMeaningful(null)).toBe(false);
  });
});

describe('moveStepInArray', () => {
  const steps = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

  test('위로 한 칸 이동', () => {
    expect(moveStepInArray(steps, 'b', 'up').map((s) => s.id)).toEqual(['b', 'a', 'c']);
  });

  test('아래로 한 칸 이동', () => {
    expect(moveStepInArray(steps, 'b', 'down').map((s) => s.id)).toEqual(['a', 'c', 'b']);
  });

  test('맨 위에서 up 은 순서 유지(경계)', () => {
    expect(moveStepInArray(steps, 'a', 'up').map((s) => s.id)).toEqual(['a', 'b', 'c']);
  });

  test('맨 아래에서 down 은 순서 유지(경계)', () => {
    expect(moveStepInArray(steps, 'c', 'down').map((s) => s.id)).toEqual(['a', 'b', 'c']);
  });

  test('미존재 id 는 순서 유지', () => {
    expect(moveStepInArray(steps, 'nope', 'up').map((s) => s.id)).toEqual(['a', 'b', 'c']);
  });

  test('입력 배열을 변경하지 않는다(불변)', () => {
    const snapshot = JSON.stringify(steps);
    moveStepInArray(steps, 'b', 'up');
    expect(JSON.stringify(steps)).toBe(snapshot);
  });
});

describe('id 생성기', () => {
  test('checklist id 는 cl_ prefix', () => {
    expect(newChecklistId().startsWith('cl_')).toBe(true);
  });

  test('step id 는 st_ prefix', () => {
    expect(newStepId().startsWith('st_')).toBe(true);
  });
});
