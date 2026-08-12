# Verified Clinician Community & Local Protocols

> Status: proposed product and delivery specification
> Scope: clinician discussion, educational case presentation, and organisation-scoped protocol overlays
> Safety baseline: [`docs/LEGAL.md`](../../LEGAL.md) applies in full. This feature is not an open patient-care advice forum.

## 1. Decision summary

GuideOne should add a **verified healthcare-professional community**, not an unrestricted public board. It has three deliberately separated spaces:

1. **Guideline discussion** — a thread links to a guideline's metadata and official source URL. Members can describe applicability questions, local operational constraints, evidence gaps, and references. The app never copies, quotes, or reconstructs proprietary guideline text.
2. **Educational cases** — structured, fully de-identified or fictional teaching cases for discussion and conference presentation. They are not live patient consultation requests.
3. **Local protocol overlays** — an organisation-owned, versioned reference note attached to a source guideline or local document link. It records local workflow differences and ownership; it does not alter the original guideline or produce patient-specific instructions.

“Healthcare workers can freely view it” must mean **approved healthcare-professional accounts can view permitted spaces at no additional feature charge**. It cannot mean anonymous public access or unrestricted posting: those would make PHI leakage, impersonation, copyright infringement, and unreviewed medical advice materially harder to control. Non-verified users have no access to case or organisation content; a future public-learning view can expose only staff-curated, non-clinical summaries.

## 2. Product goals and non-goals

### Goals
- Let a verified member ask, “Which operational condition makes this guideline point difficult to apply here?” without presenting it as a request for a treatment decision.
- Give specialty teams a reusable case-conference workflow: publish a safe educational abstract, receive comments, and archive learning points.
- Let a hospital or department share its own approved local overlay with exactly the people selected by its organisation policy.
- Preserve source provenance, named ownership, version history, reporting, and an audit trail.

### Non-goals
- No patient-specific diagnosis, triage, treatment selection, prescription, dose, or urgency recommendation.
- No real-time “what should I do for this patient?” consultation channel, direct messages for cases, image/ECG/PDF uploads, or live screen sharing in the first release.
- No guideline full text, tables, figures, flowcharts, or reconstructed paraphrase stored in posts, templates, exports, caches, or test fixtures.
- No ability to edit a source guideline. A local overlay is a separately owned document with a source link.
- No “anonymous to operators” mode: a display pseudonym may protect peers, but authorised safety staff must be able to identify an account for incidents and PIPA requests.

## 2.1 Mandatory security foundation

The existing community feed, case-presentation checklist, protocol CRUD, secure local stores, PHI/F250 guards, and disclaimer components are valuable reusable foundations. They are **not safe to expose as a verified cloud community yet**. Phase A must close these implementation gaps before any new community write path:

- The current protocol endpoints accept actor and requester IDs from request payloads/queries. They must derive identity from a validated Supabase JWT, reject client-supplied authority fields, and protect individual-resource reads as well as list reads.
- Existing membership is based on a caller-provided hospital code and a limited code list. Replace it with active organisation membership with expiry/revocation and server-owned tenant selection.
- Current RLS patterns need paired `USING`/`WITH CHECK` rules and a request-scoped DB session; a context variable set on one committed/closed connection does not secure subsequent queries.
- Existing protocol revisions must become append-only and survive parent withdrawal; access, membership changes, approvals, reports, and moderation decisions need redacted audit events.
- The local report reaction is insufficient for PHI/copyright incidents. A server-side report queue, immediate quarantine for high-risk reports, and a staffed escalation path are release prerequisites.
- The API CORS policy must be restricted to approved clients before credentialed community APIs are enabled.

Phase A remains a hard release gate even if the first UI is limited to an organisation-only pilot.

## 3. Audiences and access policy

