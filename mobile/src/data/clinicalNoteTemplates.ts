/**
 * clinical-note-templates — 의사용 임상 메모 빠른 시작 템플릿 4종.
 *
 * 이 파일은 caseNotes store 의 자유 텍스트 body 를 미리 채워주는
 * markdown 스켈레톤을 제공합니다.
 *
 * 규칙:
 *   - 템플릿 body 에 "처방", "권고", "시행", "투여", "진단합니다" 같은
 *     action verb 포함 X (F250 / F350).
 *   - 실명·주민번호·병록번호 등 PHI 필드 placeholder 절대 X.
 *   - 면책 표시는 화면 단에서 DisclaimerFooter 가 처리 (F120).
 */

export interface ClinicalNoteTemplate {
  id: string;
  /** 화면에 표시할 한국어 이름 */
  titleKo: string;
  /** 한 줄 설명 — 템플릿 선택 UI 에서 표시 */
  description: string;
  /** 메모 body 에 삽입될 markdown 스켈레톤 */
  template: string;
  /** 검색·필터용 태그 */
  tags: string[];
}

export const CLINICAL_NOTE_TEMPLATES: ClinicalNoteTemplate[] = [
  {
    id: 'case-encounter',
    titleKo: '케이스 만남',
    description: '환자 1명 → 학습 포인트 1-3개',
    template: `## 환자 양상
(예: 65세 남, 흉통 + ST 상승)

## 임상 의문
(나중에 찾아볼 것)

## 학습 포인트
1.
2.

## 다음 확인사항
- [ ] `,
    tags: ['만남', '학습'],
  },
  {
    id: 'rounds-summary',
    titleKo: '회진 요약',
    description: '오늘 회진 N명 · 분과별 정리',
    template: `## 오늘 회진
- 분과:
- 환자 수:

## 주요 결정
1.
2.

## 학습 포인트
-

## 내일 follow-up
- [ ] `,
    tags: ['회진', '요약'],
  },
  {
    id: 'differential-thinking',
    titleKo: '감별 고려',
    description: '증상 → 감별 list → 검사 plan',
    template: `## 임상 양상
- 주증상:
- 동반:

## 고려할 것 (가이드라인 기반)
1.
2.
3.

## 추가 검사
- [ ]

## 참고 자료
- `,
    tags: ['감별', '학습'],
  },
  {
    id: 'reading-log',
    titleKo: '리딩 로그',
    description: '논문/가이드라인 1편 → 핵심 1-3줄',
    template: `## 출처
- 학회:
- 연도:
- PMID/Class/LOE:

## 핵심 take-home
1.
2.

## 우리 환자에 적용?
`,
    tags: ['리딩', '학습'],
  },
];

/** id 로 템플릿을 빠르게 조회합니다. */
export const CLINICAL_TEMPLATE_BY_ID: Record<string, ClinicalNoteTemplate> =
  Object.fromEntries(CLINICAL_NOTE_TEMPLATES.map((t) => [t.id, t]));

/** id 로 단일 템플릿을 반환합니다. 존재하지 않으면 null. */
export function getClinicalTemplate(id: string): ClinicalNoteTemplate | null {
  return CLINICAL_TEMPLATE_BY_ID[id] ?? null;
}
