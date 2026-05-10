# GuideOne 배포 아키텍처

> **사용자 질문**: "모바일 버전과 웹 버전 나눠서 진행하는 거 맞아?"
>
> **짧은 답**:
> - **앱 본체는 모바일 (`mobile/`) 단일 코드베이스 — Expo Router 가 iOS / Android / Web 을 동시에 generate.**
> - **`web/` 폴더는 별도 — 마케팅 랜딩페이지 + 법무 정책 페이지만 Next.js 로 작성.**
>
> 즉 "모바일 vs 웹 따로 두 번 만든다"가 아니라, "앱 한 벌 + 랜딩 한 벌"의 구성이에요.

이 문서는 두 폴더의 역할 / 빌드 도구 / URL 매핑 / Phase 별 배포 매트릭스를 한 장에 정리해요.

---

## 1. 디렉터리 → 빌드 산출물 매핑

| 폴더 | 도구 | 명령 | 산출물 | 배포 위치 |
|---|---|---|---|---|
| `mobile/` (Expo + React Native) | Expo CLI | `npx expo export --platform web` | `dist/*.html` (앱 화면 전체) | `guideone.pages.dev/*` (root) |
| `mobile/` (Expo + React Native) | EAS Build | `eas build --platform ios` | `.ipa` | App Store (Phase 1+) |
| `mobile/` (Expo + React Native) | EAS Build | `eas build --platform android` | `.aab` | Google Play (Phase 1+) |
| `web/` (Next.js 16, App Router) | `next build` (static export) | `npm run build` | `web/out/*.html` | `guideone.pages.dev/landing/*` |
| `backend/` (FastAPI, Python 3.12) | Docker | `docker build` | `guideone-api:tag` | Cloud Run / Fly.io (Phase 1+) |

핵심 빌드 스크립트는 [`scripts/build-cloudflare.sh`](../scripts/build-cloudflare.sh) — 이 한 파일이 두 폴더를 합쳐서 `dist/` 를 만들어요.

```
[build-cloudflare.sh 흐름]
  step 1: cd mobile/ && npx expo export --platform web --output-dir dist/
  step 2: node mobile/scripts/patch-import-meta.js dist/
  step 3: cd web/   && npm run build  →  cp web/out/*  dist/landing/
  step 4: cp public/_redirects  dist/_redirects
          cp public/_headers    dist/_headers
```

---

## 2. URL 구조

배포 후 사용자는 단일 도메인 (`guideone.pages.dev`) 으로 접근하지만, 라우팅은 두 빌드 산출물이 path 별로 나뉘어요.

| URL | 누가 처리? | 소스 파일 |
|---|---|---|
| `https://guideone.pages.dev/` | Expo (mobile/) | `mobile/app/index.tsx` |
| `https://guideone.pages.dev/(tabs)/` | Expo (mobile/) | `mobile/app/(tabs)/index.tsx` |
| `https://guideone.pages.dev/(tabs)/profile` | Expo (mobile/) | `mobile/app/(tabs)/profile.tsx` |
| `https://guideone.pages.dev/rounds/start` | Expo (mobile/) | `mobile/app/rounds/start.tsx` |
| `https://guideone.pages.dev/scores/...` | Expo (mobile/) | `mobile/app/scores/...` |
| `https://guideone.pages.dev/landing/` | Next.js (web/) | `web/app/page.tsx` |
| `https://guideone.pages.dev/landing/privacy` | Next.js (web/) | `web/app/(legal)/privacy/page.tsx` |
| `https://guideone.pages.dev/landing/terms` | Next.js (web/) | `web/app/(legal)/terms/page.tsx` |
| `https://guideone.pages.dev/landing/disclaimer` | Next.js (web/) | `web/app/(legal)/disclaimer/page.tsx` |

라우팅 규칙은 [`public/_redirects`](../public/_redirects):

