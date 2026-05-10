# GuideOne 개발 → 배포 워크플로우

> **사용자 질문**: "github와 cloudflare 그리고 claude code 간의 관계가 애매하네 PR 넣는 것도 그렇고"
>
> **답**: 3개 시스템이 자동으로 연동됩니다. **Claude Code**가 코드 작성 + PR 생성 → **GitHub**가 hosting·머지 + CI/CD 자동화 → **Cloudflare Pages**가 최종 사용자에게 라이브 제공. 사용자는 검수만 하면 됩니다.

---

## 한 장 그림 — 워크플로우 전체

```
┌──────────────────────┐    코드 수정 + PR     ┌──────────────────┐    push to main
│  Claude Code         │ ─────────────────────> │    GitHub        │ ─────────────────>
│  (이 세션)           │ <───────────────────── │ ingo-lab/Guideone│
│                      │   결과 보고            └──────────────────┘
│                      │
│ - Read code files    │                             4-5분 자동배포
│ - Write / Edit       │                             (GitHub Actions)
│ - Test locally       │                                    │
│ - Create branch      │                                    │
│ - git commit/push    │                                    ▼
│ - gh pr create       │                        ┌──────────────────────────┐
│ - gh pr merge        │                        │ Cloudflare Pages         │
└──────────────────────┘                        │ guideone.pages.dev       │
        │                                       │ (LIVE 사용자 사이트)      │
        │                                       └──────────────────────────┘
        └──── 사용자가 보는 사이트 (hard refresh 시 즉시 갱신)
```

---

## 시스템별 역할

### 1. Claude Code (이 대화 세션)

**하는 일**:
- 사용자 보고 분석 ("회진 안 돼", "디자인 바꿔" 등)
- 코드 작성 (Edit/Write 도구)
- 로컬 테스트 실행 (npx tsc, npm test, pytest 등)
- 새 브랜치 생성, commit, push (git)
- PR 생성 및 즉시 머지 (gh CLI)
- 진행 상황 보고 (claude-progress.txt 갱신)

**안 하는 일**:
- 웹사이트 직접 hosting (GitHub + Cloudflare가 담당)
- GCP/AWS/Supabase 콘솔 클릭 (사용자가 별도 행동)
- 외부 서비스 API 직접 호출 (사용자 자격증명 대신 사용 금지)

**메모리 유지**:
- 매 세션 시작 시 `CLAUDE.md` 자동 로드 (Rule A/B/C/D/E)
- `claude-progress.txt` 최신 라운드 기록 읽기
- `HANDOFF.md` 이전 세션 상태 확인

---

### 2. GitHub (ingo-lab/Guideone)

**역할**:
- Git 이력 보존 (모든 commit, 브랜치)
- PR review surface (머지 전 시각적 검증)
- **GitHub Actions** = CI/CD 자동화 (배포 자동 실행)
- 이슈/토론 관리 (현재 미사용)

**활성 워크플로우 3개**:

| 워크플로우 | 트리거 | 역할 |
|---|---|---|
| `deploy-cloudflare.yml` | main push (모든 파일) | mobile + web Cloudflare Pages 자동배포 (4-5분) |
| `deploy-backend-cloud-run.yml` | main push (backend/ 또는 content/) | FastAPI Cloud Run 배포. GCP 미설정 시 graceful skip. |
| `eas-build.yml` | 수동 workflow_dispatch | iOS/Android 네이티브 빌드 (EAS Build). Phase 1용 |

**특이점**:
- Branch protection 없음 → 이론상 main 직접 push 가능 (비추천)
- 모든 배포는 PR → (optional 검수) → squash merge → main push → 자동배포
- 충돌 발생 시 cherry-pick 으로 새 PR 생성

---

### 3. Cloudflare Pages (guideone.pages.dev)

**호스팅하는 것**:
- `mobile` Expo web export (정적) — 앱 전체 UI (루트 `/`)
- `web` Next.js 랜딩 (정적 export) — `/landing/*` 경로
- SSL 자동, 전 세계 CDN 엣지 캐싱

**안 호스팅하는 것**:
- Backend API (Cloud Run이 담당)
- 사용자 데이터 저장 (모바일 디바이스 + Supabase가 담당)
- 동적 서버 기능