| Audience | Read | Create/comment | Create local overlay | Moderate |
|---|---:|---:|---:|---:|
| Unauthenticated / unverified account | No | No | No | No |
| Verified healthcare professional | Community spaces granted by policy | Yes, after safety acknowledgement | No by default | No |
| Verified organisation member | Their organisation/department spaces | Yes | Draft only if permitted | No |
| Local protocol author | Granted spaces | Yes | Draft and propose revisions | No |
| Protocol approver (department lead or delegated reviewer) | Granted spaces | Yes | Publish, withdraw, approve/reject revisions | Limited |
| Trust & safety moderator | Reported content only, minimum necessary metadata | Hide/restore/escalate | No content editing | Yes |
| Platform administrator | Audit and account administration only | No normal participation | No | Emergency-only, dual-control |

Verification is tiered and must not overclaim:

- `professional_verified`: identity and a healthcare-professional credential verified through an approved process. The exact eligible professions and verification vendor are a legal/operations decision.
- `organisation_verified`: employment or formal affiliation is verified for an organisation; it expires and must be rechecked.
- `department_verified`: an organisation administrator has assigned a department. It is never inferred from a profile label.

Medical students may access a separate, curated learning community only after an explicit product decision. They must not receive organisation-case or protocol-overlay access merely because they are in clinical training.

## 4. Core user journeys

### A. Guideline-point discussion
1. A verified user opens a guideline metadata page and selects “discussion”.
2. The composer pre-populates only `guideline_id`, title, version, publisher, and official URL — never source text.
3. The user selects a discussion type: `applicability_question`, `local_workflow_context`, `evidence_question`, or `source_update`.
4. Before submission, the client explains: no patient facts, no commands/recommendations, no copied text; then runs PHI and prohibited-content detection.
5. The server repeats validation, creates a pending or published thread according to risk rules, and records an immutable audit event.
6. Replies are threaded, attributable by pseudonym plus credential badge, reportable, and can cite a DOI/PubMed URL or official source URL.

### B. Educational case presentation
1. A verified presenter chooses a structured template: learning objective, specialty, fictional/de-identified status, broad age band, setting class, timeline bucket, available evidence link(s), uncertainty, and learning points.
2. Free text is limited to short educational fields; images, raw records, exact dates, locations, identifiers, and contact data are disallowed in the initial release.
3. A mandatory attestation confirms the case is fictional or has passed the presenter's institution-approved de-identification and teaching process.
4. The case enters `pending_review` rather than publishing automatically. A specialty moderator accepts, returns, or removes it.
5. Discussion uses the same safety rules and has an obvious report path. The presenter can withdraw it; removal creates an audit record and tombstone, not an invisible data loss event.

### C. Organisation protocol overlay and selective sharing
1. An organisation admin creates a space and appoints at least two approvers; no individual can both self-approve and publish.
2. An author creates an overlay with: local title, scope, owner department, source guideline metadata/official link, a short local-delta summary, effective/review dates, and an authority attestation.
3. The overlay is `draft` → `in_review` → `approved` → `published` or `withdrawn`. Every submitted revision is immutable and includes a change rationale.
4. The author shares it with an organisation, department, named group, or individually invited verified member. Access is additive only after a server-side membership check; links never grant access.
5. Readers see the overlay's owner, source link, effective date, next review date, status, version, and reference-only disclaimer. They can report a stale or unsafe item.

## 5. Content and safety controls

### 5.1 Source, copyright, and provenance
- A `guideline_anchor` contains only stable metadata: source ID, publisher, title, version/year, optional section identifier supplied by the user, and official URL.
- Do not store any source passage, screenshot, table, figure, copied list, or sufficiently detailed “summary” that substitutes for a proprietary source.
- Local overlays may contain organisation-authored operational context only. Uploading an internal policy requires an authority/rights attestation; external documents remain links until legal approval defines an authorised storage path.
- Each post, case, comment, and overlay stores `source_type`, `source_url`, author/organisation ownership, review state, and a rendered reference disclaimer.

### 5.2 PHI and sensitive-data guardrails
- Apply client-side warning plus server-side blocking detection to title, body, comments, invitations, file metadata, and exports. The server is authoritative.
- Block direct identifiers, record numbers, contact information, exact dates, bed/ward-room combinations, rare event narratives, image/file attachments, and attempts to evade masking.
- Give users a structured alternative when free text is blocked; do not merely say “try again”.
- Add a report category `possible_phi`. High-confidence matches quarantine content immediately; moderators receive a minimal-redacted review view.
- Prevent notification previews, search indexing, analytics, crash logs, and email digests from containing community body text.
- Store only Korea-region production data once the deployment is enabled; set retention, deletion, legal hold, and access logging policy before beta.

