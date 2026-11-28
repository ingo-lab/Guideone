# 운영 가이드 — 내가 관리해야 할 서버와 데이터베이스

> v1 · 2026-08-02 · 대상 독자: **Darren(운영자 본인)**
> 기존 문서와의 차이: [INFRA_RECOMMENDATION](./INFRA_RECOMMENDATION.md)은 "무엇을 고를까", [INFRA_DECISION_RECORD](./INFRA_DECISION_RECORD.md)는 "왜 골랐나", [DEPLOY_*](./DEPLOY_CLOUD_RUN.md)는 "어떻게 세팅하나"를 다룬다.
> **이 문서는 "세팅이 끝난 뒤 내가 매일·매월 무엇을 관리하나"** 를 다룬다.

---

## 0. 먼저 잡고 가야 할 불일치 (중요)

문서와 실제 코드가 어긋나 있다. 운영 계획을 세우기 전에 이걸 먼저 정리해야 한다.

| 항목 | 문서가 말하는 것 | 저장소에 실제로 있는 것 |
|---|---|---|
| 백엔드 호스팅 | ADR-001(ACCEPTED, 2026-05-02): **Fly.io** (nrt→icn), 2x shared-cpu-2x | **Google Cloud Run** — `.github/workflows/deploy-backend-cloud-run.yml`. `fly.toml` 은 **존재하지 않음** |
| 프런트 호스팅 | ADR-001 미언급 | **Cloudflare Pages** — `deploy-cloudflare.yml`, `wrangler.toml` |
| DB | Supabase Pro (Seoul) | 동일 — 다만 백엔드는 `DATABASE_URL` 3-모드(memory/sqlite/postgres) |
| 월 비용 | ~$167 | Cloud Run 기준으로 재계산 필요 (§3) |

**권고**: ADR-001을 폐기하지 말고 **ADR-002를 새로 써서 "Fly.io → Cloud Run 변경"을 기록**한다. ADR은 역사 기록이라 덮어쓰지 않는 것이 원칙이다. 지금 상태는 "결정과 구현이 다른데 아무도 기록하지 않은" 상태이고, 6개월 뒤 본인이 헷갈릴 지점이다.

---

## 1. 결론부터 — 내가 관리할 것은 4개뿐

원칙: **직접 관리하는 서버를 만들지 않는다.** 1인 운영이므로 OS 패치·백업 스크립트·인증서 갱신을 떠안는 순간 진료와 병행이 불가능해진다. 전부 관리형(managed) 서비스로 두고, 내가 하는 일은 **콘솔에서 확인하는 것**으로 제한한다.

| # | 관리 대상 | 실체 | 내가 하는 일 | 하지 않아도 되는 일 |
|---|---|---|---|---|
| 1 | **API 서버** | Google Cloud Run (서울 `asia-northeast3`) | 배포는 git push로 자동. 월 1회 비용·에러율 확인 | OS 패치·스케일링·인증서·로드밸런서 |
| 2 | **데이터베이스** | Supabase Postgres (서울 `ap-northeast-2`) | 마이그레이션 SQL 실행, 주 1회 백업 확인 | 서버 운영·복제·pgvector 설치 |
| 3 | **프런트 배포** | Cloudflare Pages | git push 자동. 도메인 갱신만 | 서버·CDN 설정 |
| 4 | **비밀값(secrets)** | GitHub Secrets (+ 필요 시 Doppler) | 키 발급·교체 | 금고 서버 운영 |

이 4개 외에 **서버를 새로 띄우지 않는다.** Redis·검색엔진·큐를 추가하고 싶어지면 §6의 판단 기준을 먼저 통과시킨다.

---

## 2. 데이터베이스 설계 — 3단계로 나눠서 간다

현재 백엔드는 `DATABASE_URL` 값에 따라 세 모드로 동작한다([DEPLOY_DATABASE.md](./DEPLOY_DATABASE.md)). 이 구조가 좋으므로 유지한다.

| 단계 | 모드 | 언제 | 운영 부담 |
|---|---|---|---|
| 지금 | `memory` (unset) | Phase 0 데모 | 0 — 재시작 시 휘발 |
| 개발 | `sqlite:///./guideone.db` | 로컬 개발 | 0 |
| 베타~ | `postgresql://…` Supabase | Phase 1 이후 | 낮음 |

### 무엇을 DB에 넣고 무엇을 넣지 않는가 (이게 핵심)

