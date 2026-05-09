# Deploy 가이드

GuideOne 의 공식 배포 = **Cloudflare Pages**. (Vercel 은 사용 안 함.)

---

## 🎯 Cloudflare Pages — 정식 배포 (mobile web + Next.js landing)

### 사전 설정 (1회, 5분)

1. **Cloudflare 계정 만들기** — https://dash.cloudflare.com → Sign up
2. **Cloudflare Pages 프로젝트 생성**
   - Workers & Pages → Create application → Pages → Connect to Git
   - GitHub repo `ingo-lab/Guideone` 선택
   - Project name: `guideone`
   - Build settings:
     - Framework preset: **None**
     - Build command: `bash scripts/build-cloudflare.sh`
     - Build output directory: `dist`
     - **Deploy command 필드: 비워두기** (중요 — `wrangler deploy` 등을 넣으면 실패)
   - Environment variables:
     - `NODE_VERSION` = `20`
     - `EXPO_NO_TELEMETRY` = `1`
     - `EXPO_PUBLIC_API_URL` = backend URL (Cloud Run 배포 후 복사 — `docs/DEPLOY_CLOUD_RUN.md` 참조)
     - `EXPO_PUBLIC_DEMO_MODE` = `true`
3. **GitHub repository secrets 추가** (GitHub Actions 가 deploy 할 수 있게)
   - Repo → Settings → Secrets and variables → Actions → New repository secret
   - `CLOUDFLARE_API_TOKEN`:
     - Cloudflare 대시보드 → My Profile → API Tokens → Create Token
     - Template: "Edit Cloudflare Workers" 또는 custom (Account / Cloudflare Pages — Edit + Account / Account Settings — Read)
     - Secret value 에 token 붙여넣기
   - `CLOUDFLARE_ACCOUNT_ID`:
     - Cloudflare 대시보드 우측 패널의 Account ID 복사
     - GitHub secret 에 붙여넣기

이 3단계 완료 후 main 푸시 → 자동 빌드 + 배포.

### 자동 배포 흐름

main 브랜치에 push 시:

1. GitHub Actions [.github/workflows/deploy-cloudflare.yml](.github/workflows/deploy-cloudflare.yml) 트리거
2. `bash scripts/build-cloudflare.sh` 실행 — mobile Expo web export + Next.js landing 빌드 → `dist/` 생성
3. `wrangler pages deploy dist --project-name=guideone` 실행 — Cloudflare Pages 에 업로드
4. 배포 완료 → `https://guideone.pages.dev` 활성

### 검증

```bash
curl https://guideone.pages.dev   # 200 OK + index.html
curl https://guideone.pages.dev/_redirects   # SPA fallback rules
```

---

## 🔧 Backend → GCP Cloud Run (정식, Seoul region)

