/**
 * memoTemplate — converts a masked EMR AnonymizedMemo into a structured,
 * editable Korean memo in Markdown format.
 *
 * Target audience: medical students and residents. Format mirrors standard
 * Korean clinical presentation notes (SOAP-adjacent, 한국 병원 EMR 관행 반영).
 *
 * All input text MUST already be PHI-masked. This module does NOT perform
 * additional masking — call anonymizeAndExtract() first.
 *
 * @module emr-vision/memoTemplate
 */

import type { AnonymizedMemo } from './types';
import type { MatchResult } from './matchGuidelines';
import type { EMRField } from './types';

// ---------------------------------------------------------------------------
// Field renderers
// ---------------------------------------------------------------------------

function renderVitals(fields: EMRField[]): string {
  const vitals = fields.filter((f) => f.kind === 'vital');
  if (!vitals.length) return '';
  const parts = vitals.map((f) => {
    const val = f.unit ? `${f.value} ${f.unit}` : f.value;
    const flag = f.flag ? ` (${f.flag})` : '';
    return `${f.key} ${val}${flag}`;
  });
  return `**V/S**: ${parts.join(' | ')}`;
}

function renderLabs(fields: EMRField[]): string {
  const labs = fields.filter((f) => f.kind === 'lab');
  if (!labs.length) return '';
  const parts = labs.map((f) => {
    const val = f.unit ? `${f.value} ${f.unit}` : f.value;
    const flag = f.flag ? ` ↑` : '';
    return `${f.key} ${val}${flag}`;
  });
  return `**검사 결과**: ${parts.join(', ')}`;
}

function renderMeds(fields: EMRField[]): string {
  const meds = fields.filter((f) => f.kind === 'medication');
  if (!meds.length) return '';
  const parts = meds.map((f) => `${f.key} ${f.value}`);
  return `**약물**: ${parts.join(', ')}`;
}

function renderDx(fields: EMRField[]): string {
  const dx = fields.filter((f) => f.kind === 'diagnosis');
  if (!dx.length) return '';
  const parts = dx.map((f) =>
    f.key !== f.value ? `${f.key} (${f.value})` : f.key,
  );
  return `**진단**: ${parts.join(', ')}`;
}

function renderGuidelineMatches(matches: MatchResult[]): string {
  if (!matches.length) return '';
  const lines = matches
    .slice(0, 3)
    .map((m, i) => {
      const terms = m.matchedTerms.slice(0, 4).join(', ');
      return `${i + 1}. ${m.guideline.title_ko} (${m.guideline.society.name_ko}, ${
        m.guideline.publication_year
      }) — 매칭 근거: ${terms || '없음'}`;
    })
    .join('\n');
  return `**관련 가이드라인 (자동 매칭)**\n${lines}`;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export interface MemoTemplateResult {
  /** Formatted Markdown memo, user-editable. */
  markdown: string;
  /** Suggested note title (from AnonymizedMemo). */
  title: string;
}

/**
 * Build a structured, editable Korean clinical memo from an AnonymizedMemo.
 *
 * @param memo   Output of anonymizeAndExtract — PHI already masked.
 * @param matches Optional guideline matches to embed in the memo.
 * @returns MemoTemplateResult with a Markdown body + suggested title.
 */
export function buildMemoTemplate(
  memo: AnonymizedMemo,
  matches: MatchResult[] = [],
): MemoTemplateResult {
  const sections: string[] = [];

  // --- 환자 정보 (모두 마스킹) ---
  const redactedCount = memo.redactedFields.length;
  const redactedKinds = [...new Set(memo.redactedFields.map((f) => f.kind))].join(', ');
  sections.push(
    [
      '## 환자 정보',
      `- 식별자: [ANON — case ${memo.hashId}]`,
      `- 마스킹된 항목: ${redactedCount}건${redactedKinds ? ` (${redactedKinds})` : ''}`,
    ].join('\n'),
  );

  // --- 주증상 (빈칸 — 사용자가 직접 기입) ---
  sections.push('## 주증상\n- (직접 입력)');

  // --- V/S ---
  const vs = renderVitals(memo.fields);
  if (vs) {
    sections.push(`## 활력 징후 (V/S)\n${vs}`);
  } else {
    sections.push('## 활력 징후 (V/S)\n- (데이터 없음)');
  }

  // --- 검사 결과 ---
  const labs = renderLabs(memo.fields);
  if (labs) {
    sections.push(`## 검사 결과\n${labs}`);
  } else {
    sections.push('## 검사 결과\n- (데이터 없음)');
  }

  // --- 약물 ---
  const meds = renderMeds(memo.fields);
  if (meds) {
    sections.push(`## 약물\n${meds}`);
  } else {
    sections.push('## 약물\n- (데이터 없음)');
  }

  // --- 진단 ---
  const dx = renderDx(memo.fields);
  if (dx) {
    sections.push(`## 진단\n${dx}`);
  }

  // --- 임상 의문 (빈칸) ---
  sections.push('## 임상 의문 / 학습 포인트\n- (직접 입력)');

  // --- 관련 가이드라인 ---
  const glSection = renderGuidelineMatches(matches);
  if (glSection) {
    sections.push(`## ${glSection}`);
  }

  // --- 마스킹 원문 ---
  if (memo.maskedText.trim()) {
    sections.push(
      `## 마스킹된 원문\n\`\`\`\n${memo.maskedText.trim()}\n\`\`\``,
    );
  }

  // --- 면책 ---
  sections.push(
    '---\n> 참고 목적 / 교육 전용. 진료 판단은 의료진의 책임입니다. (GuideOne)',
  );

  return {
    markdown: sections.join('\n\n'),
    title: memo.suggestedTitle,
  };
}
