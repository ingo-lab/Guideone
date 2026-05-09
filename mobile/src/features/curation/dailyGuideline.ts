/**
 * EN02 — Daily 5-min 가이드라인 Curation (round-99)
 *
 * Headspace/Calm 패턴: "오늘의 가이드라인 5분".
 * Decision fatigue 제거 = #1 임상 reference 앱 이탈 원인.
 *
 * Selection algorithm:
 *   - Date string YYYY-MM-DD 를 djb2 hash 의 seed 로 사용
 *   - hash → index into 665 guidelines (deterministic)
 *   - Within selected guideline, hash again to pick chapter index
 *   - Same date always returns same guideline (deterministic)
 *
 * SaMD-safe: 학습 활동 표현만. 권고/시행/처방 동사 없음.
 * F350 max-quote-length: oneLineRecommendation ≤ 15 words.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface DailyGuidelineSelection {
  guidelineId: string;           // from guidelines-index.json (e.g. "C01")
  chapterIndex: number;          // 0-based
  date: string;                  // YYYY-MM-DD (deterministic key)
  societyName: string;           // e.g. "대한고혈압학회"
  guidelineTitle: string;        // title_ko
  chapterTitle: string;          // synthetic chapter title
  oneLineRecommendation: string; // ≤ 15 words, F350-safe
  externalUrl: string;           // official_url
  estimatedReadMin: number;      // always 5
}

// ---------------------------------------------------------------------------
// Guidelines index snapshot
// Loaded synchronously from the bundled JSON — metadata only (no fulltext).
// ---------------------------------------------------------------------------

// Round 109 fix — relative path (alias didn't resolve in production Metro bundle).
// eslint-disable-next-line @typescript-eslint/no-require-imports
const guidelinesIndex = require('../../../../content/samples/guidelines-index.json') as {
  guidelines: Array<{
    id: string;
    title_ko: string;
    society: { name_ko: string };
    official_url: string;
    specialty?: string;
    specialty_ko?: string;
    keywords_ko?: string[];
  }>;
};

// ---------------------------------------------------------------------------
// Chapter mocks per specialty
// Since guidelines-index is metadata-only (no fulltext), we generate
// plausible chapter titles + F350-safe one-line summaries from metadata.
// These are clearly educational framing, not clinical recommendations.
// ---------------------------------------------------------------------------

interface MockChapter {
  title: string;
  recommendation: string; // ≤ 15 words, no 권고/시행/처방
}

const CHAPTERS_BY_SPECIALTY: Record<string, MockChapter[]> = {
  cardiology: [
    { title: '진단 기준 및 분류', recommendation: '진단 기준 세부 내용은 학회 가이드라인 원문에서 확인하세요.' },
    { title: '위험도 평가', recommendation: '위험도 분류 체계는 가이드라인 원문에서 확인하세요.' },
    { title: '생활습관 교정', recommendation: '식이 조절과 신체 활동 지침은 가이드라인 원문을 참고하세요.' },
    { title: '약물 치료 원칙', recommendation: '주요 치료 원칙은 학회 사이트 원문에서 확인하세요.' },
    { title: '특수 환자군 고려', recommendation: '특수 상황별 고려사항은 학회 원문을 직접 확인하세요.' },
  ],
  endocrinology: [
    { title: '진단 기준', recommendation: '진단 수치 및 기준은 학회 가이드라인 원문에서 확인하세요.' },
    { title: '혈당 조절 목표', recommendation: '개인별 조절 목표는 학회 원문에서 확인하세요.' },
    { title: '식사 요법 및 운동', recommendation: '영양 및 운동 지침은 가이드라인 원문을 참고하세요.' },
    { title: '약물 요법', recommendation: '약물 선택 기준은 학회 사이트 원문에서 확인하세요.' },
    { title: '합병증 선별 검사', recommendation: '정기 검진 항목은 학회 원문에서 확인하세요.' },
  ],
  infection: [
    { title: '임상 진단', recommendation: '임상 진단 기준은 학회 가이드라인 원문에서 확인하세요.' },
    { title: '항균제 선택 원칙', recommendation: '항균제 원칙은 가이드라인 원문에서 확인하세요.' },
    { title: '내성 고려', recommendation: '내성 패턴 및 고려사항은 학회 원문에서 확인하세요.' },
    { title: '치료 기간 및 추적', recommendation: '치료 기간 기준은 학회 사이트 원문에서 확인하세요.' },
  ],
  nephrology: [
    { title: 'CKD 병기 분류', recommendation: 'CKD 병기 기준은 학회 가이드라인 원문에서 확인하세요.' },
    { title: '사구체여과율 해석', recommendation: 'eGFR 해석 기준은 학회 원문에서 확인하세요.' },
    { title: '신장 보호 전략', recommendation: '신장 보호 전략은 가이드라인 원문을 참고하세요.' },
    { title: '합병증 관리', recommendation: '합병증 관리 기준은 학회 사이트 원문에서 확인하세요.' },
  ],
  default: [
    { title: '개요 및 배경', recommendation: '원문은 학회 사이트에서 확인하세요.' },
    { title: '진단 접근법', recommendation: '진단 기준 전문은 학회 원문에서 확인하세요.' },
    { title: '치료 원칙', recommendation: '치료 원칙 전문은 학회 원문에서 확인하세요.' },
    { title: '경과 관찰', recommendation: '경과 관찰 기준은 학회 원문에서 확인하세요.' },
    { title: '특수 상황', recommendation: '특수 상황 기준은 학회 원문에서 확인하세요.' },
  ],
};

// ---------------------------------------------------------------------------
// djb2 hash (non-crypto — deterministic seed for date-based selection)
// Same algorithm used in autoGenerate.ts for consistency.
// ---------------------------------------------------------------------------

export function djb2Hash(input: string): number {
  let h = 5381;
  for (let i = 0; i < input.length; i++) {
    h = ((h * 33) ^ input.charCodeAt(i)) >>> 0;
  }
  return h;
}

// ---------------------------------------------------------------------------
// Date helpers
// ---------------------------------------------------------------------------

export function formatDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// ---------------------------------------------------------------------------
// Core selection logic
// ---------------------------------------------------------------------------

/**
 * Get today's guideline curation entry.
 *
 * Deterministic: same date always returns the same guideline + chapter.
 * Algorithm:
 *   1. Hash YYYY-MM-DD string → pick guideline index (mod total)
 *   2. Hash "YYYY-MM-DD:chapter" → pick chapter index within pool
 *
 * @param date  Optional date override (for testing). Defaults to today.
 */
export function getTodaysCuration(date?: Date): DailyGuidelineSelection {
  const d = date ?? new Date();
  const dateKey = formatDateKey(d);
  const guidelines = guidelinesIndex.guidelines;
  const total = guidelines.length;

  // Step 1: pick guideline
  const guidelineHash = djb2Hash(dateKey);
  const guidelineIndex = guidelineHash % total;
  const guideline = guidelines[guidelineIndex];

  // Step 2: pick chapter within specialty chapter pool
  const specialty = guideline.specialty ?? 'default';
  const chapters =
    CHAPTERS_BY_SPECIALTY[specialty] ?? CHAPTERS_BY_SPECIALTY['default']!;
  const chapterHash = djb2Hash(`${dateKey}:chapter`);
  const chapterIndex = chapterHash % chapters.length;
  const chapter = chapters[chapterIndex]!;

  return {
    guidelineId: guideline.id,
    chapterIndex,
    date: dateKey,
    societyName: guideline.society.name_ko,
    guidelineTitle: guideline.title_ko,
    chapterTitle: chapter.title,
    oneLineRecommendation: chapter.recommendation,
    externalUrl: guideline.official_url,
    estimatedReadMin: 5,
  };
}