```
# landing sub-path 서빙 — Next.js 정적 export
/landing/*     /landing/:splat  200

# SPA fallback — 실제 파일이 없는 모든 경로를 index.html 로 라우팅
/*             /index.html      200
```

`/landing/*` 룰이 먼저 매칭되어 Next.js 산출물로 가고, 그 외 모든 경로는 Expo 의 SPA 라우터가 받아요.

---

## 3. 왜 둘로 나눴어요?

### 3.1 앱 = `mobile/` 한 폴더 = 단일 코드베이스 (iOS / Android / Web)

Expo + React Native 를 선택한 가장 큰 이유 — **한 번 작성하면 세 플랫폼 모두 generate** 돼요. 그래서 앱 화면 (검색·계산기·보험·메모·프로필 등) 은 전부 `mobile/app/` 안에 있고, 같은 코드가:

- iOS 빌드 시 → `.ipa` 로 패키징되어 App Store
- Android 빌드 시 → `.aab` 로 패키징되어 Play Store
- Web export 시 → 정적 HTML/JS 로 `dist/` 에 출력되어 Cloudflare Pages

세 가지 산출물로 동시에 변환돼요. 화면 코드를 두 번 작성하지 않아요.

### 3.2 랜딩 = `web/` 별도 = Next.js

랜딩페이지 (마케팅 + 베타 대기자 폼 + 법무 정책) 는 앱과 요구사항이 달라요:

- **SEO 가 중요해요** — 구글에서 "임상 가이드라인 앱" 으로 검색 시 노출되어야 해요. Next.js 의 RSC + 정적 export 가 first paint 빠르고 SEO 친화적이에요.
- **앱 번들 빠질 수 있어요** — 사용자가 랜딩만 보고 떠나도 앱 JS 번들 다운로드 X.
- **법무 페이지 (privacy / terms / disclaimer) 는 사람이 읽기 좋은 형태** 가 중요. Next.js 의 typography 플러그인 + (legal) route group 으로 깔끔하게 분리.
- **앱 내부에서도 같은 URL 로 deep link 가능** — 모바일 앱에서 "이용약관" 누르면 `https://guideone.pages.dev/landing/terms` 열림.

### 3.3 백엔드 = `backend/` 별도 = FastAPI

API 서버는 Python (FastAPI). 검색 / 임베딩 / DB 쿼리 / Claude 호출 등을 담당해요. Phase 0 에서는 mock + 로컬 SQLite, Phase 1 에서 Supabase + Cloud Run 으로 본격 운영.

---

## 4. 누가 무엇에 영향받는지

신규 작업 시 어느 폴더를 수정해야 하는지 빠르게 결정할 때 보세요.

| 작업 | `mobile/` | `web/` | `backend/` |
|---|---|---|---|
| 디자인 토큰 (color / type) 변경 | O | O (현재 토큰 중복 — 추후 정리 필요) | X |
| 새 라우트 추가 (예: `/reports`) | O (Web 자동 generate) | X | API 추가 시 O |
| 랜딩 카피 / 베타 대기자 폼 수정 | X | O | API route 시 O |
| 임상 데이터 / 가이드라인 카드 추가 | O | X | O (DB 시드) |
| 새 점수 계산기 | O (UI + 로컬 검증) | X | O (서버 검증) |
| 정책 (privacy / terms / disclaimer) 수정 | 앱 내 deep link 만 | O (본문) | X |
| 면책 (DisclaimerFooter) 수정 | O | O (배너) | X |
| EMR 보험 카드 데이터 수정 | O (UI) | X | O (HIRA 연동) |
| 모바일 네이티브 기능 (push, secure-store) | O | X | X |

---

## 5. Phase 별 배포 매트릭스

각 Phase 에서 무엇이 어디에 배포되는지.