[GCP Cloud Run](https://cloud.google.com/run) Seoul region (`asia-northeast3`) — 한국 사용자 ~5ms latency, 무료 한도 (월 2M 요청 + 360K vCPU-sec) 안에서 베타 운영 가능.

배포 자동화: `.github/workflows/deploy-backend-cloud-run.yml` 가 `backend/**` 또는 `content/**` 변경 시 자동 build+deploy.

**상세 셋업 가이드** (~30분, 1회): [`docs/DEPLOY_CLOUD_RUN.md`](./DEPLOY_CLOUD_RUN.md)

요약 절차:
1. GCP 프로젝트 생성 + 결제 계정 연결 (카드 등록만)
2. gcloud CLI 설치 + `gcloud auth login`
3. API 활성화 (Cloud Run, Artifact Registry, IAM 등)
4. Artifact Registry repo 생성 (`guideone`)
5. Service Account `gh-deploy` 생성 + IAM roles 부여
6. Workload Identity Pool + Provider 생성 (long-lived JSON key X)
7. GitHub repo 의 Secrets + Variables 등록
8. main 에 빈 commit push → 첫 deploy (~5분)

**검증**:
```bash
# Cloud Run 출력 URL (예시)
curl https://guideone-api-XXXXXX-an.a.run.app/api/v1/health
# → {"status":"ok","version":"0.1.0",...}
```

**Cloudflare Pages 의 `EXPO_PUBLIC_API_URL` 갱신**:
```bash
gh variable set EXPO_PUBLIC_API_URL \
  --repo ingo-lab/Guideone \
  --body "https://guideone-api-XXXXXX-an.a.run.app/api/v1"
```

> **Phase 1 강화 예정**: Secret Manager 통합, custom domain `api.guideone.app`, CORS 좁히기, min-instances=1 (cold start 제거).

---

## ⚡ 로컬 미리보기 (개발 중)

### Mobile web (Expo)
```bash
cd mobile
npm install --legacy-peer-deps
npm run web -- --port 8081
# → http://localhost:8081
```

### Backend (FastAPI)
```bash
cd backend
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
# → http://localhost:8000/api/v1/health
```

### `mobile/.env` 설정
```
EXPO_PUBLIC_API_URL=http://localhost:8000/api/v1
EXPO_PUBLIC_DEMO_MODE=true
```

---

## ⚡ 즉석 공유 (1분, 임시) — `localtunnel`

지금 화면 같이 보면서 의견 받을 때. 계정 X, 설치 X.

```bash
# 백엔드 + tunnel
cd backend && source .venv/bin/activate
uvicorn main:app --port 8000 &
npx localtunnel --port 8000 --subdomain guideone-api-darren

# Mobile + tunnel (다른 터미널)
cd mobile
EXPO_PUBLIC_API_URL=https://guideone-api-darren.loca.lt/api/v1 \
  npx expo start --web --port 8081 &
npx localtunnel --port 8081 --subdomain guideone-darren
# → https://guideone-darren.loca.lt
```

본인 머신 끄면 죽음.

---

## ❓ 자주 막히는 곳

**Q. Cloudflare Pages 빌드 성공 → 배포 실패 (`Not logged in`)**
A. **원인**: GitHub repository secrets 의 `CLOUDFLARE_API_TOKEN` 또는 `CLOUDFLARE_ACCOUNT_ID` 가 비어있음.
**해결**: 위 §사전 설정 3단계 — repo Settings → Secrets → 두 secret 모두 추가.

**Q. Cloudflare Pages 빌드 자체가 실패 (`Cannot find module '@tailwindcss/postcss'`)**
A. NODE_ENV=production 이 npm install 의 devDependencies 를 skip 시킴. `scripts/build-cloudflare.sh` 에 `npm install --include=dev --legacy-peer-deps` 적용 (round-80 픽스).

**Q. Cloudflare Pages 빌드 hang (`-:\s` CSS 에러)**
A. NativeWind v4 + static rendering 충돌. `mobile/app.json` 에서 `output: "single"` (SPA 모드) 사용 (round-69 픽스).

**Q. Cloudflare Pages 대시보드 Deploy command 가 `npx wrangler deploy` 로 잘못 설정**
A. Pages 프로젝트는 deploy command 가 필요 없음 — 빈칸으로 두면 Pages 가 `pages_build_output_dir` 에서 자동 배포. 또는 `bash scripts/deploy-cloudflare.sh` 로 변경.

**Q. Cloud Run 배포 실패 — Docker build 또는 push 에러**
A. (1) `backend/requirements.txt` 의 버전이 Python 3.12 호환 확인.
   (2) 로컬 reproduce: `docker build -f backend/Dockerfile -t guideone-api .`
   (3) WIF 인증 실패면 `docs/DEPLOY_CLOUD_RUN.md` 의 Step 6 IAM binding 점검.

**Q. 모바일 web 이 backend 못 찾음 (Backend OFF pill)**
A. `EXPO_PUBLIC_API_URL` GH variable 이 등록됐는지 + Cloud Run 서비스가 살아 있는지 확인 (`gcloud run services describe guideone-api --region asia-northeast3`).

**Q. CORS 에러**
A. `backend/main.py` 의 `allow_origins` 에 Cloudflare Pages 도메인 (`https://guideone.pages.dev`) 포함. Phase 0 는 `["*"]` 로 열려 있음 — Phase 1 에서 좁힘.

---

## 🔧 다른 옵션 (롤백/비교용)

Frontend:
| 서비스 | 무료 | 특징 | GuideOne 사용? |
|---|---|---|---|
| **Cloudflare Pages** | 무제한 | edge fast, 한국 PoP | **✓ 정식** |
| Netlify | 100GB/월 | build minute 제한 빡빡 | X |
| GitHub Pages | 무제한 | static only | X |
| ~~Vercel~~ | ~~hobby 무제한~~ | ~~사용 안 함~~ | **X (제거됨, round 86)** |

Backend:
| 서비스 | 무료 한도 | 한국 latency | GuideOne 사용? |
|---|---|---|---|
| **GCP Cloud Run** | 2M req/월 + 360K vCPU-sec | **5ms (Seoul)** | **✓ Phase 0+** |
| Fly.io | 3 shared-cpu VM | 35ms (Tokyo) | 백업 옵션 |
| Render | 750h/월 (15분 idle sleep) | 50ms (SG) | 데모용 옵션 |
| Railway | $5 크레딧/월 | 200ms (Oregon) | latency 비추 |
| Cloudflare Workers | 100k req/일 | 5ms (edge) | Python 미지원 |

**Phase 0+ 정식 = Cloudflare Pages + GCP Cloud Run** (Seoul region, 무료 한도 내, 모두 GitHub Actions 자동 배포).
**Phase 1+ = Cloudflare Pages + Fly.io Tokyo** (한국 latency).

---

🩺 **데모 URL 도 의료 면책 footer 가 살아있는지 매 deploy 마다 확인 (F120).**
