/**
 * Round 208 — 증상 길잡이 (Symptom Navigator) — relatedContent selector
 *
 * 목적:
 *   주소증(chief complaint) 하나에 대해, 앱에 **이미 존재하는** 검수된 콘텐츠
 *   (가이드라인 + 임상 점수) 를 navigation link 로 모아서 반환.
 *
 * SaMD / F250 SCOPE (필독):
 *   - 이 selector 는 진단 엔진이 아니다.
 *   - 진단을 생성·순위화·암시하지 않는다 (no diagnosis, no likelihood, no rank).
 *   - 치료/처방/투여/권고/시행 등 액션을 제시하지 않는다.
 *   - 오직 기존 콘텐츠를 증상에 매핑된 link (route + id/code + 표시명) 로 surface 한다.
 *
 * 데이터 출처 (기존 것만 재사용 — 신규 임상 주장 작성 X):
 *   - src/data/symptomGuidelineMap.ts  : 증상 → guidelineIds / relatedScoreIds
 *   - src/features/score/registry.ts   : live score registry (/scores/[code] 백킹)
 *
 * 순수 함수: side effect / I/O / React 의존 없음. 입력 mutate X.
 */

import {
  getSymptomEntry,
  type SymptomEntry,
} from '@/data/symptomGuidelineMap';
import { getScore } from '@/features/score/registry';

// ---------------------------------------------------------------------------
// Route constants — 기존 deep-link 패턴 재사용
// ---------------------------------------------------------------------------

/** 가이드라인 상세 라우트 (expo-router pathname). */
export const GUIDELINE_ROUTE = '/(tabs)/guidelines/[id]' as const;

/** 임상 점수 상세 라우트 (expo-router pathname). */
export const SCORE_ROUTE = '/scores/[code]' as const;

// ---------------------------------------------------------------------------
// Link types — navigation 전용. 진단/가능성/순위 필드 없음.
// ---------------------------------------------------------------------------

export interface GuidelineLink {
  /** guidelines-index 의 안정적 id. 예: 'kr-stemi-2022'. */
  id: string;
  /** 표시용 제목 (현재는 id 기반 — 메타데이터만, 본문 저장 X). */
  titleKo: string;
  /** expo-router pathname. params: { id }. */
  route: typeof GUIDELINE_ROUTE;
}

export interface ScoreLink {
  /** score registry code. 예: 'curb-65'. */
  code: string;
  /** 한국어 표시명. */
  nameKo: string;
  /** 영어 표시명 / 약어. */
  nameEn: string;
  /** expo-router pathname. params: { code }. */
  route: typeof SCORE_ROUTE;
}

export interface RelatedContent {
  /** 증상에 매핑된 기존 가이드라인 link 목록 (map 순서 유지). */
  guidelines: readonly GuidelineLink[];
  /** live registry 에 실제 존재하는 점수 link 만 (없는 id 는 제거). */
  scores: readonly ScoreLink[];
}

// ---------------------------------------------------------------------------
// Internal mappers
// ---------------------------------------------------------------------------

function toGuidelineLink(guidelineId: string): GuidelineLink {
  return {
    id: guidelineId,
    // 메타데이터만 보유 — 본문 0 byte. 제목 해석기 부재 시 id 자체를 표시명으로.
    titleKo: guidelineId,
    route: GUIDELINE_ROUTE,
  };
}

function toScoreLink(scoreId: string): ScoreLink | null {
  // live score registry 에 실제 존재하는 점수만 link 화 — dead route 방지.
  const def = getScore(scoreId);
  if (!def) return null;
  return {
    code: def.code,
    nameKo: def.nameKo,
    nameEn: def.nameEn,
    route: SCORE_ROUTE,
  };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * 증상 항목에 매핑된 기존 콘텐츠를 navigation link 로 반환.
 *
 * @param symptom - symptomGuidelineMap 의 SymptomEntry.
 * @returns 가이드라인 + 점수 link. 입력은 mutate 되지 않음.
 */
export function relatedContentForSymptom(symptom: SymptomEntry): RelatedContent {
  const guidelines = symptom.guidelineIds.map(toGuidelineLink);

  const scores = (symptom.relatedScoreIds ?? []).flatMap((scoreId) => {
    const link = toScoreLink(scoreId);
    return link ? [link] : [];
  });

  return { guidelines, scores };
}

/**
 * 증상 id 로 직접 조회. 알 수 없는 id 는 null.
 *
 * @param symptomId - SymptomEntry.id (예: 'chest-pain'). 빈 문자열은 null.
 */
export function relatedContentForSymptomId(symptomId: string): RelatedContent | null {
  if (symptomId.trim().length === 0) return null;
  const entry = getSymptomEntry(symptomId);
  if (!entry) return null;
  return relatedContentForSymptom(entry);
}
