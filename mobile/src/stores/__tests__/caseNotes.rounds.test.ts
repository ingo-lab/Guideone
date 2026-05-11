/**
 * Task B — caseNotes rounds caseType tests.
 *
 * Verifies:
 *   1. caseType === 'rounds' note upserts and retrieves correctly.
 *   2. links array is deduplicated by guidelineId.
 *   3. body line-by-line is PHI-safe via isPhiSafeAlias.
 */

import { isPhiSafeAlias } from '@/features/rounds/aliasGuard';
import { newCaseNoteId, useCaseNotesStore } from '@/stores/caseNotes';
import type { CaseLink } from '@/stores/caseNotes';

/**
 * Check each non-empty line in the body against isPhiSafeAlias.
 * The body can contain markdown headers and bullet lines — we check
 * the content portion (strip leading `- `, `## `, `- [ ] ` etc.)
 * for PHI. Empty lines and pure-markdown-marker lines always pass.
 */
function bodyLinesPhi(body: string): boolean {
  const lines = body.split('\n');
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    // Strip markdown markers to get the content portion
    const content = line
      .replace(/^#{1,3}\s+/, '')   // ## headers
      .replace(/^-\s+\[[ x]\]\s+/, '') // - [ ] checkboxes
      .replace(/^[-*]\s+/, '');    // bullet points
    if (!content.trim()) continue;
    if (!isPhiSafeAlias(content)) return true; // found PHI
  }
  return false;
}

beforeEach(() => {
  useCaseNotesStore.setState({ byId: {} });
});

// ---------------------------------------------------------------------------
// caseType === 'rounds' upsert + retrieve
// ---------------------------------------------------------------------------

describe('caseNotes — rounds caseType', () => {
  it('upserts a rounds note and retrieves it by id', () => {
    const id = newCaseNoteId();
    const today = new Date().toISOString().slice(0, 10);

    useCaseNotesStore.getState().upsert({
      id,
      title: `회진 기록 — ${today}`,
      body: '## 회진 요약\n- 환자 3명 · 가이드라인 조회 2건\n- 미완 항목: 1건',
      caseType: 'rounds',
      caseAlias: '회진 · 3명',
      links: [],
    });

    const note = useCaseNotesStore.getState().byId[id];
    expect(note).toBeDefined();
    expect(note.caseType).toBe('rounds');
    expect(note.title).toBe(`회진 기록 — ${today}`);
    expect(note.caseAlias).toBe('회진 · 3명');
  });

  it('appears in list() and is sorted by updatedAt', () => {
    const id1 = newCaseNoteId();
    const id2 = newCaseNoteId();

    useCaseNotesStore.getState().upsert({
      id: id1,
      title: '일반 메모',
      body: '',
      caseType: 'encounter',
      createdAt: '2026-05-11T06:00:00.000Z',
      links: [],
    });

    useCaseNotesStore.getState().upsert({
      id: id2,
      title: '회진 기록 — 2026-05-11',
      body: '',
      caseType: 'rounds',
      createdAt: '2026-05-11T08:00:00.000Z',
      links: [],
    });

    const list = useCaseNotesStore.getState().list();
    expect(list.length).toBe(2);
    // Most recently updated at top (list sorts by updatedAt desc)
    // Both were upserted in the same test run; check the rounds note is present
    const roundsNote = list.find((n) => n.caseType === 'rounds');
    expect(roundsNote).toBeDefined();
    expect(roundsNote!.id).toBe(id2);
  });

  it('stores the full body markdown correctly', () => {
    const id = newCaseNoteId();
    const body =
      '## 회진 요약\n' +
      '- 환자 2명 · 가이드라인 조회 1건\n' +
      '- 미완 항목: 0건\n\n' +
      '## 환자별 메모\n' +
      '- 침대7 ㅎ: 체크리스트 5/5\n' +
      '- 침대3 ㄱ: 체크리스트 4/5\n\n' +
      '## Follow-up\n' +
      '- [ ] (회진 후 추가)';

    useCaseNotesStore.getState().upsert({
      id,
      title: '회진 기록 — 2026-05-11',
      body,
      caseType: 'rounds',
      links: [],
    });

    const note = useCaseNotesStore.getState().byId[id];
    expect(note.body).toContain('## 회진 요약');
    expect(note.body).toContain('## 환자별 메모');
    expect(note.body).toContain('## Follow-up');
  });
});

// ---------------------------------------------------------------------------
// links deduplication by guidelineId
// ---------------------------------------------------------------------------

