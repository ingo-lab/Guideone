# Deploy 가이드

GuideOne 을 팀에 영구 URL 로 공유하기 위한 무료 배포 절차. 외부 키 없이 가능.

---

## 🎯 Recommended: Vercel (web) + Render (backend) — 무료, 영구

### 1. Backend → Render

[Render](https://render.com) 무료 tier — 750 시간/월, 15분 idle 후 sleep, 30초 wake.

**준비물**: GitHub 계정 (Render 가 ingo-lab/Guideone 에 접근).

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

### 2. Mobile web → Vercel

[Vercel](https://vercel.com) hobby tier — 무제한 무료, edge CDN.

**절차**:
1. https://vercel.com 가입 (GitHub OAuth)
2. **New Project** → repository `ingo-lab/Guideone` 연결
3. 설정:
   - **Root Directory**: `mobile`
   - **Framework**: Other (Vercel 이 자동 감지)
   - **Build Command**: `npx expo export --platform web --output-dir dist`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install --legacy-peer-deps`
4. **Environment Variables** 추가:
   - `EXPO_PUBLIC_API_URL` = `https://guideone-api.onrender.com/api/v1`
   - `EXPO_PUBLIC_DEMO_MODE` = `true`
5. **Deploy**
6. 첫 빌드 ~2분 후 `https://guideone.vercel.app` (또는 비슷한 자동 도메인) 활성

이후 main 브랜치 push 마다 자동 재배포.

### 3. CORS 허용

Backend 배포 후 `backend/main.py` 의 CORS 허용 origin 을 좁히세요 (현재 `["*"]` — 데모는 OK 지만 출시 전엔 vercel 도메인만):

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://guideone.vercel.app",
        "https://*.vercel.app",  # preview deployments
        "http://localhost:8081",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)
```

push → Render 자동 재배포.

---

## ⚡ 즉석 공유 (1분, 임시) — `localtunnel`

지금 화면 같이 보면서 의견 받을 때. 계정 X, 설치 X.

```bash
# 한 터미널 — 백엔드
cd backend && source .venv/bin/activate
uvicorn main:app --port 8000

# 다른 터미널 — 백엔드 tunnel
npx localtunnel --port 8000 --subdomain guideone-api-darren
# → https://guideone-api-darren.loca.lt

# 또 다른 터미널 — 모바일 web (tunnel URL 환경변수)
cd mobile
EXPO_PUBLIC_API_URL=https://guideone-api-darren.loca.lt/api/v1 \
  npx expo start --web

# 또 다른 터미널 — 모바일 tunnel
npx localtunnel --port 8081 --subdomain guideone-darren
# → https://guideone-darren.loca.lt
```

team 에 `https://guideone-darren.loca.lt` 공유. 본인 머신 끄면 죽음.

> 💡 첫 방문 시 localtunnel 의 안내 페이지가 떠요. 거기 적힌 본인 IP 를 입력해야 통과 (이 부분이 friction 큼).

---

## 📱 모바일 폰 native 미리보기 — Expo Go + tunnel

팀원이 폰에 [Expo Go](https://expo.dev/go) 깔고 본인 머신과 같은 wifi 가 아니어도 됨:

```bash
cd mobile
npx expo start --tunnel
# 터미널의 QR 을 폰에서 Expo Go 로 스캔
```

`--tunnel` 은 ngrok 백엔드 사용해서 어디서든 폰으로 native 빌드 미리보기 가능.

> ⚠️ 튜너널은 dev mode — 느림. 출시 빌드는 EAS Build 로 (시험 후).

---

## 🚀 (시험 후) 정식 배포 — EAS Build + Production

App Store / Google Play 출시는 시험 후:

1. Apple Developer Program 등록 ($99/년)
2. Google Play Console 등록 ($25 1회)
3. `cd mobile && eas build --platform all` (EAS 무료 30 builds/월)
4. `eas submit` 으로 TestFlight + Play Internal Testing 자동 업로드
5. 의국·CNU 학우들 50명 베타 → 피드백 → 정식 release

자세한 절차는 시험 후 별도 [`docs/RELEASE.md`](./RELEASE.md) (TBD).

---

## 🏗 Backend 다른 옵션

| 서비스 | 무료 | 한국 region | 특징 |
|---|---|---|---|
| **Render** | 750h/월 (sleep) | Singapore | Docker 지원, 권장 |
| **Fly.io** | 3 머신 무료 | Tokyo (한국 v2) | scripts/setup.sh 의 stack 일치, scale 쉬움 |
| **Railway** | $5 trial credit | US | 빠른 deploy, trial 후 유료 |
| **Cloudflare Workers** | 100k req/일 | Edge (한국 PoP) | Python 미지원 — Hono 로 rewrite 필요 |

**Phase 0 = Render** (간단, 무료), **Phase 1+ = Fly.io Tokyo** (한국 latency).

---

## 🔧 Web 다른 옵션

| 서비스 | 무료 | 특징 |
|---|---|---|
| **Vercel** | hobby 무제한 | 권장. expo-router static export 와 궁합 |
| **Netlify** | 100GB/월 | Vercel 과 비슷, build minute 제한 더 빡빡 |
| **Cloudflare Pages** | 무제한 | edge fast, build 캐시 약함 |
| **GitHub Pages** | 무제한 | static only, custom domain 약함 |

---

## ❓ 자주 막히는 곳

**Q. Render 빌드 실패 — `pip install` 에서 에러**
A. `backend/requirements.txt` 의 버전이 Python 3.12 와 호환되는지 확인. Render 가 Python 3.13 사용할 때 가끔 호환성 깨짐.

**Q. Vercel 빌드 실패 — `npm install` peer deps 충돌**
A. `Install Command` 에 `--legacy-peer-deps` 명시 (Jest 30 vs jest-expo 55 와 같은 알려진 충돌).

**Q. 모바일 web 이 backend 못 찾음 (Backend OFF pill)**
A. `EXPO_PUBLIC_API_URL` 환경변수가 Vercel 에 설정됐는지 + Render backend 가 sleep 에서 깨났는지 확인. 첫 호출 30초 정도 wake 시간.

**Q. CORS 에러**
A. `backend/main.py` 의 `allow_origins` 에 Vercel 도메인 포함. Wild card `["*"]` 도 OK (데모) 지만 출시 직전엔 좁히기.

**Q. Cloudflare Pages 빌드 성공 → 배포 실패 (`Missing entry-point to Worker script or to assets directory`)**
A. **원인**: 대시보드의 "Deploy command" 가 `npx wrangler deploy` 로 설정됨. 이건 Workers 전용 명령어 — Pages 프로젝트엔 안 맞음. 빌드 로그에 `wrangler deploy` 가 뜨면 이 케이스.

**해결 (택 1)**:
1. **권장**: Cloudflare Pages 대시보드 → Settings → Builds & deployments → "Deploy command" 필드 **비우기**. Pages 는 build 끝나면 `pages_build_output_dir` (= `dist`) 을 자동 배포함.
2. **대안**: "Deploy command" 를 `bash scripts/deploy-cloudflare.sh` 로 교체. 이 스크립트는 `wrangler pages deploy dist --project-name=guideone` 을 실행.

**참고**: `.github/workflows/deploy-cloudflare.yml` 은 이미 올바른 명령어 (`wrangler pages deploy`) 사용 중. 대시보드 Deploy command 를 비우면 GitHub Actions 가 단일 진실의 원천(single source of truth) 이 됨.

---

🩺 **데모 URL 도 의료 면책 footer 가 살아있는지 매 deploy 마다 확인 (F120).**
