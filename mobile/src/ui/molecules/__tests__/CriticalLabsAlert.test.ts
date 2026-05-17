/**
 * Round 183 — Feature 4: CriticalLabsAlert pure logic
 *
 * Tests the flattenCriticalLabs() helper — UI rendering is implicitly covered
 * via integration paths in app/rounds/index.tsx. Pure logic isolation keeps
 * these tests fast and stable across RN runtime changes.
 */

import { flattenCriticalLabs } from '@/ui/molecules/CriticalLabsAlert';
import type { RoundsPatient } from '@/features/rounds/types';

function makePatient(
  id: string,
  alias: string,
  criticalLabs?: RoundsPatient['criticalLabs'],
): RoundsPatient {
  return {
    id,
    sessionId: 's',
    alias,
    diagnosis: '',
    status: 'pending',
    room: undefined,
    displayStatus: 'TODO',
    weightKg: undefined,
    eGFR: undefined,
    plan: '',
    vitals: undefined,
    flags: undefined,
    criticalLabs,
    checklist: [],
    notes: [],
    guidelineLookups: [],
    createdAt: 0,
    updatedAt: 0,
  } as unknown as RoundsPatient;
}

describe('flattenCriticalLabs()', () => {
  it('returns [] when no patients have critical labs', () => {
    const patients = [
      makePatient('p1', '601-A'),
      makePatient('p2', '602-B'),
    ];
    expect(flattenCriticalLabs(patients)).toEqual([]);
  });

  it('flattens labs across multiple patients', () => {
    const patients = [
      makePatient('p1', '601-A', [
        { name: 'K+', value: '2.1', refRange: '3.5–5.0', severity: 'high', flagDirection: 'down' },
      ]),
      makePatient('p2', '602-B', [
        { name: 'Hgb', value: '6.2', refRange: '12–17', severity: 'high', flagDirection: 'down' },
        { name: 'Na+', value: '128', refRange: '135–145', severity: 'medium', flagDirection: 'down' },
      ]),
    ];
    const rows = flattenCriticalLabs(patients);
    expect(rows).toHaveLength(3);
  });

  it('sorts by severity (high → low) then by alias', () => {
    const patients = [
      makePatient('p2', '602-B', [
        { name: 'Na+', value: '128', refRange: '135–145', severity: 'medium', flagDirection: 'down' },
      ]),
      makePatient('p1', '601-A', [
        { name: 'K+', value: '2.1', refRange: '3.5–5.0', severity: 'high', flagDirection: 'down' },
      ]),
      makePatient('p3', '603-C', [
        { name: 'Glucose', value: '180', refRange: '70–200', severity: 'low', flagDirection: 'up' },
      ]),
    ];
    const rows = flattenCriticalLabs(patients);
    expect(rows[0]?.severity).toBe('high');
    expect(rows[0]?.alias).toBe('601-A');
    expect(rows[1]?.severity).toBe('medium');
    expect(rows[2]?.severity).toBe('low');
  });

  it('passes through flagDirection (up/down) unchanged', () => {
    const patients = [
      makePatient('p1', '601', [
        { name: 'K+', value: '6.8', refRange: '3.5–5.0', severity: 'high', flagDirection: 'up' },
      ]),
    ];
    const rows = flattenCriticalLabs(patients);
    expect(rows[0]?.flagDirection).toBe('up');
  });

  it('handles patient with empty criticalLabs array', () => {
    const patients = [makePatient('p1', '601-A', [])];
    expect(flattenCriticalLabs(patients)).toEqual([]);
  });

  it('handles patient with undefined criticalLabs', () => {
    const patients = [makePatient('p1', '601-A', undefined)];
    expect(flattenCriticalLabs(patients)).toEqual([]);
  });
});
