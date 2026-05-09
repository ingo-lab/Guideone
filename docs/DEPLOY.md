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
     - `EXPO_PUBLIC_API_URL` = backend URL (Render/Fly 등에 배포 후 복사)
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

## 🔧 Backend → Render (무료, 1회 설정)

[Render](https://render.com) 무료 tier — 750 시간/월, 15분 idle 후 sleep, 30초 wake.

**절차**:
1. https://render.com 가입 (GitHub OAuth)
2. **New > Web Service** → repository `ingo-lab/Guideone` 연결
3. 설정:
   - **Name**: `guideone-api`
   - **Region**: Singapore (한국 가까움) 또는 Seoul (Pro 만)
   - **Root Directory**: `backend`
   - **Runtime**: Docker (자동 감지)
   - **Plan**: Free
4. **Create Web Service**
5. 첫 빌드 ~3분 후 `https://guideone-api.onrender.com` 활성

**검증**:
```bash
curl https://guideone-api.onrender.com/api/v1/health
# → {"status":"ok","version":"0.1.0",...}
```

**Cloudflare Pages 의 `EXPO_PUBLIC_API_URL` 환경변수 갱신**:
- `https://guideone-api.onrender.com/api/v1`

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

**Q. Render 빌드 실패 — `pip install` 에서 에러**
A. `backend/requirements.txt` 의 버전이 Python 3.12 와 호환되는지 확인.

**Q. 모바일 web 이 backend 못 찾음 (Backend OFF pill)**
A. `EXPO_PUBLIC_API_URL` 환경변수가 Cloudflare Pages 에 설정됐는지 + Render backend 가 sleep 에서 깨났는지 확인.

**Q. CORS 에러**
A. `backend/main.py` 의 `allow_origins` 에 Cloudflare Pages 도메인 (`https://guideone.pages.dev`) 포함.

---

## 🔧 다른 옵션 (롤백/비교용)

| 서비스 | 무료 | 특징 | GuideOne 사용? |
|---|---|---|---|
| **Cloudflare Pages** | 무제한 | edge fast, 한국 PoP | **✓ 정식** |
| Netlify | 100GB/월 | build minute 제한 빡빡 | X |
| GitHub Pages | 무제한 | static only | X |
| ~~Vercel~~ | ~~hobby 무제한~~ | ~~사용 안 함~~ | **X (제거됨)** |

Backend:
| 서비스 | 무료 | 특징 |
|---|---|---|
| **Render** | 750h/월 | **✓ Phase 0** |
| Fly.io | 3 VM 무료 | Tokyo 가까움 — Phase 1+ |
| Railway | $5 trial | 빠른 deploy, 유료 |
| Cloudflare Workers | 100k req/일 | Python 미지원 — Hono 로 rewrite 필요 |

**Phase 0 = Cloudflare Pages + Render** (간단, 무료).
**Phase 1+ = Cloudflare Pages + Fly.io Tokyo** (한국 latency).

---

🩺 **데모 URL 도 의료 면책 footer 가 살아있는지 매 deploy 마다 확인 (F120).**
