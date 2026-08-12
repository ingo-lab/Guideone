/**
 * adaptations store — unit tests (Round 334 HP05)
 *
 * Covers:
 *  1. create — happy path, id prefix, defaults
 *  2. create — REQUIRES baseGuidelineId (empty string allowed = unanchored)
 *  3. create — rejects F250 action verbs in title and bodyMd
 *  4. create — rejects PHI in title and bodyMd
 *  5. update — bumps version + writes revision row
 *  6. update — guard failures return null
 *  7. publish — draft → published
 *  8. publish — does not re-publish archived
 *  9. archive — soft-delete sets status=archived
 * 10. hideLocal — archives with CM05 revision note
 * 11. listForPoint — published + non-archived; pointKey=null = guideline-level only
 * 12. listForHospital — all statuses for hospital
 */

jest.mock('react-native-url-polyfill/auto', () => {});

import { useAdaptationsStore } from '../adaptations';

function resetStore() {
  useAdaptationsStore.setState({ adaptations: {}, revisions: {} });
}

beforeEach(resetStore);

const BASE = {
  hospitalCode: 'H001',
  baseGuidelineId: 'GL_C01',
  createdBy: 'user_001',
  title: 'D2B 목표 시간 원내 적용',
  bodyMd: '원내에서는 80분 이내를 목표로 운영합니다.',
};

describe('adaptations store — create', () => {
  it('creates an adaptation with adapt_ prefix and correct defaults', () => {
    const a = useAdaptationsStore.getState().create(BASE);
    expect(a).not.toBeNull();
    expect(a!.id).toMatch(/^adapt_/);
    expect(a!.status).toBe('draft');
    expect(a!.visibility).toBe('private');
    expect(a!.divergence).toBe('unspecified');
    expect(a!.version).toBe(1);
    expect(a!.isLocalDraft).toBe(true);
    expect(a!.baseGuidelineId).toBe('GL_C01');
  });

  it('allows empty string baseGuidelineId (unanchored legacy)', () => {
    const a = useAdaptationsStore.getState().create({ ...BASE, baseGuidelineId: '' });
    expect(a).not.toBeNull();
    expect(a!.baseGuidelineId).toBe('');
  });

  it('returns null when baseGuidelineId is null/undefined', () => {
    const a = useAdaptationsStore
      .getState()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .create({ ...BASE, baseGuidelineId: null as any });
    expect(a).toBeNull();
  });

  it('stores the new adaptation in the map', () => {
    const a = useAdaptationsStore.getState().create(BASE);
    const stored = useAdaptationsStore.getState().adaptations[a!.id];
    expect(stored).toBeDefined();
    expect(stored.title).toBe(BASE.title);
  });

  it('accepts custom visibility and divergence', () => {
    const a = useAdaptationsStore.getState().create({
      ...BASE,
      visibility: 'hospital',
      divergence: 'aligned',
    });
    expect(a!.visibility).toBe('hospital');
    expect(a!.divergence).toBe('aligned');
  });
});

describe('adaptations store — F250 / PHI guards on create', () => {
  it('blocks F250 action verb in title', () => {
    const a = useAdaptationsStore.getState().create({ ...BASE, title: 'PCI 시행 기준' });
    expect(a).toBeNull();
  });

  it('blocks F250 action verb in bodyMd', () => {
    const a = useAdaptationsStore.getState().create({
      ...BASE,
      bodyMd: '항생제를 투여합니다.',
    });
    expect(a).toBeNull();
  });

  it('blocks PHI (주민번호-like pattern) in bodyMd', () => {
    const a = useAdaptationsStore.getState().create({
      ...BASE,
      bodyMd: '환자 900101-1234567 참고',
    });
    expect(a).toBeNull();
  });

  it('allows empty title (guard does not enforce non-empty; callers validate separately)', () => {
    // validateLabel does not block empty strings; the store accepts them.
    // UI-level validation is responsible for requiring non-empty inputs.
    const a = useAdaptationsStore.getState().create({ ...BASE, title: '' });
    expect(a).not.toBeNull();
  });

  it('allows empty bodyMd (validateUserProse does not enforce non-empty)', () => {
    const a = useAdaptationsStore.getState().create({ ...BASE, bodyMd: '' });
    expect(a).not.toBeNull();
  });
});

describe('adaptations store — update', () => {
  it('bumps version and writes a revision row', () => {
    const a = useAdaptationsStore.getState().create(BASE)!;
    const updated = useAdaptationsStore.getState().update(a.id, {
      bodyMd: '수정된 내용입니다.',
      changedBy: 'user_002',
      changeNote: '내용 보완',
    });
    expect(updated).not.toBeNull();
    expect(updated!.version).toBe(2);
    expect(updated!.bodyMd).toBe('수정된 내용입니다.');

    const revisions = useAdaptationsStore.getState().revisions[a.id];
    expect(revisions).toHaveLength(1);
    expect(revisions[0].version).toBe(2);
    expect(revisions[0].changedBy).toBe('user_002');
    expect(revisions[0].changeNote).toBe('내용 보완');
  });

  it('returns null for unknown id', () => {
    const result = useAdaptationsStore
      .getState()
      .update('adapt_nonexistent', { changedBy: 'u', bodyMd: '내용' });
    expect(result).toBeNull();
  });

  it('blocks F250 action verb in updated bodyMd', () => {
    const a = useAdaptationsStore.getState().create(BASE)!;
    const result = useAdaptationsStore.getState().update(a.id, {
      bodyMd: '이 항생제를 처방합니다.',
      changedBy: 'user_001',
    });
    expect(result).toBeNull();
    // Version should NOT have bumped
    expect(useAdaptationsStore.getState().adaptations[a.id].version).toBe(1);
  });

  it('updates only specified fields', () => {
    const a = useAdaptationsStore.getState().create(BASE)!;
    const updated = useAdaptationsStore.getState().update(a.id, {
      divergence: 'broader',
      changedBy: 'user_001',
    });
    expect(updated!.divergence).toBe('broader');
    expect(updated!.bodyMd).toBe(BASE.bodyMd);
  });
});

