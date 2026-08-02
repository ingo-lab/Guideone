# ROADMAP V2 — K-UpToDate 전환 실행 계획

> v1 · 2026-08-02 · 상위: [PRD_K_UPTODATE.md](./PRD_K_UPTODATE.md)
> 참조 스펙: [SPEC_MCP_API.md](./SPEC_MCP_API.md) · [SPEC_EXTERNAL_SOURCES.md](./SPEC_EXTERNAL_SOURCES.md) · [DESIGN_V2.md](./DESIGN_V2.md) · [ROADMAP_GUIDELINE_SURFACING.md](./ROADMAP_GUIDELINE_SURFACING.md)
> 이 문서는 **"어떻게 코딩해 나갈 것인가"**의 단일 실행 계획이다. 라운드 번호는 착수 시점에 git log 기준으로 부여 (Rule D).

---

## 0. 전제: 지금 무엇이 진짜 병목인가

기능은 92개로 충분하다 (오히려 과잉 — R275 진단). 남은 병목은 셋뿐이다.

1. **출시 차단** — PR #149/#150 계열의 P0 하드닝 + 외부 계정(Apple·Play·Supabase). 코드보다 사용자 액션.
2. **도달** — 좋은 기능이 회진·당직 순간에 도달하지 않음 (ROADMAP_GUIDELINE_SURFACING).
3. **신뢰** — 인덱스는 있으나 "누가 책임지는 요약"이 없음 (PRD Layer 2).

V2 로드맵은 2·3을 푼다. 1은 병렬로 사용자가 진행.

## 1. 트랙 구조 (5 트랙, 파일 경계로 분리 — Rule D inter-track)

| 트랙 | 범위 | 소유 디렉터리 (충돌 방지) | 참조 스펙 |
|---|---|---|---|
| **A. 도달 (Surfacing)** | 회진 컨텍스트 추론·글랜스·집중 리더 | `mobile/src/features/shiftState/`, `mobile/src/ui/molecules/`, `mobile/app/rounds/` | ROADMAP_GUIDELINE_SURFACING |
| **B. 개방 (MCP/API)** | 서비스 레이어·공개 REST·MCP 서버 | `backend/services/`, `backend/routers/public.py`, `backend/mcp_server/` | SPEC_MCP_API |
| **C. 소스 (External)** | 어댑터·PubMed·Radiopaedia 메타·KDCA | `mobile/src/features/externalSources/`, `backend/services/external/`, `content/index/` | SPEC_EXTERNAL_SOURCES |
| **D. 디자인 (V2)** | 토큰·atoms·화면 이행 | `mobile/tailwind.config.ts`(Ops Lead 단독), `mobile/src/ui/atoms/`, 화면별 | DESIGN_V2 |
| **E. 신뢰 (Layer 2)** | Topic 카드 스키마·에디터·리뷰어 플로우 | `content/topics/`, `mobile/src/features/topics/`, `backend/services/topics_service.py` | PRD §3 Layer 2 |

**동시 실행 가능 조합**: A‖B‖C (완전 독립). D는 atoms를 건드리므로 A와 같은 라운드에 돌리지 않는다. E는 B의 서비스 레이어(M1) 완료 후 착수.

## 2. 단계별 실행 (Phase 1 → 3)

### Phase 1 — 기반 (약 12 라운드, 병렬 3트랙)

| 순서 | 라운드 | 트랙 | 산출 | 게이트 |
|---|---|---|---|---|
| 1 | A1 | A | SS01 resolver 에 회진 시간대 하위상태 (`resolveShiftState` 확장 + HM02 config) | 순수함수 테스트 ~10, SS01 회귀 0 |
| 2 | A2 | A | 과별 가이드라인 사전 랭킹 (`features/roundsGlance/specialtyRanking.ts`, LB02 로그북 가중) | dead-link 0, F250 카피 검사 |
| 3 | A3 | A | 회진 글랜스 카드 (§-anchor 칩 3–5) — 홈·rounds 진입 | 페르소나 5 검증, 스크린샷 4bp |
| 4 | D1 | D | V2 토큰 **추가** (기존 키 병존) + `tokens.css` + `scripts/check-contrast.ts` | 화면 변화 0, 대비 스크립트 green |
| 5 | D2 | D | atoms 8종 + Eyebrow/Badge/Pill V2 이행 | 스냅샷 갱신, tsc 0 |
| 6 | M1 | B | `backend/services/` 6파일 추출 (동작 불변 리팩터) | backend 139 tests 회귀 0 |
| 7 | M2 | B | 공개 REST + envelope/가드 + api_keys migration + rate limit | 계약 테스트 ~40, F250 스윕 |
| 8 | X1 | C | ExternalSourceAdapter 스켈레톤 + deepLinkOnly 전 소스 | tsc 0, 검색 회귀 0 |
| 9 | X2 | C | PubMed API 프록시 + 캐시 + 모바일 배선 | rate limit 준수, 계약 테스트 |
| 10 | B1 | A | 진단 칩 1탭 (rounds/patient, 과별 빈출 20) | PHI 0 검증, 페르소나 5 |
| 11 | D3 | D | 홈·글랜스 전면 V2 | 스크린샷 4bp × 2테마 |
| 12 | — | Ops | 통합 라운드: HANDOFF·features.json·CHANGELOG 갱신, PR 정리 | Rule D 정량 게이트 5종 |

