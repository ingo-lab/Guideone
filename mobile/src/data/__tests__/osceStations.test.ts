/**
 * MS03 — osceStations.ts 단위 테스트
 *
 * 검증 항목:
 *   1. 총 12개 스테이션, 모든 유형 표현 (history≥6, communication≥3, physical≥2, skill≥1)
 *   2. 각 스테이션 8–15개 체크리스트 항목, 각 항목 valid weight
 *   3. F250 금지 단어 스캔 (처방/투여/권고/시행/처치)
 *   4. PII 없음 — scenarioKo 가상 마커(환자 A/B, OO) 사용, 주민번호 패턴 없음
 *   5. getStationsByType / searchStations 동작
 *   6. ID 고유성 (스테이션·항목)
 *   7. timeLimitMin 5–12 범위
 */

import {
  OSCE_STATIONS,
  STATION_TYPE_ORDER,
  getStationsByType,
  searchStations,
  type ChecklistItem,
  type StationType,
} from '../osceStations';

// ---------------------------------------------------------------------------
// 상수
// ---------------------------------------------------------------------------

const F250_BANNED = ['처방', '투여', '권고', '시행', '처치'];

const VALID_WEIGHTS: ChecklistItem['weight'][] = ['critical', 'standard', 'bonus'];

const VALID_TYPES: StationType[] = ['history', 'communication', 'physical', 'skill'];

/** 스테이션의 모든 한국어 텍스트를 평탄화하여 반환. */
function collectKoText(stationIndex: number): { text: string; context: string }[] {
  const s = OSCE_STATIONS[stationIndex];
  const entries: { text: string; context: string }[] = [
    { text: s.titleKo, context: `${s.id}.titleKo` },
    { text: s.scenarioKo, context: `${s.id}.scenarioKo` },
  ];
  s.checklist.forEach((c) => {
    entries.push({ text: c.textKo, context: `${c.id}.textKo` });
  });
  s.keyPointsKo.forEach((k, i) => {
    entries.push({ text: k, context: `${s.id}.keyPointsKo[${i}]` });
  });
  s.commonPitfallsKo.forEach((p, i) => {
    entries.push({ text: p, context: `${s.id}.commonPitfallsKo[${i}]` });
  });
  return entries;
}

// ---------------------------------------------------------------------------
// 1. 스테이션 수·유형 커버리지
// ---------------------------------------------------------------------------

describe('OSCE_STATIONS — 수·유형 커버리지', () => {
  test('총 12개 스테이션', () => {
    expect(OSCE_STATIONS.length).toBe(12);
  });

  test('4개 유형 모두 표현', () => {
    VALID_TYPES.forEach((type) => {
      const matches = OSCE_STATIONS.filter((s) => s.type === type);
      expect(matches.length).toBeGreaterThanOrEqual(1);
    });
  });

  test('history ≥ 6, communication ≥ 3, physical ≥ 2, skill ≥ 1', () => {
    const count = (t: StationType) => OSCE_STATIONS.filter((s) => s.type === t).length;
    expect(count('history')).toBeGreaterThanOrEqual(6);
    expect(count('communication')).toBeGreaterThanOrEqual(3);
    expect(count('physical')).toBeGreaterThanOrEqual(2);
    expect(count('skill')).toBeGreaterThanOrEqual(1);
  });

  test('STATION_TYPE_ORDER 에 4개 유형 모두 포함', () => {
    expect([...STATION_TYPE_ORDER].sort()).toEqual([...VALID_TYPES].sort());
  });

  test('모든 스테이션 type 은 유효한 값', () => {
    OSCE_STATIONS.forEach((s) => {
      expect(VALID_TYPES).toContain(s.type);
    });
  });
});

// ---------------------------------------------------------------------------
// 2. 체크리스트 항목 수·weight
// ---------------------------------------------------------------------------

describe('OSCE_STATIONS — 체크리스트', () => {
  OSCE_STATIONS.forEach((s) => {
    test(`${s.id}: 항목 8–15개`, () => {
      expect(s.checklist.length).toBeGreaterThanOrEqual(8);
      expect(s.checklist.length).toBeLessThanOrEqual(15);
    });
  });

  OSCE_STATIONS.forEach((s) => {
    test(`${s.id}: 각 항목 id/textKo/weight 유효`, () => {
      s.checklist.forEach((c) => {
        expect(c.id.length).toBeGreaterThan(0);
        expect(c.textKo.trim().length).toBeGreaterThan(0);
        expect(VALID_WEIGHTS).toContain(c.weight);
      });
    });
  });

  OSCE_STATIONS.forEach((s) => {
    test(`${s.id}: critical weight 항목 1개 이상`, () => {
      const criticals = s.checklist.filter((c) => c.weight === 'critical');
      expect(criticals.length).toBeGreaterThanOrEqual(1);
    });
  });

  test('keyPointsKo·commonPitfallsKo 2–4개', () => {
    OSCE_STATIONS.forEach((s) => {
      expect(s.keyPointsKo.length).toBeGreaterThanOrEqual(2);
      expect(s.keyPointsKo.length).toBeLessThanOrEqual(4);
      expect(s.commonPitfallsKo.length).toBeGreaterThanOrEqual(2);
      expect(s.commonPitfallsKo.length).toBeLessThanOrEqual(4);
    });
  });

  test('스테이션 필수 텍스트 필드 비어있지 않음', () => {
    OSCE_STATIONS.forEach((s) => {
      expect(s.titleKo.trim().length).toBeGreaterThan(0);
      expect(s.scenarioKo.trim().length).toBeGreaterThan(0);
    });
  });
});

