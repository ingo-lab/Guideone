# Round 110 — 5-Issue Diagnosis & Fix Report

> **Date**: 2026-05-10
> **Trigger**: Darren reported 5 production issues:
> 1. 메모 할 때 관련 섹션 찾는 거 안됨
> 2. 가이드라인 업데이트 안됨
> 3. 템플릿 적용 안됨
> 4. Cloudflare run failed 반복
> 5. Backend OFF
> 6. (질문) Cloudflare 프로젝트 2개 정상인지

---

## TL;DR

- **Issue 1, 2, 3, 4 = 같은 root cause**: Metro 가 `mobile/` 밖의 `content/` 디렉토리를 production bundle 에 포함하지 못함. Round 99 (EN02 Daily Curation) 부터 **모든 build 가 prod 에서 실패**해서 Round 99~109 의 신규 코드는 **단 한 번도 prod 에 도달 못함**. 사용자 스크린샷의 guideone.pages.dev 는 ~6시간 전 (Round 98) 의 stale build.
- **Issue 5** = 별개. Production 환경의 `EXPO_PUBLIC_API_URL` 미설정 → 빌드가 fallback `http://localhost:8000/api/v1` 로 컴파일 → 사용자 브라우저가 자기 컴퓨터의 localhost 호출 → 항상 fail.
- **Issue 6** = 시스템에 권한 없어서 단정 못 하나, 동명 프로젝트 2개라면 충돌 위험. Round 110 안정 후 orphan 정리 권장.

## Round 110 / 110b 수정 내역

### Round 110 (commit `1624b34`) — Metro watchFolders
```js
// mobile/metro.config.js
config.watchFolders = [
  ...(config.watchFolders ?? []),
  path.join(repoRoot, 'content'),  // 핵심
];
config.resolver.nodeModulesPaths = [path.resolve(__dirname, 'node_modules')];
```

**Why this fixes 1, 2, 3**:
- HO04 SymptomMatcher (`mobile/src/features/handoff/receive/symptomMatcher.ts`) 는 `content/samples/guidelines-index.json` 을 import → 가이드라인 매칭 알고리즘
- EN02 DailyGuideline (`mobile/src/features/curation/dailyGuideline.ts`) 는 같은 파일 require → 홈 화면 매일 카드
- Round 106 Templates 와 다른 화면들이 위 두 모듈에 transitive 의존
- Build 가 fail 하면 prod 에 코드 자체가 안 올라가서 → 모든 화면 stale → 사용자 입장에선 "기능 안됨"

**검증**:
- 로컬 `npx expo export --platform web` 통과 (이전 5번의 build 는 같은 명령으로 fail)
- 2008/2008 jest passing
- ESLint clean

### Round 110b (commit `23eaf5f`) — wrangler ASCII commit message
```yaml
# .github/workflows/deploy-cloudflare.yml
SHA="${GITHUB_SHA::7}"
ASCII_SUBJECT=$(git log -1 --pretty=%s | tr -cd '\11\12\15\40-\176' | head -c 100)
wrangler pages deploy dist \
  --project-name=guideone \
  --commit-dirty=true \
  --commit-hash="$GITHUB_SHA" \
  --commit-message="${SHA} ${ASCII_SUBJECT}"
```

**Why**: Round 110 의 build 통과 후 wrangler 가 deploy step 에서 에러:
> `Invalid commit message, it must be a valid UTF-8 string [code 8000111]`

Cloudflare API 가 한글 + em-dash 를 거부 (자체 parser bug — 표준 UTF-8 위반). 이전 Round 99~109 는 build 단계에서 fail 해서 이 문제가 노출되지 않았음. 우회: `--commit-message` 로 ASCII-only 합성, 원본 SHA 는 `--commit-hash` 로 별도 전달.

---

## Issue 5 (Backend OFF) — 별도 작업 필요

### 진단

```bash
$ gh variable list --repo ingo-lab/Guideone
(empty — 변수 0개)
```

`.github/workflows/deploy-cloudflare.yml` 의 build step:
```yaml
env:
  EXPO_PUBLIC_API_URL: ${{ vars.EXPO_PUBLIC_API_URL }}  # 비어 있음!
```

→ 빌드 시 `process.env.EXPO_PUBLIC_API_URL` 이 `undefined` 또는 `""`
→ `mobile/src/lib/api.ts` 의 fallback `http://localhost:8000/api/v1` 이 박힘
→ 사용자 브라우저가 자기 PC 의 localhost:8000 호출 → 100% 실패 → "Backend OFF"

또한 `mobile/.env` 의 stale `EXPO_PUBLIC_API_URL=https://spoke-canvas-replies-clone.trycloudflare.com/api/v1` 은 만료된 trycloudflare 임시 tunnel — 이미 Round 109 에서 `http://localhost:8000/api/v1` (dev default) 로 정정.

### 권장 해결 (Render 무료 티어)

`docs/DEPLOY.md` 의 §"Backend → Render" 따라:

1. https://render.com 가입 (GitHub OAuth)
2. New > Web Service → repo `ingo-lab/Guideone`
3. Settings:
   - Name: `guideone-api`
   - Root Directory: `backend`
   - Runtime: Docker (자동 감지)
   - Plan: Free
