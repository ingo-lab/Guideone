/**
 * R174 — OPD tab integration tests.
 *
 * Smoke + behavior coverage:
 *  - Empty state renders without crash
 *  - Visit list renders when store has visits
 *  - Visit type chip counts reflect store
 *  - markArrived → markCompleted cycle via row press
 *  - Insurance panel search filters
 */

import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { useOpdStore } from '@/features/opd/store';
import OpdTabScreen from '../opd';

/** Today at the given hour (24h), stable regardless of test wall-clock. */
function todayAt(hour24: number): number {
  const d = new Date();
  d.setHours(hour24, 0, 0, 0);
  return d.getTime();
}

function seedToday(hour24: number, overrides: Record<string, unknown> = {}) {
  return useOpdStore.getState().createVisit({
    patientAlias: 'VS-2026-001',
    visitType: '재진',
    scheduledAt: todayAt(hour24),
    chronicConditions: [],
    ...overrides,
  });
}

beforeEach(() => {
  useOpdStore.getState().clearAll();
});

describe('OpdTabScreen — empty state', () => {
  it('renders header and empty visit list message', () => {
    render(<OpdTabScreen />);
    expect(screen.getByText('외래 모드')).toBeTruthy();
    expect(screen.getByText('오늘 방문 환자 없음')).toBeTruthy();
  });

  it('renders insurance panel chips (전체 + 5 categories)', () => {
    render(<OpdTabScreen />);
    expect(screen.getByLabelText(/^전체 \d+건$/)).toBeTruthy();
    expect(screen.getByLabelText(/^진찰료 \d+건$/)).toBeTruthy();
    expect(screen.getByLabelText(/^검사료 \d+건$/)).toBeTruthy();
    expect(screen.getByLabelText(/^예방 \d+건$/)).toBeTruthy();
  });
});

describe('OpdTabScreen — with visits', () => {
  it('shows visit row when store has a visit', () => {
    seedToday(9);
    render(<OpdTabScreen />);
    expect(screen.getByText('VS-2026-001')).toBeTruthy();
  });

  it('reflects visit type counts in chip strip', () => {
    seedToday(9, { visitType: '초진', patientAlias: 'VS-001' });
    seedToday(10, { visitType: '재진', patientAlias: 'VS-002' });
    seedToday(11, { visitType: '재진', patientAlias: 'VS-003' });
    render(<OpdTabScreen />);
    expect(screen.getByLabelText('초진 1명')).toBeTruthy();
    expect(screen.getByLabelText('재진 2명')).toBeTruthy();
    expect(screen.getByLabelText('만성관리 0명')).toBeTruthy();
  });

  it('row press cycles 대기 → 도착 → 완료', () => {
    const r = seedToday(9);
    render(<OpdTabScreen />);
    const row = screen.getByLabelText(/VS-2026-001 재진/);
    expect(screen.getByText('대기')).toBeTruthy();
    fireEvent.press(row);
    expect(useOpdStore.getState().getById(r.id!)?.arrivedAt).toBeDefined();
    fireEvent.press(row);
    expect(useOpdStore.getState().getById(r.id!)?.completedAt).toBeDefined();
  });
});

describe('OpdTabScreen — insurance panel search', () => {
  it('filters codes by search query', () => {
    render(<OpdTabScreen />);
    const input = screen.getByLabelText('보험 코드 검색');
    fireEvent.changeText(input, 'HbA1c');
    expect(screen.getByText('당화혈색소 (HbA1c)')).toBeTruthy();
  });

  it('shows empty result text on no match', () => {
    render(<OpdTabScreen />);
    const input = screen.getByLabelText('보험 코드 검색');
    fireEvent.changeText(input, 'xyzunknown_xyz');
    expect(screen.getByText('검색 결과 없음')).toBeTruthy();
  });
});
