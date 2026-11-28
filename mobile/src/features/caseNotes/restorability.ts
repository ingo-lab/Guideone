/**
 * restorability — "조각노트(Shard Note)" 복원력 배지 순수 로직.
 *
 * 근거: idea-collider 충돌(Simtomi Care 템플릿-자동전개 메커니즘 × 오류정정부호)
 * → Via Negativa 렌즈 굴절. 원래 블렌드는 "다음에 물을 슬롯을 복원 기여도로
 * 능동 선택"하는 알고리즘이었으나, 렌즈 패스에서 그 능동 선택 부품을 제거하고
 * "저장 시점에만 사후 판정"으로 경량화했다.
 *
 * 메커니즘: ECC 의 "중복 신호가 부분 소실을 견딘다"를 노트 UX로 옮김 — 콜에
 * 불려가 노트를 반만 쓰고 나가도, 어떤 섹션이 비었는지 배지로 보여줘 "이 노트,
 * 나중에 알아볼 수 있나"를 저장 시점에 스스로 점검하게 한다. 강제 없음(F250:
 * 명사형 상태 표시만, 액션 동사 0) — 슬롯 순서를 강요하지 않고 정보만 준다.
 *
 * caseType 이 clinicalNoteTemplates 4종과 무관한 노트(수동 "새 메모")는
 * canonical 헤더가 없어 배지가 숨겨진다 — 기존 자유 메모 사용자에게 영향 0.
 */

/** caseType → 이 템플릿의 canonical 섹션 헤더(우선순위 순). clinicalNoteTemplates.ts 미러. */
const CANONICAL_HEADERS: Record<string, readonly string[]> = {
  encounter: ['## 환자 양상', '## 임상 의문', '## 학습 포인트', '## 다음 확인사항'],
  rounds: ['## 오늘 회진', '## 주요 결정', '## 학습 포인트', '## 내일 follow-up'],
  differential: [
    '## 임상 양상',
    '## 고려할 것 (가이드라인 기반)',
    '## 추가 검사',
    '## 참고 자료',
  ],
  reading: ['## 출처', '## 핵심 take-home', '## 우리 환자에 적용?'],
};

export interface RestorabilityResult {
  /** 채워진 섹션 헤더(원본 마크다운 포함). */
  filled: string[];
  /** 비어있는(또는 미존재) 섹션 헤더 — canonical 우선순위 순서 유지. */
  missing: string[];
  /** filled.length / headers.length. headers 가 비어있으면 1. */
  ratio: number;
  /** missing 중 canonical 우선순위가 가장 높은 1개(없으면 null). */
  nextHint: string | null;
}

/** caseType 에 대응하는 canonical 헤더 목록. 매칭 없으면 null(배지 숨김 신호). */
export function canonicalHeadersFor(
  caseType: string | undefined,
): readonly string[] | null {
  if (!caseType) return null;
  return CANONICAL_HEADERS[caseType] ?? null;
}

/**
 * 헤더 아래 다음 "## " 전까지 실질 내용이 있는지 판정.
 * 공백 줄 / 번호만("1.") / 불릿만("-") / 미체크 체크박스("- [ ]")는 미기입 취급.
 * extractLearningPoints(caseNotes.ts) 와 동일한 스캔 관례.
 */
function sectionHasContent(body: string, header: string): boolean {
  const idx = body.indexOf(header);
  if (idx === -1) return false;
  const after = body.slice(idx + header.length);
  const nextHeaderIdx = after.indexOf('\n## ');
  const section = nextHeaderIdx === -1 ? after : after.slice(0, nextHeaderIdx);
  return section.split('\n').some((raw) => {
    const line = raw.trim();
    if (!line) return false;
    if (/^\d+\.\s*$/.test(line)) return false;
    if (/^[-*]\s*$/.test(line)) return false;
    if (/^-\s*\[\s*\]\s*$/.test(line)) return false;
    return true;
  });
}

/** body 를 canonical 헤더 목록 기준으로 스캔해 복원력을 계산한다. */
export function computeRestorability(
  body: string,
  headers: readonly string[],
): RestorabilityResult {
  const filled: string[] = [];
  const missing: string[] = [];
  for (const header of headers) {
    if (sectionHasContent(body, header)) filled.push(header);
    else missing.push(header);
  }
  const ratio = headers.length === 0 ? 1 : filled.length / headers.length;
  return { filled, missing, ratio, nextHint: missing[0] ?? null };
}

/** "## 학습 포인트" → "학습 포인트" — 배지 표시용으로 마크다운 헤더 기호를 벗긴다. */
export function stripHeaderMarkdown(header: string): string {
  return header.replace(/^##\s*/, '');
}