4. Create → ~3분 후 `https://guideone-api.onrender.com` 활성
5. **검증**: `curl https://guideone-api.onrender.com/api/v1/health`
6. **GitHub Actions variable 등록**:
   ```bash
   gh variable set EXPO_PUBLIC_API_URL \
     --repo ingo-lab/Guideone \
     --body "https://guideone-api.onrender.com/api/v1"
   ```
7. main 에 빈 commit 푸시 → 새 build → 새 prod bundle 에 올바른 URL 박힘

**Free tier 단점**: 15분 idle 시 sleep, 첫 호출 시 30초 wake. Demo 용으론 OK.

### 임시 우회 (작업 안 하고 싶으면)

대부분의 Phase 0 화면은 backend 없어도 동작 (가이드라인 인덱스, 점수 계산기, 템플릿, 매일 큐레이션 등). "Backend OFF" 배지만 깜빡이는 시각적 noise — 기능엔 영향 없음.

---

## Issue 6 (Cloudflare 프로젝트 2개) — 정리 권장

스크린샷 확인 못 함 (다른 세션) — 추정 시나리오:

### 시나리오 A: 동일 이름 `guideone` 2개 (불가능)
Cloudflare Pages 는 계정 내 동일 이름 금지. 이 경우 아닐 가능성 높음.

### 시나리오 B: 이름 다른데 둘 다 보임 (가능성 높음)
- `guideone` (Git ✓, GitHub Actions deploy 타깃, 2일 전 last build failed)
- `guideone-something` 또는 다른 이름 (Git X, 어딘가에서 직접 wrangler push, 6시간 전)

→ 6시간 전 deploy 가 guideone.pages.dev 를 가리키는 게 맞나? 아니면 다른 도메인? Cloudflare 대시보드 Pages 페이지에서 두 프로젝트의 **Production deployment URL** 비교해야 확정.

### 권장 정리 절차 (Round 110 안정 후)

1. Cloudflare 대시보드 → Pages → 두 프로젝트 각각 클릭 → Settings → Custom domains 확인
2. `guideone.pages.dev` 가리키는 게 어느 쪽인지 확인
3. GitHub Actions 가 deploy 하는 쪽 (`guideone`) 만 남기고 orphan 삭제
4. 만약 `guideone.pages.dev` 가 orphan 쪽을 가리키면:
   - 먼저 GitHub Actions 쪽 (`guideone`) 의 production deploy 가 성공해야 함 (Round 110b 통과 시 자동 처리)
   - 그 다음 orphan 의 custom domain 해제 → 자동으로 `guideone.pages.dev` 가 정식 프로젝트로 매핑

### 단일 source-of-truth 의 장점

- 어느 commit 이 prod 인지 명확 (GitHub commit hash 로 추적)
- Rollback 쉬움 (대시보드 prev deployment 복원)
- 환경변수 (EXPO_PUBLIC_API_URL 등) 한 곳에서만 관리
- Custom domain 재구성 race condition 없음

---

## Round 110 이후 expected 동작

Round 110b deploy 통과 시 **하루치 작업이 한꺼번에 prod 도달**:

- ✅ Round 99 EN02 — 매일 가이드라인 큐레이션 카드
- ✅ Round 104 HO04 — 핸드오프 패킷의 가이드라인 매칭
- ✅ Round 105 — 8개 약물 용량 계산기 (Cockcroft-Gault CrCl)
- ✅ Round 106 — 회진/문진/동의서/노트 4-카테고리 템플릿 라이브러리 10개
- ✅ Round 108 — 5 페르소나 모드 (실습생/인턴/레지던트/교수님/연구자) + 60+ 페르소나 라이브러리
- ✅ Round 109 — relative path 정정 (Round 110 의 watchFolders 가 진짜 fix)
- ✅ Round 110 — Metro watchFolders
- ✅ Round 110b — wrangler ASCII commit message

**Backend OFF 배지는 아직 그대로** — Render 배포 + EXPO_PUBLIC_API_URL 변수 설정 필요 (별도 작업).

---

## Lesson Learned (다음 라운드 가드)

1. **Dev/Prod parity 자동 검증**: PR 머지 전 `npx expo export --platform web` 로컬 실행 의무화. jest 통과 ≠ prod 통과.
2. **Watcher 패턴**: 새 import 가 `mobile/` 밖을 가리키면 ESLint 룰로 reject 또는 경고. 또는 별도 가드 — `eslint-plugin-import` 의 `no-restricted-paths`.
3. **Commit message 정책**: 한글 commit subject 는 우리 워크플로우 자체엔 OK 지만 외부 API (Cloudflare 등) 가 reject 할 수 있음. ASCII 우회는 workflow 단에서 처리하는 게 정석.
4. **CI 알람**: 4번 연속 deploy fail 인데 Darren 이 대시보드 보고서야 알았음 → Sentry/Slack/이메일 알림 webhook 추가 권장.

---

*by progress-keeper, drafted while Round 110b deploy 진행 중. 빌드 결과 나오면 본 문서 업데이트.*