GuideOne은 **읽기 위주 레퍼런스 앱**이다. 대부분의 데이터는 DB가 아니라 **번들·캐시**에 있어야 한다. 이 구분을 지키면 DB가 작게 유지되고, 작은 DB는 관리 부담이 거의 없다.

| 데이터 | 어디에 | 이유 |
|---|---|---|
| 가이드라인 인덱스 665, 계산기 정의, 약어·검사수치 | **앱 번들 + SQLite 캐시** | 변경이 드물고 오프라인에서 필요. DB 왕복이 낭비 |
| 사용자 계정·프로필·segment | Supabase (RLS) | 인증 필수 |
| 북마크·메모·로그북·근무 설정 | **디바이스 로컬 우선**, 계정 동기화는 나중 | Phase 1에 서버 저장을 서두를 이유 없음 |
| 환자 관련 일체(별칭 포함) | **디바이스 로컬만. 서버 저장 금지** | PIPA·PHI. 서버에 없으면 유출도 없다 |
| Topic 카드·논문 메타·요약 | Supabase | 리뷰어 워크플로 때문에 서버 필요 |
| 검색 색인 | Phase 1은 앱 내 minisearch, Phase 2에 pgvector | 조기 최적화 금지 |
| API 키·사용량 | Supabase (`api_keys`) | 공개 API용([SPEC_MCP_API](./SPEC_MCP_API.md)) |

**PHI를 서버에 두지 않는 것이 최고의 보안 설계다.** 유출 사고의 대부분은 "있어서는 안 될 데이터가 서버에 있었다"에서 시작한다.

### 백업·복구 (실제로 해야 하는 것)

- Supabase Pro는 **일 단위 자동 백업 + PITR**을 제공한다. 내가 할 일은 **분기 1회 복구 리허설**이다. 백업은 복구를 해본 적 없으면 백업이 아니다.
- 앱 번들 콘텐츠(`content/`)는 git이 곧 백업이다. 별도 조치 불필요.
- 복구 리허설 절차는 §7 체크리스트에 있다.

---

## 3. 비용 — Cloud Run 기준 재계산

ADR-001의 $167은 Fly.io 기준이라 지금 구조와 맞지 않는다. Cloud Run은 **요청 기반 과금 + 넉넉한 무료 한도**라 초기에는 훨씬 싸다.

| 서비스 | 베타(수백 명) | 성장기(10k DAU 가정) | 비고 |
|---|---|---|---|
| Cloud Run | 사실상 $0 (무료 한도 내) | 사용량 비례 | min-instances=0이면 유휴 비용 0 |
| Supabase | Free → Pro $25 | Pro $25 + compute 애드온 | Free tier는 일시 중지 정책 있음 — 베타 진입 시 Pro |
| Cloudflare Pages | $0 | $0 (Pro는 필요시) | 정적 배포 |
| Anthropic API | 사용량 | 사용량 | 상한 알림 필수 |
| 도메인 | 연 ~$15 | 연 ~$15 | |

**주의 두 가지**
1. **`min-instances=0`이면 콜드스타트**가 생긴다. 회진 중 3초를 기다리게 하면 앱을 안 쓴다. 실사용자가 생기면 `min-instances=1`로 올리고, 그 순간부터 유휴 비용이 발생한다. 비용과 체감 속도의 교환이며, **체감 속도를 택하는 것이 맞다.**
2. **LLM API 비용은 예측이 어렵다.** 예산 알림을 반드시 걸어둔다(§7).

---

## 4. 지역(리전) — 서울로 통일

- Cloud Run: `asia-northeast3` (서울)
- Supabase: `ap-northeast-2` (서울)

이유는 두 가지다. 하나는 **지연시간**(한국 사용자 기준 수십 ms 차이), 다른 하나는 **PIPA 데이터 국내 처리**다. 병원 제휴 단계에서 데이터 위치는 반드시 질문받는 항목이고, 그때 "서울입니다"라고 답할 수 있어야 한다.

---

## 5. 보안 — 1인 운영자가 실제로 지킬 수 있는 수준

과하게 잡으면 안 지키게 되므로, **지킬 수 있는 것만** 정한다.

