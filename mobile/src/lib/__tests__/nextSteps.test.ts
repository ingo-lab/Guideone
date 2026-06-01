/**
 * nextSteps.test.ts — context + matrix 결합 셀렉터 테스트.
 *   - segment override 가 있으면 그것을, 없으면 DEFAULT 로 fallback.
 *   - limit 상한 적용.
 *   - 빈 입력에도 절대 throw 하지 않고 [] 또는 DEFAULT 반환.
 */
import { nextStepsFor } from '../nextSteps';
import { NEXT_STEP_MATRIX, DEFAULT_NEXT_STEPS } from '@/data/nextStepMatrix';

describe('nextStepsFor', () => {
  it('segment override 가 있으면 그 mode 의 스텝을 반환(r2/oncall)', () => {
    const steps = nextStepsFor('r2', 'oncall');
    expect(steps[0]).toEqual(NEXT_STEP_MATRIX.r2!.oncall![0]);
  });

  it('override 없는 mode 는 DEFAULT 로 fallback(r2/opd)', () => {
    const steps = nextStepsFor('r2', 'opd');
    expect(steps).toEqual(DEFAULT_NEXT_STEPS.opd.slice(0, 4));
  });

  it('override 자체가 없는 segment 는 DEFAULT(fellow/rounds)', () => {
    expect(nextStepsFor('fellow', 'rounds')).toEqual(DEFAULT_NEXT_STEPS.rounds.slice(0, 4));
  });

  it('limit 으로 상한(2)', () => {
    expect(nextStepsFor('r2', 'oncall', 2)).toHaveLength(2);
  });

  it('limit 이 데이터보다 크면 있는 만큼만', () => {
    const steps = nextStepsFor('student', 'study', 99);
    expect(steps.length).toBeLessThanOrEqual(4);
    expect(steps.length).toBeGreaterThan(0);
  });
});
