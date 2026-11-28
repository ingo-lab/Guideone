/**
 * examTaxonomy.ts — 본과 시험 택소노미 (목표시험 + 과목 구조).
 *
 * educere/메디 학습앱의 "목표시험 설정 → 대시보드" 패턴을 GuideOne-native 로 적용하기 위한
 * 토대. 시험 종류(기종평·임종평·국시)와 그 과목 목록은 **공개 사실/구조**일 뿐 —
 * 기출/복원 문항 본문은 여기에도, 앱 어디에도 저장하지 않는다(저작권 0).
 *
 * 용도: 목표시험 선택, 회독(pass-count) 진도 키, 과목별 readiness 묶음(examPeakSchedule 연결).
 * F250: 모든 라벨 명사형(과목·시험명) — 액션 동사 없음. PHI 0. SaMD 비접촉.
 */

export type ExamTypeId = 'gijongpyeong' | 'imjongpyeong' | 'kmle';
export type ExamDomain = 'basic' | 'clinical' | 'national';

export interface ExamType {
  id: ExamTypeId;
  /** 정식 명칭(명사). */
  labelKo: string;
  /** 약칭(명사). */
  shortKo: string;
  domain: ExamDomain;
  /** 과목명 목록 — 공개 메타(시험 본문 아님). */
  subjects: readonly string[];
}

/** 기초의학 과목(기종평) — 공개 과목 구조. */
const BASIC_SUBJECTS = [
  '해부학',
  '조직학',
  '생리학',
  '생화학',
  '병리학',
  '약리학',
  '미생물학',
  '면역학',
  '기생충학',
  '의학유전학',
  '예방의학',
] as const;

/** 임상의학 과목(임종평·국시) — 공개 과목 구조. */
const CLINICAL_SUBJECTS = [
  '내과',
  '외과',
  '소아청소년과',
  '산부인과',
  '정신건강의학과',
  '신경과',
  '정형외과',
  '신경외과',
  '흉부외과',
  '성형외과',
  '안과',
  '이비인후과',
  '피부과',
  '비뇨의학과',
  '마취통증의학과',
  '영상의학과',
  '진단검사의학과',
  '가정의학과',
  '응급의학과',
  '재활의학과',
  '예방의학',
] as const;

/** 본과 종합평가/국가고시 택소노미. 순서 = 본과 학습 흐름(기초 → 임상 → 국시). */
export const EXAM_TYPES: readonly ExamType[] = [
  {
    id: 'gijongpyeong',
    labelKo: '기초의학종합평가',
    shortKo: '기종평',
    domain: 'basic',
    subjects: BASIC_SUBJECTS,
  },
  {
    id: 'imjongpyeong',
    labelKo: '임상의학종합평가',
    shortKo: '임종평',
    domain: 'clinical',
    subjects: CLINICAL_SUBJECTS,
  },
  {
    id: 'kmle',
    labelKo: '의사 국가고시',
    shortKo: '국시',
    domain: 'national',
    subjects: CLINICAL_SUBJECTS,
  },
];

/** id 로 시험 종류 조회. 없으면 null. */
export function getExamType(id: string): ExamType | null {
  return EXAM_TYPES.find((e) => e.id === id) ?? null;
}

/** 시험 종류의 과목 목록. 없으면 []. */
export function examSubjects(id: string): readonly string[] {
  return getExamType(id)?.subjects ?? [];
}

/** 회독/진도 저장 키 — `examType:subject`(device-local 진도 맵 키). PHI 0. */
export function progressKey(examId: ExamTypeId, subject: string): string {
  return `${examId}:${subject}`;
}

/** 목표시험 → ddayEvents.add 입력(label·category·날짜). */
export interface ExamTargetEvent {
  /** 일정 라벨(= 시험 정식 명칭, 명사). */
  label: string;
  /** D-day 카테고리(= 시험 약칭) — 허브 selectExamDateYmd 가 인식. */
  category: string;
  /** 'YYYY-MM-DD'. */
  dateYmd: string;
}

/**
 * 시험종류 + 날짜 → 목표시험 D-day 일정 입력. 미존재 examId 면 null.
 * category=shortKo 라 허브가 *어느 시험*인지 인지(범용 '시험' 보다 정밀). 순수.
 */
export function examTargetEventInput(
  examId: ExamTypeId,
  dateYmd: string,
): ExamTargetEvent | null {
  const exam = getExamType(examId);
  if (!exam) return null;
  return { label: exam.labelKo, category: exam.shortKo, dateYmd };
}
