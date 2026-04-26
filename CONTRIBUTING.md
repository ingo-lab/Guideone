# Contributing to GuideOne

팀 프로젝트로 함께 작업하시는 분들을 위한 가이드. Phase 0 (데모) 단계에서는 ★ 의학 검수가 필요한 콘텐츠 변경에 특히 주의.

---

## 🌳 브랜치 정책

- `main` 은 보호. 직접 push 금지 (PR 만 머지 가능).
- 작업은 feature 브랜치에서:
  - `feat/F010-search-korean` (features.json 의 F-ID + 한 줄 설명)
  - `fix/card-detail-back-button`
  - `chore/update-deps`
  - `docs/architecture-revision`
  - `content/stemi-card-review` (의학 콘텐츠 검수)

---

## ✍️ Commit message — Conventional Commits

```
<type>(<scope>): <subject>

<body>
```

**Type**:
- `feat` — 새 기능
- `fix` — 버그 수정
- `chore` — 의존성·설정·잡일
- `docs` — 문서 only
- `refactor` — 동작 변경 없는 구조 개선
- `test` — 테스트 추가/수정
- `style` — 포맷·세미콜론 (코드 동작 X)
- `content` — 가이드라인·보험 카드·점수 검수 결과 반영

**Scope** (옵션): `mobile`, `backend`, `content`, `design`, `infra`, `auth` 등.

**예시**:
```
feat(mobile): add Wells DVT calculator

9-item criteria, weighted sum, 3-tier interpretation.
Generic ScoreDef pattern — qSOFA / CURB-65 reuse same UI.

★ pending Darren medical review.
```

---

## 🔍 Pull Request 템플릿

PR 본문에 다음 항목 포함:

```markdown
## 무엇

(이 PR 이 무엇을 바꾸는지 1-2 줄)

## 왜

(왜 이게 필요한지)

## 어떻게 검증

- [ ] `cd mobile && npm test` 12 tests green
- [ ] `cd mobile && npx expo export --platform web` 번들 통과
- [ ] iOS Simulator 또는 Expo Go 에서 직접 확인
- [ ] (해당시) `curl localhost:8000/api/v1/...` backend 응답 확인

## 면책 영향

- [ ] F120 (모든 카드 면책 footer) 영향 없음
- [ ] F121 (Privacy/Terms 접근) 영향 없음
- [ ] (해당시) 의학 콘텐츠 변경 시 reviewer 사인오프 첨부

## Screenshot / GIF

(UI 변경 시 첨부)
```

---

## 🛠 Code style

- **TypeScript**: strict 모드. `any` 회피, 타입 추론 사용.
- **Prettier**: `npm run lint` 통과해야 함.
- **NativeWind className 만 사용**. `StyleSheet.create` 회피 (기존 Expo 템플릿 코드만 예외).
- **컴포넌트 위치**:
  - 한 화면에서만 쓰면 → `app/<screen>.tsx` 안에 inline
  - 2+ 화면 공유 → `src/ui/atoms|molecules|organisms/`
- **상태 관리**:
  - 서버 데이터 → TanStack Query
  - 영속 UI 상태 (lang/theme/auth) → Zustand + persist
  - 화면 일회성 상태 → `useState`
- **네비게이션**: `<Link asChild>` (web 친화) 우선, `useRouter()` hook 은 imperative 필요할 때만.

---

## 🏥 의학 콘텐츠 검수 정책

`content/samples/*.json` · `src/features/score/*.ts` · `src/features/search/synonyms.ts` 의 모든 의학적 사실은 **draft** 상태로 시작하며 commit message · 파일 상단 코멘트에 ★ 표시.

검수 절차:
1. content 변경 PR → reviewer (Darren · 또는 CNU 심장내과 / 호흡기 / 등 전공별) 할당
2. reviewer 가 **임상 가이드라인 원문** 또는 **HIRA 고시 원문** 과 대조
3. 사인오프 시 commit body 에 `Reviewed-by: <name>, <affiliation>, <YYYY-MM-DD>` 추가
4. ★ 마크 해제

**원칙** — F120/F121 면책 footer 는 어떤 build 에서도 깨지면 안 됨. CI gate (시험 후 GitHub Actions) 로 자동 검증.

---

## ✅ 작업 검증 체크리스트

PR 머지 전 본인 확인:

- [ ] 새 화면 추가 시 `<DisclaimerFooter />` 또는 sticky disclaimer 존재 확인 (F120)
- [ ] 새 라우트 추가 시 `app/_layout.tsx` 의 `Stack.Screen` 등록
- [ ] 의학 사실 변경 시 commit body 에 출처 (논문 / 가이드라인 / 고시번호) 명시
- [ ] 환자 식별 정보를 코드 / fixture / test / 화면에 절대 입력하지 않음
- [ ] `npm test` 통과
- [ ] `npx expo export --platform web` 번들 성공

---

## 🎯 좋은 첫 task (의대생 친화)

1. **Synonym dict 확장** — `src/features/search/synonyms.ts` 에 본인 분야 한국어↔영어 의학 용어 cluster 추가 (작은 PR, 큰 가치)
2. **Score 정의 추가** — `src/features/score/<name>.ts` 새 파일 + registry 등록. UI 코드 0줄 (generic UI 자동).
3. **Card type 추가** — `content/samples/` 에 새 가이드라인 JSON 추가 (필요 시 schema 확장)
4. **DESIGN.md 의 wireframe 보고 빈 화면 살리기** — `app/(tabs)/learn.tsx` (학생 학습 모드) 등

큰 변경 (database schema · auth flow · 새 backend service) 은 issue 먼저 열어 논의 후 진행.

---

## 📞 도움 요청

- 코드 막힐 때 → GitHub Issue + `question` 라벨
- 디자인 결정 → Slack #guideone-design (시험 후 채널 개설)
- 의학 사실 → reviewer 직접 멘션
- 보안·프라이버시 → privacy@guideone.app (PIPA 책임자)

---

🩺 **모든 진료 판단은 의료진의 책임. 코드는 학습·참고용 도구.**