describe('adaptations store — publish / archive', () => {
  it('transitions draft → published', () => {
    const a = useAdaptationsStore.getState().create(BASE)!;
    const ok = useAdaptationsStore.getState().publish(a.id);
    expect(ok).toBe(true);
    expect(useAdaptationsStore.getState().adaptations[a.id].status).toBe('published');
  });

  it('publish returns false for unknown id', () => {
    expect(useAdaptationsStore.getState().publish('adapt_nope')).toBe(false);
  });

  it('publish returns false for archived adaptation', () => {
    const a = useAdaptationsStore.getState().create(BASE)!;
    useAdaptationsStore.getState().archive(a.id);
    expect(useAdaptationsStore.getState().publish(a.id)).toBe(false);
  });

  it('archive sets status=archived', () => {
    const a = useAdaptationsStore.getState().create(BASE)!;
    const ok = useAdaptationsStore.getState().archive(a.id);
    expect(ok).toBe(true);
    expect(useAdaptationsStore.getState().adaptations[a.id].status).toBe('archived');
  });

  it('archive returns false for unknown id', () => {
    expect(useAdaptationsStore.getState().archive('adapt_nope')).toBe(false);
  });
});

describe('adaptations store — hideLocal', () => {
  it('sets status=archived and adds CM05 revision note', () => {
    const a = useAdaptationsStore.getState().create(BASE)!;
    useAdaptationsStore.getState().hideLocal(a.id);

    const stored = useAdaptationsStore.getState().adaptations[a.id];
    expect(stored.status).toBe('archived');
    expect(stored.version).toBe(2);

    const revisions = useAdaptationsStore.getState().revisions[a.id];
    expect(revisions).toHaveLength(1);
    expect(revisions[0].changeNote).toContain('CM05');
  });

  it('no-ops for unknown id', () => {
    expect(() =>
      useAdaptationsStore.getState().hideLocal('adapt_missing'),
    ).not.toThrow();
  });
});

describe('adaptations store — listForPoint', () => {
  it('returns only published adaptations for a guideline+pointKey', () => {
    // draft (default) — should NOT appear
    useAdaptationsStore.getState().create({ ...BASE, pointKey: 'dx.1' });
    // publish one
    const a2 = useAdaptationsStore
      .getState()
      .create({ ...BASE, pointKey: 'dx.1' })!;
    useAdaptationsStore.getState().publish(a2.id);

    const list = useAdaptationsStore.getState().listForPoint('GL_C01', 'dx.1');
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe(a2.id);
  });

  it('pointKey=null returns guideline-level rows (no pointKey)', () => {
    const a1 = useAdaptationsStore.getState().create({ ...BASE, pointKey: null })!;
    useAdaptationsStore.getState().publish(a1.id);

    const a2 = useAdaptationsStore
      .getState()
      .create({ ...BASE, pointKey: 'dx.1' })!;
    useAdaptationsStore.getState().publish(a2.id);

    const guidelineLevel = useAdaptationsStore.getState().listForPoint('GL_C01', null);
    expect(guidelineLevel).toHaveLength(1);
    expect(guidelineLevel[0].id).toBe(a1.id);
  });

  it('does not return archived adaptations', () => {
    const a = useAdaptationsStore.getState().create({ ...BASE, pointKey: 'dx.1' })!;
    useAdaptationsStore.getState().publish(a.id);
    useAdaptationsStore.getState().archive(a.id);

    expect(useAdaptationsStore.getState().listForPoint('GL_C01', 'dx.1')).toHaveLength(0);
  });
});

describe('adaptations store — listForHospital', () => {
  it('returns all statuses for the given hospitalCode', () => {
    useAdaptationsStore.getState().create(BASE); // draft
    const a2 = useAdaptationsStore.getState().create(BASE)!;
    useAdaptationsStore.getState().publish(a2.id);
    const a3 = useAdaptationsStore.getState().create(BASE)!;
    useAdaptationsStore.getState().archive(a3.id);

    const list = useAdaptationsStore.getState().listForHospital('H001');
    expect(list).toHaveLength(3);
  });

  it('does not return rows for a different hospitalCode', () => {
    useAdaptationsStore.getState().create(BASE);
    useAdaptationsStore.getState().create({ ...BASE, hospitalCode: 'H002' });

    const list = useAdaptationsStore.getState().listForHospital('H001');
    expect(list.every((a) => a.hospitalCode === 'H001')).toBe(true);
  });
});