### 5.3 SaMD and conduct controls
- Composer and server reject language that directs a clinical action or asserts a patient-specific conclusion. The existing F250 policy is a baseline, not sufficient semantic moderation.
- Every discussion and case screen displays the F120 education/reference disclaimer.
- Reporting taxonomy: `possible_phi`, `patient_specific_advice`, `copyright`, `harassment`, `misinformation_or_unsafe_claim`, `impersonation`, `other`.
- Moderation actions: hide pending review, remove, lock, author warning, temporary posting freeze, credential recheck, account suspension, and escalation to an organisation safety contact. No automatic clinical adjudication.

## 6. Domain model and ownership

The existing `hospital_protocols`, `hospital_protocol_revisions`, and `hospital_memberships` tables are reusable foundations, but their current `hospital|department|draft` visibility and author-only update model cannot safely support named sharing, multi-approver publication, discussion, or formal audit.

| Entity | Important fields | Notes |
|---|---|---|
| `organisations` | `id`, `legal_name`, `display_name`, `status`, `verified_at` | Tenant boundary; hospital code alone is insufficient. |
| `organisation_memberships` | `organisation_id`, `user_id`, `department_id`, `role`, `verification_status`, `verified_until` | Replaces implicit membership assumptions. |
| `community_spaces` | `scope`, `organisation_id?`, `department_id?`, `member_group_id?`, `posting_policy` | `professional`, `organisation`, `department`, `case_conference`. |
| `guideline_anchors` | source metadata only, `official_url` | No body/quote field. |
| `discussion_threads` | `space_id`, `anchor_id?`, `type`, `author_id`, `status`, `body`, `visibility` | `body` is subject to PHI/F250/copyright processing and retention policy. |
| `discussion_comments` | `thread_id`, `parent_id?`, `author_id`, `body`, `status` | Immutable authored version plus moderation state. |
| `educational_cases` | structured fields, `attestation`, `review_state`, `owner_id`, `space_id` | No attachment columns in first release. |
| `protocol_overlays` | organisation, source anchor, owner department, lifecycle, current revision | New semantic layer; do not overload source-guideline records. |
| `protocol_overlay_revisions` | version, delta summary, authority attestation, submitted/approved metadata | Append-only; published version is a pointer. |
| `access_grants` | subject type/id, resource type/id, permission, expiry, granted_by | Enables group and individual selective sharing. |
| `reports` | resource, reason, reporter, status, resolution | Reporter identity is restricted. |
| `audit_events` | actor, tenant, action, resource, timestamp, redacted metadata | Append-only, security-reviewed retention. |

All tenant-bearing tables need organisation predicates in Supabase RLS. API code must also resolve the authenticated identity from the JWT; it must never accept `user_id`, `hospital_code`, role, or recipient list as an authority claim from the client.

## 7. Permissions, isolation, and audit requirements

- Use deny-by-default RLS for every select, insert, update, delete, and realtime subscription. Test cross-organisation, cross-department, expired-membership, direct-ID, and share-link attacks.
- Permission is evaluated on every request and subscription event. Cached content becomes unavailable on membership revocation; notification jobs check permission again before delivery.
- `viewer`, `contributor`, `author`, `approver`, `organisation_admin`, `moderator`, and `platform_admin` are explicit grants. Do not equate job seniority with protocol approval power.
- Drafts are visible only to their author and explicitly assigned reviewers. Published overlays are editable only through a new revision.
- The audit log records authentication/verification transitions, membership changes, grants/revocations, reads of restricted cases/overlays, lifecycle changes, exports, reports, and moderator decisions. It does not duplicate sensitive post bodies.
- For high-risk admin actions, require re-authentication and two-person approval or an organisation-designated escalation process.

## 8. Mobile experience

