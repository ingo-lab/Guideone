/**
 * MS02 — medicalRecords.ts 단위 테스트
 *
 * 검증 항목:
 *   1. 5개 템플릿 존재 (RecordType 당 1개)
 *   2. 약어 40개 이상, 5개 카테고리 모두 존재
 *   3. 섹션 비어있지 않음 (템플릿당 4-8개, 섹션 필드 non-empty)
 *   4. F250 금지 단어 (처방/투여/권고/시행/처치) 전수 검사
 *   5. PII 패턴 부재 (주민번호 자릿수 패턴), 가상 마커 존재
 *   6. getTemplateByType / searchAbbreviations 정상 동작
 *   7. 템플릿 id / 섹션 id / 약어 abbr 중복 없음
 */

import {
  MEDICAL_ABBREVIATIONS,
  RECORD_TEMPLATES,
  getTemplateByType,
  searchAbbreviations,
  type MedicalAbbreviation,
  type RecordTemplate,
  type RecordType,
} from '../medicalRecords';

// ---------------------------------------------------------------------------
// F250 banned-word helpers (이 feature 의 금지 액션 동사)
// ---------------------------------------------------------------------------

const F250_BANNED = ['처방', '투여', '권고', '시행', '처치'] as const;

function assertNoF250(text: string, context: string): void {
  F250_BANNED.forEach((word) => {
    if (text.includes(word)) {
      throw new Error(
        `F250 위반 in ${context}: 금지 단어 "${word}" 포함\n  값: "${text}"`,
      );
    }
  });
}

/** 한 템플릿의 모든 한국어 텍스트 필드를 평탄화 */
function collectTemplateText(t: RecordTemplate): { text: string; context: string }[] {
  const out: { text: string; context: string }[] = [];
  out.push({ text: t.whenToUseKo, context: `${t.id}.whenToUseKo` });
  t.commonMistakesKo.forEach((m, i) =>
    out.push({ text: m, context: `${t.id}.commonMistakesKo[${i}]` }),
  );
  t.sections.forEach((s) => {
    out.push({ text: s.descriptionKo, context: `${s.id}.descriptionKo` });
    out.push({ text: s.exampleKo, context: `${s.id}.exampleKo` });
    s.tipsKo.forEach((tip, i) =>
      out.push({ text: tip, context: `${s.id}.tipsKo[${i}]` }),
    );
  });
  return out;
}

// ---------------------------------------------------------------------------
// 1. 템플릿 수 + RecordType 당 1개
// ---------------------------------------------------------------------------

