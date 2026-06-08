/**
 * UC01 — 임상 단위 변환기 (Clinical Unit Converter) 여러 값(bulk) 코어.
 *
 * 연구자·임상의가 논문/표의 *한 열(column)* 값을 한 번에 환산할 수 있도록,
 * 줄·쉼표·공백으로 구분된 여러 입력값을 한 검사 항목 기준으로 일괄 환산한다.
 * 입력↔출력 1:1 매핑(붙여넣은 열이 깔끔하게 대응되도록 순서·길이 보존).
 *
 * 설계 원칙(converters.ts 와 동일):
 *   - 순수 함수만. React / store / I/O import 절대 없음.
 *   - 단순 곱셈 환산만 — 정상/높음/낮음 같은 임상 해석 X (SaMD 비접촉).
 *   - 방어적: 잘못된 토큰 / 알 수 없는 key / 유한하지 않은 값 → null.
 *   - 불변: 입력 변형 없음, 매 호출 새 배열만 반환.
 *   - PHI 0: 연구 집계 숫자만. 환자 식별자 없음.
 */

import { convert, getAnalyte, type ConvertDirection } from './converters';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** 파싱된 단일 토큰: 원문 + 숫자 값(유한 숫자 아니면 null). */
export interface ParsedValue {
  /** 입력 원문 토큰(공백 제거 후). */
  readonly raw: string;
  /** 파싱된 유한 숫자, 또는 null(잘못된 토큰). */
  readonly value: number | null;
}

/** 일괄 환산 1행: 원문 + 입력 숫자 + 출력 숫자(둘 다 null 가능). */
export interface BulkConvertRow {
  /** 입력 원문 토큰. */
  readonly raw: string;
  /** 파싱된 입력 숫자, 또는 null(잘못된 토큰). */
  readonly input: number | null;
  /** 환산 결과 숫자, 또는 null(잘못된 입력 / 알 수 없는 항목). */
  readonly output: number | null;
}

// ---------------------------------------------------------------------------
// Parsing
// ---------------------------------------------------------------------------

/**
 * 텍스트를 토큰 목록으로 분해. 줄바꿈·쉼표·탭·공백 등 임의 구분자로 split,
 * 양끝 공백 제거, 빈 토큰 skip. 순서 보존. 각 토큰 → { raw, value }.
 *
 *   - value = 유한 숫자(parseFloat 후 Number.isFinite) 또는 null(잘못된 토큰).
 *   - 잘못된 토큰(예: 'abc', '1.2.3' 같은 비순수 숫자)도 raw 는 유지해 1:1 대응.
 *   - 방어적: 빈 문자열 / 공백만 → [].
 *
 * @returns 새 배열(불변).
 */
export function parseValueList(text: string): ParsedValue[] {
  if (typeof text !== 'string' || text.trim() === '') return [];

  // 줄바꿈 / 쉼표 / 탭 / 세미콜론 / 임의 공백을 구분자로.
  const tokens = text.split(/[\s,;]+/);

  const rows: ParsedValue[] = [];
  for (const token of tokens) {
    const raw = token.trim();
    if (raw === '') continue;
    rows.push({ raw, value: parseToken(raw) });
  }
  return rows;
}

/**
 * 단일 토큰 → 유한 숫자 또는 null.
 * parseFloat 는 '1.2abc' 도 1.2 로 받아들이므로, 토큰이 *순수* 숫자 형태일
 * 때만 인정(선택 부호 + 정수/소수). 그래야 잘못된 토큰을 명확히 null 처리.
 */
function parseToken(raw: string): number | null {
  // 선택 부호, 정수부/소수부 중 최소 하나. (예: 12, -3.5, .5, 4., +7)
  if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(raw)) return null;
  const n = parseFloat(raw);
  return Number.isFinite(n) ? n : null;
}

// ---------------------------------------------------------------------------
// Bulk conversion
// ---------------------------------------------------------------------------

/**
 * 텍스트의 여러 값을 한 검사 항목 기준으로 일괄 환산.
 * 파싱 후 각 값에 convert 적용. 입력↔출력 1:1(순서·길이 보존).
 *
 *   - 잘못된 입력 토큰(value === null) → output null.
 *   - 알 수 없는 analyteKey → 모든 행 output null(convert 가 null 반환).
 *   - 방어적·불변: 입력 변형 없음, 새 배열만 반환.
 *
 * @returns 새 배열(불변).
 */
export function convertList(
  analyteKey: string,
  text: string,
  direction: ConvertDirection,
): BulkConvertRow[] {
  const parsed = parseValueList(text);
  return parsed.map((p) => ({
    raw: p.raw,
    input: p.value,
    output: p.value === null ? null : convert(analyteKey, p.value, direction),
  }));
}

// ---------------------------------------------------------------------------
// Formatting (copy / share helper)
// ---------------------------------------------------------------------------

/**
 * 일괄 환산 결과를 줄바꿈으로 묶은 사람용 텍스트로 변환(복사/공유용).
 * 각 행: "입력 [관용단위] → 출력 [SI단위]". 잘못된 행은 "원문 → 확인 필요".
 * 단위 라벨은 항목·방향 기준. 알 수 없는 항목이면 단위 라벨 생략.
 *
 * 순수 함수. UI 의존 없음.
 */
export function formatBulkOutput(
  analyteKey: string,
  rows: readonly BulkConvertRow[],
  direction: ConvertDirection,
): string {
  const analyte = getAnalyte(analyteKey);
  // 입력 단위는 출발 단위, 출력 단위는 도착 단위.
  const inUnit =
    analyte === null
      ? ''
      : direction === 'toSi'
        ? analyte.conventionalUnit
        : analyte.siUnit;
  const outUnit =
    analyte === null
      ? ''
      : direction === 'toSi'
        ? analyte.siUnit
        : analyte.conventionalUnit;

  return rows
    .map((row) => {
      if (row.input === null || row.output === null) {
        return `${row.raw} → 확인 필요`;
      }
      const left = inUnit ? `${row.input} ${inUnit}` : String(row.input);
      const right = outUnit ? `${row.output} ${outUnit}` : String(row.output);
      return `${left} → ${right}`;
    })
    .join('\n');
}