1. **키를 코드에 넣지 않는다.** GitHub Secrets + Cloud Run 환경변수만 사용. `.env`는 절대 커밋 금지(이미 `.gitignore`에 있음).
2. **서비스 계정 권한 최소화.** 배포용 계정에 Cloud Run 배포 + Artifact Registry 쓰기만. 프로젝트 소유자 권한 부여 금지.
3. **Supabase RLS를 반드시 켠다.** 끄고 개발하다가 켜는 것을 잊는 사고가 가장 흔하다. 테이블 생성 시 RLS부터 켜는 습관.
4. **공개 API에 rate limit.** [SPEC_MCP_API](./SPEC_MCP_API.md) §3 대로.
5. **분기 1회 키 교체.** 달력에 넣어두지 않으면 안 한다.
6. **저장소는 private 유지.** 현재 private이며, 라이선스가 불확실한 콘텐츠가 저장소에 있는 한 공개 전환 금지.

---

## 6. 새 인프라를 추가하고 싶을 때의 판단 기준

기능이 늘면 "Redis 넣자", "큐 넣자"는 유혹이 온다. 다음 세 질문을 전부 통과할 때만 추가한다.

1. **지금 실제로 아픈가?** 예상되는 문제가 아니라 측정된 문제인가.
2. **관리형인가?** 내가 서버를 띄워야 한다면 답은 아니다.
3. **없애기 쉬운가?** 되돌리는 비용이 도입 비용보다 크면 아직 이르다.

셋 다 예가 아니면 추가하지 않는다. 지금 시점에 Redis는 **불필요하다** — 캐시가 필요하면 Cloud Run 인스턴스 메모리나 Cloudflare 엣지 캐시로 충분하다.

---

## 7. 운영 루틴 — 이것만 하면 된다

### 배포할 때 (자동)
`main`에 머지 → Cloudflare Pages 4~5분, Cloud Run 5~7분. 내가 할 일 없음. 실패 시 GitHub Actions에서 알림.

### 매주 (5분)
- [ ] Cloud Run 에러율·지연시간 훑어보기
- [ ] Supabase 백업이 최신인지 확인
- [ ] Anthropic API 사용량 확인

### 매월 (15분)
- [ ] 비용 3종(GCP·Supabase·Anthropic) 확인, 예산 대비 이상치 점검
- [ ] 의존성 보안 경고(Dependabot) 처리
- [ ] 보험 카드 stale 배지(90일) 점검 — 콘텐츠 신선도

### 분기 (1시간)
- [ ] **DB 복구 리허설** — 백업에서 임시 프로젝트로 복원해 앱이 뜨는지 확인
- [ ] 키 교체
- [ ] 가이드라인 라이선스 재검증([GUIDELINE_LICENSE_TIERS](./GUIDELINE_LICENSE_TIERS.md) 정책)

### 반드시 걸어둘 알림 3개
1. GCP 예산 알림 (월 상한의 50%·90%)
2. Anthropic API 사용량 알림
3. Cloud Run 5xx 급증 알림

---

## 8. 장애가 났을 때 (1인 운영자용 최소 런북)

| 증상 | 먼저 확인 | 대응 |
|---|---|---|
| 앱은 뜨는데 데이터가 안 나옴 | Cloud Run 로그 | 백엔드 문제. 직전 배포로 롤백(Cloud Run은 리비전 롤백이 즉시) |
| 전체가 안 뜸 | Cloudflare Pages 상태 | 프런트 배포 롤백 |
| 느림 | Cloud Run 콜드스타트 여부 | `min-instances` 상향 |
| DB 연결 실패 | Supabase 대시보드 | 일시 중지(Free tier)·연결 수 초과 확인 |
| 비용 급증 | 어느 서비스인지 먼저 특정 | LLM 호출 루프 의심이 1순위 |

**롤백이 항상 1순위다.** 원인 분석은 서비스를 되살린 다음에 한다.

---

## 9. 내가 직접 연결해야 할 것 (외부 계정·키)

> 단계별 클릭 절차는 [PHASE_1_LAUNCH.md](./PHASE_1_LAUNCH.md) §5단계 셋업 가이드에 이미 있다. 여기서는 **무엇을·왜·어떤 순서로** 만 정리한다. 절차를 두 곳에 두면 어긋난다.

### 지금 당장 (베타 진입에 필수) — 합계 약 45분 + $5