// ---------------------------------------------------------------------------
// 3. F250 금지 단어 스캔
// ---------------------------------------------------------------------------

describe('F250 — 액션 동사 금지', () => {
  OSCE_STATIONS.forEach((_, idx) => {
    const stationId = OSCE_STATIONS[idx].id;
    test(`${stationId}: 금지 단어 없음`, () => {
      const entries = collectKoText(idx);
      entries.forEach(({ text, context }) => {
        F250_BANNED.forEach((word) => {
          expect(`${context} :: ${text}`.includes(word)).toBe(false);
        });
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 4. PII 없음
// ---------------------------------------------------------------------------

describe('PII — 비식별 검증', () => {
  test('모든 scenarioKo 가상 마커(환자) 포함', () => {
    OSCE_STATIONS.forEach((s) => {
      expect(s.scenarioKo).toContain('환자');
    });
  });

  test('주민번호 패턴(6자리-7자리) 없음', () => {
    const rrnPattern = /\d{6}\s*[-－]\s*\d{7}/;
    OSCE_STATIONS.forEach((s) => {
      expect(rrnPattern.test(s.scenarioKo)).toBe(false);
      s.checklist.forEach((c) => {
        expect(rrnPattern.test(c.textKo)).toBe(false);
      });
    });
  });

  test('7자리 이상 연속 숫자(차트번호 등) 없음', () => {
    const longDigits = /\d{7,}/;
    OSCE_STATIONS.forEach((s) => {
      expect(longDigits.test(s.scenarioKo)).toBe(false);
    });
  });
});

// ---------------------------------------------------------------------------
// 5. getStationsByType / searchStations
// ---------------------------------------------------------------------------

describe('getStationsByType', () => {
  test("'all' 은 전체 반환", () => {
    expect(getStationsByType('all').length).toBe(OSCE_STATIONS.length);
  });

  test('특정 유형 필터링', () => {
    const history = getStationsByType('history');
    expect(history.length).toBeGreaterThanOrEqual(6);
    history.forEach((s) => expect(s.type).toBe('history'));
  });

  test('모든 유형이 1개 이상 반환', () => {
    VALID_TYPES.forEach((type) => {
      expect(getStationsByType(type).length).toBeGreaterThanOrEqual(1);
    });
  });
});

describe('searchStations', () => {
  test('빈 쿼리는 전체 반환', () => {
    expect(searchStations('').length).toBe(OSCE_STATIONS.length);
    expect(searchStations('   ').length).toBe(OSCE_STATIONS.length);
  });

  test('제목 기준 매칭', () => {
    const results = searchStations('복통');
    expect(results.some((s) => s.id === 'osce-abd-pain')).toBe(true);
  });

  test('체크리스트 항목 텍스트 기준 매칭', () => {
    const results = searchStations('SPIKES');
    expect(results.some((s) => s.id === 'osce-result-explain')).toBe(true);
  });

  test('유형 라벨 기준 매칭', () => {
    const results = searchStations('의사소통');
    expect(results.length).toBeGreaterThanOrEqual(3);
  });

  test('매칭 없는 쿼리는 빈 배열', () => {
    expect(searchStations('존재하지않는검색어xyz').length).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// 6. ID 고유성
// ---------------------------------------------------------------------------

describe('ID 고유성', () => {
  test('스테이션 ID 중복 없음', () => {
    const ids = OSCE_STATIONS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('체크리스트 항목 ID 전체 중복 없음', () => {
    const itemIds = OSCE_STATIONS.flatMap((s) => s.checklist.map((c) => c.id));
    expect(new Set(itemIds).size).toBe(itemIds.length);
  });
});

// ---------------------------------------------------------------------------
// 7. timeLimitMin 범위
// ---------------------------------------------------------------------------

describe('timeLimitMin', () => {
  OSCE_STATIONS.forEach((s) => {
    test(`${s.id}: 5–12분 범위`, () => {
      expect(s.timeLimitMin).toBeGreaterThanOrEqual(5);
      expect(s.timeLimitMin).toBeLessThanOrEqual(12);
    });
  });
});
