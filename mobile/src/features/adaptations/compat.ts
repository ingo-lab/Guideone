/**
 * Compat layer: HospitalProtocol ↔ HospitalAdaptation (Round 334 §8.1)
 *
 * SoT: docs/ARCHITECTURE_COMMUNITY_HOSPITAL.md §8.1
 *
 * Rules:
 *  - protocolToAdaptation: baseGuidelineId = '' (unanchored sentinel).
 *    Consumers must treat !baseGuidelineId as "unanchored legacy row".
 *  - adaptationToProtocol: round-trips only the fields the legacy type owns.
 *    Fields absent in HospitalProtocol are silently dropped.
 *  - These functions never write to either store; callers own that.
 *  - Two stores coexist: hospitalProtocols (go.hospitalProtocols.v1) and
 *    adaptations (go.adaptations.v1). Neither migrates nor deletes the other.
 */

import type { HospitalProtocol } from '@/stores/hospitalProtocols';

import type { HospitalAdaptation } from '../communityHospital/types';

/**
 * Convert a legacy HospitalProtocol row to a HospitalAdaptation shape.
 *
 * baseGuidelineId is set to '' because legacy protocols have no guideline
 * anchor.  All consumers that query by guidelineId should filter
 * `!baseGuidelineId` rows out (or surface them as "unanchored").
 */
export function protocolToAdaptation(p: HospitalProtocol): HospitalAdaptation {
  // Visibility mapping per §8.1 table:
  //   'hospital'   → 'hospital'
  //   'department' → 'department'
  //   'draft'      → 'private' + status='draft'
  const isDraft = p.visibility === 'draft';

  return {
    id: p.id,
    hospitalCode: p.hospital_code,
    departmentCode: p.department_code,
    baseGuidelineId: '',
    pointKey: null,
    title: p.title,
    bodyMd: p.body_md,
    divergence: 'unspecified',
    visibility: isDraft ? 'private' : (p.visibility as 'hospital' | 'department'),
    status: isDraft ? 'draft' : 'published',
    version: p.current_version,
    createdBy: p.uploaded_by_user_id,
    createdAt: p.created_at,
    updatedAt: p.updated_at,
    isLocalDraft: p.is_local_draft ?? false,
  };
}

/**
 * Round-trip a HospitalAdaptation back to a HospitalProtocol shape.
 *
 * Only fields present in HospitalProtocol are populated; adaptation-specific
 * fields (divergence, pointKey, baseGuidelineId, etc.) are dropped.
 *
 * Visibility mapping (inverse of protocolToAdaptation):
 *   'private' + status='draft' → 'draft'
 *   'hospital'                 → 'hospital'
 *   'department'               → 'department'
 *   'circle' / 'draft'        → 'draft' (no equivalent in legacy enum)
 */
export function adaptationToProtocol(a: HospitalAdaptation): HospitalProtocol {
  const legacyVisibility = (() => {
    if (a.visibility === 'hospital') return 'hospital' as const;
    if (a.visibility === 'department') return 'department' as const;
    return 'draft' as const;
  })();

  return {
    id: a.id,
    hospital_code: a.hospitalCode,
    department_code: a.departmentCode ?? null,
    // hospital_mode has no equivalent in HospitalAdaptation; use a safe default
    hospital_mode: '종합병원',
    title: a.title,
    body_md: a.bodyMd,
    visibility: legacyVisibility,
    uploaded_by_user_id: a.createdBy,
    current_version: a.version,
    created_at: a.createdAt,
    updated_at: a.updatedAt,
    is_local_draft: a.isLocalDraft ?? false,
  };
}
