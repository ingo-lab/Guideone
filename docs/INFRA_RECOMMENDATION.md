# GuideOne — Infrastructure Recommendation v1.0

> **작성**: DevOps Engineer agent, 2026-05-02
> **기준**: 10k DAU, 100 GB DB, 500 GB/month egress, Korean user base, PIPA compliance
> **현황**: FastAPI Phase 0 in-memory at localhost:8000 — no production infra yet

---

## 0. Constraints Summary

| Constraint | Detail |
|---|---|
| Users | Korea-primary (~10k DAU v1, 100k DAU v2 target) |
| Compliance | PIPA (개인정보보호법) — personal data must be stored in Korea or with adequate safeguards. ISMS-P preferred for healthcare. |
| PHI risk | User notes, EMR-Vision memos — data must not leave Korea unencrypted |
| SaMD | Intentionally avoided — score output only, no clinical recommendations |
| Latency budget | Search < 300 ms p95 for Korean users |
| Team size | 1-2 engineers at launch; no dedicated DevOps |
| Budget | Constrained startup — cost-sensitive in months 1-6 |
| Frameworks | FastAPI (Python 3.12), Expo/RN mobile, pgvector for embeddings |

---

## 1. Stack A — AWS Korea (ap-northeast-2 Seoul)

### Overview
Fully native Korean AWS region. All data stays in Seoul from day 1. Most complete compliance story for PIPA + ISMS-P pathway.

### Component Breakdown

**Compute**
- ECS Fargate (no server management). Task: 0.5 vCPU / 1 GB RAM for API; auto-scales to 2 vCPU / 4 GB under load.
- Application Load Balancer (ALB) with health checks and HTTP/2.
- Fargate Spot for non-prod (saves ~70%).
- Seoul region: ~$0.04048/vCPU-hour, ~$0.004445/GB-hour (Linux ARM64 Graviton pricing).

**Database**
- RDS for PostgreSQL 16 on db.t4g.medium (2 vCPU, 4 GB RAM) = ~$55/month on-demand Seoul.
- pgvector extension available on RDS Postgres 15+.
- Multi-AZ standby: +$55/month = ~$110/month for HA.
- Storage: gp3 SSD, 100 GB = ~$11.50/month.
- Automated backups up to 35-day retention, point-in-time recovery included.
- Read replica for analytics: additional ~$55/month (optional v1).
- Total DB: ~$121/month (single-AZ + storage) or ~$176/month (Multi-AZ).

**Vector Search**
- pgvector on RDS Postgres. VECTOR(3072) with ivfflat index. At 10k DAU with ~50k search_doc rows, pgvector on t4g.medium is sufficient.
- Upgrade path: Amazon OpenSearch Serverless with k-NN plugin at v2 if ANN recall degrades.

**Object Storage (PDFs)**
- S3 ap-northeast-2: $0.023/GB/month. 500 GB = ~$11.50/month storage.
- S3 Transfer Acceleration for mobile uploads (optional).
- Pre-signed URLs for PDF delivery. No direct public bucket.

**CDN**
- CloudFront with Seoul edge POP. First 10 TB/month: ~$0.12/GB (Asia Pacific).
- 500 GB egress = ~$60/month via CloudFront (vs $90+ direct).
- Static API responses (guideline catalog) cached at edge with Cache-Control headers.

**Auth**
- Amazon Cognito: 50,000 MAU free, then $0.0055/MAU. At 10k DAU (~15k MAU): ~$0 (under free tier).
- Supports Kakao, Apple, Google OIDC federation.
- Alternative: retain Supabase Auth (already in ARCHITECTURE.md) and just use AWS for compute + DB.

**Observability**
- AWS CloudWatch: structured logs, metrics, alarms. ~$0.50/GB ingested logs.
- Sentry (self-managed DSN, free up to 5k errors/month).
- AWS X-Ray for distributed tracing: $5/million traces.
- Grafana Cloud free tier (10k metrics, 50 GB logs) connected via CloudWatch exporter.

**Secrets**
- AWS Secrets Manager: $0.40/secret/month + $0.05/10k API calls.
- 10 secrets = ~$4/month. Automatic rotation supported.

**CI/CD**
- GitHub Actions → ECR push → ECS rolling deploy.
- CodeDeploy blue/green at v2 (optional).
- ECR: $0.10/GB/month for images. Minimal cost.

