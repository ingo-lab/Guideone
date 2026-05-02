# Architecture Decision Record: Production Infrastructure

**ADR-001**
**Date**: 2026-05-02
**Status**: ACCEPTED
**Deciders**: Darren Jung (founder), DevOps Engineer agent
**Review date**: 2026-11-02 (6 months) or when Korean hospital partnership initiated

---

## Context

GuideOne is a Korean medical guideline mobile app (Expo/RN + FastAPI backend). Currently Phase 0 with a local-only FastAPI server at `localhost:8000`. The app needs a production deployment that:

- Serves ~10k DAU Korean users with <300 ms p95 latency
- Satisfies PIPA (개인정보보호법) Korean personal data residency
- Supports pgvector hybrid search (semantic + keyword) for ~50k guideline search documents
- Handles PHI-adjacent data (user notes, future EMR-Vision memos) securely
- Costs under $200/month while the team is 1-2 engineers
- Can migrate to ISMS-P certified infrastructure without a full rewrite if hospital partnerships require it

---

## Decision

**Chosen stack: Supabase (Pro, Seoul ap-northeast-2) + Fly.io (nrt → icn) + Cloudflare + Upstash Redis**

This is the stack already specified in `docs/ARCHITECTURE.md`. This ADR formalizes it with explicit rationale and migration triggers.

### Chosen configuration

| Service | Plan | Region |
|---|---|---|
| Supabase Postgres 16 + pgvector | Pro ($25/mo) + Small compute add-on ($25/mo) | ap-northeast-2 (Seoul) |
| Fly.io FastAPI machines | 2x shared-cpu-2x 2 GB ($43/mo) | nrt (Tokyo) → icn (Seoul) when GA |
| Cloudflare WAF + CDN | Pro ($20/mo) | Global edge |
| Upstash Redis | Pay-as-you-go (~$10/mo) | Seoul edge |
| Sentry | Developer ($26/mo) | Cloud |
| Doppler | Free team plan | Cloud |

Estimated total: ~$167/month at 10k DAU (excluding LLM API costs ~$20-40/month).

---

## Rationale

1. **Zero rearchitecting cost.** The entire ARCHITECTURE.md (data model, RLS, auth, vector search) is built assuming Supabase. Switching to AWS or NCP would require rebuilding auth middleware, replacing RLS with custom authorization, and rewriting the object storage layer.

2. **Supabase Auth + RLS is the fastest path to secure multi-tenant data.** `bookmark_self` and `history_self` RLS policies are already defined. Cognito or custom NCP auth would cost 2-3 development weeks.

3. **Data residency.** Supabase Pro supports `ap-northeast-2` (Seoul) — PIPA personal data residency is satisfied without a later migration.

4. **pgvector is pre-installed.** ARCHITECTURE.md §5 relies on hybrid vector + tsvector search. Supabase Postgres has pgvector with HNSW support. No separate vector infrastructure needed at v1 scale.

5. **Cost.** At 10k DAU, Supabase+Fly.io costs ~$167/month vs ~$224/month (AWS) or ~$446/month (NCP). The $60-280/month savings per month over 12 months = $720-3360 in runway.

6. **Team size.** 1-2 engineers. Fly.io deploys with one command. Supabase has a full dashboard UI. No Kubernetes, no IAM policy management, no ECS task definition YAML.

---

## Alternatives Considered

### AWS Seoul (ap-northeast-2) — Not chosen for v1
- Pros: ISMS-P certified, best compliance documentation, strongest enterprise credibility.
- Cons: 3x higher operational complexity, 34% higher monthly cost, requires Cognito auth rewrite.
- **Deferred to v1.5+ if ISMS-P certification becomes a hard requirement.**

### Naver Cloud Platform — Not chosen for v1
- Pros: KISA ISMS-P certified, strongest Korean healthcare compliance, domestic 24/7 Korean support.
- Cons: 2.7x cost ($446/month), no managed auth, Kubernetes required, pgvector availability unconfirmed.
- **Recommend evaluating for a dedicated "government/hospital" deployment tier at v2.**

### GCP Seoul (asia-northeast3) — Not chosen
- Pros: Cloud Run serverless scaling, BigQuery analytics.
- Cons: Firebase Auth conflicts with Supabase RLS design, ISMS-P not certified, auth rewrite required.
- **Rejected. No advantage over AWS Seoul given the Supabase Auth dependency.**

---

## Consequences

### Positive
- Production-ready in 1-2 days from current Phase 0 state.
- Sentry + Logtail + Grafana Cloud observability stack operational from day 1.
- Fly.io rolling deploys with health check gates prevent silent broken deploys.
- Cloudflare WAF protects against OWASP Top 10 with zero additional infrastructure.

### Negative / Risks
- **Fly.io ICN (Seoul) not yet GA.** Tokyo (NRT) adds ~30-50 ms latency to Korean users. Mitigation: Cloudflare caches static API responses (guideline catalog); only dynamic search requests hit Tokyo.
- **Supabase is not ISMS-P certified.** If a national hospital (SNUH, Asan, Samsung Medical) or HIRA requires an ISMS-P audit before integration, must migrate to AWS Korea or NCP.
- **Supabase vendor risk.** Supabase is a funded startup (Series C, 2024). If acquired or changes pricing, migration to self-hosted Supabase (open source) on AWS RDS is possible in 1-2 sprints.

---

## Migration Trigger Conditions

| Trigger | Action |
|---|---|
| Fly.io ICN region becomes GA | Migrate Fly.io machines from NRT to ICN — latency improves ~40 ms |
| National hospital partnership requires ISMS-P | Migrate to AWS Seoul (see INFRA_RECOMMENDATION.md §6 transition path) |
| Supabase pricing increases >50% or service disruption | Migrate to self-hosted Supabase (same Postgres + pgvector, same RLS) on AWS RDS |
| Monthly egress > 2 TB consistently | Evaluate AWS CloudFront + S3 vs Cloudflare pricing |
| Search_doc table > 500k rows | Benchmark pgvector HNSW vs Qdrant on Fly.io; migrate vector search if recall < 90% |
| 10k MAU surpassed and latency p95 > 300 ms | Add Fly.io machine count; upgrade Supabase compute to Medium ($100/mo) |

---

## Review

This decision is reviewed at:
- **2026-11-02** (6-month checkpoint): validate actual vs estimated costs, latency metrics, compliance requirements.
- **Any Korean hospital partnership initiation** (trigger immediate ISMS-P evaluation).
- **2027-05-02** (12-month): evaluate v2 architecture needs (ChromaDB, multi-region, 100k DAU).