describe('RECORD_TEMPLATES — 템플릿 구성', () => {
  const ALL_TYPES: RecordType[] = ['soap', 'hp', 'progress', 'admission', 'discharge'];

  test('정확히 5개 템플릿 존재', () => {
    expect(RECORD_TEMPLATES).toHaveLength(5);
  });

  test('RecordType 당 정확히 1개 템플릿', () => {
    ALL_TYPES.forEach((type) => {
      const matches = RECORD_TEMPLATES.filter((t) => t.type === type);
      expect(matches).toHaveLength(1);
    });
  });

  test('모든 필수 필드 존재 + non-empty', () => {
    RECORD_TEMPLATES.forEach((t) => {
      expect(t.id).toBeTruthy();
      expect(t.titleKo).toBeTruthy();
      expect(t.whenToUseKo).toBeTruthy();
      expect(t.sections.length).toBeGreaterThan(0);
      expect(t.commonMistakesKo.length).toBeGreaterThanOrEqual(3);
      expect(t.commonMistakesKo.length).toBeLessThanOrEqual(5);
    });
  });

  test('섹션 수 4-8개, 섹션 필드 non-empty', () => {
    RECORD_TEMPLATES.forEach((t) => {
      expect(t.sections.length).toBeGreaterThanOrEqual(4);
      expect(t.sections.length).toBeLessThanOrEqual(8);
      t.sections.forEach((s) => {
        expect(s.id).toBeTruthy();
        expect(s.labelKo).toBeTruthy();
        expect(s.descriptionKo).toBeTruthy();
        expect(s.exampleKo).toBeTruthy();
        expect(s.tipsKo.length).toBeGreaterThanOrEqual(2);
        expect(s.tipsKo.length).toBeLessThanOrEqual(3);
        s.tipsKo.forEach((tip) => expect(tip).toBeTruthy());
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 2. ID 중복 없음
// ---------------------------------------------------------------------------

describe('RECORD_TEMPLATES — 고유성', () => {
  test('템플릿 id 중복 없음', () => {
    const ids = RECORD_TEMPLATES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('섹션 id 중복 없음 (전체 템플릿 통합)', () => {
    const ids = RECORD_TEMPLATES.flatMap((t) => t.sections.map((s) => s.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});

// ---------------------------------------------------------------------------
// 3. F250 금지 단어 전수 검사
// ---------------------------------------------------------------------------

describe('F250 — 액션 동사 부재', () => {
  test('모든 템플릿 텍스트에 금지 단어 없음', () => {
    RECORD_TEMPLATES.forEach((t) => {
      collectTemplateText(t).forEach(({ text, context }) => {
        assertNoF250(text, context);
      });
    });
  });

  test('약어 의미에 금지 단어 없음', () => {
    MEDICAL_ABBREVIATIONS.forEach((a) => {
      assertNoF250(a.meaningKo, `abbr ${a.abbr}.meaningKo`);
    });
  });
});

// ---------------------------------------------------------------------------
// 4. PII 패턴 부재 + 가상 마커 존재
// ---------------------------------------------------------------------------

describe('PHI — 비식별 검증', () => {
  // 주민번호 패턴: 6자리-7자리 (예: 990101-1234567)
  const RRN_PATTERN = /\d{6}\s*-\s*\d{7}/;
  // 단순 13자리 연속 숫자도 차단
  const LONG_DIGITS = /\d{13,}/;

  test('exampleKo 에 주민번호 패턴 없음', () => {
    RECORD_TEMPLATES.forEach((t) => {
      t.sections.forEach((s) => {
        expect(RRN_PATTERN.test(s.exampleKo)).toBe(false);
        expect(LONG_DIGITS.test(s.exampleKo)).toBe(false);
      });
    });
  });

  test('예시에 가상·비식별 마커 사용 (OO 또는 환자 X 등)', () => {
    // 환자가 등장하는 예시는 가상 마커를 포함해야 함
    const allExamples = RECORD_TEMPLATES.flatMap((t) =>
      t.sections.map((s) => s.exampleKo),
    ).join(' ');
    const hasFictionalMarker =
      allExamples.includes('OO') ||
      /환자\s*[A-Z]/.test(allExamples) ||
      allExamples.includes('가상');
    expect(hasFictionalMarker).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 5. 약어 사전
// ---------------------------------------------------------------------------

describe('MEDICAL_ABBREVIATIONS — 약어 사전', () => {
  const ALL_CATEGORIES: MedicalAbbreviation['category'][] = [
    'general',
    'exam',
    'lab',
    'plan',
    'time',
  ];

  test('40개 이상 약어 존재', () => {
    expect(MEDICAL_ABBREVIATIONS.length).toBeGreaterThanOrEqual(40);
  });

  test('5개 카테고리 모두 항목 존재', () => {
    ALL_CATEGORIES.forEach((cat) => {
      const matches = MEDICAL_ABBREVIATIONS.filter((a) => a.category === cat);
      expect(matches.length).toBeGreaterThan(0);
    });
  });

  test('모든 약어 필드 non-empty', () => {
    MEDICAL_ABBREVIATIONS.forEach((a) => {
      expect(a.abbr).toBeTruthy();
      expect(a.fullForm).toBeTruthy();
      expect(a.meaningKo).toBeTruthy();
      expect(ALL_CATEGORIES).toContain(a.category);
    });
  });

  test('약어 abbr 중복 없음', () => {
    const abbrs = MEDICAL_ABBREVIATIONS.map((a) => a.abbr);
    expect(new Set(abbrs).size).toBe(abbrs.length);
  });
});

// ---------------------------------------------------------------------------
// 6. 헬퍼 함수
// ---------------------------------------------------------------------------

describe('getTemplateByType', () => {
  test('각 RecordType 에 대해 정확한 템플릿 반환', () => {
    expect(getTemplateByType('soap')?.id).toBe('rec-soap');
    expect(getTemplateByType('hp')?.id).toBe('rec-hp');
    expect(getTemplateByType('progress')?.id).toBe('rec-progress');
    expect(getTemplateByType('admission')?.id).toBe('rec-admission');
    expect(getTemplateByType('discharge')?.id).toBe('rec-discharge');
  });

  test('알 수 없는 타입은 undefined', () => {
    // @ts-expect-error — 의도적 잘못된 입력
    expect(getTemplateByType('unknown')).toBeUndefined();
  });
});

describe('searchAbbreviations', () => {
  test('빈 쿼리는 전체 반환', () => {
    expect(searchAbbreviations('')).toHaveLength(MEDICAL_ABBREVIATIONS.length);
    expect(searchAbbreviations('   ')).toHaveLength(MEDICAL_ABBREVIATIONS.length);
  });

  test('abbr 매칭 (대소문자 무시)', () => {
    const result = searchAbbreviations('npo');
    expect(result.some((a) => a.abbr === 'NPO')).toBe(true);
  });

  test('fullForm 매칭', () => {
    const result = searchAbbreviations('complains');
    expect(result.some((a) => a.abbr === 'c/o')).toBe(true);
  });

  test('meaningKo 매칭', () => {
    const result = searchAbbreviations('금식');
    expect(result.some((a) => a.abbr === 'NPO')).toBe(true);
  });

  test('매칭 없으면 빈 배열', () => {
    expect(searchAbbreviations('zzzznomatch')).toHaveLength(0);
  });
});
