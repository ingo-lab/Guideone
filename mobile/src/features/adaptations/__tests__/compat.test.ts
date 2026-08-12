/**
 * adaptations/compat — unit tests (Round 334 §8.1)
 *
 * Covers:
 *  1. protocolToAdaptation — field mapping
 *  2. protocolToAdaptation — visibility: 'draft' → 'private' + status='draft'
 *  3. protocolToAdaptation — baseGuidelineId = '' for all legacy rows
 *  4. adaptationToProtocol — round-trip for hospital/department visibility
 *  5. adaptationToProtocol — 'circle'/'draft' visibility → 'draft' in legacy
 *  6. Round-trip identity on core fields
 */

jest.mock('react-native-url-polyfill/auto', () => {});

import { adaptationToProtocol, protocolToAdaptation } from '../compat';
import type { HospitalProtocol } from '@/stores/hospitalProtocols';
import type { HospitalAdaptation } from '@/features/communityHospital/types';

const PROTOCOL: HospitalProtocol = {
  id: 'prot_abc123',
  hospital_code: 'H001',
  hospital_mode: '대학병원',
  department_code: 'CARDIO',
  title: 'D2B 원내 기준',
  body_md: '원내에서는 90분 이내를 목표로 합니다.',
  visibility: 'hospital',
  uploaded_by_user_id: 'user_001',
  current_version: 3,
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-06-01T00:00:00.000Z',
  is_local_draft: false,
};

describe('protocolToAdaptation', () => {
  it('maps core fields correctly', () => {
    const a = protocolToAdaptation(PROTOCOL);
    expect(a.id).toBe('prot_abc123');
    expect(a.hospitalCode).toBe('H001');
    expect(a.departmentCode).toBe('CARDIO');
    expect(a.title).toBe('D2B 원내 기준');
    expect(a.bodyMd).toBe('원내에서는 90분 이내를 목표로 합니다.');
    expect(a.version).toBe(3);
    expect(a.createdBy).toBe('user_001');
    expect(a.createdAt).toBe('2026-01-01T00:00:00.000Z');
    expect(a.updatedAt).toBe('2026-06-01T00:00:00.000Z');
    expect(a.isLocalDraft).toBe(false);
  });

  it('sets baseGuidelineId to empty string (unanchored)', () => {
    const a = protocolToAdaptation(PROTOCOL);
    expect(a.baseGuidelineId).toBe('');
  });

  it('sets pointKey to null', () => {
    const a = protocolToAdaptation(PROTOCOL);
    expect(a.pointKey).toBeNull();
  });

  it('defaults divergence to unspecified', () => {
    const a = protocolToAdaptation(PROTOCOL);
    expect(a.divergence).toBe('unspecified');
  });

  it('maps visibility=hospital → hospital + status=published', () => {
    const a = protocolToAdaptation(PROTOCOL);
    expect(a.visibility).toBe('hospital');
    expect(a.status).toBe('published');
  });

  it('maps visibility=department → department + status=published', () => {
    const a = protocolToAdaptation({ ...PROTOCOL, visibility: 'department' });
    expect(a.visibility).toBe('department');
    expect(a.status).toBe('published');
  });

  it('maps visibility=draft → private + status=draft', () => {
    const a = protocolToAdaptation({ ...PROTOCOL, visibility: 'draft' });
    expect(a.visibility).toBe('private');
    expect(a.status).toBe('draft');
  });

  it('is_local_draft=undefined defaults to false', () => {
    const { is_local_draft: _, ...rest } = PROTOCOL;
    const a = protocolToAdaptation(rest as HospitalProtocol);
    expect(a.isLocalDraft).toBe(false);
  });
});

describe('adaptationToProtocol', () => {
  const ADAPTATION: HospitalAdaptation = {
    id: 'adapt_xyz789',
    hospitalCode: 'H001',
    departmentCode: 'CARDIO',
    baseGuidelineId: 'GL_C01',
    pointKey: null,
    title: 'D2B 원내 기준',
    bodyMd: '원내에서는 80분 이내를 목표로 합니다.',
    divergence: 'aligned',
    visibility: 'hospital',
    status: 'published',
    version: 2,
    createdBy: 'user_001',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-06-01T00:00:00.000Z',
    isLocalDraft: false,
  };

  it('maps core fields correctly', () => {
    const p = adaptationToProtocol(ADAPTATION);
    expect(p.id).toBe('adapt_xyz789');
    expect(p.hospital_code).toBe('H001');
    expect(p.department_code).toBe('CARDIO');
    expect(p.title).toBe('D2B 원내 기준');
    expect(p.body_md).toBe('원내에서는 80분 이내를 목표로 합니다.');
    expect(p.current_version).toBe(2);
    expect(p.uploaded_by_user_id).toBe('user_001');
    expect(p.created_at).toBe('2026-01-01T00:00:00.000Z');
    expect(p.updated_at).toBe('2026-06-01T00:00:00.000Z');
    expect(p.is_local_draft).toBe(false);
  });

  it('maps visibility=hospital → hospital', () => {
    const p = adaptationToProtocol(ADAPTATION);
    expect(p.visibility).toBe('hospital');
  });

  it('maps visibility=department → department', () => {
    const p = adaptationToProtocol({ ...ADAPTATION, visibility: 'department' });
    expect(p.visibility).toBe('department');
  });

  it('maps visibility=private → draft', () => {
    const p = adaptationToProtocol({ ...ADAPTATION, visibility: 'private' });
    expect(p.visibility).toBe('draft');
  });

  it('maps visibility=circle → draft (no legacy equivalent)', () => {
    const p = adaptationToProtocol({ ...ADAPTATION, visibility: 'circle' });
    expect(p.visibility).toBe('draft');
  });

  it('maps visibility=draft → draft', () => {
    const p = adaptationToProtocol({ ...ADAPTATION, visibility: 'draft' });
    expect(p.visibility).toBe('draft');
  });

  it('null departmentCode is preserved as null', () => {
    const p = adaptationToProtocol({ ...ADAPTATION, departmentCode: null });
    expect(p.department_code).toBeNull();
  });

  it('undefined departmentCode coerces to null', () => {
    const { departmentCode: _, ...rest } = ADAPTATION;
    const p = adaptationToProtocol(rest as HospitalAdaptation);
    expect(p.department_code).toBeNull();
  });
});

describe('round-trip identity on core fields', () => {
  it('protocolToAdaptation → adaptationToProtocol preserves id and title', () => {
    const a = protocolToAdaptation(PROTOCOL);
    const p = adaptationToProtocol(a);
    expect(p.id).toBe(PROTOCOL.id);
    expect(p.title).toBe(PROTOCOL.title);
    expect(p.body_md).toBe(PROTOCOL.body_md);
    expect(p.hospital_code).toBe(PROTOCOL.hospital_code);
    expect(p.current_version).toBe(PROTOCOL.current_version);
  });
});
