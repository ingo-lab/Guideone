/**
 * parseRosterPaste.ts (R291) — "근무표 붙여넣기" 마찰 제거(PG02 도달률 wedge).
 *
 * 채택 감사(개발 팀): SS01 anticipatory 레이어(예보·항적·D-카운트·자동 oncall·코치·
 * 오프 넛지)는 전부 "당직 날짜"가 연료인데, 그 연료를 넣는 마찰(일정 하나씩 수동 입력)
 * 이 실채택 상한이었다. 이 모듈은 사용자가 붙여넣은 당직표 자유 텍스트에서 본인 당직
 * 날짜만 추출 → ddayEvents.add 로 충전(=> rosterBridge·스파인이 자동 활성).
 *
 * 순수성: React/store/전역시간 의존 0. now 를 주입받아 결정적. KST(UTC+9) 일관.
 * PHI 0: 반환은 날짜 + 고정 라벨('당직')만. 입력 텍스트의 이름·차트·전화번호 토큰은
 *   절대 보존하지 않는다(추출 후 폐기). 저장 단(ddayEvents.add)도 looksLikePhi 2중 가드.
 * SaMD 비접촉: 날짜 추출만, 진단·권고·동사 0. F250 명사형.
 *
 * 알려진 한계(R291 code-review M1): myName 미지정(show-all) 모드에서 "1.2"·"12.3" 같은
 *   소수/버전 문자열이 미래 날짜(예: 2026-01-02)로 오추출될 수 있다. 자동 커밋이 없고
 *   시트의 칩 de-select 로 사용자가 솎아내므로 차단 이슈 아님('.'는 한국 날짜의 정당한
 *   구분자라 막을 수 없음). 정밀도 개선은 fast-follow(예: 줄 단위 날짜 밀도 가중).
 */
import { daysUntil, isValidYmd } from '@/features/dday/ddayCalc';

/** 추출된 당직 1건. label 은 항상 명사형 상수('당직') — PHI/액션동사 0. */
export interface ParsedDuty {
  /** 'YYYY-MM-DD'(KST whole-day). isValidYmd 통과분만. */
  dateYmd: string;
  /** 비-PHI 고정 라벨. 항상 '당직'. */
  label: string;
}

export interface ParseRosterInput {
  /** 사용자가 붙여넣은 자유 텍스트(당직표 일부). */
  text: string;
  /** 기준 시각. 연도 생략 표기 보정 + 과거 필터에 사용. 기본 = 현재. */
  now?: Date;
  /**
   * 본인 식별 토큰(이름/이니셜). 주어지면 그 이름이 경계-단위로 등장하는 줄의 날짜만 채택.
   * 없으면(빈/null) 전체 줄의 날짜를 후보로 → 사용자가 확정 단계에서 칩으로 솎아냄.
   */
  myName?: string | null;
}

/** 비-PHI 고정 라벨. ddayEvents category '당직' 과 동일 어휘. */
const DUTY_LABEL = '당직';

/** 한 번에 추출할 당직 상한(한 달치). 폭주 입력 방어. */
const MAX_PARSED = 31;

/** KST = UTC+9. now → 그 날의 KST 연·월 유도용. */
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** 과거 허용 한계 — 어제(-1)보다 더 과거는 오타/작년표로 보고 제외. */
const PAST_GRACE_DAYS = -1;

/** 연도 생략 표기에서 연말→연초 wrap 보정 임계(개월). */
const MONTH_WRAP_THRESHOLD = 6;

/** 이름 경계 판정용 "단어 문자"(영숫자 + 한글). */
const WORD_CHAR = /[0-9A-Za-z가-힣]/;