### Phase 2 — 개방과 확장 (약 10 라운드)

| 라운드 | 트랙 | 산출 |
|---|---|---|
| M3 | B | **MCP 서버** — 8 tools, stdio → HTTP. Claude Desktop e2e 연결 검증 |
| M4 | B | 골든 계산기 동치 (서버 vs mobile, 100 케이스) |
| M5 | B | Cloud Run 라우트 + 소비자 quickstart + key 발급 |
| X3 | C | Radiopaedia 메타 인덱스 100건 + attribution (⚠️ ToS 확인 게이트 선행) |
| X4 | C | KDCA 지침 편입 (society="KDCA") |
| X5 | C | 상세·글랜스 related 레일 배선 |
| C1 | A | 가이드라인 집중 리더 (tap-anywhere §-outline) — **인터랙션 방식 사용자 결정 대기** |
| D4 | D | 리더·검색 V2 (읽기 스케일 17/1.7 도입) |
| D5–D6 | D | 잔여 화면 일괄 + 구 토큰 삭제 + 린터 룰 추가 |
| — | Ops | 통합 + 회고 |

### Phase 3 — 신뢰 (Layer 2, 리뷰어 네트워크 의존)

| 라운드 | 트랙 | 산출 | 의존 |
|---|---|---|---|
| E1 | E | Topic 카드 스키마 + `recommendationKo: never` 동형 가드 + `EvidenceBadge`/`TopicHeader` 컴포넌트 | D2 완료 |
| E2 | E | 카드 에디터 (내부용) + status draft/review/published 상태 기계 | E1 |
| E3 | E | 리뷰어 사인오프 플로우 (실명·소속·검토일 표기, 감사 로그) | E2 + **리뷰어 계약서(사용자·변호사 액션)** |
| E4 | E | 첫 10 Topic 카드 (당직 빈출 시나리오 — DR03/NS01 데이터 기반 주제 선정) | E3 + 리뷰어 확보 |
| E5 | E | 개정 파이프라인 v0 — 소스 변경 감지 → draft 생성 → 리뷰어 큐 (AI 산출물 직접 노출 0) | E4, GA01 확장 |
| E6 | E | Topic 카드 50개 도달 + 검색 통합 랭킹 | 지속 |

## 3. 코딩 규율 (모든 라운드 공통)

### 3.1 착수 전 체크
```bash
git log --oneline | grep -oE 'round-[0-9]+' | head -1   # 라운드 번호 SoT
```
- 브랜치: `feat/round-NNN-<slug>`, origin/main 에서 분기 (닫힌 PR 재사용 금지 — Rule E).
- 트랙 spawn 전 "이번 라운드가 건드릴 디렉터리" 확정. 공유 파일(`tailwind.config.ts`·`types/`·`package.json`)은 Ops Lead 단독 편집.

### 3.2 커밋 전 정량 게이트 (Rule D — 하나라도 빨간불이면 커밋 금지)
1. `npx tsc --noEmit` → 0
2. touched-suite jest (전체는 CI)
3. PHI / F250 / SaMD grep 스윕
4. dead-link HEAD 체크 (가이드라인·외부 소스 변경 시)
5. 골든 계산기 회귀 (M4 이후)
6. **신규**: `scripts/check-contrast.ts` (D1 이후 — 디자인 라운드)