| 순서 | 무엇 | 왜 필요한가 | 비용 | 시간 | 없으면 |
|---|---|---|---|---|---|
| 1 | **GCP 프로젝트 + 결제 등록** | 백엔드(Cloud Run)가 뜬다 | 카드 등록만 ($0, 무료 한도 내) | 10분 | 앱이 계속 데모 모드 |
| 2 | **예산 알림 먼저 걸기** | 비용 사고 방지 | $0 | 5분 | 실수 한 번에 요금 폭탄 |
| 3 | **Supabase 프로젝트 (서울 `ap-northeast-2`)** | 계정·Topic 카드·API 키 저장 | Free → 베타 시 Pro $25 | 5분 | 로그인·동기화 불가 |
| 4 | **Supabase 마이그레이션 실행** | 테이블·RLS 생성 | $0 | 5분 | 백엔드가 테이블을 못 찾음 |
| 5 | **Anthropic API key** | AI 학습 모듈·요약 초안 | $5 선불 | 5분 | 해당 기능만 비활성 |
| 6 | **GitHub Secrets 등록** (§10) | CI/CD가 배포 가능 | $0 | 15분 | 자동 배포 실패 |

> **순서가 중요하다.** 2번(예산 알림)을 1번 직후에 하는 이유는, 알림 없이 며칠 두면 사고를 늦게 발견하기 때문이다.
> **Supabase는 반드시 서울 리전.** 나중에 옮기려면 데이터 이관이 필요하고, PIPA 설명도 곤란해진다.
> **RLS는 테이블 만들 때 같이 켠다.** "나중에 켜야지"가 가장 흔한 사고 원인이다.

### 곧 (베타 배포 시점)

| 무엇 | 비용 | 시간 | 비고 |
|---|---|---|---|
| Google Play Console | $25 (1회) | 1–2주 (본인 인증 포함) | 심사 대기가 있으니 **먼저 신청만 해두는 게 이득** |
| Apple Developer | $99/년 | 1–3일 | iOS는 Phase 1.5 — 급하지 않음 |
| 도메인 (선택) | 연 ~$15 | 10분 | 현재 `guideone.pages.dev` 로도 동작 |

### 나중에 (해당 기능을 켤 때만)

| 무엇 | 언제 필요 | 비고 |
|---|---|---|
| **NCBI E-utilities API key** | PubMed 논문 파이프라인(X2a) 착수 시 | 무료. 없어도 동작하나 rate limit이 3→10 req/s로 올라간다 ([SPEC_PUBMED_PIPELINE](./SPEC_PUBMED_PIPELINE.md) §5) |
| 카카오 개발자 앱 | 카카오 SSO·채널 봇(F002/F070) | Phase 2 |
| Sentry 또는 대체 | 에러 추적을 붙일 때 | 현재 미연동. Cloud Run 로그로 시작해도 됨 |

### 사람에게 연락하는 일 (코드로 못 푸는 것)

| 무엇 | 왜 임계 경로인가 |
|---|---|
| **전문의 리뷰어 섭외** (분과별 1–3명) | Layer 2 Topic 카드·논문 요약이 전부 여기 걸려 있다. 개발과 **동시에** 시작해야 나중에 대기하지 않는다 ([PRD_K_UPTODATE](./PRD_K_UPTODATE.md) §8) |
| **변호사 검토** | 학회 발송 메일 + 리뷰어 계약서. 발송 전 필수 ([OUTREACH_PLAN](./OUTREACH_PLAN.md) §0) |
| **학회 라이선스 요청 발송** | Tier 2 → Tier 1 승격 = 콘텐츠 전략 본체 |

### 그 다음

1. **ADR-002 작성** — Fly.io → Cloud Run 변경 기록. 문서와 현실 일치 (30분)
2. 첫 배포 후 **DB 복구 리허설 1회** — 이걸 해봐야 진짜 운영 시작

## 10. 필요한 비밀값 (실제 워크플로 기준)

`deploy-backend-cloud-run.yml`이 요구: `GCP_WIF_PROVIDER` · `GCP_DEPLOY_SA` · `DATABASE_URL` · `SUPABASE_URL` · `SUPABASE_ANON_KEY` · `SUPABASE_SERVICE_KEY` · `ANTHROPIC_API_KEY`
`deploy-cloudflare.yml`이 요구: `CLOUDFLARE_ACCOUNT_ID` · `CLOUDFLARE_API_TOKEN` · `SUPABASE_URL` · `SUPABASE_ANON_KEY`
저장소 변수(vars): `GCP_REGION`(=asia-northeast3) · `GCP_CLOUD_RUN_SERVICE` · `GCP_PROJECT_ID` · AR repo

> `SUPABASE_SERVICE_KEY`는 RLS를 우회하는 키다. 백엔드에만 두고 모바일 앱에는 절대 넣지 않는다.