interface YearMonth {
  year: number;
  month: number;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/** now → KST 기준 그 날의 연·월(1–12). */
function kstYearMonth(now: Date): YearMonth {
  const shifted = new Date(now.getTime() + KST_OFFSET_MS);
  return { year: shifted.getUTCFullYear(), month: shifted.getUTCMonth() + 1 };
}

/**
 * 연도 생략 표기(M/D, D일)의 연도 결정.
 * 기본 = now 연도. 단 추출 월이 현재 월보다 MONTH_WRAP_THRESHOLD 이상 과거면 +1년
 * (12월에 "1/3" → 내년 1월). 6개월 미만 과거는 그대로 → daysUntil 과거 필터가 거름.
 */
function inferYear(month: number, ym: YearMonth): number {
  if (ym.month - month >= MONTH_WRAP_THRESHOLD) return ym.year + 1;
  return ym.year;
}

/** 경계 문자인가(빈 문자열 또는 비-단어 문자). */
function isBoundary(ch: string): boolean {
  return ch === '' || !WORD_CHAR.test(ch);
}

/**
 * 줄에 name 이 "경계 단위"로 등장하는가.
 * exact substring + 양옆 경계 검사 → "김민수" 가 "김민수A" 안에서는 매칭 0
 * (R289 over-collection 교훈). 공백 포함 다단어 이름("김민수 교수")도 통째로 매칭.
 */
function lineHasName(line: string, name: string): boolean {
  if (!name) return false;
  let from = 0;
  for (;;) {
    const idx = line.indexOf(name, from);
    if (idx < 0) return false;
    const before = idx === 0 ? '' : line.charAt(idx - 1);
    const afterIdx = idx + name.length;
    const after = afterIdx >= line.length ? '' : line.charAt(afterIdx);
    if (isBoundary(before) && isBoundary(after)) return true;
    from = idx + 1;
  }
}

/** year/month/day → 유효한 'YYYY-MM-DD' 면 push(아니면 무시). */
function pushYmd(out: string[], year: number, month: number, day: number): void {
  if (month < 1 || month > 12) return;
  const ymd = `${year}-${pad2(month)}-${pad2(day)}`;
  if (!isValidYmd(ymd)) return;
  out.push(ymd);
}

/**
 * 한 줄에서 날짜 토큰을 우선순위로 추출(소비한 span 은 공백 처리해 중복 카운트 방지).
 *   1) full ISO  YYYY[-.]MM[-.]DD
 *   2) short     M[/.−]D  (연도 생략 → inferYear)
 *   3) D일       (현재 월 가정)
 * 숫자 경계 lookaround 로 전화번호·차트번호 내부 숫자 오매칭 방지.
 */
function extractDates(line: string, ym: YearMonth): string[] {
  const out: string[] = [];
  let work = line;

  // 1) full ISO
  work = work.replace(
    /(?<!\d)(\d{4})[-.](\d{1,2})[-.](\d{1,2})(?!\d)/g,
    (_m, y: string, mo: string, d: string) => {
      pushYmd(out, Number(y), Number(mo), Number(d));
      return ' ';
    },
  );

  // 2) short M/D · M.D · M-D
  work = work.replace(
    /(?<!\d)(\d{1,2})[/.\-](\d{1,2})(?!\d)/g,
    (_m, mo: string, d: string) => {
      const month = Number(mo);
      pushYmd(out, inferYear(month, ym), month, Number(d));
      return ' ';
    },
  );

  // 3) D일 (현재 월)
  work.replace(/(?<!\d)(\d{1,2})일/g, (_m, d: string) => {
    pushYmd(out, ym.year, ym.month, Number(d));
    return ' ';
  });

  return out;
}

/**
 * 붙여넣은 당직표 텍스트 → 본인 당직 날짜 목록. 결정적·순수.
 *
 * - myName 주어지면: 그 이름이 경계-단위로 든 줄의 날짜만(다단어 이름 OK, 부분일치 0).
 * - 과거(어제보다 전) 제외 + 날짜 dedupe + 31개 상한.
 * - PHI 0: dateYmd + '당직' 라벨만 반환.
 */
export function parseRosterPaste(input: ParseRosterInput): readonly ParsedDuty[] {
  const text = typeof input.text === 'string' ? input.text : '';
  if (!text.trim()) return [];

  const now = input.now ?? new Date();
  const nowMs = now.getTime();
  if (!Number.isFinite(nowMs)) return [];
  const ym = kstYearMonth(now);
  const name = input.myName?.trim() ?? '';

  const seen = new Set<string>();
  const out: ParsedDuty[] = [];

  for (const line of text.split('\n')) {
    if (out.length >= MAX_PARSED) break;
    if (name && !lineHasName(line, name)) continue;
    for (const dateYmd of extractDates(line, ym)) {
      if (out.length >= MAX_PARSED) break;
      if (seen.has(dateYmd)) continue;
      const d = daysUntil(dateYmd, nowMs);
      if (d === null || d < PAST_GRACE_DAYS) continue; // 과거/무효 제외
      seen.add(dateYmd);
      out.push({ dateYmd, label: DUTY_LABEL });
    }
  }

  return out;
}

/** 한국어 요일 라벨(일~토). */
const WEEKDAY_KO = ['일', '월', '화', '수', '목', '금', '토'] as const;

/**
 * 'YYYY-MM-DD' → 한국어 요일('월'·'화'…). 칩 가독성용(야간조 오인·오탐 빠른 식별 — R292).
 * UTC 자정의 getUTCDay 로 whole-date 요일을 구한다(날짜만 보므로 KST offset 불필요). 순수.
 * isValidYmd 통과 못하면 ''.
 */
export function weekdayLabelKo(dateYmd: string): string {
  if (!isValidYmd(dateYmd)) return '';
  const year = Number(dateYmd.slice(0, 4));
  const month = Number(dateYmd.slice(5, 7));
  const day = Number(dateYmd.slice(8, 10));
  return WEEKDAY_KO[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
}

/**
 * 멱등 충전(R296): 이미 보유한 당직 날짜(existingDates)와 입력 내 중복을 제외하고
 * "새로 추가할 당직"만 반환. 같은 표를 두 번 붙여넣어도 중복 이벤트가 쌓이지 않게 하고,
 * 성공 토스트가 실제 신규 건수를 정직하게 보고하도록 한다. 순수.
 *
 * @param duties        파서가 추출한 당직 후보(이미 dateYmd dedup 됨)
 * @param existingDates 이미 보유한 '당직' 날짜 집합(YYYY-MM-DD)
 * @returns existingDates 에 없고 서로 중복도 없는 신규 당직만(입력 순서 유지)
 */
export function selectNewDuties(
  duties: readonly ParsedDuty[],
  existingDates: ReadonlySet<string>,
): ParsedDuty[] {
  const seen = new Set(existingDates);
  const out: ParsedDuty[] = [];
  for (const d of duties) {
    if (seen.has(d.dateYmd)) continue;
    seen.add(d.dateYmd);
    out.push(d);
  }
  return out;
}
