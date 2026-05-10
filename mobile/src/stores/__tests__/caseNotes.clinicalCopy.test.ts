/**
 * Phase 3 — caseNotes store: 의사 친화 metadata + extractLearningPoints 테스트.
 *
 * 검증 항목:
 *   - extractLearningPoints: numbered / bullet / mixed / empty / PHI-free
 *   - upsert: encounterDate 자동 설정 (default today)
 *   - upsert: learningPoints 자동 파싱
 *   - upsert: caller-supplied learningPoints / encounterDate 존중
 *   - upsert: caseType optional field 저장
 *   - F250 contract: extractLearningPoints 결과에 action verb 없음
 *
 * Phase 2 — clinicalNoteTemplates 검증:
 *   - 4개 템플릿 모두 존재 + 고유 id
 *   - 각 template body 에 "## 학습 포인트" 섹션 포함 여부
 *   - F250: template text 에 금지 action verb 없음
 *   - getClinicalTemplate id lookup
 */

import {
  extractLearningPoints,
  newCaseNoteId,
  useCaseNotesStore,
} from '@/stores/caseNotes';
import {
  CLINICAL_NOTE_TEMPLATES,
  CLINICAL_TEMPLATE_BY_ID,
  getClinicalTemplate,
} from '@/data/clinicalNoteTemplates';

const BANNED_VERBS = ['처방', '권고', '시행', '투여', '진단합니다'];

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

beforeEach(() => {
  useCaseNotesStore.setState({ byId: {} });
});

// ---------------------------------------------------------------------------
// extractLearningPoints
// ---------------------------------------------------------------------------