**Compliance**
- ap-northeast-2 = Korean data residency satisfied for PIPA.
- AWS Korea has ISMS-P certification (AWS Artifact available).
- HIPAA BAA available (not required now, but useful if EMR-Vision expands).
- VPC with private subnets for DB; security groups; NACLs.
- AWS Config + CloudTrail for audit log.
- AWS WAF on ALB/CloudFront: ~$5/month + $0.60/million requests.

### Monthly Cost Estimate at 10k DAU

| Component | Cost (USD/month) |
|---|---|
| ECS Fargate (2 tasks, 0.5 vCPU / 1 GB) | ~$18 |
| ALB | ~$18 |
| RDS Postgres db.t4g.medium (single-AZ) | ~$55 |
| RDS storage 100 GB gp3 | ~$12 |
| RDS backups (100 GB) | ~$10 |
| S3 storage 500 GB | ~$12 |
| CloudFront 500 GB egress | ~$60 |
| AWS WAF (basic) | ~$10 |
| Secrets Manager | ~$4 |
| CloudWatch logs + X-Ray | ~$15 |
| Cognito (under free tier) | $0 |
| Misc (data transfer, ECR) | ~$10 |
| **Total** | **~$224/month** |

Multi-AZ DB upgrade: +$55/month = ~$279/month.

### Pros
- Full Korean data residency day 1, no migration needed later.
- ISMS-P certified infrastructure (AWS Korea).
- Most mature managed services: RDS automated patching, backups, failover.
- Best compliance documentation for future healthcare partnerships (hospitals, government).
- Cognito scales to 100k MAU without rearchitecting.
- ECS Fargate eliminates EC2 instance management.

### Cons
- Highest operational complexity for a 1-2 person team.
- Cost is 3-5x higher than Supabase+Fly.io at v0/early v1.
- Cognito UX is inferior to Supabase Auth (social login setup is verbose).
- No built-in realtime subscriptions (must add AppSync or custom WebSocket).
- AWS IAM policy management has a steep learning curve.
- ECS cold start is slower than Fly.io Machines.

---

## 2. Stack B — Supabase + Fly.io (Recommended Primary)

### Overview
Managed Postgres (Supabase) + lightweight containers (Fly.io) + Cloudflare CDN. Matches exactly what ARCHITECTURE.md already specifies. Lowest operational burden; scales to 50k DAU without rearchitecting.

### Component Breakdown

**Compute**
- Fly.io Machines in `nrt` (Tokyo) today, migrate to `icn` (Seoul/Incheon) when available (targeted H2 2025).
- Production: 2x `shared-cpu-2x` 2 GB RAM machines = ~$21.40/month each = ~$43/month.
- Auto-start/stop on Fly.io scales to zero in staging. No idle cost.
- Fly.io has native health checks, rolling deploys, and volume mounts built in.

**Database**
- Supabase Pro tier: $25/month base.
- Includes 8 GB DB storage (add-on at $0.125/GB; 100 GB = extra $11.50/month).
- Compute add-on: Small (2 shared vCPU, 4 GB RAM) = $25/month recommended for pgvector.
- Total Supabase: $25 + $25 (compute) + $11.50 (extra storage) = ~$62/month.
- Point-in-time recovery included; 7-day backups on Pro (30-day on Team).
- Seoul region: Supabase Pro now supports `ap-northeast-2` (Seoul) as of 2025 — request during project creation or migrate via pg_dump.

**Vector Search**
- pgvector on Supabase Postgres (pre-installed). VECTOR(3072), ivfflat index on search_doc.
- Supabase Edge Functions can run embedding generation close to the DB.
- For v2: Supabase supports pgvector HNSW index (better recall at scale) — no migration needed.

**Object Storage**
- Supabase Storage (S3-compatible): 100 GB included in Pro, then $0.021/GB.
- 500 GB = 400 GB overage = +$8.40/month.
- CDN caching built into Supabase Storage (Cloudflare-backed).
- Total storage: ~$8.40/month overage (first 100 GB free).

**CDN**
- Cloudflare Free/Pro plan as reverse proxy for Fly.io API.
- Cloudflare Free: unlimited bandwidth, DDoS protection, WAF (5 rules free), global edge.
- Cloudflare Pro: $20/month for advanced WAF rules, analytics, faster page rules.
- Supabase Storage already served via Cloudflare CDN.

