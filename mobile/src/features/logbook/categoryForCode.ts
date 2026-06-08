/**
 * logbook/categoryForCode.ts — 도구 code → 분과·카테고리(한글) 해석 (Round 215).
 *
 * 로그북 기록 시 카테고리를 별도 하드코딩 맵 없이 *기존 레지스트리* 에서 파생:
 *   - 점수: ScoreDef.categoryKo  (예: '심혈관', '호흡·중환자')
 *   - 계산기: CALC_GROUPS[].labelKo  (code 가 속한 그룹 라벨, 예: '순환기')
 *   - 용량 참고: DrugEntry.drugClass  (예: 'ACE 억제제')
 *
 * 어디에도 없으면 중립값 '기타'. PHI 없음 — code 문자열만 입력.
 */

import { CALC_GROUPS, getCalc } from '@/features/calc/registry';
import { getDrug } from '@/features/dosing/registry';
import { getScore } from '@/features/score/registry';

/** 분과·카테고리 미상 시 중립 라벨. */
export const FALLBACK_CATEGORY = '기타';

/**
 * 레지스트리에 없는 *화면 단위 도구* code → { category, name } 매핑.
 * 점수/계산기/약물 레지스트리 어디에도 없는 독립 화면(예: 단위 변환기)을
 * 로그북에서 사람이 읽을 라벨로 표시하기 위함. PHI 없음.
 */
const SCREEN_TOOLS: Readonly<Record<string, { category: string; name: string }>> = {
  unit_convert: { category: '도구', name: '임상 단위 변환기' },
  ebm_stats: { category: '도구', name: 'EBM 연구 통계 계산기' },
};

/** calc code → 그룹 labelKo (1회 빌드). 동일 code 가 여러 그룹이면 첫 그룹. */
const CALC_CODE_TO_LABEL: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  for (const group of CALC_GROUPS) {
    for (const code of group.codes) {
      if (!(code in map)) map[code] = group.labelKo;
    }
  }
  return map;
})();

/**
 * 도구 code 의 분과·카테고리(한글)를 반환. 미상이면 '기타'.
 * 점수 → 계산기 → 용량 순으로 조회.
 */
export function categoryForCode(code: string): string {
  const trimmed = code.trim();
  if (!trimmed) return FALLBACK_CATEGORY;

  const screenTool = SCREEN_TOOLS[trimmed];
  if (screenTool) return screenTool.category;

  const score = getScore(trimmed);
  if (score) return score.categoryKo || FALLBACK_CATEGORY;

  const calcLabel = CALC_CODE_TO_LABEL[trimmed];
  if (calcLabel) return calcLabel;

  const drug = getDrug(trimmed);
  if (drug) return drug.drugClass || FALLBACK_CATEGORY;

  return FALLBACK_CATEGORY;
}

/**
 * 도구 code 의 표시용 한글 이름을 반환. 미상이면 code 원문.
 * "내 활동" 도구별 목록에서 사람이 읽을 라벨로 사용.
 */
export function displayNameForCode(code: string): string {
  const trimmed = code.trim();
  if (!trimmed) return code;

  const screenTool = SCREEN_TOOLS[trimmed];
  if (screenTool) return screenTool.name;

  const score = getScore(trimmed);
  if (score) return score.nameKo || trimmed;

  const calc = getCalc(trimmed);
  if (calc) return calc.nameKo || trimmed;

  const drug = getDrug(trimmed);
  if (drug) return drug.nameKo || trimmed;

  return trimmed;
}
