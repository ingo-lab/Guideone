# GuideOne — Multi-tenant Architecture (HM04)

> Status: **Architectural prep** (Phase 0). RLS policies are SQL-only placeholders.
> When Supabase Seoul (Phase 1) goes live, run the migration files and the pattern
> becomes active automatically.

---

## Pattern

**Shared schema + `hospital_id` column + Row-Level Security (RLS).**

All hospital tenants share the same Postgres schema (no separate databases, no
separate schemas per tenant). Every hospital-scoped table carries a
`hospital_id` TEXT column (max 32 chars). Postgres RLS policies enforce that a
connection can only read/write rows matching the `hospital_id` set in the
session variable `app.hospital_id`.

This is the same pattern used by Supabase's own multi-tenant examples and keeps
the migration complexity minimal for a small team.

---

## Hospital codes

Codes are exactly the same values used in the mobile `hospitalConfig.ts` store.

| Code | Hospital (Korean) | Hospital (English) |
|---|---|---|
| `default` | 일반 (전국 표준) | National Standard |
| `amc` | 서울아산병원 | Asan Medical Center |
| `snuh` | 서울대병원 | Seoul National University Hospital |
| `smc` | 삼성서울병원 | Samsung Medical Center |
| `severance` | 세브란스병원 | Severance Hospital |
| `cmcseoul` | 가톨릭서울성모 | Seoul St. Mary's Hospital |

The allowlist lives in `backend/db/multi_tenant.py::VALID_HOSPITAL_CODES` and is
the single source of truth for backend validation.

---

## Tables that NEED `hospital_id`

These tables hold per-hospital data. Every row must be isolated.

| Table | Why |
|---|---|
| `workspace_channels` | Chat channels are per-hospital (ward names differ) |
| `paging_audit` | On-call records are per-hospital (staff differ) |
| `handoff_packet` | Handoff notes contain per-hospital patient data |
| `hospital_tip_cards` | Hospital-specific protocol overrides |
| `license_queue` | Physician verification queue (partially scoped — Phase 1) |

**Migration rule:** Every table in this list MUST have:
1. `hospital_id TEXT NOT NULL` column
2. An index on `hospital_id`
3. An RLS policy named `tenant_isolation` (see `RLS_POLICY_SQL` template below)

A CI lint step (`scripts/ci-rls-check.py`) will verify that every table in a
configurable allowlist has a corresponding RLS policy. This is deferred to
Phase 1 when Postgres is live.

---

## Tables that do NOT need `hospital_id` (global content)

These tables are read-only shared content — same data for all hospitals.

| Table | Why global |
|---|---|
| `guidelines` | Guideline metadata is the same nationwide |
| `card_guidelines` | Same |
| `cards` | Same (hospital-specific timer thresholds are applied at read time in the mobile client via `hospitalConfig.ts`, not stored here) |
| `insurance_cards` | HIRA codes are nationwide |
| `score_definitions` | Scores (APACHE II, SOFA, etc.) are global |
| `drug_catalog` | Drug references are global |

---

## RLS policy template

```sql
-- Run this per table when Postgres goes live.
-- Replace {table} with the actual table name.
ALTER TABLE {table} ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON {table}
    USING (hospital_id = current_setting('app.hospital_id', TRUE));
```

The second argument `TRUE` to `current_setting` means the function returns
`NULL` rather than raising an error when the setting is not set. Combine with
a NOT NULL constraint on `hospital_id` to ensure unset sessions cannot
accidentally read any row.

---

## Session variable injection (Phase 1)

When a request arrives on the FastAPI side:

1. The `X-Hospital-Code` header is validated by `get_hospital_id()` in
   `backend/api/deps.py`.
2. The resolved code is passed to a Supabase Postgres connection via:
   ```sql
   SELECT set_config('app.hospital_id', $1, TRUE);
   ```
3. All subsequent queries in that connection automatically respect the RLS policy.

For Phase 0 (SQLite), the session variable injection is a no-op — the
`get_hospital_id()` dependency still runs and validates the header, so the
code path is exercised in tests.

---

## Super-admin bypass

Super-admin users (internal ops tooling) can query across all tenants by
connecting via the Supabase `service_role` key, which bypasses RLS by design.

Every cross-tenant query executed by a super-admin MUST be audit-logged:

```
[AUDIT] cross-tenant query | admin=<uid> | tables=<list> | hospital_ids=ALL | ts=<utc>
```

This is enforced in the admin router (Phase 1), not at the database level, so
that the log entry captures the intent (not just the SQL).

---

## Migration strategy

1. **Phase 0 (now):** Mixin + dependency + endpoint patterns established. No
   Postgres, SQLite only. Tests validate header parsing and routing logic.
2. **Phase 1 (Supabase Seoul):**
   a. Apply `backend/db/migrations/001_multi_tenant_rls.sql` to Supabase.
   b. Enable `set_config` injection in the async DB connection factory.
   c. CI step `scripts/ci-rls-check.py` verifies all tenant tables have policies.
   d. Load test with k6: confirm tenant A cannot see tenant B rows.
3. **Phase 2 (scale):** Consider per-hospital Supabase projects if data residency
   regulations require it (OQ-5).

---

## CI verification (deferred to Phase 1)

```python
# scripts/ci-rls-check.py (to be written in Phase 1)
# Connects to Postgres, queries pg_policies, asserts that every table
# in TENANT_TABLES has exactly one policy named 'tenant_isolation'.
TENANT_TABLES = [
    'workspace_channels',
    'paging_audit',
    'handoff_packet',
    'hospital_tip_cards',
    'license_queue',
]
```

---

## Related files

| File | Purpose |
|---|---|
| `backend/db/multi_tenant.py` | `HospitalScopedMixin`, `RLS_POLICY_SQL`, `VALID_HOSPITAL_CODES` |
| `backend/api/deps.py` | `get_hospital_id()` FastAPI dependency |
| `backend/api/v1/workspace.py` | Sample tenant-scoped endpoint |
| `backend/db/migrations/001_multi_tenant_rls.sql` | Postgres RLS migration (Phase 1) |
| `backend/tests/test_multi_tenant.py` | Unit + integration tests |
| `mobile/src/lib/api.ts` | `getHospitalHeader()` — injects `X-Hospital-Code` |
| `mobile/__tests__/lib/api-multi-tenant.test.ts` | Mobile header injection tests |
