/**
 * nextStepMatrix.ts — 데이터 무결성 + F250(행위동사 0) 가드 테스트.
 *   - 모든 라벨은 명사형. 처방/투여/권고/시행/처치 금지(spec §8).
 *   - 모든 라우트 키는 '/' 로 시작(expo-router path 형식).
 *   - 본문 0byte: 라벨은 짧은 명사구만(≤ 20자), 문장/지시 금지.
 */
import {
  NEXT_STEP_MATRIX,
  DEFAULT_NEXT_STEPS,
  type NextStep,
} from '../nextStepMatrix';
import type { ContextMode } from '@/lib/clinicalContext';
import { labelForRoute } from '@/lib/routeLabels';

const BANNED_VERBS = ['처방', '투여', '권고', '시행', '처치']; // F250 행위동사

function allSteps(): NextStep[] {
  const out: NextStep[] = [];
  for (const byMode of Object.values(NEXT_STEP_MATRIX)) {
    for (const steps of Object.values(byMode)) out.push(...steps);
  }
  for (const steps of Object.values(DEFAULT_NEXT_STEPS)) out.push(...steps);
  return out;
}

describe('NEXT_STEP_MATRIX — 형태', () => {
  it('DEFAULT 가 모든 ContextMode 를 커버한다', () => {
    const modes: ContextMode[] = ['oncall', 'rounds', 'opd', 'study', 'research'];
    for (const m of modes) {
      expect(DEFAULT_NEXT_STEPS[m].length).toBeGreaterThan(0);
    }
  });

  it('모든 라우트 키는 "/" 로 시작', () => {
    for (const s of allSteps()) expect(s.key.startsWith('/')).toBe(true);
  });

  it('라벨은 비어있지 않고 20자 이하 명사구', () => {
    for (const s of allSteps()) {
      expect(s.label.length).toBeGreaterThan(0);
      expect(s.label.length).toBeLessThanOrEqual(20);
    }
  });
});

describe('NEXT_STEP_MATRIX — F250 행위동사 0 (SaMD 가드)', () => {
  it('어떤 라벨/힌트에도 처방·투여·권고·시행·처치 없음', () => {
    for (const s of allSteps()) {
      const hay = `${s.label} ${s.hint ?? ''}`;
      for (const v of BANNED_VERBS) {
        expect(hay.includes(v)).toBe(false);
      }
    }
  });
});

describe('NEXT_STEP_MATRIX — 라우트 정합', () => {
  it('모든 라우트 키가 labelForRoute 로 비어있지 않은 문자열을 돌려준다', () => {
    for (const s of allSteps()) {
      const label = labelForRoute(s.key);
      expect(typeof label).toBe('string');
      expect(label.length).toBeGreaterThan(0);
    }
  });
});