**Auth**
- Supabase Auth (included in Pro tier): email/password + Kakao OAuth + Apple Sign In + Google.
- Built-in JWT, Row Level Security (RLS) enforcement.
- 100k MAU included in Pro. No extra cost at 10k DAU.
- Already wired into ARCHITECTURE.md and data model (supabase_uid FK everywhere).

**Cache**
- Upstash Redis Pay-as-you-go: $0.20/100k commands. At 10k DAU with search caching: ~$5-10/month.
- Seoul edge node available. Global replication optional.
- Fixed $10/month plan available if usage spikes.

**Observability**
- Sentry: free tier (5k errors/month), or $26/month Developer plan for 50k errors.
- Logtail (Better Stack): $0/month free tier (1 GB/day, 3 days retention) or $25/month (30 GB/day, 30 days).
- OpenTelemetry collector on Fly.io machine → Grafana Cloud free tier (10k active series, 50 GB logs/month).
- Supabase built-in query performance advisor and logs dashboard.

**Secrets**
- Doppler: free team plan (up to 5 team members, unlimited secrets).
- Fly.io native secrets (`fly secrets set`) for runtime injection.
- Never commit `.env` — enforced in `.claude/settings.json` already.

**CI/CD**
- GitHub Actions: build Docker image → push to Fly.io registry → `fly deploy` rolling.
- Fly.io deploy is ~30 seconds with health check gate.
- EAS Build for mobile (already in plan).
- Preview deploys: `fly deploy --app guideone-staging` on PRs.

**Compliance**
- Supabase Seoul (`ap-northeast-2`): Korean data residency satisfied.
- Supabase SOC 2 Type II certified (2024). GDPR compliant. Not yet ISMS-P.
- Fly.io: SOC 2 Type II (2024). Data at rest encrypted. TLS 1.3.
- PIPA gap: if Supabase Seoul region not yet confirmed at launch, use Singapore with data processing agreement (DPA) and migrate before Korean public launch.
- Audit log: Supabase Audit Logs (Pro) + Fly.io machine logs → Logtail.

### Monthly Cost Estimate at 10k DAU

| Component | Cost (USD/month) |
|---|---|
| Fly.io 2x shared-cpu-2x (2 GB RAM) | ~$43 |
| Supabase Pro base | $25 |
| Supabase compute add-on (Small) | $25 |
| Supabase storage overage (400 GB) | ~$8 |
| Upstash Redis | ~$10 |
| Cloudflare Pro (WAF + analytics) | $20 |
| Sentry Developer plan | $26 |
| Logtail (Better Stack) free tier | $0 |
| Grafana Cloud free tier | $0 |
| Doppler free tier | $0 |
| Fly.io egress (500 GB @ $0.02/GB NRT) | ~$10 |
| **Total** | **~$167/month** |

Month 1 (free tiers, single machine): ~$90/month.

### Pros
- Lowest total cost of ownership for months 1-12.
- Supabase Auth, RLS, realtime subscriptions, and pgvector are pre-integrated — zero boilerplate.
- Fly.io deploys in seconds; rolling deploy with `fly deploy` is one command.
- Cloudflare WAF protects Fly.io endpoint and Supabase Storage without separate config.
- Supabase Edge Functions eliminate the need for separate microservices for simple tasks.
- Doppler secret injection works in GitHub Actions and Fly.io natively.
- All services have generous free tiers — month-1 cost can be under $100.
- Already matches the architecture documented in ARCHITECTURE.md — zero rearchitecting.

### Cons
- Fly.io ICN (Seoul) region not yet generally available as of H1 2025 — Tokyo (NRT) adds ~30-50 ms latency.
- Supabase Seoul region requires explicit selection at project creation; migration from Singapore is a pg_dump/restore operation.
- Supabase Pro has no ISMS-P certification — this is a blocker for government hospital partnerships.
- No native WAF rule management (Cloudflare rules are limited on free tier).
- Fly.io is a smaller vendor than AWS/GCP — risk of service disruption or pricing changes.
- If pgvector performance degrades at 200k+ rows with VECTOR(3072), must migrate to dedicated vector DB (Qdrant or Weaviate on Fly.io).

---