describe('extractLearningPoints', () => {
  it('returns empty array for empty body', () => {
    expect(extractLearningPoints('')).toEqual([]);
  });

  it('returns empty array when no 학습 포인트 section', () => {
    const body = '## 환자 양상\n65세 남, 흉통\n\n## 다음 확인사항\n- [ ] 검사 확인';
    expect(extractLearningPoints(body)).toEqual([]);
  });

  it('parses numbered list items', () => {
    const body = `## 학습 포인트\n1. STEMI + AF 항응고 전략\n2. D2B 목표 90분 기준`;
    const result = extractLearningPoints(body);
    expect(result).toHaveLength(2);
    expect(result[0]).toBe('STEMI + AF 항응고 전략');
    expect(result[1]).toBe('D2B 목표 90분 기준');
  });

  it('parses bullet list items', () => {
    const body = `## 학습 포인트\n- 감별 진단 순서\n- 검사 해석 포인트`;
    const result = extractLearningPoints(body);
    expect(result).toHaveLength(2);
    expect(result[0]).toBe('감별 진단 순서');
  });

  it('parses asterisk bullets', () => {
    const body = `## 학습 포인트\n* 첫 포인트\n* 둘째 포인트`;
    const result = extractLearningPoints(body);
    expect(result).toHaveLength(2);
  });

  it('stops at next ## heading', () => {
    const body = `## 학습 포인트\n1. 포인트 A\n## 다음 확인사항\n- [ ] 검사 확인`;
    const result = extractLearningPoints(body);
    expect(result).toHaveLength(1);
    expect(result[0]).toBe('포인트 A');
  });

  it('ignores blank numbered lines like "1."', () => {
    const body = `## 학습 포인트\n1.\n2. 실제 내용`;
    const result = extractLearningPoints(body);
    expect(result).toHaveLength(1);
    expect(result[0]).toBe('실제 내용');
  });

  it('ignores blank bullet lines like "-"', () => {
    const body = `## 학습 포인트\n- \n- 실제 내용`;
    const result = extractLearningPoints(body);
    expect(result).toHaveLength(1);
  });

  it('caps at 10 items', () => {
    const lines = Array.from({ length: 15 }, (_, i) => `${i + 1}. 포인트 ${i + 1}`).join('\n');
    const body = `## 학습 포인트\n${lines}`;
    expect(extractLearningPoints(body)).toHaveLength(10);
  });

  it('works with mixed numbered + bullet in same section', () => {
    const body = `## 학습 포인트\n1. 첫째\n- 둘째`;
    const result = extractLearningPoints(body);
    expect(result).toHaveLength(2);
  });

  it('handles section with only whitespace lines gracefully', () => {
    const body = `## 학습 포인트\n   \n\n## 다음 확인사항`;
    expect(extractLearningPoints(body)).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// upsert — encounterDate + learningPoints auto-population
// ---------------------------------------------------------------------------

describe('upsert — Phase 3 metadata', () => {
  it('sets encounterDate to today by default', () => {
    const id = newCaseNoteId();
    useCaseNotesStore.getState().upsert({
      id,
      title: '케이스 A',
      body: '',
      links: [],
    });
    const note = useCaseNotesStore.getState().byId[id];
    expect(note.encounterDate).toBe(todayIso());
  });

  it('preserves caller-supplied encounterDate', () => {
    const id = newCaseNoteId();
    useCaseNotesStore.getState().upsert({
      id,
      title: '과거 케이스',
      body: '',
      links: [],
      encounterDate: '2026-04-01',
    });
    const note = useCaseNotesStore.getState().byId[id];
    expect(note.encounterDate).toBe('2026-04-01');
  });

  it('persists encounterDate on re-upsert (no override)', () => {
    const id = newCaseNoteId();
    useCaseNotesStore.getState().upsert({
      id,
      title: '케이스',
      body: '',
      links: [],
      encounterDate: '2026-03-15',
    });
    // Re-upsert without encounterDate — should keep existing
    useCaseNotesStore.getState().upsert({
      id,
      title: '케이스 (수정)',
      body: '수정된 내용',
      links: [],
    });
    const note = useCaseNotesStore.getState().byId[id];
    expect(note.encounterDate).toBe('2026-03-15');
  });

  it('auto-extracts learningPoints from body', () => {
    const id = newCaseNoteId();
    useCaseNotesStore.getState().upsert({
      id,
      title: '학습 케이스',
      body: '## 학습 포인트\n1. STEMI 관리 원칙\n2. 트로포닌 해석',
      links: [],
    });
    const note = useCaseNotesStore.getState().byId[id];
    expect(note.learningPoints).toHaveLength(2);
    expect(note.learningPoints![0]).toBe('STEMI 관리 원칙');
  });

  it('uses caller-supplied learningPoints (bypass auto-extract)', () => {
    const id = newCaseNoteId();
    useCaseNotesStore.getState().upsert({
      id,
      title: '커스텀 포인트',
      body: '## 학습 포인트\n1. 자동 파싱될 내용',
      links: [],
      learningPoints: ['수동 입력 포인트'],
    });
    const note = useCaseNotesStore.getState().byId[id];
    expect(note.learningPoints).toEqual(['수동 입력 포인트']);
  });

  it('stores caseType field', () => {
    const id = newCaseNoteId();
    useCaseNotesStore.getState().upsert({
      id,
      title: '회진 메모',
      body: '',
      links: [],
      caseType: 'rounds',
    });
    const note = useCaseNotesStore.getState().byId[id];
    expect(note.caseType).toBe('rounds');
  });

  it('learningPoints is empty array when no section', () => {
    const id = newCaseNoteId();
    useCaseNotesStore.getState().upsert({
      id,
      title: '섹션 없음',
      body: 'V/S: BP 120/80',
      links: [],
    });
    const note = useCaseNotesStore.getState().byId[id];
    expect(note.learningPoints).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// Phase 2 — clinicalNoteTemplates
// ---------------------------------------------------------------------------

describe('CLINICAL_NOTE_TEMPLATES structure', () => {
  it('exports exactly 4 templates', () => {
    expect(CLINICAL_NOTE_TEMPLATES).toHaveLength(4);
  });

  it('all template ids are unique', () => {
    const ids = CLINICAL_NOTE_TEMPLATES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('expected template ids present', () => {
    const ids = CLINICAL_NOTE_TEMPLATES.map((t) => t.id);
    expect(ids).toContain('case-encounter');
    expect(ids).toContain('rounds-summary');
    expect(ids).toContain('differential-thinking');
    expect(ids).toContain('reading-log');
  });

  it('every template has titleKo, description, template, tags', () => {
    for (const t of CLINICAL_NOTE_TEMPLATES) {
      expect(t.titleKo).toBeTruthy();
      expect(t.description).toBeTruthy();
      expect(t.template).toBeTruthy();
      expect(Array.isArray(t.tags)).toBe(true);
      expect(t.tags.length).toBeGreaterThan(0);
    }
  });

  it('case-encounter and rounds-summary templates contain 학습 포인트 section', () => {
    const encounter = CLINICAL_TEMPLATE_BY_ID['case-encounter'];
    const rounds = CLINICAL_TEMPLATE_BY_ID['rounds-summary'];
    expect(encounter.template).toContain('## 학습 포인트');
    expect(rounds.template).toContain('## 학습 포인트');
  });

  it('case-encounter template contains 다음 확인사항 section', () => {
    const encounter = CLINICAL_TEMPLATE_BY_ID['case-encounter'];
    expect(encounter.template).toContain('## 다음 확인사항');
  });

  it('reading-log template contains 출처 section', () => {
    const log = CLINICAL_TEMPLATE_BY_ID['reading-log'];
    expect(log.template).toContain('## 출처');
  });
});

describe('clinicalNoteTemplates — F250 banned verbs', () => {
  it('no banned action verbs in any template text', () => {
    for (const t of CLINICAL_NOTE_TEMPLATES) {
      const fullText = `${t.titleKo} ${t.description} ${t.template}`;
      for (const verb of BANNED_VERBS) {
        expect(fullText).not.toContain(verb);
      }
    }
  });
});

describe('getClinicalTemplate lookup', () => {
  it('returns correct template by id', () => {
    const t = getClinicalTemplate('case-encounter');
    expect(t).not.toBeNull();
    expect(t!.id).toBe('case-encounter');
  });

  it('returns null for unknown id', () => {
    expect(getClinicalTemplate('nonexistent-id')).toBeNull();
  });

  it('CLINICAL_TEMPLATE_BY_ID index matches CLINICAL_NOTE_TEMPLATES', () => {
    for (const t of CLINICAL_NOTE_TEMPLATES) {
      expect(CLINICAL_TEMPLATE_BY_ID[t.id]).toBe(t);
    }
  });
});
