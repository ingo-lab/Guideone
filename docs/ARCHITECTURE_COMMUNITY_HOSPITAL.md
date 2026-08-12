# ARCHITECTURE — Community Discussion · Hospital Adaptation · Selective Share

> **Status**: design v0 · 2026-08-12 · solution-architect track
> **Scope**: data model + API + visibility for feature pack **CM01–CM06 / HP05–HP08**
> (Product SoT: [`docs/plans/2026-08-12-community-hospital-guideline-plan.md`](./plans/2026-08-12-community-hospital-guideline-plan.md);
> research: [`docs/research/2026-08-12-community-hospital-gap.md`](./research/2026-08-12-community-hospital-gap.md)).
> **Guards**: [`docs/LEGAL.md`](./LEGAL.md) §1.1 (no society body text), §2 (no action verbs),
> [`backend/docs/MULTI_TENANT.md`](../backend/docs/MULTI_TENANT.md) (hospital_id + RLS).
>
> **File status legend used throughout**: `[exists]` = in repo today · `[proposed]` = to be written by a build track.
> Nothing marked `[proposed]` should be cited as if it already ships.

---

## 1. Thesis

Three content layers, strictly ordered by authority, never merged into one record:

```
Layer 0  Society Guideline        official, link-only, 0 bytes of body text stored
         └─ addressed by GuidelinePointRef { guidelineId, pointKey }
Layer 1  Hospital Adaptation      "우리 병원은 이렇게 운영합니다" — user-authored local note
         └─ anchors to a Layer-0 ref, NEVER edits or shadows it
Layer 2  Peer Discussion          threaded opinion on the same anchor
         └─ CommunityThread + CommunityReply on (guidelineId, pointKey?)
Layer ⊥  Share ACL                orthogonal grant table over Layer 1 (and Layer 2 invite threads)
```

Why this shape:

1. **Copyright safety is structural, not procedural.** Layer 0 is a *pointer type*
   (`GuidelinePointRef`), so no field in the schema is capable of holding society prose.
   A build agent cannot accidentally store body text — there is nowhere to put it.
2. **Authority is expressed by layer, not by z-order.** An adaptation that disagrees with
   the society guideline renders *alongside* it with a divergence badge. No code path
   replaces Layer 0 content with Layer 1 content (§6 makes this a hard rule, with copy).
3. **One anchor, three consumers.** `(guidelineId, pointKey)` is the join key for
   adaptations, threads, and reactions. Point granularity is what makes "이 권고는 우리
   병원 실정과 다릅니다" addressable instead of a free-floating post.
4. **Sharing is a grant table, not a visibility enum.** The shipped
   `visibility: 'hospital' | 'department' | 'draft'` enum
   ([`mobile/src/stores/hospitalProtocols.ts`](../mobile/src/stores/hospitalProtocols.ts) `[exists]`)
   cannot express "these 4 people plus the 순환기 의국, expiring in 30 days".
   `AdaptationShare` adds that without removing the enum (§8 compat).

### `pointKey`

A **stable opaque address inside a guideline document**, curator-authored, containing no
society text:

```
pointKey := <section-slug>[.<ordinal>]      e.g. "dx-criteria.3", "abx-duration", "d2b-target"
```

- Curated in the guidelines index next to `official_url`
  ([`content/samples/guidelines-index.json`](../content/samples/guidelines-index.json)
  `[exists]`, 665 entries; point maps are a `[proposed]` additive field — §10 OQ-C1).