### Navigation and screens
1. Community home: tabs for following, specialty discussion, organisation spaces, and case conference.
2. Guideline discussion sheet: source metadata card, thread list, reference-only disclaimer, report affordance.
3. Structured case composer/detail: safety checklist, review status, no attachment entry point.
4. Organisation space: member/role indicator, overlay list, status/review-date filters.
5. Overlay detail/revision comparison: source link, local delta, version timeline, approver identities, share audience, report-stale action.
6. Invitation and access-grant manager: search only verified accounts; expiry and least-privilege selection required.
7. Trust centre: verification status, community rules, report status, content/export/delete controls.

No push notification includes discussion or case content. It says only that there is an activity in a named space, and opens the permission-checked resource.

## 9. Delivery sequence and release gates

### Phase A — foundations (no community publishing)
- Replace client-provided identity fields with Supabase JWT-derived identity.
- Introduce organisations, verified memberships, role grants, audit events, and RLS test fixtures.
- Harden existing protocol API: protected single-resource read, expiry-aware membership, server-side permission checks, immutable revision workflow, and no body text in logs.
- Define verification provider/process, retention period, moderation runbook, incident owner, and PIPA data-processing records.

**Gate:** security review, RLS integration tests, PIPA/legal approval, and a successful access-revocation test.

### Phase B — verified guideline discussion
- Ship source-metadata anchors, threads, comments, reports, moderation queue, and safety acknowledgement.
- Start with selected specialties and invited verified professionals; no cases or local overlay edits yet.

**Gate:** moderation response rehearsal, PHI/copyright adversarial tests, F120/F250 checks, and a closed beta review.

### Phase C — structured educational case conference
- Add the no-attachment case template, attestation, mandatory review queue, withdrawal and quarantine flows.
- Measure false-positive/false-negative PHI reports and moderator workload before expansion.

**Gate:** clinical governance sign-off, red-team case fixtures, and a documented incident playbook.

### Phase D — governed local protocol overlays
- Migrate existing protocol content to organisation tenant + lifecycle + revision + access-grant model.
- Add organisation admin onboarding, two-approver rule, expiring invitations, selective sharing, review-date reminders, and read audit.

**Gate:** external penetration/RLS review, organisation pilot agreement, approval workflow test, and emergency withdrawal drill.

## 10. Acceptance criteria and test plan

### Automated
- Unit: content classifier orchestration, lifecycle transitions, grant resolution, expiration, source-anchor validation, notification redaction, and immutable revision rules.
- API/integration: JWT identity binding; all RLS permission matrices; cross-tenant enumeration resistance; revocation; direct-object access; report/quarantine; PHI/F250/copyright rejection; audit-event coverage.
- Migration: existing hospital protocol records map to an organisation only through an explicit, reviewed migration; unmapped records remain inaccessible.
- Mobile: verification gates, composer warnings, status rendering, no-attachment surface, content-free notification previews, and visible F120 footer.

### Manual governance exercises
- A moderator processes a PHI report, an unsafe-advice report, and a copyright report from intake through resolution.
- An organisation removes a member and confirms their app cache, API, realtime feed, and notification access are revoked.
- Two approvers publish and later withdraw an overlay; an auditor reconstructs the lifecycle without reading unrelated content.

## 11. Metrics and guardrails

Measure verified weekly readers, verified contributors, time-to-first useful reply, report rate per 1,000 submissions, moderator handling time, PHI/copyright quarantine rate, protocol review-date compliance, permission-denied events, and access-revocation latency.

Do not optimise for raw post volume, “clinical answer” speed, or engagement streaks. Those metrics reward unsafe patient-specific consultation rather than durable professional learning.

## 12. Decisions required before implementation

1. Which healthcare professions qualify for read/write access, and what evidence verifies each one?
2. Will students have a curated learning-only space, or be excluded from all community content at launch?
3. Which organisation pilots appoint protocol approvers and safety contacts?
4. What legal basis, retention duration, and deletion process apply to community/audit data in the Korea-region deployment?
5. Who operates moderation outside business hours, and what is the escalation channel for PHI or suspected patient-harm content?
6. Is the first release limited to text and links (recommended), with images/documents explicitly deferred until a separate privacy and copyright review?