### 3.3 새 코드의 형태 규칙
- **순수함수 우선**: 판정 로직(회진 시간대·랭킹·상태 전이)은 `features/*/` 아래 순수 모듈로 먼저 쓰고 테스트한 뒤 UI 배선. SS01 resolver 가 이 패턴의 레퍼런스.
- **타입으로 금지**: 권고 필드는 타입에 존재하지 않게 (F250 구조 가드). 외부 소스 메타에 `body` 필드 없음 (저작권 구조 가드). "린터로 잡는다"보다 "타입에 없다"가 강하다.
- **불변**: 스토어 업데이트는 새 객체 반환 (기존 persist migration 패턴 유지).
- **파일 크기**: 200–400줄 목표, 800 상한. 초과 시 분할.
- **i18n**: 신규 사용자 문자열은 KO/EN 동시 (현 1,259키, 갭 0 유지).

### 3.4 테스트 규율
- 신규 순수 모듈: 테스트 먼저 (TDD).
- 신규 화면: 렌더 + 상호작용 + a11y 라벨.
- 공개 API/MCP: 계약 테스트가 본체 (envelope·disclaimer·금지 필드 부재를 전 도구 파라미터라이즈).
- 회귀 방지: 라운드마다 "이전 라운드 테스트 수 ≥ 유지" 확인.

## 4. 의존성 그래프 (무엇이 무엇을 막는가)

```
사용자 액션 ──┬─ Apple/Play/Supabase ──→ Phase 1 출시 (트랙과 병렬, 코드 무관)
              ├─ Radiopaedia ToS/제휴 ──→ X3 착수 게이트
              └─ 리뷰어 계약·섭외 ──────→ E3/E4 (Phase 3 전체의 임계 경로)

M1 ──→ M2 ──→ M3 ──→ M5
        └────→ M4
        └────→ E1 (Topic 서비스가 서비스 레이어 위에)
X1 ──┬→ X2
     ├→ X3 (ToS 게이트)
     └→ X4 ──→ X5
D1 ──→ D2 ──┬→ D3 ──→ D4 ──→ D5 ──→ D6
            └→ E1
A1 ──→ A2 ──→ A3 ──→ B1 ──→ C1
```

**임계 경로**: 리뷰어 확보 → Layer 2. 코드가 아니라 사람이 병목이므로, Phase 1·2 진행과 **동시에** 섭외를 시작해야 Phase 3에서 대기하지 않는다.

## 5. 사용자 액션 목록 (코드로 풀 수 없는 것)

| # | 액션 | 막는 것 | 긴급도 |
|---|---|---|---|
| 1 | Apple Developer($99)·Play Console($25) 등록 | 네이티브 출시 전체 | 높음 (1–3일 인증) |
| 2 | Supabase 프로젝트 + API keys | F001–F003 인증, api_keys 테이블 | 높음 |
| 3 | Radiopaedia 사용 조건 확인·제휴 문의 | X3 | 중 (X1/X2 는 진행 가능) |
| 4 | 리뷰어 섭외 (분과별 1–3명) + 계약서 변호사 검토 | Phase 3 전체 | **가장 이른 시작 필요** |
| 5 | C1 집중 리더 인터랙션 방식 결정 (outline만 / 요약 링크 / TTS) | C1 라운드 | 낮 (Phase 2) |

## 6. 성공 판정 (Phase 별)

| Phase | 판정 기준 |
|---|---|
| 1 | 회진 글랜스가 zero-input 으로 뜬다 · 공개 REST 가 외부에서 호출된다 · V2 토큰이 홈에 적용됐다 · tsc 0 / 테스트 회귀 0 |
| 2 | MCP 서버에 외부 소비자 1곳 이상 연결 · 외부 소스 4종 검색 통합 · 전 화면 V2 이행 완료 |
| 3 | 사인오프 Topic 카드 10개 게시 · 리뷰어 5명 이상 · "질문→답 ≤2탭·≤5초" 계측 시작 |

## 7. 이 로드맵의 자정 장치

Rule D의 T8(전정)을 계속 적용한다: **신기능 4개 ship마다 1회 pruning 라운드**. V2는 트랙이 5개라 기능 증식 압력이 크다 — 특히 트랙 C(소스 추가)와 E(카드 추가)는 무한히 늘어날 수 있으므로, Phase 2 종료 시점에 `scripts/audit-orphan-routes.sh` 기반 전정 라운드를 **강제 삽입**한다.