**배포 흐름**:
1. Claude Code가 main 에 push
2. GitHub Actions 자동 시작 (`deploy-cloudflare.yml`)
3. `npm install` → `expo export --platform web` + `next export` → `dist/` 폴더 생성
4. `wrangler pages deploy dist/` 실행
5. 4-5분 후 https://guideone.pages.dev 라이브 갱신
6. 사용자가 Cmd+Shift+R (hard refresh) → 즉시 변경 확인 가능

---

## 표준 라운드 절차 (매번 반복)

### Step 1 — 사용자 보고 분석

```
사용자: "회진 안 돼"
        ↓
Claude Code가 읽음 → 어느 화면?  어떤 에러? 언제부터?
        ↓
Track 선택:
  - debugger (에러 로그)
  - mobile-dev (UI/기능)
  - backend-dev (API)
  - design (UX)
```

### Step 2 — 병렬 작업 (선택사항)

Rule A 적용 시: 3-5 트랙을 동시에 진행 (예: research + design + build).

**이 시스템에서는**: 보통 Claude Code 1명이 모든 트랙 담당.

### Step 3 — 검증 (필수)

```bash
# 타입스크립트 오류 0개 필수
cd mobile && npx tsc --noEmit

# Jest 테스트 통과 필수
npm test -- --watchAll=false

# Backend 변경 시
cd backend && python -m pytest

# 최종 배포 전 로컬 시뮬레이션
cd mobile && npx expo export --platform web
```

### Step 4 — Commit + Branch + PR

```bash
# 1. 새 브랜치 생성 (닫힌 PR 재사용 금지)
git checkout -b fix/round-NNN-description

# 2. 커밋 (Conventional Commits)
git add -A
git commit -m "feat(round-NNN): 한 줄 요약"
# 또는: "fix(round-NNN): ..." / "docs(round-NNN): ..."

# 3. 푸시 + PR 생성
git push -u origin fix/round-NNN-description
gh pr create --title "Round NNN: 제목" \
  --body "무엇 / 왜 / 어떻게 검증 / 면책 영향"

# 4. 즉시 머지 (또는 사용자 review 후)
gh pr merge --squash --delete-branch=false
```

### Step 5 — Cloudflare 자동 배포

```
main push
  ↓
GitHub Actions 자동 시작 (4-5분)
  ↓
build-cloudflare.sh 실행
  ↓
wrangler deploy
  ↓
https://guideone.pages.dev 라이브 변경
```

### Step 6 — 사용자 보고

```
변경 요약 (≤200 단어):
  - 무엇 수정됐는가
  - 어디서 확인하는가 (URL)
  - hard refresh 방법 안내 (필요 시)
```

---

## PR 정책 — 3가지 핵심 규칙

### 규칙 1: 매 라운드마다 새 브랜치

**왜**: 닫혀 있거나 머지된 PR 에 추가 push 하면 GitHub이 PR을 재오픈하지 않습니다 (한 번 닫히면 끝). 따라서:

```
Round 127: feat/round-127-search → PR #20 merge
Round 128: fix/round-128-icon    → PR #21 (NEW)  ← 같은 사람이 해도 새 PR
```

**예외**: 동일 라운드 내 hot-patch 1건은 같은 branch에 추가 commit 가능.

### 규칙 2: 충돌 시 cherry-pick + 새 PR

병렬 작업 중 conflict 발생:

```bash
# 1. main 위에서 새 브랜치 생성
git checkout main && git pull
git checkout -b fix/round-NNN-resolved

# 2. cherry-pick (이전 commit 가져오기)
git cherry-pick COMMIT_HASH

# 3. conflict 해결 (merge marker 직접 편집)
# ...

# 4. 새 PR 생성
git push -u origin fix/round-NNN-resolved
gh pr create ...
```

**사례**: R137 PR #11 + PR #15 → conflict → cherry-pick → PR #16.

### 규칙 3: Squash merge 표준

```bash
gh pr merge --squash  # 모든 commit을 1개로 합침
```

**효과**: main 이력이 "Round별 1 commit" 으로 linear + readable.