## 3. Stack C — Naver Cloud Platform (NCP) — Korean Domestic

### Overview
100% Korean infrastructure. KISA ISMS-P certified. Preferred by Korean government agencies, national hospitals (SNUH, Asan, Samsung), and healthcare SaaS vendors requiring domestic hosting compliance.

### Component Breakdown

**Compute**
- NCP Container Registry + NCP Kubernetes Service (NKS) or Cloud Functions.
- Recommended: NKS with 2x Standard (2 vCPU, 4 GB) worker nodes.
- Alternatively: NCP Server (SSD) vCPU 2, RAM 4 GB = ~$60-80/month (Korean Won pricing, ~₩80,000/month).
- NCP Container Registry: included with NKS.
- Load Balancer: ~$20/month.

**Database**
- Cloud DB for PostgreSQL (managed): 2 vCPU, 4 GB RAM, 100 GB SSD = ~$120-150/month.
- pgvector support: available as extension on NCP Cloud DB for PostgreSQL (verify at provisioning time).
- Automated backup, up to 30-day retention, automated failover on HA tier.
- Read replica: +$80/month.

**Vector Search**
- pgvector on NCP Cloud DB for PostgreSQL (if supported; confirm at setup).
- Alternative: self-host Qdrant on NCP Server (~$30/month for small instance).

**Object Storage**
- NCP Object Storage (S3-compatible): $0.03/GB/month. 500 GB = ~$15/month.
- CDN via NCP CDN+ (Akamai-backed): ~$0.10/GB for Korean delivery.

**CDN**
- NCP CDN+: Korean + global delivery. ~$0.10/GB first 10 TB. 500 GB = ~$50/month.

**Auth**
- No managed auth comparable to Supabase Auth or Cognito.
- Must build own: FastAPI + python-jose + NCP API Gateway + Kakao/Apple OAuth.
- Or use Supabase Auth pointed at NCP-hosted Postgres (hybrid approach).
- Development cost: 2-3 additional weeks for auth layer.

**Cache**
- NCP Cloud DB for Cache (Redis-compatible): ~$40/month for small instance.

**Observability**
- NCP Cloud Insight (monitoring): included.
- NCP Cloud Log Analytics: included with base tier.
- Integrate Sentry (external) for error tracking.
- No native OpenTelemetry. Must self-host Grafana on NCP Server.

**Secrets**
- NCP Key Management Service (KMS): available. ~$1/key/month.
- No Doppler-equivalent managed secret injection. Use GitHub Actions secrets + Kubernetes secrets.

**CI/CD**
- GitHub Actions → NCP Container Registry → NKS rolling deploy via kubectl.
- More complex than Fly.io. Requires kubeconfig management.

**Compliance**
- NCP Korea region: KISA ISMS-P certified (인증번호 available on NCP compliance page).
- Full Korean data residency — data never leaves domestic network.
- Best option for government hospital (SNUH, Asan Medical) API partnerships.
- NCP signed DPAs with Korean healthcare entities; simplifies vendor audit.
- NCP provides Korean-language compliance documentation and 24/7 Korean support.

### Monthly Cost Estimate at 10k DAU

| Component | Cost (USD/month, approx) |
|---|---|
| NKS (2 worker nodes, 2 vCPU 4 GB) | ~$130 |
| NCP Load Balancer | ~$20 |
| Cloud DB for PostgreSQL (2 vCPU, 4 GB, 100 GB) | ~$140 |
| NCP Object Storage (500 GB) | ~$15 |
| NCP CDN+ (500 GB) | ~$50 |
| NCP Cloud DB for Cache (Redis) | ~$40 |
| NCP KMS | ~$5 |
| Sentry (external) | $26 |
| Misc (bandwidth, snapshots) | ~$20 |
| **Total** | **~$446/month** |

Exchange rate assumed: ₩1,350/USD (adjust for current rate). NCP pricing is in KRW; USD estimates approximate.

### Pros
- KISA ISMS-P certified — enables partnerships with national hospitals and government bodies.
- Full Korean data residency with zero ambiguity.
- Korean-language 24/7 technical support (critical for a Korean team).
- NCP is the infrastructure partner of choice for Korean healthcare SaaS (e.g., Kakao Health, Lunit).
- NCP CDN+ has superior Korean edge node density vs Cloudflare.
- Eligible for Korean government startup support programs (K-Startup cloud credits via NCP).

