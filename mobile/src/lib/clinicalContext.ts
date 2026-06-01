/**
 * clinicalContext.ts — 시간·요일·동선·수동 칩 → 현재 임상 맥락(Context).
 *
 * 원칙(spec §5 ContextResolver):
 *   - 추측은 프리셀렉트만. 확신(manual)과 추론(time/default)을 source 로 구분.
 *   - PHI 0: 환자 데이터 미사용. 시간·역할만.
 *   - 순수 함수: 시간은 인자 주입. 시(hour)는 KST(UTC+9, DST 없음)로 해석 — 러너 TZ 무관·결정적.
 */
import type { Segment } from '@/stores/auth';

export type ContextMode = 'oncall' | 'rounds' | 'opd' | 'study' | 'research';

export interface Context {
  mode: ContextMode;
  source: 'manual' | 'time' | 'default';
  confidence: number; // 0~1
}

export interface ResolveInput {
  segment: Segment;
  now: Date;
  manual?: ContextMode | null;
  lastTrailKeys?: readonly string[]; // 향후 동선 기반 보정용(현재 미사용 예약)
}

type Family = 'clinical' | 'student' | 'researcher';

function familyOf(segment: Segment): Family {
  if (segment === 'researcher') return 'researcher';
  if (segment === 'student') return 'student';
  return 'clinical'; // intern, r1~r4, fellow, attending, private
}

function clinicalByHour(hour: number): ContextMode {
  if (hour >= 21 || hour < 7) return 'oncall';
  if (hour < 11) return 'rounds';
  return 'opd';
}

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** KST(UTC+9, DST 없음) 기준 0–23 시. getTime()은 절대 UTC ms 라 러너 TZ·입력 offset 무관. */
function kstHour(now: Date): number {
  const ms = (((now.getTime() + KST_OFFSET_MS) % DAY_MS) + DAY_MS) % DAY_MS;
  return Math.floor(ms / (60 * 60 * 1000));
}

export function resolveContext(input: ResolveInput): Context {
  if (input.manual) {
    return { mode: input.manual, source: 'manual', confidence: 1 };
  }
  const family = familyOf(input.segment);

  if (family === 'researcher') return { mode: 'research', source: 'default', confidence: 0.8 };
  if (family === 'student') return { mode: 'study', source: 'default', confidence: 0.7 };

  return { mode: clinicalByHour(kstHour(input.now)), source: 'time', confidence: 0.6 };
}