| Phase | mobile Web | mobile iOS | mobile Android | web Landing | backend |
|---|---|---|---|---|---|
| **0 (현재 — 데모)** | O `guideone.pages.dev/` | X (개발자만) | X (개발자만) | O `/landing/` | X (Cloud Run gracefully skip) |
| **1 (클로즈드 베타)** | O | EAS internal channel | EAS internal channel | O | O Cloud Run / Fly.io |
| **1.5 (오픈 베타)** | O | TestFlight | Play Internal Testing | O | O |
| **2 (정식 출시)** | O | App Store | Play Production | O | O Phase 2 (Supabase Seoul) |

---

## 6. 실수하기 쉬운 패턴

### 6.1 "web/ 폴더에 앱 화면을 만든다"
NO. 앱 화면은 `mobile/app/` 에. `web/` 는 랜딩 + 법무 페이지 전용.

### 6.2 "mobile/ 와 web/ 가 디자인 시스템을 따로 갖는다"
지금은 사실상 **각자 inline 으로 갖고 있어요** (현재 상태):
- `mobile/tokens.css` 에 `--color-brand-*` 등 정의
- `web/app/globals.css` 의 `@theme {}` 블록에 같은 값을 별도 정의
- 둘 다 `docs/design-system/colors_and_type.css` 가 source-of-truth 라고 주석으로 명시는 하지만, 자동 import 는 X

향후 정리 — 둘 다 `docs/design-system/colors_and_type.css` 를 직접 import 하거나 build-time 으로 동기화해야 drift 안 생김.

### 6.3 "expo-router 라우트가 /landing 충돌하지 않나?"
NO. `_redirects` 가 `/landing/*` 를 먼저 catch 해서 Next.js 산출물로 보내요. 그 외 모든 경로는 expo-router 의 SPA fallback 으로.

### 6.4 "왜 mobile/ 한 폴더에 native + web 같이 있어?"
Expo 의 디자인 결정. 단일 코드베이스로 셋 다 generate. NativeWind 가 React Native style ↔ web CSS 자동 변환. `app.json` 의 `web.output: "static"` 이 SSG 모드 활성화.

### 6.5 "내 정보 탭은 모바일 앱에만 있는 거지?"
NO. `mobile/app/(tabs)/profile.tsx` 한 파일이 iOS / Android / Web 에서 모두 같은 화면으로 렌더돼요. 웹 브라우저에서 `https://guideone.pages.dev/(tabs)/profile` 로 직접 접근 가능.

---

## 7. 결론 (사용자 질문 정리)

| 질문 | 답 |
|---|---|
| "모바일 / 웹 나눠서 진행해?" | **빌드 도구는 분리** (Expo vs Next.js), **그러나 앱 자체는 통합** — Expo 가 mobile/ 한 폴더에서 iOS/Android/Web 모두 generate |
| "내 정보 탭은 모바일에만?" | NO — `mobile/app/(tabs)/profile.tsx` 가 모든 플랫폼에서 동일 |
| "랜딩페이지는?" | `web/` 별도 폴더, `/landing/` path 에서만 노출 |
| "두 코드베이스 동기화 필요?" | 거의 없음 — 디자인 토큰만 (현재는 사실상 중복, 추후 단일화 예정) |
| "테스트는?" | `mobile/__tests__/` 에 jest. `web/` 는 정적 페이지뿐이라 별도 테스트 없음 |

---

## 8. 참고 파일

- [`scripts/build-cloudflare.sh`](../scripts/build-cloudflare.sh) — 두 빌드를 합치는 스크립트
- [`public/_redirects`](../public/_redirects) — Cloudflare Pages 라우팅 규칙
- [`wrangler.toml`](../wrangler.toml) — Cloudflare Pages 프로젝트 설정
- [`mobile/app.json`](../mobile/app.json) — Expo 설정 (`web.output: "static"`)
- [`web/next.config.ts`](../web/next.config.ts) — Next.js 정적 export 설정 (`output: "export"`)
- [`docs/ARCHITECTURE.md`](./ARCHITECTURE.md) — 전체 시스템 아키텍처 (앱 + 백엔드 + DB)