### Cons
- Highest cost among all options (~2.6x Supabase+Fly.io).
- No managed auth service — must build or hybrid with Supabase Auth.
- Smaller global developer community; fewer Stack Overflow answers; NCP docs primarily in Korean.
- pgvector availability on Cloud DB for PostgreSQL should be verified before committing.
- NKS (Kubernetes) is operationally complex for a 1-2 engineer team.
- Vendor lock-in risk: migration away from NCP is harder than from AWS or Fly.io.
- No equivalent to Supabase realtime subscriptions.

---

## 4. Stack D — GCP Seoul (asia-northeast3) — Brief Comparison

### Overview
Google Cloud Platform with Seoul region. Strong serverless story (Cloud Run). Firebase Auth is battle-tested. BigQuery for analytics at v2. Less common in Korean healthcare but well-supported.

**Compute**
- Cloud Run (fully serverless): scales to zero. 0 vCPU / 0 GB at rest.
- 2 vCPU / 4 GB RAM, 1 million requests/month: ~$50/month (after free tier).
- Cold starts: ~500-1000 ms for Python (mitigated with minimum instances = 1 at ~$25/month).

**Database**
- Cloud SQL for PostgreSQL 16: db-standard-1 (1 vCPU, 3.75 GB) = ~$52/month Seoul.
- pgvector available via AlloyDB or Cloud SQL Postgres 15+.
- HA: +$52/month. Automated backups included.

**Auth**
- Firebase Auth: free up to 10k/month phone auth, unlimited email/password.
- Does NOT integrate with Supabase RLS. Requires rebuilding auth middleware.

**Compliance**
- GCP Seoul (asia-northeast3): Korean data residency satisfied.
- ISO 27001, SOC 2 certified. Not ISMS-P.
- Less common in Korean healthcare audits than AWS or NCP.

**Monthly Cost Estimate at 10k DAU**

| Component | Cost (USD/month) |
|---|---|
| Cloud Run (min 1 instance, 2 vCPU 4 GB) | ~$50 |
| Cloud SQL (db-standard-1, 100 GB SSD) | ~$65 |
| Cloud Storage (500 GB) | ~$10 |
| Cloud CDN (500 GB) | ~$50 |
| Firebase Auth | $0 |
| Cloud Memorystore Redis (1 GB) | ~$35 |
| Misc (logging, monitoring) | ~$15 |
| **Total** | **~$225/month** |

**Pros**: Strong serverless scaling. Firebase ecosystem. BigQuery for analytics.
**Cons**: Firebase Auth conflicts with existing Supabase Auth architecture. No ISMS-P. Rebuilding auth layer costs 2-3 weeks. Less commonly used in Korean healthcare.

---

## 5. Recommendation Matrix

| Criterion | Stack A (AWS Seoul) | Stack B (Supabase + Fly.io) | Stack C (NCP) | Stack D (GCP Seoul) |
|---|---|---|---|---|
| Korean data residency | FULL (day 1) | FULL (Supabase Seoul Pro) | FULL (domestic) | FULL (Seoul region) |
| PIPA compliance | Strong | Adequate | Strongest | Adequate |
| ISMS-P certification | AWS Korea certified | No | KISA certified | No |
| Monthly cost (10k DAU) | ~$224 | ~$167 | ~$446 | ~$225 |
| Operational complexity | High (ECS + IAM) | Low (managed) | Very High (NKS) | Medium |
| Auth (Supabase-compatible) | Partial (Cognito) | Native | No native | No (Firebase) |
| pgvector support | Yes (RDS PG 15+) | Yes (built-in) | Verify at setup | Yes (AlloyDB) |
| Realtime subscriptions | No (add AppSync) | Built-in | No | Yes (Firebase) |
| Team ramp-up time | 2-3 weeks | 1-3 days | 3-4 weeks | 1-2 weeks |
| Scaling headroom (100k DAU) | Excellent | Good | Good | Excellent |
| Hospital partnership readiness | Good (AWS ISMS) | Limited | Best (KISA ISMS-P) | Limited |
| CDN quality (Korea) | Good (CloudFront) | Good (Cloudflare) | Best (CDN+) | Good |
| Vendor risk | Very Low | Low-Medium | Low (domestic) | Very Low |

---

