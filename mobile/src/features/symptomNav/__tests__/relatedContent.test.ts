/**
 * Round 208 — relatedContentForSymptom unit tests
 *
 * 검증 항목:
 *   1. 알려진 증상 → 기존 가이드라인 + 점수 link 반환
 *   2. 점수는 live score registry 에 실제 존재하는 항목만 surface (없는 id 제거)
 *   3. 점수 link 은 /scores/[code] route + 사람이 읽을 이름 포함
 *   4. 가이드라인 link 은 /(tabs)/guidelines/[id] route + id 포함
 *   5. relatedScoreIds 없는 증상 → scores: []
 *   6. 알 수 없는 id → null
 *   7. 순수 함수 — 입력 SymptomEntry 를 mutate 하지 않음
 *   8. SaMD/F250: 진단/가능성/순위 필드 없음 — navigation link 만
 */

import {
  SYMPTOM_GUIDELINE_MAP,
  getSymptomEntry,
} from '@/data/symptomGuidelineMap';
import { SCORE_REGISTRY } from '@/features/score/registry';

import {
  relatedContentForSymptom,
  relatedContentForSymptomId,
} from '../relatedContent';

// ---------------------------------------------------------------------------
// 1. Known symptom → existing content
// ---------------------------------------------------------------------------

describe('relatedContentForSymptom', () => {
  it('흉통 → 관련 가이드라인 + 점수 link 를 반환한다', () => {
    const chestPain = getSymptomEntry('chest-pain')!;
    const result = relatedContentForSymptom(chestPain);

    expect(result.guidelines.length).toBe(chestPain.guidelineIds.length);
    expect(result.scores.length).toBeGreaterThan(0);
  });

  // -------------------------------------------------------------------------
  // 2. Only scores that exist in the live registry are surfaced
  // -------------------------------------------------------------------------
  it('live score registry 에 없는 score id 는 surface 하지 않는다', () => {
    const chestPain = getSymptomEntry('chest-pain')!;
    const result = relatedContentForSymptom(chestPain);

    for (const score of result.scores) {
      expect(SCORE_REGISTRY[score.code]).toBeDefined();
    }
  });

  it('registry 에 없는 relatedScoreId (kdigo-aki) 는 제거된다', () => {
    // hyperkalemia 는 kdigo-aki 를 참조하지만 score registry 에는 없음.
    const hyperK = getSymptomEntry('hyperkalemia')!;
    expect(hyperK.relatedScoreIds).toContain('kdigo-aki');

    const result = relatedContentForSymptom(hyperK);
    const codes = result.scores.map((s) => s.code);
    expect(codes).not.toContain('kdigo-aki');
  });

  // -------------------------------------------------------------------------
  // 3. Score link shape — route + readable name
  // -------------------------------------------------------------------------
  it('score link 은 /scores/[code] route 와 읽을 수 있는 이름을 포함한다', () => {
    const dyspnea = getSymptomEntry('dyspnea')!;
    const result = relatedContentForSymptom(dyspnea);

    const first = result.scores[0];
    expect(first).toBeDefined();
    expect(first.route).toBe('/scores/[code]');
    expect(typeof first.code).toBe('string');
    expect(first.nameKo.length).toBeGreaterThan(0);
    expect(first.nameEn.length).toBeGreaterThan(0);
  });

  // -------------------------------------------------------------------------
  // 4. Guideline link shape
  // -------------------------------------------------------------------------
  it('guideline link 은 /(tabs)/guidelines/[id] route 와 id 를 포함한다', () => {
    const chestPain = getSymptomEntry('chest-pain')!;
    const result = relatedContentForSymptom(chestPain);

    const first = result.guidelines[0];
    expect(first.route).toBe('/(tabs)/guidelines/[id]');
    expect(first.id).toBe(chestPain.guidelineIds[0]);
    expect(first.titleKo.length).toBeGreaterThan(0);
  });

  // -------------------------------------------------------------------------
  // 5. Symptom without relatedScoreIds → empty scores
  // -------------------------------------------------------------------------
  it('relatedScoreIds 없는 증상은 scores: [] 를 반환한다', () => {
    const noScores = {
      ...getSymptomEntry('chest-pain')!,
      relatedScoreIds: undefined,
    };
    const result = relatedContentForSymptom(noScores);
    expect(result.scores).toEqual([]);
    // 가이드라인은 여전히 surface
    expect(result.guidelines.length).toBeGreaterThan(0);
  });

  // -------------------------------------------------------------------------
  // 7. Purity — does not mutate input
  // -------------------------------------------------------------------------
  it('입력 SymptomEntry 를 mutate 하지 않는다 (순수 함수)', () => {
    const chestPain = getSymptomEntry('chest-pain')!;
    const snapshotGuidelines = [...chestPain.guidelineIds];
    const snapshotScores = [...(chestPain.relatedScoreIds ?? [])];

    relatedContentForSymptom(chestPain);

    expect(chestPain.guidelineIds).toEqual(snapshotGuidelines);
    expect(chestPain.relatedScoreIds ?? []).toEqual(snapshotScores);
  });

  // -------------------------------------------------------------------------
  // 8. SaMD/F250 — no diagnosis/likelihood/rank fields leak in
  // -------------------------------------------------------------------------
  it('결과에 진단/가능성/순위 필드를 포함하지 않는다 (navigation link 만)', () => {
    const chestPain = getSymptomEntry('chest-pain')!;
    const result = relatedContentForSymptom(chestPain);

    const banned = ['diagnosis', 'likelihood', 'probability', 'rank', 'score'];
    for (const link of [...result.guidelines, ...result.scores]) {
      for (const key of Object.keys(link)) {
        expect(banned).not.toContain(key);
      }
    }
  });

  it('모든 map 항목이 예외 없이 처리된다', () => {
    for (const entry of SYMPTOM_GUIDELINE_MAP) {
      const result = relatedContentForSymptom(entry);
      expect(Array.isArray(result.guidelines)).toBe(true);
      expect(Array.isArray(result.scores)).toBe(true);
    }
  });
});

// ---------------------------------------------------------------------------
// 6. relatedContentForSymptomId — unknown id → null
// ---------------------------------------------------------------------------

describe('relatedContentForSymptomId', () => {
  it('알려진 id 는 content 를 반환한다', () => {
    const result = relatedContentForSymptomId('chest-pain');
    expect(result).not.toBeNull();
    expect(result!.guidelines.length).toBeGreaterThan(0);
  });

  it('알 수 없는 id 는 null 을 반환한다', () => {
    expect(relatedContentForSymptomId('nonexistent-symptom')).toBeNull();
    expect(relatedContentForSymptomId('')).toBeNull();
  });
});
