import {
  SHIFT_STATE_TOOLS,
  toolsForShiftState,
  type ShiftTool,
} from '../shiftStateTools';
import type { ShiftState } from '@/features/shiftState/resolveShiftState';

// 실재 라우트 allowlist (R278 빌드 시점 app/ 라우트 교차검증) — dead-link 가드.
const VALID_HREFS = new Set<string>([
  '/call-log',
  '/calc/dosing',
  '/handoff',
  '/checklist-reader',
  '/rounds',
  '/checklist',
  '/review-queue',
  '/mnemonics',
  '/calc/ebm-stats',
  '/dday',
]);

const BANNED_VERBS = ['처방', '투여', '권고', '시행', '복용'];
const STATES: ShiftState[] = ['oncall', 'working', 'off'];

describe('shiftStateTools — SHIFT_STATE_TOOLS', () => {
  it('근무 상태 3종 모두 큐레이션 정의', () => {
    expect(Object.keys(SHIFT_STATE_TOOLS).sort()).toEqual([...STATES].sort());
  });

  it('상태별 3–4개 도구', () => {
    for (const s of STATES) {
      const n = SHIFT_STATE_TOOLS[s].length;
      expect(n).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(4);
    }
  });

  it('모든 href 가 실재 라우트 (dead-link 0)', () => {
    for (const s of STATES) {
      for (const tool of SHIFT_STATE_TOOLS[s]) {
        expect(VALID_HREFS.has(tool.href)).toBe(true);
      }
    }
  });

  it('상태 내 href 중복 없음', () => {
    for (const s of STATES) {
      const hrefs = SHIFT_STATE_TOOLS[s].map((t: ShiftTool) => t.href);
      expect(new Set(hrefs).size).toBe(hrefs.length);
    }
  });

  it('모든 도구 라벨 ko/en 비어있지 않고 F250 명사형', () => {
    for (const s of STATES) {
      for (const tool of SHIFT_STATE_TOOLS[s]) {
        expect(tool.labelKo.length).toBeGreaterThan(0);
        expect(tool.labelEn.length).toBeGreaterThan(0);
        for (const v of BANNED_VERBS) expect(tool.labelKo).not.toContain(v);
      }
    }
  });

  it('당직(oncall)은 야간 생존 키트(콜·약물·인계·집중 리더)', () => {
    expect(SHIFT_STATE_TOOLS.oncall.map((t) => t.href)).toEqual([
      '/call-log',
      '/calc/dosing',
      '/handoff',
      '/checklist-reader',
    ]);
  });

  it('오프(off)는 학습·일정(복습·니모닉·EBM·D-day)', () => {
    expect(SHIFT_STATE_TOOLS.off.map((t) => t.href)).toEqual([
      '/review-queue',
      '/mnemonics',
      '/calc/ebm-stats',
      '/dday',
    ]);
  });
});

describe('toolsForShiftState', () => {
  it('상태 큐레이션 반환', () => {
    for (const s of STATES) expect(toolsForShiftState(s)).toBe(SHIFT_STATE_TOOLS[s]);
  });

  it('미지 상태 → 빈 배열(방어)', () => {
    const unknown = 'nope' as unknown as ShiftState;
    expect(toolsForShiftState(unknown)).toEqual([]);
  });

  it("'postcall' → 잔여 closure(콜·인계·복습·D-day), 모두 실재 라우트", () => {
    const tools = toolsForShiftState('postcall');
    expect(tools.map((t) => t.href)).toEqual(['/call-log', '/handoff', '/review-queue', '/dday']);
    for (const t of tools) expect(VALID_HREFS.has(t.href)).toBe(true);
  });
});
