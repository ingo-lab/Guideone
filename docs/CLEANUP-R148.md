# Round 148 — GitHub repo + 로컬 트리 정리

> **Date**: 2026-05-11
> **Trigger**: 사용자 요청 — "지금까지 충돌 일어난 PR관리하고 github에 제대로 정리할 수 있도록 해주고 모든 파일 정리좀 부탁해"
> **Branch**: `chore/round-148-github-cleanup`

---

## 결과 요약

**Before** (R147 직후):
- Remote branches: 22개 (main + archive + 20개 stale)
- Local branches: 23개 (main + active worktree + 21개 stale)
- Orphan 디렉터리: 3개 (`.worktrees/handoff-r66-67`, `.claude/worktrees/reverent-bardeen-992e2f`, `backend-deploy/`)
- `.gitignore` 누락: `.worktrees/`, `.claude/worktrees/`, `backend-deploy/`

**After**:
- Remote branches: **2개** (`main` + `archive/pre-sprint-0`)
- Local branches: **3개** (`main` + 현재 cleanup branch + active worktree branch)
- Orphan 디렉터리: 0개
- `.gitignore`: 3개 패턴 보강

---

## 1. 닫혔지만 정리 필요했던 PR (조치: 자연 종결, GitHub action 불필요)

이 PR 들은 이미 GitHub 에서 close 됐고, 대체 PR 이 머지된 상태였음. 추가 액션 없이 commit history 가 보존됨.

| PR | 제목 | 상태 | 대체된 곳 |
|----|------|------|-----------|
| #15 | Round 136: Rule E + Tutorial + README | closed-unmerged | R137 (PR #16) 에 통합 머지 |
| #13 | Round 134+135: 가이드라인 24 분과 + Auth | closed-unmerged | PR #14 머지 |
| #11 | Round 132+133: 병원 picker + 의국 protocol | closed-unmerged | R137 (PR #16) 에 통합 |
| #8 | R116 hotfix: i18n dead import + DB layer | closed-unmerged | PR #9 (R130 hotfix) 머지 |

→ 모든 변경사항이 main 에 squash-merge 되어 보존됨. close 만 된 PR 의 commit 들은 git history 에 살아있음.

## 2. 삭제한 Remote branches (origin, 20개)

머지 완료 후 `--delete-branch` 옵션 누락으로 origin 에 잔재했던 branch 들. PR 제목이 commit subject 로 남아있어 추적 가능.

```
feat/round-116-cloud-run-fix-and-play-store    (PR #7 merged)
feat/round-132-hospital-modes                  (PR #11 closed → R137 통합)
feat/round-134-guidelines-types                (PR #12 merged)
feat/round-135-auth-specialties                (PR #13 closed → #14 머지)
feat/round-135-clean                           (PR #14 merged)
feat/round-136-rule-e-tutorial-readme          (PR #15 closed → R137 통합)
feat/round-142-emr-protocol-workflow-copy      (PR #21 merged)
feat/rounds-16-23-batch                        (early batch, 머지됨)
fix/round-130-deploy-hotfix                    (PR #9 merged)
fix/round-131-supabase-profile                 (PR #10 merged)
fix/round-137-deploy-and-merge-pending         (PR #16 merged)
fix/round-138-not-found-cache                  (PR #17 merged)
fix/round-139-rounds-routing-deep-fix          (PR #18 merged)
fix/round-140-chip-height                      (PR #19 merged)
fix/round-141-rounds-as-never-cleanup          (PR #20 merged)
fix/round-143-quick-action-dedup               (PR #22 merged)
fix/round-144-sql-migrations-idempotent        (PR #23 merged)
claude/nice-tesla-c08ead                       (agent worktree branch)
claude/reverent-bardeen-992e2f                 (agent worktree branch)
claude/sleepy-varahamihira-36a222              (agent worktree branch)
```

**삭제 명령**: `git push origin --delete <branch>` × 20.

## 3. 삭제한 Local branches (21개)

Remote 와 동일 + `claude/elastic-taussig-ec0867` (origin 에는 이미 없었음).

**삭제 명령**: `git branch -D <branch>` × 21.

## 4. 삭제한 Orphan 디렉터리 (3개)

| 경로 | 이유 |
|------|------|
| `.worktrees/handoff-r66-67/` | May 6 생성 후 미사용. `git worktree list` 에 등록 X |
| `.claude/worktrees/reverent-bardeen-992e2f/` | May 9 worktree 잔재. branch 삭제와 함께 정리 |
| `backend-deploy/` | `__pycache__/` 만 들어있던 빈 deploy scratch dir |

## 5. 보존한 항목

| 항목 | 보존 이유 |
|------|----------|
| `origin/main` | 메인 브랜치 |
| `origin/archive/pre-sprint-0` | 의도적 archive (Phase 0 이전 기록) |
| Local `main` | 메인 |
| Local `claude/strange-hugle-aaaa54` | `git worktree list` 등록된 active worktree (R146 commit 0426b04) |
| `/Users/darrenjung/Documents/0 Guideone/.claude/worktrees/strange-hugle-aaaa54/` | Active worktree 디렉터리 |

## 6. `.gitignore` 보강

3개 패턴 추가 (이전엔 누락):

```gitignore
# Round 148 — git worktree directories (from agent-driven parallel work).
# Worktree state is git-internal; tracking it in the repo causes confusion.
.worktrees/
.claude/worktrees/

# Round 148 — backend deploy scratch dir (held stray __pycache__).
# Real deploy artifacts live under backend/ via Cloud Run build context.
backend-deploy/
```

---

## 향후 자동 방지

이 cleanup 의 재발을 막기 위해 두 가지 정책 강화:

### A. `gh pr merge` 항상 `--delete-branch` 포함

`~/.claude/skills/github-workflow/SKILL.md` §5 가 이미 권장. 라운드별 명령:

```bash
gh pr merge <NN> --squash --delete-branch
```

R145 이후 라운드 (R146, R147) 는 모두 이 옵션 적용 → `git fetch --prune` 만 해도 자동 정리됨.

### B. 정기 cleanup 권장 주기

매 10 라운드 (또는 한달) 마다:

```bash
git fetch origin --prune                      # remote 추적 ref sync
git branch -vv | grep ': gone]' | awk '{print $1}' | xargs -r git branch -D  # 머지된 local branch
git worktree prune -v                         # 잔재 worktree
```

위 명령들을 `scripts/cleanup-stale-branches.sh` 로 wrapping 하면 한 줄로 실행 가능 (다음 라운드에서 추가 검토).

---

## Rollback

이 정리는 **commit-deletion 이 아닌 ref-deletion**. 모든 변경사항은 main 의 squash-merged commits 로 보존됨.

특정 round 의 sub-commit 을 복원하려면:

```bash
# main 의 squash commit hash 추출
git log --oneline | grep "round-NNN"

# branch 재생성
git checkout -b feat/round-NNN-rerun <hash>
```

또는 GitHub PR 페이지의 "Restore branch" 버튼 (closed PR 이라도 14일 이내 복원 가능).