- `label` is a GuideOne-authored ≤15-word descriptor (LEGAL §1.1 #3 quote ceiling), not a
  copied recommendation sentence. `deepLink` is `official_url` + fragment where available.
- No curated point map → `pointKey` is `null` and content attaches at guideline level.
  **Degradation, not blocking.**

---

## 2. Entities

TypeScript-ish. Backend Pydantic mirrors these in `snake_case`; the mobile stores already
mix `snake_case` (protocol rows) and `camelCase` (community rows) — §8 keeps both rather
than forcing a rewrite.

### 2.1 Layer 0 — pointer only

```ts
/** Address of a point inside a society guideline. Contains NO society body text. */
export interface GuidelinePointRef {
  guidelineId: string;        // matches guidelines-index.json `id` (e.g. 'C01')
  pointKey: string | null;    // curator-authored anchor; null = guideline-level
  deepLink?: string;          // official_url (+ #fragment when the site supports one)
  label: string;              // GuideOne-authored descriptor, <=15 words, NOT a quote
  societyCode?: string;       // denormalised for offline banner rendering
  licenseType?:               // LEGAL §1.3 — drives link-only vs fulltext rendering
    | 'public_nuri' | 'cc_by' | 'cc_by_nd' | 'cc_by_nc'
    | 'cc_by_nc_nd' | 'proprietary' | 'unknown';
}
```

Invariant **L0-1**: no persisted entity may carry a field whose contract is "text copied
from the society document". Enforced by the LEGAL §5 review checklist plus the
compose-time paste guard (§7.4).

### 2.2 Layer 1 — hospital adaptation

```ts
export type AdaptationStatus = 'draft' | 'published' | 'archived';

/** Coarse audience. Fine-grained grants live in AdaptationShare. There is no 'public'. */
export type AdaptationVisibility =
  | 'private'      // author only (default for new records)
  | 'draft'        // legacy alias of 'private' — see §8 compat map
  | 'circle'       // named Circle members only
  | 'department'   // hospitalCode + departmentCode members
  | 'hospital';    // all verified members of hospitalCode

export interface HospitalAdaptation {
  id: string;
  hospitalCode: string;                 // multi_tenant.py VALID_HOSPITAL_CODES
  departmentCode?: string | null;
  baseGuidelineId: string;              // Layer-0 anchor — REQUIRED for HP05 records
  pointKey?: string | null;
  baseRef?: GuidelinePointRef;          // render cache; regenerated, never authoritative
  title: string;
  /** USER-AUTHORED LOCAL NOTE ONLY — "what our hospital does", never a transcription of
   *  the society recommendation. Server rejects on PHI + F250 action verbs (§7). */
  bodyMd: string;
  divergence: 'aligned' | 'narrower' | 'broader' | 'differs' | 'unspecified';
  visibility: AdaptationVisibility;
  status: AdaptationStatus;
  version: number;                      // monotonic; every edit writes a revision row
  createdBy: string;                    // app_user id
  reviewedBy?: string | null; reviewedAt?: string | null;  // champion sign-off (HP07)
  lastVerifiedAt?: string | null;       // staleness badge input — 90d amber / 180d red
  createdAt: string; updatedAt: string;
  isLocalDraft?: boolean;               // local-only; never sent to the server
}

export interface AdaptationRevision {
  id: string; adaptationId: string; version: number; bodyMd: string;
  changedBy: string; changeNote?: string | null; createdAt: string;
}
```

### 2.3 Layer ⊥ — selective share

```ts
export type GranteeType = 'user' | 'circle' | 'department' | 'hospital';
export type ShareRole = 'viewer' | 'editor' | 'admin';

export interface AdaptationShare {
  id: string;
  adaptationId: string;
  granteeType: GranteeType;
  granteeId: string;          // user→app_user.id · circle→Circle.id · dept/hospital→code
  role: ShareRole; grantedBy: string; grantedAt: string;
  expiresAt?: string | null;  // null = no expiry; expired grants filtered at read + swept
  revokedAt?: string | null;
}

export interface Circle {
  id: string;
  hospitalCode: string;               // circles never span tenants in v1
  name: string;                       // e.g. '순환기 R2 스터디'
  createdBy: string; createdAt: string; archivedAt?: string | null;
  joinPolicy: 'invite_only';          // no discovery, no directory listing
}

export interface CircleMember {
  circleId: string; userId: string; role: 'member' | 'owner';
  joinedAt: string; invitedBy: string;
}
```

**Role semantics** (`viewer` ⊂ `editor` ⊂ `admin`):

| Role | Read | Edit body | New revision | Re-share | Change visibility |
|---|---|---|---|---|---|
| `viewer` | ✅ | ❌ | ❌ | ❌ | ❌ |
| `editor` | ✅ | ✅ | ✅ | ❌ | ❌ |
| `admin` | ✅ | ✅ | ✅ | ✅ | ✅ |

The author (`createdBy`) is implicitly `admin` and cannot be demoted. Re-share by an
`admin` grantee can never widen beyond the row's own `visibility` ceiling
(§7.1 RLS check `share_no_escalation`).

### 2.4 Layer 2 — peer discussion

```ts
export type ThreadKind =
  | 'discussion'   // general Q&A on the point
  | 'case'         // anonymised case (physician gate + PHI scrub)
  | 'caveat'       // "our patient mix differs" — the F-AU-16 signal
  | 'focus';       // 학습 / exam-oriented thread

export type ThreadVisibility = 'public_verified' | 'hospital' | 'circle' | 'invite';

/** KR_APP_PATTERNS §3 — clinical reactions, deliberately NOT 'like'. */
export type ClinicalReaction = 'helpful' | 'question' | 'needs_update';

export interface CommunityThread {
  id: string;
  kind: ThreadKind;
  guidelineId?: string | null;   // anchor; both null = free board post (legacy path, §8)
  pointKey?: string | null;
  hospitalCode?: string | null;  // required iff visibility === 'hospital'
  circleId?: string | null;      // required iff visibility === 'circle'
  specialty?: string | null;     // specialtyTaxonomy 9-key code
  category?: string | null;      // bridges CATEGORY_META in communityCategories.ts
  visibility: ThreadVisibility;
  identityMode: 'handle' | 'segment_only' | 'anonymous'; // per-post, CM02
  authorHandle: string;          // per-post salted pseudonym; never a real name
  authorSegment?: string | null; // 'r2' | 'fellow' | ... for trust display; no PII
  authorUserId: string;          // server-side only, never serialised to peers
  title?: string | null;
  bodyMd: string;
  phiScrubbed: boolean;          // server-set only; a client-supplied value is discarded
  phiRedactionApplied?: boolean; // true when redact_phi() changed the text → 마스킹 chip
  replyCount: number;
  reactionCounts?: Partial<Record<ClinicalReaction, number>>;
  status: 'published' | 'hidden' | 'removed';
  moderation?: { reportCount: number; hiddenAt?: string | null; reviewedBy?: string | null };
  createdAt: string; updatedAt: string;
  expiresAt?: string | null;     // 24h story-style expiry (existing userPosts feature)
  /** kind === 'caveat' only (CM03). Structured axes, not free prose. */
  caveat?: {
    contextAxes: string[];       // '고령75+' | 'CKD' | '임신' | '1차의료' | ... (>=1 required)
    confidence: 'personal' | 'department_practice' | 'literature_backed';
    evidenceLinks: string[];     // external URLs only, 0-3; no in-app body cache
  };
}

export interface CommunityReply {
  id: string; threadId: string;
  parentReplyId?: string | null; // 1 nesting level rendered; deeper is stored flat
  depth: number;                 // 0 = top-level
  isQuestion: boolean;           // server-enforced true for student authors (CM02)
  authorHandle: string; authorSegment?: string | null; authorUserId: string;
  bodyMd: string; phiScrubbed: boolean;
  status: 'published' | 'hidden' | 'removed';
  reactionCounts?: Partial<Record<ClinicalReaction, number>>;
  createdAt: string; updatedAt: string;
}

export interface ThreadGrant {   // only for visibility === 'invite'
  threadId: string; granteeType: 'user' | 'circle'; granteeId: string;
  grantedBy: string; grantedAt: string; expiresAt?: string | null;
}

export interface ContentReport {
  id: string; targetType: 'thread' | 'reply' | 'adaptation'; targetId: string;
  reporterUserId: string; note?: string | null;
  reason: 'phi' | 'copyright' | 'clinical_error' | 'spam' | 'abuse' | 'other';
  status: 'open' | 'actioned' | 'dismissed'; createdAt: string;
}
```

**Invariant L2-1**: `authorUserId` is stored but never returned in any response. Handles
are the only identity on the wire; author-only actions are resolved server-side by
comparing the JWT subject to the stored column.

---

## 3. Visibility matrix

### 3.1 Adaptations (Layer 1)

Reader dimensions: license tier (HM01), hospital membership, department, circle
membership, explicit grant.
| `visibility` | Author | Same dept member | Same hospital member | Circle member | Explicit `user` grant | Other verified user | Visitor tier |
|---|---|---|---|---|---|---|---|
| `private` / `draft` | R/W | — | — | — | R per role | — | — |
| `circle` | R/W | — | — | R (viewer+) | R per role | — | — |
| `department` | R/W | R | — | R if granted | R per role | — | — |
| `hospital` | R/W | R | R | R if granted | R per role | — | — |

Rules:

- **No adaptation is ever public** — `AdaptationVisibility` has no `public` value.
  Cross-hospital sharing is HP09 (P2) via an explicit copy-out flow, not a flag.
- **Write requires `physician` tier *and* verified hospital membership**
  (`hospital_memberships.verified_at IS NOT NULL`), per the CM02 tier matrix in the product
  SoT. `student` members read; `visitor` neither reads nor writes. HP06 grant recipients
  must also be `student`+.
- `status = 'archived'` is readable by author + `admin` grantees only. An expired or
  revoked grant is invisible to its reader, with no tombstone.

### 3.2 Threads (Layer 2)

| `visibility` | Author | Verified user (student+) | Same hospital | Circle member | Invited user | Visitor tier |
|---|---|---|---|---|---|---|
| `public_verified` | R/W | R + reply | R + reply | R + reply | R + reply | — |
| `hospital` | R/W | — | R + reply | — | — | — |
| `circle` | R/W | — | — | R + reply | — | — |
| `invite` | R/W | — | — | R if granted | R + reply | — |

Rules:

- **Read gate = HM01 `student`** — visitor tier sees a gate screen, never content
  (`useLicenseGate('student')` `[exists]`,
  [`mobile/src/lib/useLicenseGate.ts`](../mobile/src/lib/useLicenseGate.ts)).
- **Write gate = `physician` for every surface that asserts clinical experience** —
  thread bodies of all four kinds, plus adaptations (CM02 SoT: 읽기는 넓게, 쓰기는 좁게).
  A `student` may only post replies carrying `isQuestion: true`, which the server enforces
  rather than the compose UI. `kind: 'case'` read is `student`+, but a student sees only
  their own hospital's cases.
- Replies inherit the parent thread's visibility; there is no per-reply ACL.
- `status: 'hidden'` → author sees own row with a moderation chip; everyone else 404s.

### 3.3 Tier summary

`visitor` reads and writes nothing here — every surface is gated.
`student` reads `public_verified` threads, reads own-hospital cases and adaptations, posts
question-tagged replies, and may receive share grants and join circles.
`physician` adds all thread authoring, adaptation authoring (as a hospital member), share
granting, and HP07 champion sign-off.
The server rejects a write from an under-tier caller with 403 even when the client gate is
bypassed — the acceptance criterion is stated in CM02, not left to the UI.

---

## 4. API sketch

All routes are `[proposed]`. Mount under `/api/v1` following the existing `main.py`
`[exists]` pattern (`app.include_router(..., prefix="/api/v1/<name>")`).

**Common contract** — `Authorization: Bearer <supabase-jwt>` on every route; no anonymous
reads.
- `X-Hospital-Code: <code>` — validated by `get_hospital_id()` in
  [`backend/lib/deps.py`](../backend/lib/deps.py) `[exists]`, feeding
  `set_config('app.hospital_id', ...)` per `MULTI_TENANT.md`.
- Every response carries `disclaimer` via `DisclaimerMixin`
  ([`backend/models/clinref.py`](../backend/models/clinref.py) `[exists]`) — F120. Errors
  use the shipped `{ error, field?, reason?, message }` shape (see
  [`backend/routers/protocols.py`](../backend/routers/protocols.py) `[exists]`).
- Write routes run, in order: license gate → membership/ACL → PHI guard → F250 guard.

### 4.1 `backend/routers/adaptations.py` `[proposed]` — prefix `/api/v1/adaptations`

| Method | Path | Notes |
|---|---|---|
| POST | `/` | Create. Requires `baseGuidelineId`. Default `visibility='private'`, `status='draft'`. |
| GET | `/` | List. Filters: `guideline_id`, `point_key`, `department_code`, `status`, `visibility`, `limit`. ACL-filtered. |
| GET | `/{id}` | Detail + `revision_count` + effective role for caller. |
| PATCH | `/{id}` | Body/title/divergence edit → new revision. `editor`+. |
| POST | `/{id}/publish` | `draft → published`. Author or `admin`. |
| POST | `/{id}/archive` | `published → archived`. Soft, reversible. |
| DELETE | `/{id}` | Soft delete → `archived` + revision row. Author only. |
| GET | `/{id}/revisions` | Immutable history, newest first. |
| POST | `/{id}/review` | HP07 champion sign-off → sets `reviewedBy`/`reviewedAt`. `physician` + champion. |
| POST | `/{id}/verify` | Refresh `lastVerifiedAt` (staleness badge reset). |
| GET | `/by-point` | `?guideline_id=&point_key=` → adaptations visible to caller for one anchor. Drives the divergence banner. |

### 4.2 `backend/routers/shares.py` `[proposed]` — `/api/v1/adaptations/{id}/shares`

| Method | Path | Notes |
|---|---|---|
| GET | `/` | Active grants. Author or `admin`. |
| POST | `/` | Grant `{granteeType, granteeId, role, expiresAt?}`. No-escalation check. |
| PATCH | `/{shareId}` | Change role or `expiresAt`. |
| DELETE | `/{shareId}` | Revoke — sets `revokedAt`; row retained for audit. |
| POST | `/link` | Mint a single-use expiring share token. `expiresAt` required, max 30 days. |

### 4.3 `backend/routers/circles.py` `[proposed]` — `/api/v1/circles`

| Method | Path | Notes |
|---|---|---|
| POST | `/` | Create circle in caller's hospital. |
| GET | `/` | Circles the caller belongs to. No global discovery. |
| GET | `/{id}` | Detail + member count (names hidden unless owner). |
| PATCH | `/{id}` | Rename / archive. Owner only. |
| POST | `/{id}/invites` | Invite by user id or one-time code. Owner only. |
| POST | `/{id}/members` | Accept invite (self-join with valid code). |
| DELETE | `/{id}/members/{userId}` | Leave, or owner removes. |

### 4.4 `backend/routers/community.py` `[proposed]` — prefix `/api/v1/community`

| Method | Path | Notes |
|---|---|---|
| GET | `/threads` | Feed. Filters: `guideline_id`, `point_key`, `kind`, `specialty`, `category`, `visibility`, `cursor`. |
| POST | `/threads` | Create. `require_tier('physician')`. PHI + F250 guards. |
| GET | `/threads/{id}` | Detail + first page of replies. |
| PATCH | `/threads/{id}` | Author edit within edit window; re-runs guards. |
| DELETE | `/threads/{id}` | Author soft delete → `status='removed'`. |
| GET | `/threads/{id}/replies` | Paged, `parent_reply_id` grouped. |
| POST | `/threads/{id}/replies` | Create reply. `student` authors are forced to `isQuestion=true`. |
| DELETE | `/replies/{id}` | Author soft delete. |
| POST | `/threads/{id}/reactions` | `{reaction: 'helpful'\|'question'\|'needs_update'}`, idempotent per user. |
| DELETE | `/threads/{id}/reactions/{reaction}` | Un-react. |
| POST | `/threads/{id}/grants` | `invite` visibility grants (user or circle). |
| GET | `/points/{guidelineId}/{pointKey}` | Anchor summary: thread count by kind + adaptation count. Powers the point badge in the guideline view. |
| POST | `/reports` | File a `ContentReport`. Any verified user. |
| GET | `/reports` | Moderation queue. Admin role only (service-role path, audit-logged). |
| POST | `/reports/{id}/action` | `hide` / `dismiss` / `remove`. Admin only. |

### 4.5 Route ordering + limits

- Static segments before parameterised ones, matching the `/membership` before
  `/{protocol_id}` ordering fix already applied in `protocols.py` `[exists]`.
- Input ceilings mirror that router: `bodyMd` ≤ 50,000, `title` ≤ 500, codes ≤ 100,
  `pointKey` ≤ 120, `label` ≤ 200. Rate limits (Upstash, per user): thread 10/h,
  reply 60/h, report 20/h, grant 100/h.

---

## 5. Client stores + sync strategy

### 5.1 Phase 0 — device-local, no network writes

| Store | Path | Status |
|---|---|---|
| `useHospitalProtocolsStore` | `mobile/src/stores/hospitalProtocols.ts` | `[exists]` — becomes the compat source for adaptations (§8.1) |
| `useUserPostsStore` | `mobile/src/stores/userPosts.ts` | `[exists]` — becomes the compat source for threads (§8.2) |
| `useAdaptationsStore` | `mobile/src/stores/adaptations.ts` | `[proposed]` |
| `useSharesStore` | `mobile/src/stores/shares.ts` | `[proposed]` |
| `useCirclesStore` | `mobile/src/stores/circles.ts` | `[proposed]` |
| `useCommunityThreadsStore` | `mobile/src/stores/communityThreads.ts` | `[proposed]` |

Conventions inherited from the shipped stores, not reinvented: `zustand` + `persist` +
`createJSONStorage(() => secureStorage)` (all four layers are clinical UGC, so
Keychain/Keystore as `hospitalProtocols` `[exists]` already does); versioned keys
(`go.adaptations.v1`); id prefixes `adapt_ / shr_ / circ_ / thr_ / rep_`; selector
helpers (`listForPoint`, `listForHospital`) mirroring `listForDepartment` `[exists]`.

Phase 0 ACL is **advisory** — the device holds only the author's own data, so
`visibility` renders a badge and gates compose, but is not a security boundary.

### 5.2 Phase 1 — Supabase-backed, network-first with offline fallback

Hooks live under `mobile/src/lib/queries/` (same directory as `useRoundsSync` `[exists]`):

| Hook | Purpose | Status |
|---|---|---|
| `useAdaptations(guidelineId, pointKey?)` | TanStack Query, `staleTime` 5 min | `[proposed]` |
| `usePointSummary(guidelineId, pointKey)` | badge counts, `staleTime` 15 min | `[proposed]` |
| `useCommunityThreads(filters)` | cursor-paged infinite query | `[proposed]` |
| `useCreateThread()` / `useCreateAdaptation()` | mutations with optimistic insert | `[proposed]` |

Sync rules:

1. **Network-first, cache-fallback** — the guidelines ladder minus the bundled tier;
   community degrades to "오프라인 · 저장된 내용만 표시".
2. **Server wins on version conflict** for adaptations, preserving local `isLocalDraft` —
   identical semantics to `syncFromNetwork` `[exists]`.
3. **Local drafts never auto-publish**; an offline draft uploads as `status='draft'`.
4. **Optimistic replies** use temp id `rep_local_*`, reconciled on 201; on failure the row
   is marked `failed` and retried manually, never silently dropped.
5. **Counters are server-authoritative** — local increments are display-only, generalising
   the `upvotePost` local-only caveat in `userPosts.ts` `[exists]`.
6. **Delta pull** by `updatedAt > lastSyncAt` per anchor, not full-collection refetch.

---

## 6. Conflict rules — adaptation vs society guideline

**C-1: the official layer is never replaced, reordered, collapsed, or visually outranked
by an adaptation.** The society point renders first at full prominence with its deep link
intact; the adaptation renders below in a subordinate gray container (HOSPITAL_MODES
tip-card treatment) with an explicit badge.

**C-2: divergence is disclosed, never resolved.** GuideOne states that a difference exists
and shows both anchors. It does not say which is correct, compute a merge, or rank them —
resolving would be a clinical recommendation → SaMD (LEGAL §2.1).

**C-3: no adaptation renders without its society anchor.** If the anchor cannot be resolved
(guideline superseded, point map changed), the adaptation shows a stale-anchor notice and
the divergence banner is suppressed rather than guessed.

### 6.1 Rendering order

```
┌─ Society point (Layer 0) ─────────────────────────────┐
│ label · 학회명 · 발행연도            [학회 원문 열기 →] │
└───────────────────────────────────────────────────────┘
      ▼  (only when a visible adaptation exists for this anchor)
┌─ 우리 병원 적용 메모 (Layer 1) ── gray surface ───────┐
│ [병원 적용 메모] 배지 · 작성 의국 · v3 · 검수 2026-06 │
│ bodyMd (user-authored)                                │
│ [토론 4] [의문 2]                                     │
└───────────────────────────────────────────────────────┘
      ▼
DisclaimerFooter (F120, sticky)
```

### 6.2 Banner copy (Korean, F250-clean — informational, no action verbs)

| Condition | Badge | Banner |
|---|---|---|
| `divergence = 'aligned'` | `병원 적용 메모` | *"학회 지침과 같은 방향의 원내 적용 메모입니다."* |
| `divergence = 'narrower' \| 'broader'` | `적용 범위 차이` | *"학회 지침과 적용 범위가 다른 원내 메모입니다. 학회 원문이 공식 기준입니다."* |
| `divergence = 'differs'` | `학회 지침과 다름` | *"이 메모는 학회 지침과 내용이 다릅니다. 학회 원문이 공식 기준이며, 본 메모는 원내 운영 참고용입니다."* |
| `divergence = 'unspecified'` | `병원 적용 메모` | *"작성자가 학회 지침과의 관계를 표시하지 않았습니다. 학회 원문 링크가 함께 표시됩니다."* |
| Guideline superseded after the note was written | `원문 개정됨` | *"학회 지침이 개정되었습니다. 이 메모는 이전 판을 기준으로 작성되었습니다."* |
| `lastVerifiedAt` > 90d | `검수 90일 경과` (amber) | *"90일 이상 검수 기록이 없는 메모입니다."* |
| `lastVerifiedAt` > 180d | `검수 180일 경과` (red) | *"180일 이상 검수 기록이 없는 메모입니다."* |
| Anchor unresolvable | `연결 확인 필요` | *"연결된 학회 지침 항목을 찾을 수 없습니다."* |

Every string above is informational and free of the LEGAL §2.3 ban list
(권고 · 시행 · 처방 · 투여 · 하세요 · 권장 · 추천 · 해야 합니다). They go through the same
i18n key path as existing screens, so the F250 ban-word suite `[exists]` covers them.

### 6.3 Thread-level conflict signal

`kind: 'caveat'` threads and the `needs_update` reaction are **signals, not verdicts**.
The point badge shows a neutral count (`의문 3`), never a judgement like "이 권고는
논란 중" — a computed controversy verdict on official content is out of scope for a
non-medical-device app.

---

## 7. Security

### 7.1 RLS sketch `[proposed]` — `backend/migrations/006_community_hospital.sql`

Extends the pattern in `004_hospital_protocols.sql` `[exists]` and reuses its
`public.is_hospital_member(uuid, text)` helper.

```sql
-- Active grant at >= role? Used by every adaptation policy.
CREATE OR REPLACE FUNCTION public.has_adaptation_grant(
  p_adaptation_id UUID, p_user_id UUID, p_min_role TEXT
) RETURNS BOOLEAN LANGUAGE sql SECURITY INVOKER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.adaptation_shares s
    LEFT JOIN public.circle_members cm
      ON s.grantee_type = 'circle' AND cm.circle_id = s.grantee_id::uuid
    WHERE s.adaptation_id = p_adaptation_id
      AND s.revoked_at IS NULL
      AND (s.expires_at IS NULL OR s.expires_at > now())
      AND CASE s.grantee_type WHEN 'user'   THEN s.grantee_id::uuid = p_user_id
                              WHEN 'circle' THEN cm.user_id = p_user_id
                              ELSE FALSE END
      AND CASE p_min_role WHEN 'viewer' THEN s.role IN ('viewer','editor','admin')
                          WHEN 'editor' THEN s.role IN ('editor','admin')
                          ELSE s.role = 'admin' END
  );
$$;

ALTER TABLE public.hospital_adaptations ENABLE ROW LEVEL SECURITY;

-- SELECT: author, or explicit grant, or coarse-visibility hospital/department member
CREATE POLICY adaptation_select ON public.hospital_adaptations
  FOR SELECT TO authenticated
  USING (
    created_by = auth.uid()
    OR public.has_adaptation_grant(id, auth.uid(), 'viewer')
    OR (status = 'published' AND public.is_hospital_member(auth.uid(), hospital_code)
        AND (visibility = 'hospital'
             OR (visibility = 'department' AND department_code IN (
                   SELECT m.department_code FROM public.hospital_memberships m
                   WHERE m.user_id = auth.uid() AND m.hospital_code = hospital_code))))
  );
-- INSERT: created_by = auth.uid() AND is_hospital_member(...) AND base_guideline_id NOT NULL
-- UPDATE: created_by = auth.uid() OR has_adaptation_grant(id, auth.uid(), 'editor')

-- Grants: only author/admin may write; no escalation past the row's own ceiling
ALTER TABLE public.adaptation_shares ENABLE ROW LEVEL SECURITY;
CREATE POLICY share_insert ON public.adaptation_shares
  FOR INSERT TO authenticated
  WITH CHECK (
    granted_by = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.hospital_adaptations a
      WHERE a.id = adaptation_id
        AND (a.created_by = auth.uid() OR public.has_adaptation_grant(a.id, auth.uid(), 'admin'))
        -- share_no_escalation: cross-hospital grants are never mintable
        AND (grantee_type <> 'hospital' OR grantee_id = a.hospital_code)
    )
  );

ALTER TABLE public.community_threads ENABLE ROW LEVEL SECURITY;
CREATE POLICY thread_select ON public.community_threads
  FOR SELECT TO authenticated
  USING (
    status = 'published' AND (
      visibility = 'public_verified'
      OR (visibility = 'hospital' AND public.is_hospital_member(auth.uid(), hospital_code))
      OR (visibility = 'circle' AND EXISTS (
            SELECT 1 FROM public.circle_members cm
            WHERE cm.circle_id = community_threads.circle_id AND cm.user_id = auth.uid()))
      OR (visibility = 'invite' AND EXISTS (
            SELECT 1 FROM public.thread_grants g
            WHERE g.thread_id = id AND g.grantee_type = 'user'
              AND g.grantee_id::uuid = auth.uid()
              AND (g.expires_at IS NULL OR g.expires_at > now())))
    )
  );
-- Author sees own rows incl. hidden; replies inherit visibility via the parent thread
CREATE POLICY thread_select_own ON public.community_threads
  FOR SELECT TO authenticated USING (author_user_id = auth.uid());
CREATE POLICY reply_select ON public.community_replies
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.community_threads t WHERE t.id = thread_id));
```

`public_verified` still requires an authenticated session; the tier check runs in the
router because tier lives in app state, not in `auth.uid()`. **RLS is the tenant boundary;
the tier gate is the product boundary.** All eight new tables join `TENANT_TABLES` in the
`scripts/ci-rls-check.py` allowlist described in `MULTI_TENANT.md` (itself deferred there).

### 7.2 Indexes

```sql
CREATE INDEX ix_adaptations_anchor  ON public.hospital_adaptations (base_guideline_id, point_key, status);
CREATE INDEX ix_adaptations_tenant  ON public.hospital_adaptations (hospital_code, department_code, visibility);
CREATE INDEX ix_adaptations_author  ON public.hospital_adaptations (created_by);
CREATE INDEX ix_shares_lookup       ON public.adaptation_shares (adaptation_id, grantee_type, grantee_id)
  WHERE revoked_at IS NULL;
CREATE INDEX ix_shares_expiry       ON public.adaptation_shares (expires_at) WHERE expires_at IS NOT NULL;
CREATE INDEX ix_threads_anchor      ON public.community_threads (guideline_id, point_key, status, created_at DESC);
CREATE INDEX ix_threads_feed        ON public.community_threads (visibility, specialty, created_at DESC);
CREATE INDEX ix_replies_thread      ON public.community_replies (thread_id, created_at);
CREATE INDEX ix_circle_members_user ON public.circle_members (user_id);
CREATE INDEX ix_reports_open        ON public.content_reports (status, created_at DESC);
```

### 7.3 PHI scrub pipeline

Both implementations already exist and are kept in sync by design:
[`backend/lib/phi_guard.py`](../backend/lib/phi_guard.py) `[exists]` and
`mobile/src/features/rounds/aliasGuard.ts` `[exists]`.

```
compose (client)
  1. aliasGuard.isPhiSafeAlias(text)          → inline warning, submit disabled
  2. society-paste heuristic (§7.4)           → "학회 본문 붙여넣기 감지" block
        ↓ submit
API (server, authoritative)
  3. is_phi_safe(title) / is_phi_safe(bodyMd) → 400 { error: 'phi_detected', reason }
  4. F250 _check_f250()                        → 400 { error: 'f250_action_verb', matched }
  5. length + rate limits
        ↓ persist
  6. phiScrubbed = true                        (server-set only; client value ignored)
  7. images (kind='case'): EXIF strip + no OCR pass in v1 → manual anonymisation checklist
        ↓ read
  8. redact_phi() as a defence-in-depth pass on legacy rows written before step 3
```

Client-supplied `phiScrubbed` is discarded. Rejections are 400 with a Korean reason
string, matching the shipped protocol router `[exists]`.

### 7.4 Copyright guard at compose time `[proposed]`

`mobile/src/features/community/pasteGuard.ts` `[proposed]`:

- Block submit when a pasted run exceeds ~15 words and the surface is anchored to a
  guideline point (LEGAL §1.1 #3), or when the paste came from the in-app guideline webview.
- Copy: *"학회 지침 본문은 저장되지 않습니다. 요약 대신 원문 링크가 함께 표시됩니다."*
- Server mirror: reject a >15-word run matching a cached society snippet hash where such a
  cache exists (opportunistic; §10 OQ-C3).

### 7.5 Audit log

Append-only `public.community_audit_log` `[proposed]`, never exposed through a
user-facing route:

```
event_id · actor_user_id · actor_hospital_code · action · target_type · target_id
        · before_hash · after_hash · ip_hash · created_at
```

Actions logged: `adaptation.create|update|publish|archive|review`,
`share.grant|revoke|link_mint|link_redeem`, `thread.create|edit|hide|remove`,
`report.file|action`, `circle.create|invite|join|remove`,
`admin.cross_tenant_query` (already required by `MULTI_TENANT.md` for service-role reads).

Body text is never copied into the log — only `sha256(bodyMd)` before/after, so the trail
proves *that* a change occurred without duplicating clinical content or PHI.

### 7.6 License gate HM01 wiring

- Client: `useLicenseGate('student' | 'physician')` `[exists]` on every community and
  adaptation screen; failure shows the upgrade path to `/profile/license` `[exists]`
  rather than hiding the button (discoverability requirement in CM02).
- Server: a `require_tier(min_tier)` dependency `[proposed]` in `backend/lib/deps.py`,
  reading the verified tier from the JWT claim / `license_queue`
  ([`backend/routers/license.py`](../backend/routers/license.py) `[exists]`).
  **The client gate is UX; the server dependency is the control** — any §4 route shipping
  without `require_tier` is a review blocker. `physician` satisfies a `student` gate.

### 7.7 Threat notes

| Threat | Control |
|---|---|
| Cross-hospital read via forged `X-Hospital-Code` | Header only *selects* a tenant; RLS re-checks membership against `auth.uid()`. A forged header yields an empty set. |
| Share-link forwarding outside the hospital | Link tokens are single-use, expiring, and redeemable only by a verified member of the same `hospitalCode`; redemption is audit-logged. |
| Grantee escalation (`viewer` re-shares) | Only `admin` may grant; `share_no_escalation` blocks widening beyond the row's ceiling. |
| De-anonymisation via handle + segment + hospital | Per-post salted handles (CM02), `public_verified` threads never expose `hospitalCode`, `authorUserId` never serialised. |
| Copyright leakage through UGC | §7.4 paste guard + review checklist + no field capable of holding society text. |
| Moderation abuse (mass reports) | Report rate limit; hiding requires an admin action, not a count threshold. |

---

## 8. Migration path

Additive. **No rewrite of `hospitalProtocols.ts` or `userPosts.ts`** — both keep their
persisted store keys and existing consumers keep compiling.

### 8.1 `HospitalProtocol` → `HospitalAdaptation`

The shipped type has no guideline anchor and a 3-value visibility enum; adaptation is a
**superset** reached by an adapter, not a schema edit:

| Shipped field | Adaptation field | Rule |
|---|---|---|
| `id` | `id` | unchanged (`prot_*` ids stay valid) |
| `hospital_code` | `hospitalCode` | direct |
| `department_code` | `departmentCode` | direct |
| `title` / `body_md` | `title` / `bodyMd` | direct |
| `visibility: 'hospital'` | `'hospital'` | direct |
| `visibility: 'department'` | `'department'` | direct |
| `visibility: 'draft'` | `'private'` + `status='draft'` | split into audience vs lifecycle |
| `uploaded_by_user_id` | `createdBy` | direct |
| `current_version` | `version` | direct |
| `hospital_mode` | *(retained)* | kept on the row; not part of the ACL |
| — | `baseGuidelineId` | **null for legacy rows** → they render as unanchored protocols |
| — | `divergence` | defaults `'unspecified'` |

Mechanics:

1. `mobile/src/features/adaptations/compat.ts` `[proposed]` exports
   `protocolToAdaptation(p: HospitalProtocol): HospitalAdaptation` and its inverse.
2. `useAdaptationsStore` `[proposed]` reads legacy rows through the adapter and writes new
   rows to its own key. **Two stores coexist**; the legacy one is neither migrated in place
   nor deleted.
3. `baseGuidelineId = null` is a first-class state — UI shows "지침 연결 없음" with an inline
   *연결하기* action. No forced backfill, no data loss.
4. Backend: `hospital_adaptations` `[proposed]` is a new table; `hospital_protocols`
   `[exists]` and `/api/v1/protocols` `[exists]` are untouched. A `[proposed]` copy-forward
   job duplicates a row on demand when a user anchors it.

### 8.2 `UserPost` / `PostReply` → `CommunityThread` / `CommunityReply`

| Shipped field | Thread field | Rule |
|---|---|---|
| `id`, `authorHandle`, `createdAt` | same | direct (`up_*` / `re_*` ids stay valid) |
| `bodyKo` | `bodyMd` | direct (markdown is a superset of the current plain text) |
| `title` | `title` | direct |
| `visibility: 'public'` | `'public_verified'` | tightened — reads now require `student` tier |
| `visibility: 'hospital'` | `'hospital'` | direct |
| `postType`/`category` | `category` | direct; `CATEGORY_META` `[exists]` stays the label source |
| `guidelineId` (from `CommunityNote`) | `guidelineId` | direct |
| — | `pointKey` | null for legacy rows |
| `kind: 'tip'\|'warning'\|'experience'\|'protocol'` | `kind` | `experience → case`, `warning → caveat`, `tip\|protocol → discussion` |
| `upvotes` | `reactionCounts.helpful` | direct |
| `segment` | `authorSegment` | direct |
| `imageUris` | `imageUris` | Phase 0 local URIs; Phase 1 Storage URLs |
| `expiresAt` / `isStory` | `expiresAt` | direct |
| — | `phiScrubbed` | `false` for legacy rows → `redact_phi()` runs on first sync (§7.3 step 8) |

Mechanics:

1. `mobile/src/features/community/compat.ts` `[proposed]` exports
   `userPostToThread` / `replyToCommunityReply`.
2. The feed reads `[legacy userPosts] ∪ [new threads]`, de-duplicated by id and sorted by
   `createdAt` — the union pattern the feed already uses for seed `communityNotes`
   `[exists]` plus user posts. Legacy rows keep `pointKey = null`, so point-anchored views
   simply do not surface them.
3. **The `public → public_verified` tightening is the one behaviour change**: visitor-tier
   users lose read access to legacy public posts. Intentional (CM02), needs a one-time
   in-app notice, and is the only user-visible regression here.

### 8.3 Compatibility invariants

- No shipped store key is renamed or version-bumped in this pack.
- No shipped exported type is narrowed. New fields are optional or defaulted.
- No shipped route changes shape. `/api/v1/protocols/*` `[exists]` behaviour is frozen.
- Any test currently asserting on `HospitalProtocol` or `UserPost` continues to pass
  unmodified — if a build track has to edit those tests, the compat layer is wrong.

---

## 9. Feature ID map

> **SoT = product plan.** Early research draft IDs (CM03=case, CM04=sync, CM05=reactions) are superseded.

| ID | Deliverable (plan) | Layer |
|---|---|---|
| CM01 | Point-anchored thread | 2 |
| CM02 | Verified-writer gate + identity badge | 2 |
| CM03 | Structured patient-context caveat | 2 |
| CM04 | Case conference (alias-only + 정리 요약) — **P0 ship-together** | 2 |
| CM05 | Report / hide / clinical dispute (PHI·copyright = 1-report hide; else admin) | 2 |
| CM06 | Clinical reaction rollup — `helpful`/`question`/`needs_update` only (P1) | 2 |
| HP05 | Guideline-anchored hospital adaptation — **P0** | 1 |
| HP06 | Selective share ACL + Circles + expiry — **P0** | ⊥ |
| HP07 | Champion review + staleness (P1) | 1 |
| HP08 | Divergence banner set (§6.2) (P1) | 0↔1 |

**P0 ship-together**: CM01·CM02·CM03·CM04·CM05·HP05·HP06. Network sync is infra (no feature ID), not CM04.

---

## 10. Open questions

- **OQ-C1 — point map authorship.** Who curates `pointKey` maps, and for how many of the
  665 index entries before CM01 is useful? Proposal: top ~20 most-opened guidelines,
  everything else attaches at guideline level. *Needs a curation-track owner.*
- **OQ-C2 — point-map stability across revisions.** Do keys carry forward when a society
  republishes? Proposal: keys are per-`guidelineId` (which encodes version) plus a
  `point_key_alias` table `[proposed]` for curator-confirmed equivalences; unmapped keys
  fire the "원문 개정됨" banner. *Needs confirmation that `guidelineId` is version-scoped.*
- **OQ-C3 — server-side paste detection.** §7.4's server mirror needs a hash cache of
  society snippets — itself a derived-content question under LEGAL §1.1. Proposal: salted
  rolling hashes only, never recoverable text. *Needs a legal read before building.*
- **OQ-C4 — champion role source.** HP07 sign-off needs a "의국 champion" designation.
  Extend `hospital_memberships` with a `role` column, or a separate grant table?
  *Blocked on whether membership verification (`verified_method`) will carry role data.*
- **OQ-C5 — case images.** `kind='case'` allows images per `CATEGORY_META` `[exists]`.
  v1 does EXIF-strip only; no burned-in-text OCR check. Is manual anonymisation +
  report-driven takedown acceptable for beta, or is OCR a launch blocker? *Product/legal
  decision, affects CM04 scope.*
- **OQ-C6 — visitor-tier regression.** §8.2 rule 3 removes visitor read access to legacy
  public posts. Confirm the in-app notice copy and whether existing visitor-tier users get
  a grace window.
