/**
 * Glasgow-Blatchford · TIMI (UA/NSTEMI) · MEWS — 발표된 표와 대조하는 시험.
 *
 * 출처
 *  - Glasgow-Blatchford, MEWS 배점표: Scand J Trauma Resusc Emerg Med 2015;23:109, Table 1·2
 *    (https://pmc.ncbi.nlm.nih.gov/articles/PMC4696211/)
 *  - TIMI 점수별 14일 사건율: Antman EM et al. JAMA 2000;284(7):835-842
 *    (https://pubmed.ncbi.nlm.nih.gov/10938172/)
 */

import { GLASGOW_BLATCHFORD_DEF } from '@/features/calc/extras2';
import { MEWS_DEF, TIMI_NSTEMI_DEF } from '@/features/calc/extras3';

describe('Glasgow-Blatchford — BUN (mg/dL)', () => {
  // Hgb 14 (남), SBP 120, 나머지 항목 없음 → BUN 배점만 남는다
  const base = {
    hgb: 14,
    sbp: 120,
    sex: 'M',
    tachy: '0',
    melena: '0',
    syncope: '0',
    liver: '0',
    cardiac: '0',
  };

  it.each([
    [15, 0],
    [18.1, 0],
    [18.2, 2],
    [22.3, 2],
    [22.4, 3],
    [27.9, 3],
    [28, 4],
    [69.9, 4],
    [70, 6],
  ])('BUN %p mg/dL → %p점', (bun, points) => {
    expect(GLASGOW_BLATCHFORD_DEF.compute({ ...base, bun })!.value).toBe(points);
  });

  it('BUN 이 정상이고 다른 항목이 없으면 0점, 저위험', () => {
    const r = GLASGOW_BLATCHFORD_DEF.compute({ ...base, bun: 15 })!;
    expect(r.value).toBe(0);
    expect(r.tierLabelKo).toContain('저위험');
  });
});

describe('TIMI (UA/NSTEMI) — 점수별 14일 사건율', () => {
  const keys = ['age', 'rf3', 'cad', 'asa', 'angina', 'st', 'marker'];

  it.each([
    [0, '4.7%'],
    [1, '4.7%'],
    [2, '8.3%'],
    [3, '13.2%'],
    [4, '19.9%'],
    [5, '26.2%'],
    [6, '40.9%'],
    [7, '40.9%'],
  ])('%p점 → %s', (total, rate) => {
    const inputs = Object.fromEntries(keys.map((k, idx) => [k, idx < total ? '1' : '0']));
    const r = TIMI_NSTEMI_DEF.compute(inputs)!;
    expect(r.value).toBe(total);
    expect(r.tierSubtitle).toContain(`~${rate}`);
  });
});

describe('MEWS — 체온 배점', () => {
  // SBP·HR·RR·의식 모두 0점 구간 → 체온 배점만 남는다
  const base = { sbp: 120, hr: 80, rr: 12, avpu: '0' };

  it.each([
    [34.9, 2],
    [35, 0],
    [37.5, 0],
    [38.4, 0],
    [38.5, 2],
  ])('체온 %p°C → %p점', (temp, points) => {
    expect(MEWS_DEF.compute({ ...base, temp })!.value).toBe(points);
  });
});