## 6. First Choice + Fallback

### First Choice: Stack B — Supabase + Fly.io

**Rationale:**
1. Already matches `docs/ARCHITECTURE.md` exactly — zero rearchitecting cost.
2. Lowest month-1 cost (~$90 on free tiers) allows runway for user acquisition before monetization.
3. Supabase Auth + RLS eliminates ~3 weeks of auth boilerplate that AWS Cognito or NCP custom auth would require.
4. pgvector is pre-installed and optimized on Supabase — critical for hybrid semantic search (ARCHITECTURE.md §5).
5. Fly.io `icn` (Incheon) region is on the public roadmap for 2025 — when available, Korean latency will be equivalent to NCP.
6. Supabase Seoul (`ap-northeast-2`) is available on Pro tier — data residency for PIPA is satisfied.
7. Cloudflare WAF provides DDoS protection and rate limiting without additional infrastructure.

**Migration triggers** (when to switch):
- If Supabase Pro Seoul is unavailable at Korean public launch date → evaluate Stack A.
- If a national hospital (SNUH, Asan) requires ISMS-P certified vendor → add Stack C as secondary DB, or migrate fully to Stack A (AWS Korea has ISMS-P).
- If monthly egress exceeds 2 TB/month consistently → re-evaluate CloudFront (Stack A) vs Cloudflare pricing.

### Fallback: Stack A — AWS Seoul

**Trigger condition**: ISMS-P certification becomes required (government tender, national hospital API integration, or HIRA partnership).

**Transition path** (Supabase + Fly.io → AWS Seoul):
1. pg_dump from Supabase → restore to RDS Postgres in ap-northeast-2 (~4 hours downtime or use logical replication for zero-downtime).
2. Docker image (already built for Fly.io) → push to ECR → ECS Fargate task definition (Dockerfile requires no changes).
3. Replace Supabase Auth JWT with Cognito (3-5 days for auth middleware rewrite in FastAPI).
4. Replace Supabase Storage with S3 + CloudFront (1-2 days, URL pattern change only).
5. Total migration time: 2-3 sprints (2-3 weeks).

---

## 7. Security Checklist

### Transport
- [ ] TLS 1.3 enforced on all endpoints (Fly.io and Cloudflare both enforce TLS 1.2+ minimum)
- [ ] HSTS header: `Strict-Transport-Security: max-age=31536000; includeSubDomains`
- [ ] Fly.io auto-provisions Let's Encrypt TLS certificates
- [ ] Mobile app: enforce certificate pinning for `/api/v1/auth/*` endpoints (expo-ssl-pinning)

### WAF + DDoS
- [ ] Cloudflare WAF enabled on `api.guideone.app` (Fly.io is proxied through Cloudflare)
- [ ] Rate limiting rule: 60 req/min/IP for anonymous, 600 req/min for authenticated (Upstash Redis token bucket — ARCHITECTURE.md §8.2)
- [ ] Cloudflare Bot Management (free tier: JS challenge on suspicious IPs)
- [ ] Block requests missing `User-Agent` header at WAF level

### Authentication
- [ ] Supabase Auth JWT: 1-hour expiry + refresh token rotation
- [ ] Refresh token: 30-day expiry, single-use (Supabase default)
- [ ] `Authorization: Bearer {jwt}` validated on every protected route via FastAPI dependency
- [ ] RLS policies enforce user-scoped data access (bookmark_self, history_self)
- [ ] Kakao/Apple OAuth: validate state parameter to prevent CSRF

### Data Protection
- [ ] All PII columns (email, license_no, birthdate) encrypted at rest (Supabase: AES-256 at storage layer)
- [ ] PII log masking: email regex, phone regex, license number pattern (ARCHITECTURE.md §8.4)
- [ ] Sentry: PII scrubbing enabled (`send_default_pii = False`)
- [ ] User data export endpoint (`POST /api/v1/me/data-export`) within 10 business days (PIPA Article 35)
- [ ] Account deletion (`DELETE /api/v1/me`) cascades all personal tables

### Secret Management
- [ ] Doppler: all secrets injected at runtime, never baked into Docker image
- [ ] Fly.io secrets: additional runtime layer (`fly secrets set`)
- [ ] Secret rotation: Anthropic API key, OpenAI API key — quarterly rotation schedule in runbook
- [ ] GitHub Actions: no secrets in job logs; use `::add-mask::` for dynamic secrets
- [ ] `.env*` files denied in `.claude/settings.json` (already set)