**되돌리기도 쉬움** (cherry-pick, revert).

---

## 브랜치 명명 규칙

```
feat/round-NNN-feature-name      신규 기능
fix/round-NNN-bug-description    버그 수정
docs/round-NNN-doc-update        문서만

예:
  feat/round-129-persona-friction  ← 페르소나 friction 개선
  fix/round-128-cache-copy        ← 캐시 복사 버그
  docs/round-127-workflow-clarity ← 워크플로우 문서 추가
```

---

## 사용자가 직접 할 것 vs Claude Code가 할 것

| 작업 | 담당 | 타이밍 |
|---|---|---|
| 코드 변경 보고 | 사용자 | 매 라운드 |
| 코드 작성 + 테스트 | Claude Code | 즉시 |
| Cloudflare 배포 | 자동 (GitHub Actions) | main push 후 4-5분 |
| guideone.pages.dev hard refresh | 사용자 (선택) | 변경 후 |
| GCP 프로젝트 생성 | 사용자 | Phase 1 진입 (1회) |
| Cloud Run setup | Claude Code (scripts/setup-gcp.sh) | Phase 1 진입 (1회) |
| Supabase 마이그레이션 | 사용자 (SQL Editor 붙여넣기) | Phase 1 진입 (5분) |
| Apple Developer 가입 | 사용자 | Phase 1.5 ($99/년) |
| Google Play 등록 | 사용자 | Phase 1 ($25 1회) |

---

## 자주 묻는 질문 (FAQ)

### Q1: 왜 매 commit 마다 PR을 만나요?

**A**: GitHub에서 main branch protection 미설정이지만, PR은 다음을 제공합니다:
- **Workflow trigger** — GitHub Actions 자동 실행
- **Review surface** — 변경 내용 시각적 검증
- **History** — 어느 라운드의 어떤 변경인지 추적 용이

### Q2: PR 없이 직접 main push 하면 어떻게 되나요?

**A**: 기술적으로 가능하지만 비추천:
- GitHub Actions 자동 실행 안 됨 (branch protection 규칙 없으므로)
- 배포는 수동으로 해야 함
- 히스토리 추적 어려움

현재 코드베이스는 "main push → 자동배포" 전제로 설계됨.

### Q3: Cloudflare 배포가 실패하면?

**원인별 빠른 진단**:

| 증상 | 가능 원인 | 빠른 fix |
|---|---|---|
| `npm ERR!` | npm cache 경합 (R137 발견) | GitHub Actions UI → re-run |
| `TypeError: Cannot find module` | 빌드 에러 (R130 i18n import) | 코드 수정 후 다시 push |
| `wrangler: 8000111` | 한글 commit message (R110b) | 자동 우회됨 (최신 워크플로우) |
| `dist/` 폴더 비어 있음 | `expo export` 실패 | 로컬에서 `expo export --platform web` 실행해서 진단 |

**로그 확인**: https://github.com/ingo-lab/Guideone → Actions → deploy-cloudflare 최신 실행 → 실패한 step 클릭.

### Q4: 사이트 변경이 안 보여요

**원인 TOP 3**:
1. **브라우저 캐시** (가장 흔함)
   - 해결: Cmd+Shift+R (Mac) 또는 Ctrl+Shift+R (Windows) hard refresh
2. **Cloudflare edge 캐시** (매우 드물음)
   - 해결: 1-2분 기다리기
3. **배포 아직 진행 중** (5분 안에 끝남)
   - 확인: GitHub Actions UI 또는 wrangler 로그

### Q5: PR 머지하고 나서 변경을 추가로 해야 하면?

**절대 금지**:
```bash
# ❌ 이미 머지된 PR에 다시 push
git push origin fix/round-127-old-fix

# 다시 push 해도 GitHub가 PR을 재오픈 안 함
```

**정답**:
```bash
# ✅ 새 라운드 = 새 브랜치
git checkout -b fix/round-128-follow-up
# 코드 작성
git add -A && git commit -m "fix(round-128): ..."
git push -u origin fix/round-128-follow-up
gh pr create ...
```

### Q6: 어떻게 배포 상태를 실시간으로 보나요?

