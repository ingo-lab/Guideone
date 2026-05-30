/**
 * routeTrail.ts — 순수 분절 로직 단위 테스트 (My Tube 배선, round-203).
 *
 * 내비게이션 스트림(화면 이동)을 "동선 시퀀스"로 끊어 store 에 공급한다.
 * 분절 정책(어디서 끊나)이 여기 산다 — 기본: 탭 루트(depth≤1) 복귀 시 끊김.
 *
 * 검증 항목:
 *   1. isTabRoot — depth≤1 만 경계
 *   2. appendStep — 일반 스텝 누적
 *   3. appendStep — 연속 중복 무시
 *   4. appendStep — 비연속 재방문(루프) 무시
 *   5. appendStep — 경계에서 ≥2 스텝이면 completed 반환 + 초기화
 *   6. appendStep — 경계에서 <2 스텝이면 completed null
 *   7. appendStep — 길이 상한(cap)
 *   8. 통합 — 카드홈→A→B→C→카드홈 ⇒ [A,B,C] 방출
 */

import {
  appendStep,
  isTabRoot,
  EMPTY_TRAIL,
  type TrailState,
} from '../routeTrail';
import type { TubeStep } from '../myTubes';

const step = (key: string, label = key): TubeStep => ({ key, label });

describe('isTabRoot — 경계 판정', () => {
  it('루트/탭루트는 경계', () => {
    expect(isTabRoot('/')).toBe(true);
    expect(isTabRoot('/cards')).toBe(true);
    expect(isTabRoot('/notes')).toBe(true);
  });
  it('하위 화면은 경계 아님', () => {
    expect(isTabRoot('/cards/antibiotics')).toBe(false);
    expect(isTabRoot('/scores/dose')).toBe(false);
  });
});

describe('appendStep — 누적/중복', () => {
  it('빈 상태에 일반 스텝 → 누적', () => {
    const r = appendStep(EMPTY_TRAIL, step('/cards/antibiotics'));
    expect(r.state.steps).toHaveLength(1);
    expect(r.completed).toBeNull();
  });

  it('서로 다른 스텝 둘 → 길이 2', () => {
    let s: TrailState = EMPTY_TRAIL;
    s = appendStep(s, step('/cards/antibiotics')).state;
    s = appendStep(s, step('/scores/dose')).state;
    expect(s.steps).toHaveLength(2);
  });

  it('연속 중복은 무시', () => {
    let s: TrailState = EMPTY_TRAIL;
    s = appendStep(s, step('/cards/antibiotics')).state;
    s = appendStep(s, step('/cards/antibiotics')).state;
    expect(s.steps).toHaveLength(1);
  });

  it('비연속 재방문(루프)도 무시', () => {
    let s: TrailState = EMPTY_TRAIL;
    s = appendStep(s, step('/cards/antibiotics')).state;
    s = appendStep(s, step('/scores/dose')).state;
    s = appendStep(s, step('/cards/antibiotics')).state;
    expect(s.steps).toHaveLength(2);
  });

  it('길이 상한을 넘지 않는다', () => {
    let s: TrailState = EMPTY_TRAIL;
    for (let i = 0; i < 20; i++) s = appendStep(s, step(`/cards/x${i}`)).state;
    expect(s.steps.length).toBeLessThanOrEqual(6);
  });
});

describe('appendStep — 경계에서 방출', () => {
  it('≥2 스텝 후 경계 → completed 반환 + 초기화', () => {
    let s: TrailState = EMPTY_TRAIL;
    s = appendStep(s, step('/cards/antibiotics')).state;
    s = appendStep(s, step('/scores/dose')).state;
    const r = appendStep(s, step('/cards'));
    expect(r.completed).not.toBeNull();
    expect(r.completed).toHaveLength(2);
    expect(r.state.steps).toHaveLength(0);
  });

  it('<2 스텝 후 경계 → completed null', () => {
    let s: TrailState = EMPTY_TRAIL;
    s = appendStep(s, step('/cards/antibiotics')).state;
    const r = appendStep(s, step('/cards'));
    expect(r.completed).toBeNull();
    expect(r.state.steps).toHaveLength(0);
  });
});

describe('통합 흐름', () => {
  it('카드홈→A→B→C→카드홈 ⇒ [A,B,C] 방출', () => {
    const trail = ['/cards', '/cards/antibiotics', '/scores/dose', '/scores/renal', '/cards'];
    let s: TrailState = EMPTY_TRAIL;
    let emitted: TubeStep[] | null = null;
    for (const k of trail) {
      const r = appendStep(s, step(k));
      s = r.state;
      if (r.completed) emitted = r.completed;
    }
    expect(emitted?.map((x) => x.key)).toEqual([
      '/cards/antibiotics',
      '/scores/dose',
      '/scores/renal',
    ]);
  });
});