### Key Rotation Schedule
- [ ] Supabase service role key: rotate every 90 days
- [ ] Anthropic + OpenAI API keys: rotate every 90 days
- [ ] Kakao skill secret: rotate every 180 days
- [ ] JWT secret (if custom): rotate every 30 days with zero-downtime key overlap

### Audit Log
- [ ] Supabase Audit Logs (Pro): DDL changes, auth events, RLS bypass attempts
- [ ] Fly.io machine logs → Logtail: all request logs with correlation IDs
- [ ] `X-Request-ID` header generated per request (FastAPI middleware) — stored in Sentry and Logtail
- [ ] Audit log retention: 90 days minimum (Logtail paid tier), export to S3/Supabase Storage for long-term

### Dependency Security
- [ ] `pip-audit` in CI pipeline on every PR (GitHub Actions step)
- [ ] Trivy image scan in CI: fail build on CRITICAL vulnerabilities
- [ ] `npm audit` for Expo mobile in CI
- [ ] Dependabot enabled on GitHub repo for Python and Node packages
- [ ] Base Docker image: pinned digest (e.g., `python:3.12.3-slim@sha256:...`), updated monthly

---

## 8. Backup Strategy

### Database
- Supabase Pro: automated daily backups, 7-day retention. Point-in-time recovery (PITR) to 10-minute granularity.
- Monthly manual pg_dump exported to Supabase Storage (separate bucket, versioned): retain 12 months.
- Restore test: quarterly — pg_restore to staging environment, verify row counts and application health.

### Object Storage (PDFs)
- Supabase Storage (Cloudflare-backed): 99.9% durability.
- Additional copy: sync to S3 ap-northeast-2 monthly via `rclone` (disaster recovery, ~$1/month at 500 GB).

### Backup Runbook (stored at `docs/runbooks/db-restore.md`)
```
1. Identify target restore time from Supabase dashboard
2. Pause Fly.io machines: fly scale count 0 --app guideone-prod
3. Trigger PITR restore from Supabase dashboard (< 10 min target)
4. Run smoke tests against restored DB: python scripts/health-check.py
5. Resume machines: fly scale count 2 --app guideone-prod
6. Notify team in Slack #incidents
```

---

## 9. Runbooks Index

These runbooks should be created at `docs/runbooks/` before production launch:

| Runbook | Trigger |
|---|---|
| `deploy-rollback.md` | Broken deploy detected by health check |
| `db-restore.md` | Data corruption or accidental deletion |
| `secret-rotation.md` | Quarterly key rotation or suspected compromise |
| `incident-response.md` | P0/P1 incident (downtime, data breach) |
| `scale-up.md` | DAU spike, Fly.io machine scaling |
| `pipa-data-request.md` | User data export/deletion request |

---

## 10. Cost Projection

| Phase | Stack B Monthly Cost | Notes |
|---|---|---|
| Month 1 (dev/staging) | ~$50-90 | Free tiers, 1 machine, Supabase free |
| Month 2-3 (beta, <1k DAU) | ~$120 | Supabase Pro, 1 Fly.io machine |
| Month 4-6 (launch, ~5k DAU) | ~$150 | 2 Fly.io machines |
| Month 7-12 (10k DAU) | ~$167 | As estimated in §2 |
| Year 2 (50k DAU) | ~$350-450 | Supabase compute upgrade, 4 Fly.io machines |
| Year 2 (100k DAU, ISMS required) | Migrate to AWS Seoul: ~$500-700/month | See fallback §6 |

LLM costs (Anthropic + OpenAI embeddings) are additional and traffic-dependent:
- text-embedding-3-large: $0.13/1M tokens. 10k daily searches * 500 tokens = $0.07/day = ~$2/month.
- Claude Haiku reranking: $0.25/1M input tokens. ~$5-15/month at 10k DAU.
- Claude Sonnet (summaries, ingest): $3/1M input tokens. Batch use only; ~$10-20/month.
- **LLM total: ~$20-40/month at 10k DAU.**

**Total estimated month-1 (all-in with LLM): ~$110-130/month.**
**Total estimated at 10k DAU (all-in with LLM): ~$190-210/month.**