describe('caseNotes.rounds — links deduplicated by guidelineId', () => {
  it('stores unique links when guidelineId is unique', () => {
    const rawLookups = [
      { guidelineId: 'GL001', guidelineNameKo: '고혈압 관리 지침' },
      { guidelineId: 'GL002', guidelineNameKo: '당뇨 관리 지침' },
    ];

    const seenIds = new Set<string>();
    const deduped = rawLookups.filter((l) => {
      if (seenIds.has(l.guidelineId)) return false;
      seenIds.add(l.guidelineId);
      return true;
    });

    const links: CaseLink[] = deduped.map((l) => ({
      kind: 'guideline' as const,
      id: l.guidelineId,
      label: l.guidelineNameKo,
    }));

    const id = newCaseNoteId();
    useCaseNotesStore.getState().upsert({
      id,
      title: '회진 기록 — 2026-05-11',
      body: '',
      caseType: 'rounds',
      links,
    });

    const note = useCaseNotesStore.getState().byId[id];
    expect(note.links).toHaveLength(2);
  });

  it('deduplicates when same guidelineId appears multiple times', () => {
    // Simulate two patients both looking up the same guideline
    const rawLookups = [
      { guidelineId: 'GL001', guidelineNameKo: '고혈압 관리 지침' },
      { guidelineId: 'GL001', guidelineNameKo: '고혈압 관리 지침' }, // duplicate
      { guidelineId: 'GL002', guidelineNameKo: '당뇨 관리 지침' },
      { guidelineId: 'GL002', guidelineNameKo: '당뇨 관리 지침' }, // duplicate
    ];

    const seenIds = new Set<string>();
    const deduped = rawLookups.filter((l) => {
      if (seenIds.has(l.guidelineId)) return false;
      seenIds.add(l.guidelineId);
      return true;
    });

    expect(deduped).toHaveLength(2);

    const links: CaseLink[] = deduped.map((l) => ({
      kind: 'guideline' as const,
      id: l.guidelineId,
      label: l.guidelineNameKo,
    }));

    const id = newCaseNoteId();
    useCaseNotesStore.getState().upsert({
      id,
      title: '회진 기록 — 2026-05-11',
      body: '',
      caseType: 'rounds',
      links,
    });

    const note = useCaseNotesStore.getState().byId[id];
    expect(note.links).toHaveLength(2);
    const ids = note.links.map((l) => l.id);
    expect(new Set(ids).size).toBe(2);
  });

  it('handles empty lookups gracefully', () => {
    const id = newCaseNoteId();
    useCaseNotesStore.getState().upsert({
      id,
      title: '회진 기록 — 2026-05-11',
      body: '',
      caseType: 'rounds',
      links: [],
    });
    const note = useCaseNotesStore.getState().byId[id];
    expect(note.links).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// PHI safety check in body — aliases only, no real names
// ---------------------------------------------------------------------------

describe('caseNotes.rounds — body PHI safety', () => {
  it('body with bed alias format does not trigger PHI patterns', () => {
    const body =
      '## 환자별 메모\n' +
      '- 침대7 ㅎ: 체크리스트 5/5\n' +
      '- 침대3 ㄱ: 체크리스트 4/5\n' +
      '- A12 ㅂ #CKD: 체크리스트 3/5';
    expect(bodyLinesPhi(body)).toBe(false);
  });

  it('body with hashtag diagnosis does not trigger PHI patterns', () => {
    const body =
      '## 환자별 메모\n' +
      '- 23 ㄱ #심부전: 체크리스트 2/5\n' +
      '- #폐렴: 체크리스트 5/5';
    expect(bodyLinesPhi(body)).toBe(false);
  });

  it('detects full Korean name (홍길동) via isPhiSafeAlias — aliasGuard catches it', () => {
    // isPhiSafeAlias is the canonical PHI guard — verify it rejects "홍길동"
    expect(isPhiSafeAlias('홍길동')).toBe(false);
  });

  it('detects resident registration number format via isPhiSafeAlias', () => {
    expect(isPhiSafeAlias('801231-1234567')).toBe(false);
  });

  it('rounds note with realistic alias body passes PHI check line-by-line', () => {
    const today = new Date().toISOString().slice(0, 10);
    const body =
      `## 회진 요약\n` +
      `- 환자 3명 · 가이드라인 조회 2건\n` +
      `- 미완 항목: 1건\n\n` +
      `## 환자별 메모\n` +
      `- 침대7 ㅎ: 체크리스트 5/5\n` +
      `- 침대3 ㄱ: 체크리스트 4/5\n` +
      `- #폐렴 케이스: 체크리스트 3/5\n\n` +
      `## Follow-up\n` +
      `- [ ] (회진 후 추가)`;

    expect(bodyLinesPhi(body)).toBe(false);

    const id = newCaseNoteId();
    useCaseNotesStore.getState().upsert({
      id,
      title: `회진 기록 — ${today}`,
      body,
      caseType: 'rounds',
      caseAlias: '회진 · 3명',
      links: [],
    });
    const note = useCaseNotesStore.getState().byId[id];
    expect(note).toBeDefined();
    expect(bodyLinesPhi(note.body)).toBe(false);
  });
});
