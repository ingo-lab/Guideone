/**
 * Community Hospital — shared types.
 *
 * Derived from ARCHITECTURE_COMMUNITY_HOSPITAL.md §2.
 * Phase 0: device-local data only. No society body text is stored (LEGAL §1.1).
 *
 * Round 334 — extended with all referenced entities for Layer 1, Layer 2, Layer ⊥.
 */

// ---------------------------------------------------------------------------
// Layer 0 — pointer only (no society body text)
// ---------------------------------------------------------------------------

export interface GuidelinePointRef {
  guidelineId: string;
  pointKey: string | null;
  deepLink?: string;
  label: string;
  societyCode?: string;
  licenseType?:
    | 'public_nuri'
    | 'cc_by'
    | 'cc_by_nd'
    | 'cc_by_nc'
    | 'cc_by_nc_nd'
    | 'proprietary'
    | 'unknown';
}

// ---------------------------------------------------------------------------
// Layer 1 — hospital adaptation
// ---------------------------------------------------------------------------

export type AdaptationStatus = 'draft' | 'published' | 'archived';

export type AdaptationVisibility =
  | 'private'
  | 'draft'
  | 'circle'
  | 'department'
  | 'hospital';

export type DivergenceKind =
  | 'aligned'
  | 'narrower'
  | 'broader'
  | 'differs'
  | 'unspecified';

export interface HospitalAdaptation {
  id: string;
  hospitalCode: string;
  departmentCode?: string | null;
  baseGuidelineId: string;
  pointKey?: string | null;
  baseRef?: GuidelinePointRef;
  title: string;
  /** User-authored local note — never a transcription of society text. */
  bodyMd: string;
  divergence: DivergenceKind;
  visibility: AdaptationVisibility;
  status: AdaptationStatus;
  version: number;
  createdBy: string;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  lastVerifiedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  isLocalDraft?: boolean;
}

export interface AdaptationRevision {
  id: string;
  adaptationId: string;
  version: number;
  bodyMd: string;
  changedBy: string;
  changeNote?: string | null;
  createdAt: string;
}

// ---------------------------------------------------------------------------
// Layer ⊥ — selective share
// ---------------------------------------------------------------------------

export type GranteeType = 'user' | 'circle' | 'department' | 'hospital';
export type ShareRole = 'viewer' | 'editor' | 'admin';

export interface AdaptationShare {
  id: string;
  adaptationId: string;
  granteeType: GranteeType;
  granteeId: string;
  role: ShareRole;
  grantedBy: string;
  grantedAt: string;
  expiresAt?: string | null;
  revokedAt?: string | null;
}

export interface Circle {
  id: string;
  hospitalCode: string;
  name: string;
  createdBy: string;
  createdAt: string;
  archivedAt?: string | null;
  joinPolicy: 'invite_only';
}

export interface CircleMember {
  circleId: string;
  userId: string;
  role: 'member' | 'owner';
  joinedAt: string;
  invitedBy: string;
}

// ---------------------------------------------------------------------------
// Layer 2 — peer discussion
// ---------------------------------------------------------------------------

export type ThreadKind = 'discussion' | 'case' | 'caveat' | 'focus';
export type ThreadVisibility = 'public_verified' | 'hospital' | 'circle' | 'invite';
export type ClinicalReaction = 'helpful' | 'question' | 'needs_update';

export interface CommunityThread {
  id: string;
  kind: ThreadKind;
  guidelineId?: string | null;
  pointKey?: string | null;
  hospitalCode?: string | null;
  circleId?: string | null;
  specialty?: string | null;
  category?: string | null;
  visibility: ThreadVisibility;
  identityMode: 'handle' | 'segment_only' | 'anonymous';
  authorHandle: string;
  authorSegment?: string | null;
  authorUserId: string;
  title?: string | null;
  bodyMd: string;
  phiScrubbed: boolean;
  phiRedactionApplied?: boolean;
  replyCount: number;
  reactionCounts?: Partial<Record<ClinicalReaction, number>>;
  status: 'published' | 'hidden' | 'removed';
  moderation?: {
    reportCount: number;
    hiddenAt?: string | null;
    reviewedBy?: string | null;
  } | undefined;
  createdAt: string;
  updatedAt: string;
  expiresAt?: string | null;
  /** Phase 0 local URIs; Phase 1 Storage URLs (for kind='case'). */
  imageUris?: string[];
  /** kind='case' — short alias-only summary line. */
  caseSummary?: string | null;
  /** kind='case' — closed/archived timestamp. */
  caseClosedAt?: string | null;
  /** kind='caveat' only (CM03). */
  caveat?: {
    contextAxes: string[];
    confidence: 'personal' | 'department_practice' | 'literature_backed';
    evidenceLinks: string[];
  };
}

export interface CommunityReply {
  id: string;
  threadId: string;
  parentReplyId?: string | null;
  depth: number;
  isQuestion: boolean;
  authorHandle: string;
  authorSegment?: string | null;
  authorUserId: string;
  bodyMd: string;
  phiScrubbed: boolean;
  status: 'published' | 'hidden' | 'removed';
  reactionCounts?: Partial<Record<ClinicalReaction, number>>;
  createdAt: string;
  updatedAt: string;
}

export interface ThreadGrant {
  threadId: string;
  granteeType: 'user' | 'circle';
  granteeId: string;
  grantedBy: string;
  grantedAt: string;
  expiresAt?: string | null;
}

export type ReportReason = 'phi' | 'copyright' | 'clinical_error' | 'spam' | 'abuse' | 'other';

export interface ContentReport {
  id: string;
  targetType: 'thread' | 'reply' | 'adaptation';
  targetId: string;
  reporterUserId: string;
  note?: string | null;
  reason: ReportReason;
  status: 'open' | 'actioned' | 'dismissed';
  createdAt: string;
}