```
GitHub repo → Actions 탭 → deploy-cloudflare 또는 deploy-backend-cloud-run
  ↓
최신 실행 클릭 → 각 step 보기 (체크 또는 ❌)
```

**예상 시간**:
- Cloudflare: 4-5분 (build 2분 + deploy 1-2분 + health check 1분)
- Cloud Run: 5-7분 (docker build 2-3분 + push 1분 + deploy 1-2분 + health check 1분)

---

## 시스템 아키텍처 다이어그램

```
                    User (iOS/Android/Web)
                            │
                            │ Cloudflare CDN
                            │ (모든 요청 여기로)
                            ▼
                    ┌───────────────────┐
                    │ Cloudflare Pages  │
                    │ guideone.pages.dev│
                    │ (정적 배포)        │
                    │ - mobile Expo     │
                    │ - web Next.js     │
                    └─────────┬─────────┘
                              │
                    (API 요청 → Cloud Run)
                              │
                    ┌─────────▼──────────┐
                    │  Cloud Run         │
                    │  FastAPI backend   │
                    │  api/v1/*          │
                    └─────────┬──────────┘
                              │
                    ┌─────────▼──────────┐
                    │ Supabase Postgres  │
                    │ + pgvector         │
                    └────────────────────┘
```

**배포 파이프라인** (이 문서가 설명하는 부분):

```
Claude Code                GitHub               Cloudflare
   (edit)    ──push──>  (actions run)  ──deploy──>  (live)
   ↑                        │              │
   └────────────────────────┘ (auto)      (users hard refresh)
```

---

## 다음 단계별 체크리스트

### Phase 0 (현재 — 데모 모드)
- [x] 코드 작성 + PR 워크플로우 (이 문서)
- [x] Cloudflare Pages 자동배포 (활성)
- [x] GitHub Actions 3개 워크플로우 (활성)
- [ ] 사용자가 이 문서 읽음 ← 지금!

### Phase 1 진입 (사용자 인프라 셋업)
- [ ] GCP 프로젝트 + 결제 (사용자, ~15분)
- [ ] `bash scripts/setup-gcp.sh` (Claude Code, ~30분)
- [ ] Supabase 프로젝트 (사용자, 무료 tier, ~5분)
- [ ] SQL migrations 적용 (사용자, SQL Editor, ~5분)
- [ ] GitHub Secrets/Variables 등록 (사용자, ~5분)
- [ ] 첫 배포 (Claude Code, main push, ~7분)

자세한 절차: [`docs/PHASE_1_LAUNCH.md`](./PHASE_1_LAUNCH.md)

---

## 정리표

| 시스템 | 누가 운영 | 사용자 액션 |
|---|---|---|
| **Claude Code** | 자동 (이 세션) | 보고 + 검수 |
| **GitHub** | 자동 (Actions) | 거의 없음 |
| **Cloudflare Pages** | 자동 (main push) | 거의 없음 |
| **Cloud Run** | Phase 1 시 자동 | GCP 셋업 1회 |
| **Supabase** | Phase 1 시 자동 | SQL 붙여넣기 1회 |
| **EAS Build** | Phase 1.5 시 자동 | Apple/Play 가입 |

**결론**: 코드 변경의 95%는 사용자가 보고만 하면 배포까지 자동으로 진행됩니다. 인프라 셋업은 한 번에 Phase 1 진입 시 (~2시간).

---

## 참고 문서

- [`CLAUDE.md`](../CLAUDE.md) — Rule A/B/C/D/E (팀 워크플로우)
- [`CONTRIBUTING.md`](../CONTRIBUTING.md) — 더 자세한 commit / branch 규약
- [`PHASE_1_LAUNCH.md`](./PHASE_1_LAUNCH.md) — 백엔드 연결 절차
- [`ARCHITECTURE_DEPLOYMENT.md`](./ARCHITECTURE_DEPLOYMENT.md) — 모바일/웹/백엔드 분리 상세
- [`DEPLOY_CLOUD_RUN.md`](./DEPLOY_CLOUD_RUN.md) — GCP Cloud Run 셋업
- [`claude-progress.txt`](../claude-progress.txt) — 라운드별 진행 기록
