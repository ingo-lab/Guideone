# 임상의 커뮤니티 · 원내 지침 적용 메모 · 선택 공유 — Feature Plan

> **Product thesis (한 줄)**: 학회 지침의 **본문은 건드리지 않고**, 지침의 *한 지점*에 인증 임상의의 **동료 토론 · 환자 맥락 단서 · 증례회의 케이스 · 원내 적용 메모**를 붙이고, 그것을 필요한 사람에게만 선택적으로 전달한다.

> **상태**: v1 · 2026-08-12 · product-manager 트랙
> **선행 리서치**: [`docs/research/2026-08-12-community-hospital-gap.md`](../research/2026-08-12-community-hospital-gap.md)
> **설계 대응 문서**: [`docs/ARCHITECTURE_COMMUNITY_HOSPITAL.md`](../ARCHITECTURE_COMMUNITY_HOSPITAL.md) — 본 문서는 *무엇을·왜*, 그 문서는 *어떻게*. 데이터 모델·RLS·API 는 그 문서를 SoT 로 한다.
> **가드 (필독)**: [`docs/LEGAL.md`](../LEGAL.md) §1 저작권 · §2 의료기기 · §3 면책 · §4 PIPA
> **본 문서는 `features.json` 을 수정하지 않는다.** 말미 `features_json_draft` 는 acceptance 확장 초안이며, 기존 acceptance 를 약화·삭제하지 않는 **superset** 이다 (CLAUDE.md 작업원칙 2).

---

## Problem (user jobs)

지침은 "무엇이 표준인가"를 알려준다. 현장의 다음 질문은 그 위 층에 있고, 지금 GuideOne 은 1층(메타데이터 + deep link)에서 멈춘다.

| # | Job (사용자 언어) | 현재 대체 수단 | 앱의 공백 |
|---|---|---|---|
| J1 | "이 항목이 우리 환자군엔 잘 안 맞는 것 같은데, 다른 병원 선생님들은 어떻게 보나?" | 학회 채팅방, 카톡, 술자리 | 지침의 **특정 지점**에 붙은 동료 의견이 없음 |
| J2 | "이 권고가 고령·투석·저체중에도 그대로인가? 예외 맥락을 누가 정리해줬으면" | 개인 노트, 선배 구두 전달 | 환자 맥락 단서를 **구조적으로** 남길 곳이 없음 (자유 게시글은 검색·필터 불가) |
| J3 | "의국회의 케이스를 미리 공유하고, 발표 전에 피드백 받고 싶다" | PPT + 카톡 | CP01 발표 템플릿은 있으나 **피드백 루프**가 없음 |
| J4 | "우리 병원은 D2B 목표·1차 항생제가 학회와 다르다. 인턴이 매번 새벽에 전화한다" | 의국 카톡 공지, 인트라넷 PDF, 벽에 붙은 A4 | 원내 규칙이 지침 지점과 연결되지 않은 free-form 문서로만 존재 (`hospitalProtocols`) |
| J5 | "이 메모는 우리 과 3년차 이상, 그리고 옆 병원 그 교수님한테만 보이고 싶다" | 카톡 개인 전송, 이메일 첨부 | 가시성이 `hospital / department / draft` 3단계뿐 — 사람·그룹 지정 불가 |
| J6 | "이게 학회 공식인지, 우리 병원 관행인지, 누군가의 개인 의견인지 즉시 구분하고 싶다" | 없음 (구두 확인) | 출처 층위 배지 부재 = **최대 법적·안전 리스크** |

**핵심 인사이트**: J1–J3(커뮤니티)과 J4–J5(원내)는 UI 상 다른 기능처럼 보이지만 **같은 앵커(지침 지점)** 위에 쌓이는 서로 다른 신뢰 층위다. 그래서 앵커(`GuidelinePointRef`)를 공유 substrate 로 먼저 세우고 그 위에 층을 올린다.

---

## Goals / Non-goals

### Goals

- **G1** 학회 지침의 특정 지점(`guidelineId` + `pointKey`)에 인증 임상의의 토론을 앵커링한다. 본문 저장 0 byte 유지.
- **G2** 환자 맥락 단서를 자유 서술이 아닌 **구조화 필드**(맥락 축 + 관찰 + 확신도 + 근거 링크)로 수집해, 읽는 사람이 5초 안에 "나에게 해당되는가"를 판단하게 한다.
- **G3** 증례회의 케이스를 alias-only · CP01 템플릿 재사용으로 게시하고, 토론 종료 후 **정리 요약** 산출물을 남긴다.
- **G4** 원내 적용 메모를 지침 지점에 **주석**으로 붙인다. 학회 카드·deep link 는 어떤 경로로도 변형·대체·강등되지 않는다.
- **G5** 원내 메모를 사람·서클·분과 단위로 **선택 공유**하고, 만료·취소·열람 감사(audit)를 제공한다.
- **G6** 세 층위(학회 지침 / 원내 메모 / 개인 의견)를 시각·문구·정보구조에서 **혼동 불가능**하게 분리한다.
- **G7** 모든 UGC 표면에서 F250(액션 동사) · PHI · 저작권(본문 붙여넣기) 가드를 **작성 시점에 차단**한다 (사후 삭제 아님).

### Non-goals (명시적 제외)

- **NG1** 학회 지침 본문의 저장·재배포·요약 리라이트. 인용은 15어절 미만 + 출처 표기 시에만.
- **NG2** 앱이 스스로 만드는 임상 권고·의사결정 지원. 층위 간 불일치는 **표시만 하고 중재하지 않는다** (ARCHITECTURE 규칙 C-2).
- **NG3** 실시간 채팅 / DM / 메신저. 대화는 카카오, GuideOne 은 콘텐츠 (HOSPITAL_MODES 결정 유지).
- **NG4** 일반 익명 분과 게시판 신규 구축 (F-AU-17). 기존 `anonymous` 카테고리로 충분 — 재-spec 하지 않음.
- **NG5** 자연어 환자 케이스 입력 → 진단·감별 제시 (SaMD 회피, CLAUDE.md 작업원칙 6).
- **NG6** 병원 인트라넷 PDF 미러링·동기화. 원내 메모는 작성자 자작 prose 만.
- **NG7** 이미 shipped 된 것의 재정의: community 카테고리 6종, `hospitalProtocols` store(hospital|department|draft), HM01 티어, tip→community 브릿지. 본 계획은 그 위에 **가산**된다 (ARCHITECTURE §8 compat: 기존 store·라우트·테스트 무변경).
- **NG8** 병원 간 공개 갤러리 / 크로스-테넌트 공유 (HP09, P2). `AdaptationVisibility` 에 `public` 값은 존재하지 않는다.
- **NG9** 케이스 이미지의 burned-in text OCR 검사 (v1은 EXIF strip + 수동 익명화 체크리스트 + 신고 기반 takedown — OQ 6 결정 대기).
- **NG10** Phase 1 네트워크 동기화·분과 필터 인프라는 **feature ID 를 받지 않는다**. ARCHITECTURE §4.4/§5.2 의 백엔드 작업(BE 계열)으로 처리하고, 각 CM 기능의 acceptance 안에서만 검증한다.

---

## Personas (prime users)

`content/personas/library.json` (248명) 중 본 팩의 1차 사용자 5 + 관찰 2. (Rule B 정식 5인 검증은 [`docs/persona-verification.md`](../persona-verification.md) 배치로 별도 기록.)

| # | Persona | code | 왜 1차 사용자인가 | 그가 여는 화면 |
|---|---|---|---|---|
| P1 | 내과 R3 (심장) | `r3-im-001` | 지침과 원내 관행의 차이를 **매일 조율**하고 후배에게 설명해야 함 → 메모 작성 동기 최상 | HP05 작성 · CM01 읽기 |
| P2 | 내과 R2 | `r2-im-001` | R1 멘토 + 분과 심화. "우리 병원은 다르다"를 가장 자주 찾는 층 | CM03 읽기 · CM04 준비 |
| P3 | 응급실 인턴 | `intern-001` | 새벽에 **원내 규칙을 몰라 전화하는** 최대 피해자. 순수 읽기 수요 | HP05 열람 · HP08 배너 |
| P4 | 내과 교수님 (심장) | `att-im-001` | 검수 권한 · 컨퍼런스 좌장 · 신뢰 앵커. 그가 안 쓰면 신뢰 층이 안 생김 | HP07 검수 · CM04 코멘트 · HP06 공유 |
| P5 | 가정의학과 개원의 | `priv-fm-001` | 병원 소속이 없어 원내 층이 없음 → **커뮤니티 층의 순수 수요자**. 3차 관행이 1차에 안 맞는 경험의 원천 | CM01 / CM03 |
| (관찰) | 본과 3학년 | `stu-001` | 읽기 전용. 학생이 원내 메모를 학회 권고로 오독하는 것이 최대 안전 리스크 | 배지·카피 사용자 테스트 대상 |
| (관찰) | 임상연구자 | `researcher-001` | CM06 리액션 집계의 2차 소비자 (지침-현장 괴리 신호) | — |

---

## Feature inventory

> **ID 매핑 결정 (최종 · 본 문서가 SoT)**
> 리서치 문서와 ARCHITECTURE §9 는 CM03=케이스 · CM04=네트워크 동기화 · CM05=리액션 으로 잠정 표기했다. 제품 관점에서 **모든 ID 는 사용자에게 보이는 능력이어야 하고, 모더레이션은 자체 ID 를 가져야 하며, 환자 맥락 단서는 사용자가 요청한 3대 기둥 중 하나**이므로 아래 매핑을 최종으로 확정한다. `features.json` 의 현재 CM01–CM06 / HP05–HP08 배치와 일치한다.
> **후속 조치**: ARCHITECTURE §9 ID map + `features.json` acceptance superset 반영 완료 (round-276 follow-up). §1–§8 데이터 모델·RLS·API 내용은 변경 없음.

| ID | 이름 (user-facing 라벨) | phase | priority | depends_on | 한 줄 |
|---|---|---|---|---|---|
| **CM01** | 지침 포인트 토론 (`이 항목 동료 토론`) | P0 | P0 | HM01, CM02, CM05, GL02, 포인트 맵 큐레이션 | 지침 지점(`guidelineId`+`pointKey`)에 앵커된 동료 토론 스레드, 본문 저장 0 byte |
| **CM02** | 인증 작성 게이트 + 신원 배지 (`인증 의사 · 순환기 R3`) | P0 | P0 | HM01 (+F-AU-16) | `kind` 별 read/write 티어 매트릭스 + PII 없는 검증 가능 핸들 |
| **CM03** | 환자 맥락 단서 (`이런 환자에서는`) | P0 | P0 | CM01, CM02 | `caveat` 스레드를 구조화(맥락 축 chips + 확신도 + 근거 링크)하고 축으로 필터 |
| **CM04** | 증례회의 케이스 발표 (`사례 발표 · 의견 요청`) | P0 | P0 | CM02, CM05, CP01, HM04 | alias-only 구조화 케이스 + EXIF strip + 논점별 앵커 + 마감 후 `정리 요약` |
| **CM05** | 신고 · 숨김 · 임상 이의 처리 | P0 | P0 | CM02 | UGC 안전망. **네트워크 쓰기와 동시 출시 필수** (Phase 0 에서는 로컬 신고 큐라도) |
| **CM06** | 임상 리액션 시그널 롤업 (`도움됨 · 의문 · 최신화 필요`) | P1 | P1 | CM01, CM03, CM05 | 좋아요 아님. 3종 고정 리액션 집계 + 포인트 배지 (앱 해석 문구 생성 X) |
| **HP05** | 원내 적용 메모 (`원내 적용 메모 · 학회 지침 아님`) | P0 | P0 | HM01, HM04, CM01 앵커, hospitalProtocols compat | 지침 지점에 붙는 원내 주석. 학회 카드 불변, `divergence` 표기 |
| **HP06** | 선택 공유 (`받는 사람 지정`) | P0 | P0 | HP05, HM01, HM04 | user/circle/dept grant + 역할(viewer/editor/admin) + 만료 + 취소 + 감사 |
| **HP07** | 의국 champion 검수 + 신선도 | P1 | P1 | HP05, HM04 | 검수 서명 + revision diff + 90일 amber / 180일 red 배지 |
| **HP08** | 층위 충돌 표시 (`학회 우선` 배너) | P1 | P0 | HP05, HP07, GL02 | `divergence` 별 배너 세트 + 정보 위계 고정 + 개정 감지 재검수 플래그 |

**출시 묶음**: CM01·CM02·CM03·CM04·CM05·HP05·HP06 은 **한 덩어리로만 출시 가능**하다. 인증 게이트 없는 임상 UGC, 모더레이션 없는 네트워크 쓰기, 공유 ACL 없는 원내 메모는 각각 단독으로 출시 불가 리스크다.

**리액션 3종 결정**: `도움됨 · 의문 · 최신화 필요` 로 고정한다. 초안에 있던 `우리는 다름` 은 **CM03 맥락 단서로 표현**한다 — 근거 없는 원클릭 반대 신호보다 구조화된 단서가 임상적으로 유용하고, 리액션이 지침에 대한 판정처럼 읽히는 것을 막는다.

**공유 substrate** — `GuidelinePointRef { guidelineId, pointKey|null, label(≤15 words), deepLink, societyCode, licenseType }`. 정의·불변식은 ARCHITECTURE §1·§2.1 이 SoT. 제품 관점의 요구만 여기서 못박는다:

- `pointKey` 가 없는 지침은 **차단이 아니라 문서 단위로 degrade** 한다 (665개 중 포인트 맵이 있는 지침에서만 포인트 토론이 열림).
- `label` 은 GuideOne 자작 서술어이지 학회 문장의 인용이 아니다.
- 포인트 맵 큐레이션 범위(초기 상위 ~20개)는 CM01 의 **콘텐츠 선행 조건**이다. 없으면 기능이 비어 보인다 → OQ 1.

**용어 정합 (1건)**: ARCHITECTURE §6.2 는 배지를 `병원 적용 메모` 로 쓴다. 사용자 요구 문구("원내 메모 / 로컬 프로토콜")에 맞춰 **`원내 적용 메모` 로 통일**하고, 구현 라운드에서 ARCHITECTURE 문자열도 함께 갱신한다. i18n 키는 1개만 존재해야 한다.

---

## Per-feature detail

### CM01 · 지침 포인트 토론

**User story**: 심장 R3(P1)로서, 나는 특정 지침 항목에 대한 다른 병원 동료의 관점을 **그 항목 옆에서** 보고 싶다. "우리만 이상한가"를 5초에 판단하기 위해서다.

**Acceptance checklist (testable)**

- [ ] 지침 상세의 섹션 행에 `이 항목 동료 토론 (N)` 진입점이 있고, N 이 해당 앵커의 스레드 수와 일치한다 (0이면 pill 미노출).
- [ ] 스레드 레코드에 `guidelineId`·`pointKey`·`kind`·`visibility` 가 저장되고, 학회 본문 문자열은 **0 byte** 다 (스토어/DB 스냅샷 grep 테스트).
- [ ] 15어절 초과 인용은 저장 버튼이 비활성화되고 "원문 링크로 대체" 안내가 뜬다.
- [ ] 앵커된 compose 에서 15어절 초과 붙여넣기 감지 시 제출이 차단된다 — 카피: `학회 지침 본문은 저장되지 않습니다. 요약 대신 원문 링크가 함께 표시됩니다.`
- [ ] 스레드 헤더에 항상 `학회 원문 열기 →`(official_url deep link)가 있고 외부로 이동한다.
- [ ] F250 금지 동사가 본문에 있으면 서버가 400 `f250_action_verb` 로 거부하고, 클라이언트는 인라인 하이라이트 + 리라이트 제안을 노출한다.
- [ ] visitor 티어는 게이트 화면을 보고 본문에 접근하지 못한다 (읽기 게이트 = `student`).
- [ ] 포인트 맵이 없는 지침에서 진입하면 문서 단위 스레드로 degrade 되고 그 사실이 헤더에 표기된다.
- [ ] 지침 `version_status = superseded` 이면 `원문 개정됨` 배너가 노출되고 신규 작성은 최신판 앵커로 유도된다.
- [ ] 모든 스레드 화면에 F120 sticky footer 가 존재한다.
- [ ] 오프라인에서 읽기는 캐시로 동작하고 `오프라인 · 저장된 내용만 표시` 가 노출된다.
- [ ] 온라인 상태에서 동일 계정의 다른 기기에 같은 스레드가 보인다 (Phase 1 동기화).

**UX surfaces (conceptual)**

- `/(tabs)/guidelines/[id]` — 섹션 행에 토론 카운트 pill.
- `/(tabs)/community/point/[guidelineId]/[pointKey]` — 스레드 (헤더 = 지침 메타 + 원문 링크 + 층위 배지).
- `/(tabs)/community/compose?anchor=<guidelineId>:<pointKey>&kind=discussion` — 기존 compose 재사용.
- `/(tabs)/community` 피드 — `지침 토론` 필터 칩 + 분과(specialtyTaxonomy 9키) 필터.

**Edge cases**

- 포인트 맵 개정으로 `pointKey` 미해석 → 스레드 삭제 없이 문서 단위로 승격 + `연결 확인 필요` 표기 (ARCHITECTURE C-3).
- 같은 논점의 국내/해외 학회 2건 → 교차 링크 카드만 노출, 스레드 병합 금지.
- 작성 중 티어 만료 → 임시저장 전환, 데이터 손실 0.
- 스레드 0 → "첫 의견을 남겨보세요" empty state (0 카운트 노출은 죽은 항목 인상을 주므로 금지).
- 레거시 `userPosts` 는 `pointKey = null` 이라 포인트 뷰에 섞이지 않는다 (ARCHITECTURE §8.2).
- 낙관적 게시가 실패하면 `failed` 로 표시되고 **조용히 사라지지 않는다**.

---

### CM02 · 인증 작성 게이트 + 신원 배지

**User story**: 개원의(P5)로서, 나는 글쓴이가 실제 임상의인지, 어느 연차·분과인지 알고 싶다. 신원 없는 의견은 임상 판단에 쓸 수 없다.

**티어 매트릭스** (HM01 `visitor < student < physician`, ARCHITECTURE §3.3 과 동일)

| 표면 | read | write |
|---|---|---|
| `discussion` / `focus` 스레드 (CM01) | student | student |
| `caveat` 맥락 단서 (CM03) | student | **physician** |
| `case` 증례회의 (CM04) | student | **physician** |
| 원내 적용 메모 (HP05) | 소속 병원 멤버(student+) | 소속 병원 멤버(student+) |
| HP07 검수 서명 | — | physician + champion 롤 |
| 전 표면 | visitor 는 게이트 화면만 | visitor 쓰기 0 |

**Acceptance checklist**

- [ ] 미인증 사용자가 작성 API 를 직접 호출해도 **서버 `require_tier` 가 403** 을 반환한다 (게이트 우회 경로 0건).
- [ ] `caveat` / `case` / adaptation 쓰기는 physician 티어에서만 성공한다.
- [ ] `authorUserId` 가 어떤 API 응답에도 직렬화되지 않는다 (ARCHITECTURE 불변식 L2-1). 실명·면허번호·이메일도 미포함.
- [ ] 신원 공개 수준을 게시물 단위로 선택할 수 있다: `핸들 공개` / `분과만 공개` / `완전 익명(인증 배지만)`.
- [ ] `public_verified` 스레드 응답에 `hospitalCode` 가 포함되지 않는다 (역익명화 방지).
- [ ] 인증 만료·철회 시 기존 게시물 배지가 `인증 만료` 로 전환되고 신규 작성이 차단되며, 과거 게시물은 삭제되지 않는다.
- [ ] visitor 에게 작성 버튼을 **숨기지 않고** `/profile/license` 안내로 연결한다 (경로 발견성).
- [ ] 심사 대기(pending) 상태가 배지에서 구분된다.

**UX surfaces**: `/profile/license` (기존) · 게시물 헤더 `AuthorBadge` · compose 상단 신원 공개 세그먼트 · 읽기 차단 시 게이트 화면.

**Edge cases**: 인증 반려 후 재신청 루프 / 병원 이동 중(소속 공백) / 군의관·공보의 등 비-수련 경로 / 해외 면허 / physician 인데 분과 미설정 → 배지에서 분과 생략 / 레거시 `public` 게시물의 `public_verified` 전환으로 visitor 가 읽기를 잃는 **의도된 회귀** → 1회 인앱 안내 필요 (ARCHITECTURE OQ-C6).

---

### CM03 · 환자 맥락 단서 (`이런 환자에서는`)

**User story**: R2(P2)로서, 나는 이 지침 항목이 **어떤 환자군에서** 현장과 어긋났는지 필터링해서 보고 싶다. 긴 글을 다 읽을 시간이 없다.

> `ThreadKind: 'caveat'` 는 CM01 의 데이터 모델에 이미 있다. CM03 은 그 위에 **구조화 · 필터 · 확신도 표기**를 얹어 caveat 를 "검색 가능한 임상 지식"으로 만드는 제품 층이다.

**구조화 필드 (자유 서술은 관찰란 1개로 제한)**

| 필드 | 형태 | 예시 |
|---|---|---|
| 맥락 축 | 다중 선택 chips (1개 이상 필수) | 고령(75+) · 저체중 · CKD/투석 · 임신 · 소아 · 항응고 병용 · 1차의료 세팅 · 야간/당직 |
| 관찰 (자유) | ≤300자 | "이 기준을 만족해도 재평가 후 보류한 경우가 많았습니다" |
| 확신도 | 3단계 | `개인 경험` / `우리 과 관행` / `문헌 근거 있음` |
| 근거 | 외부 링크 0–3개 | PubMed · 학회 원문 · 타 지침 deep link |

**Acceptance checklist**

- [ ] 맥락 축을 1개도 선택하지 않으면 게시 버튼이 비활성화된다.
- [ ] 작성은 physician 티어에서만 가능하다 (CM02 `caveat` 행).
- [ ] 관찰란의 F250 위반 어절이 인라인 하이라이트되고, 통과 전에는 제출되지 않는다.
- [ ] 확신도 `개인 경험` 카드에 회색 `개인 경험` 배지가 항상 렌더된다.
- [ ] 포인트 화면에서 맥락 축 chip 으로 단서를 필터링할 수 있고 결과 수가 표시된다.
- [ ] 단서 카드는 학회 카드와 시각적으로 구분되는 컨테이너를 쓰며 디자인 토큰만 사용한다 (하드코딩 hex 0건).
- [ ] 근거는 외부 링크로만 저장되고 본문 캐시를 만들지 않는다.
- [ ] PHI 패턴(성씨+나이, 주민번호, 전화번호, 차트번호, 병실번호) 감지 시 게시가 차단된다 (서버 판단이 최종).
- [ ] 연령은 버킷만 선택 가능하며 정확한 나이 입력 필드가 없다.
- [ ] 서로 모순되는 단서 2건은 **병기**되고 앱이 우열을 표시하지 않는다.

**UX surfaces**: 포인트 스레드 내 `맥락 단서` 섹션 · `/(tabs)/community/compose?kind=caveat&anchor=…` · 지침 상세 요약 스트립(`맥락 단서 3`) · 맥락 축 칩 필터 바.

**Edge cases**: 단서가 특정 병원을 식별하게 되는 경우 → 병원 표시는 옵션이며 기본 비공개 / 확신도 승격(개인 경험 → 문헌 근거)은 작성자만 / 축이 8개를 넘어가면 스크롤 칩 + 검색 / 개원의(P5)의 `1차의료 세팅` 축은 3차병원 사용자에게도 유용하므로 기본 필터에서 배제하지 않는다.

---

### CM04 · 증례회의 케이스 발표

**User story**: 교수님(P4)과 R2(P2)로서, 우리는 의국회의 케이스를 사전에 공유해 발표 전 피드백을 받고, 회의 후 결론을 한 장으로 남기고 싶다.

**Acceptance checklist**

- [ ] CP01 발표 템플릿의 섹션 구조를 재사용하고 새 템플릿을 만들지 않는다.
- [ ] 환자 식별자 입력 필드가 **폼에 존재하지 않는다**. alias 는 기존 `aliasGuard` 규칙만 사용한다.
- [ ] PHI 패턴 포함 본문은 서버가 400 `phi_detected` 로 거부한다 (클라이언트 인라인 경고 + 제출 비활성화가 선행).
- [ ] `phiScrubbed` 는 서버만 설정하며 클라이언트가 보낸 값은 폐기된다.
- [ ] 이미지 첨부 시 EXIF/위치 메타데이터가 제거되고, `익명화 확인` 체크 없이는 첨부가 완료되지 않는다.
- [ ] 나이는 버킷만 입력 가능하고 정확한 생년월일·나이 필드가 없다.
- [ ] 기본 가시성이 `hospital` 이며, `public_verified` 선택 시 익명 모드가 자동 강제되어 해제할 수 없다.
- [ ] 논점마다 지침 포인트 앵커를 0–3개 연결할 수 있고, 앵커 쪽에서 역방향으로 이 케이스를 찾을 수 있다.
- [ ] 작성자가 `마감` 하면 신규 댓글이 잠기고 `정리 요약`(≤500자) 탭이 노출된다.
- [ ] 정리 요약도 F250 린트를 통과해야 저장된다.
- [ ] F120 sticky footer + `교육·토론용` 카피가 유지된다.
- [ ] 신고 `reason=phi` 1건으로 즉시 숨김 처리된다.
- [ ] CM02 physician 게이트를 통과하지 않으면 작성할 수 없다.

**UX surfaces**: `/(tabs)/community/compose?category=case&template=conference` · `/(tabs)/community/case/[id]` (섹션 네비 + 논점별 코멘트) · 마감 후 `요약` 탭 · 포인트 화면의 `연결된 사례 N`.

**Edge cases**: 발표 전 장기 draft 보관 / 마감 후 새 사실 → `보충 메모` 1회 append-only(요약 불변) / 소송·민원 사안 신고 시 즉시 비공개 후 사람 검토 / 참여자 티어 만료 → 코멘트 유지·배지만 변경 / 이미지 속 burned-in 라벨은 자동 검출 불가 → 체크리스트 + 신고 takedown 이중 방어 (OQ 6).

---

### CM05 · 신고 · 숨김 · 임상 이의 처리

**User story**: 모든 사용자로서, 나는 위험하거나 부적절한 게시물을 즉시 신고하고, 그것이 **사람에 의해** 검토된다는 것을 알고 싶다.

**Acceptance checklist**

- [ ] 신고 사유가 열거형이다: `phi` · `copyright` · `clinical_error` · `spam` · `abuse` · `other`.
- [ ] `phi` · `copyright` 신고는 **1건으로 즉시 숨김**된다.
- [ ] 그 외 사유는 **관리자 액션으로만** 숨겨진다. 신고 카운트는 큐 우선순위에만 쓰이고 **자동 숨김 임계로 쓰이지 않는다** (대량 신고 어뷰징 벡터 차단, ARCHITECTURE §7.7).
- [ ] 숨김은 삭제가 아니다. 작성자에게는 모더레이션 chip 과 함께 자기 글이 보이고, 타인에게는 404 다.
- [ ] 검토자는 `hide` / `dismiss` / `remove` 3택을 가진다.
- [ ] 모든 결정이 append-only 감사 로그(주체·시각·대상·before/after 해시)에 남고 삭제할 수 없다. 감사 로그에 본문은 복사되지 않는다.
- [ ] 신고자 신원은 작성자에게 노출되지 않는다.
- [ ] 모더레이션 큐는 관리자 롤 전용이며, 비-관리자의 직접 접근은 큐의 존재를 노출하지 않는다.
- [ ] 신고 rate limit(사용자당 20/h)이 적용된다.
- [ ] 작성자는 결정에 대해 1회 이의를 제기할 수 있다.
- [ ] 원내 메모(`targetType='adaptation'`) 신고는 의국 champion 에게 우선 라우팅된 뒤 전체 모더레이션으로 에스컬레이션된다.
- [ ] CM01/CM03/CM04/HP05 와 동시 출시 가능하다 (Phase 0 에서는 로컬 신고 큐라도 존재해야 한다).

**UX surfaces**: 모든 UGC 카드 오버플로 `신고` · `/moderation/queue` (롤 게이트) · 작성자 알림 인박스.

**Edge cases**: 신고 남용(동일 사용자 반복) → rate limit + 사람 판단 유지 / 모더레이터의 자기 글 검토 차단 / 삭제된 대상에 대한 신고 → 큐에서 자동 정리 + 감사 로그 보존 / 오프라인 신고 → 큐잉 후 복구 시 전송.

---

### CM06 · 임상 리액션 시그널 롤업

**User story**: R3(P1)로서, 나는 어떤 항목에 `의문` · `최신화 필요` 신호가 몰려 있는지 보고 싶다. 다만 그 신호가 "이 권고는 틀렸다"는 **앱의 판정**으로 읽히면 안 된다.

**Acceptance checklist**

- [ ] 리액션은 3종 고정이다: `도움됨`(helpful) · `의문`(question) · `최신화 필요`(needs_update). `좋아요` 와 임의 이모지는 존재하지 않는다.
- [ ] 사용자당 대상당 1개이며 멱등하게 취소·재부여할 수 있다.
- [ ] 리액션한 사용자의 PII 노출 0 — 집계 수치만 반환된다.
- [ ] 포인트 배지는 중립적 카운트(`의문 3`)만 표시하고 `논란 중` 같은 판정 문구를 앱이 생성하지 않는다 (ARCHITECTURE §6.3).
- [ ] 표본이 임계(5) 미만이면 집계를 노출하지 않고 `집계 표시 기준 미달` 을 표시한다 (소수 의견 과대표현·역익명화 방지).
- [ ] 분과 다이제스트는 항목 **목록만** 제공하고, 순위 근거를 임상 서술로 편집하지 않는다.
- [ ] 리액션은 검색·추천의 임상적 가중치로 쓰이지 않고 정렬 옵션으로만 노출된다.
- [ ] 지침 개정 전후 리액션이 버전별로 구분 표기된다.
- [ ] 레거시 `upvotes` 가 `helpful` 로 매핑되고 기존 테스트가 수정 없이 통과한다.

**UX surfaces**: 스레드/댓글 하단 리액션 바 · 포인트 헤더 집계 · `/(tabs)/community/digest?specialty=…` · 프로필 `내가 남긴 리액션`.

**Edge cases**: 소규모 분과 임계 미달 안내 / 같은 병원 동원 어뷰징 → 집계 조건에 기관 다양성 반영 / `우리는 다름` 을 원하는 사용자 → CM03 맥락 단서 작성으로 유도하는 안내를 리액션 바에 배치.

---

### HP05 · 원내 적용 메모 (지침 지점 연결)

**User story**: 심장 R3(P1)로서, 나는 학회 항목 옆에 "우리 병원은 이렇게 운영한다"를 붙여, 인턴이 새벽에 나에게 전화하지 않게 하고 싶다.

**모델**: 기존 `hospitalProtocols` 를 **대체하지 않고** `HospitalAdaptation` 을 추가한다 (ARCHITECTURE §2.2·§8.1). 제품 관점 필수 속성: `baseGuidelineId`(신규 레코드 필수) · `pointKey|null` · `divergence` · `visibility` · `status` · `version` · `lastVerifiedAt`.

**`divergence` 라벨 (사용자 노출 문구)**

| 값 | 라벨 |
|---|---|
| `aligned` | 학회 지침과 같은 방향 |
| `narrower` / `broader` | 적용 범위 차이 |
| `differs` | 학회 지침과 다름 |
| `unspecified` | 관계 미표시 |

**Acceptance checklist**

- [ ] 원내 메모가 존재해도 **학회 카드 렌더가 불변**이다 (스냅샷 테스트로 고정). 덮기·접기·취소선·재정렬 경로 0건.
- [ ] 메모 컨테이너에 `원내 적용 메모 · 학회 지침 아님` 배지 + 병원/의국 + `v{n}` + 최종 검수일이 항상 표시된다.
- [ ] 신규 HP05 레코드는 `baseGuidelineId` 없이 생성할 수 없다 (서버 400).
- [ ] 레거시 `hospitalProtocols` 행은 `baseGuidelineId = null` 상태로 `지침 연결 없음` + 인라인 `연결하기` 액션과 함께 정상 렌더된다 (강제 백필 없음, 데이터 손실 0).
- [ ] 15어절 초과 붙여넣기 또는 인앱 지침 뷰어 출처 붙여넣기 감지 시 저장이 차단되고 deep link 삽입이 제안된다.
- [ ] PHI · F250 가드가 서버에서 400 으로 거부한다 (클라이언트 가드는 UX).
- [ ] 편집 시 `version` 이 증가하고 immutable revision 행이 기록된다.
- [ ] 비-소속 병원 사용자의 조회는 **0행**을 반환한다 (HM04 RLS, 존재 자체 비노출).
- [ ] 신규 레코드 기본값은 `visibility='private'` · `status='draft'` 이며, draft 는 작성자에게만 보인다.
- [ ] 기존 `/profile/protocols` 문서형 프로토콜과 지침 포인트를 양방향으로 이동할 수 있다.
- [ ] 오프라인 작성은 로컬 저장 후 복구 시 `status='draft'` 로 업로드되며 **자동 게시되지 않는다**.
- [ ] 작성자가 병원을 떠나도 메모는 병원 소유로 유지된다.
- [ ] 기존 `hospitalProtocols` 관련 테스트가 수정 없이 통과한다.

**UX surfaces**: `/(tabs)/guidelines/[id]` 섹션 하위 `원내 적용 메모` 슬롯 · `/profile/protocols/adapt/[guidelineId]/[pointKey]` · `/profile/protocols` 목록의 `지침 연결` 필터 · 홈 quick action 기존 타일 재사용.

**Edge cases**: 같은 포인트에 분과별 상충 메모 2건 → 사용자의 분과 메모 상단, 나머지 접힘 / 병원 미선택 사용자(P5) → 진입점 숨김, 커뮤니티 층만 노출 / 지침 개정 → HP08 재검수 플래그 / 앵커 미해석 → `연결 확인 필요` 표기 + divergence 배너 억제 (추측 금지).

---

### HP06 · 선택 공유

**User story**: 교수님(P4)로서, 나는 이 메모를 우리 과 3년차 이상과 협력 병원의 특정 동료에게만 보내고 싶다. 전체 공개도, 카톡 유출도 원치 않는다.

**Acceptance checklist**

- [ ] 새 메모의 기본값은 **private** 이다. 아무 조치 없이 타인에게 보이는 경로가 없다.
- [ ] 부여 방식 3종이 동작한다: `개인(user)` · `서클(circle, invite_only)` · `분과(department)`. 서클은 디렉터리·검색에 노출되지 않는다.
- [ ] 역할 3종이 강제된다: `viewer`(읽기) · `editor`(편집·리비전) · `admin`(재공유·가시성 변경). 작성자는 암묵적 admin 이며 강등될 수 없다.
- [ ] `viewer` / `editor` 는 재공유할 수 없고, `admin` 의 재공유도 원 레코드의 가시성 상한을 넘길 수 없다 (에스컬레이션 0건).
- [ ] 만료가 지난 grant 는 읽기가 거부되고, 수신자에게 tombstone 조차 보이지 않는다.
- [ ] 취소(revoke)는 즉시 반영되고, 감사를 위해 행 자체는 보존된다.
- [ ] 공유 링크 토큰은 단일 사용 · 만료 필수(최대 30일) · 동일 병원 인증 멤버만 상환 가능하며, 상환이 감사 로그에 남는다.
- [ ] 크로스-테넌트 grant 는 발행 자체가 불가능하다 (`share_no_escalation`).
- [ ] 수신자 검색 결과에 실명·이메일 전체가 노출되지 않는다 (핸들 + 분과/병원 + 인증 배지만).
- [ ] 병원 전체 공개는 **명시적 확인 단계**를 거치며, 수신자 확인 UI 없이 일괄 공유되는 경로가 없다.
- [ ] 시스템 공유 시트에는 딥링크만 올라가고 본문은 포함되지 않는다.
- [ ] 공유 뷰에 `수신자 핸들 + 시각` 워터마크가 표시된다 (캡처 방지는 보장하지 않음을 안내).
- [ ] 작성자는 `공유 현황` 에서 열람 감사 로그(주체·시각·횟수)를 볼 수 있고, 수신자는 로깅 사실을 사전 고지받는다.
- [ ] 50명 이상 지정 시 확인 모달 + rate limit 이 적용된다.

**UX surfaces**: `/profile/protocols/[id]/share` · 메모 오버플로 `받는 사람 지정` · `/profile/circles` (서클 생성·초대) · `/profile/shared/received` · 작성자용 `공유 현황` 시트.

**Edge cases**: 수신자 전출 → 개인 grant 유지, 분과 grant 자동 해제 / 서클 멤버 변경의 소급 적용 여부는 공유 생성 시 선택 / 링크 유출 → 단일 사용 + 취소 + 감사 로그로 대응 / 수신자 계정 삭제 → grant 정리 / 수신자가 미인증 → 인증 후 열람 안내만 노출.

---

### HP07 · 의국 champion 검수 + 신선도

**User story**: 교수님(P4)로서, 나는 우리 과 이름으로 나가는 메모가 검수된 것인지 표시되기를 원한다. 미검수 개인 메모와 같아 보이면 곤란하다.

**Acceptance checklist**

- [ ] champion 롤은 physician 티어 + 소속 검증을 통과해야 부여된다.
- [ ] 검수 전 published 메모에 `미검수` chip 이 노출된다.
- [ ] 검수 완료 시 `검수 {검수자} · {검수일}` 배지가 표시된다.
- [ ] 검수 후 본문이 수정되면 상태가 자동으로 `미검수` 로 되돌아간다.
- [ ] `lastVerifiedAt` 90일 경과 시 amber, 180일 경과 시 red 배지가 자동 부여된다 (보험 카드 신선도와 동일 시각 언어).
- [ ] 신선도 경과 메모가 champion 목록 상단에 재검수 대상으로 노출된다.
- [ ] revision 히스토리에서 이전 버전과의 텍스트 diff 를 볼 수 있다.
- [ ] 검수 이력(주체·시각·버전)은 삭제할 수 없다.
- [ ] champion 이 없는 분과에서도 작성·열람이 차단되지 않고 배지로만 구분된다.
- [ ] champion 의 자가 검수는 허용하되 감사 로그에 `자가 검수` 로 표기된다.

**UX surfaces**: `/profile/protocols/[id]/review` · `/profile/protocols?filter=needs-review` · 메모 카드 검수 배지 · revision diff 뷰.

**Edge cases**: champion 롤 회수 시 기존 검수 배지는 유지(당시 사실) / champion 부재 병원의 신선도 배지 누적 → 목록 배너로만 알림, 열람 차단 X / 검수 직후 학회 개정 → HP08 플래그가 검수 배지보다 우선 표시.

---

### HP08 · 층위 충돌 표시 (`학회 우선` 배너)

**User story**: 인턴(P3)로서, 나는 학회 지침과 원내 메모가 다를 때 **무엇이 공식인지** 즉시 알고 싶다. 새벽에 헷갈리면 안 된다.

**Acceptance checklist**

- [ ] 렌더 순서가 `학회 지침 → 원내 적용 메모 → 개인 의견` 으로 고정된다 (스냅샷 테스트로 순서 잠금). adaptation 이 society 텍스트를 대체하는 코드 경로 0건.
- [ ] `divergence` 값별 배너가 ARCHITECTURE §6.2 표와 1:1 대응하고, 문자열이 단일 i18n 키로 관리된다 (중복 정의 0).
- [ ] `differs` 인 경우 `학회 원문이 공식 기준이며, 본 메모는 원내 운영 참고용입니다` 취지의 배너와 `학회 원문 열기 →` CTA 가 함께 노출된다.
- [ ] 모든 배너 문구가 F250 금지어(권고·시행·처방·투여·하세요·권장·추천·해야 합니다)를 포함하지 않는다.
- [ ] 지침 `version` / `version_status` 변경 감지 시 연결 메모가 `원문 개정됨` + 재검수 플래그로 전환된다.
- [ ] 지침이 superseded 되어도 원내 메모가 자동 삭제되지 않는다 (사람이 결정).
- [ ] 앵커를 해석할 수 없으면 `연결 확인 필요` 를 표시하고 divergence 배너를 **추측하지 않고 억제**한다.
- [ ] 검색 결과·북마크·공유 프리뷰에서도 원내 메모 배지가 유지된다 (표면별 배지 누락 0건).
- [ ] divergence 가 섞인 다수 메모에서 `differs` > `narrower/broader` > `aligned` 순으로 배너가 승격된다.
- [ ] `official_url` 이 dead link 이면 `학회 링크 확인 필요` 가 표기된다.
- [ ] 사용자 테스트(n≥8, 학생 3 포함)에서 "이 화면의 학회 공식 문구는 무엇인가" 정답률 100%. 미달 시 카피·배지 재작업 후 재측정.

**UX surfaces**: 지침 상세 배너 · 메모 카드 배지 · 검색 결과 카드 · 공유 프리뷰 · 북마크 목록.

**Edge cases**: 학회 항목이 인덱스에서 제거 → 메모는 고아 상태 보관 + 경고 / 오프라인에서 개정 감지 불가 → 마지막 동기화 시각 표기 / 개정 직후 대량 플래그 → champion 목록에서 배치 처리 가능.

---

## Trust & safety rules

### 1. 라이선스 게이트 (HM01)

- 읽기는 `student`, 임상 경험을 **주장하는** 쓰기(`caveat`·`case`·adaptation)는 `physician`.
- **클라이언트 게이트는 UX, 서버 `require_tier` 가 통제**다. 게이트 없이 배포된 쓰기 라우트는 리뷰 블로커.
- 인증 상태 변화는 과거 게시물을 삭제하지 않고 배지만 바꾼다 (기록 보존 > 소급 삭제).

### 2. 익명성

- 3단계: `핸들 공개` / `분과만 공개` / `완전 익명(인증 배지만)`. 실명은 어떤 단계에서도 노출하지 않는다.
- `authorUserId` 는 저장하되 응답에 직렬화하지 않는다. `public_verified` 스레드는 `hospitalCode` 도 내리지 않는다.
- 신고 처리 시에는 내부 감사 경로로 추적이 가능해야 한다 — 이 **이중성(대외 익명 / 내부 추적)** 을 개인정보처리방침에 명시한다.
- 임상 토론의 익명 = "인증됨 + 신원 비공개". 기존 `익명 고민` 카테고리의 익명과 정책이 다르다는 점을 UI 에서 구분한다.

### 3. PHI (절대 규칙)

- 환자 식별 필드는 **UI 에 존재하지 않는다**. alias + 버킷(연령대·세팅)만.
- 작성 시점 차단: 성씨+숫자, 주민번호, 전화번호, 차트번호, 병실번호 → 저장 자체를 막는다. 서버 판단이 최종이며 클라이언트가 보낸 `phiScrubbed` 는 폐기된다.
- 이미지: EXIF strip + 수동 익명화 체크리스트. burned-in text 는 자동 검출 불가 → **신고 `phi` 1건 즉시 숨김**으로 이중 방어 (OCR 도입 여부 = OQ 6).
- 감사 로그에 본문을 복사하지 않는다 (`sha256(bodyMd)` before/after 만).

### 4. 저작권

- 앵커된 compose 에서 15어절 초과 붙여넣기 차단. 카피: `학회 지침 본문은 저장되지 않습니다. 요약 대신 원문 링크가 함께 표시됩니다.`
- 스키마에 학회 본문을 담을 수 있는 필드를 두지 않는다 (구조적 방지 > 절차적 방지).
- 학회 PDF·본문 파일은 UGC 첨부 타입 화이트리스트에서 제외한다.
- 모든 앵커 카드에 `official_url` deep link 를 병기한다.

### 5. 모더레이션

- 신고 → (`phi`·`copyright` 즉시 숨김 / 그 외는 관리자 액션) → 사람 검토 → `hide` / `dismiss` / `remove` → 작성자 이의 1회.
- **카운트 임계 자동 숨김은 쓰지 않는다** (대량 신고 어뷰징 벡터). 카운트는 큐 우선순위에만 쓴다.
- 숨김 ≠ 삭제. 감사 가능성을 유지한다.
- 원내 메모는 의국 champion 1차 → 전체 모더레이션 2차의 에스컬레이션 구조.

### 6. SaMD 프레이밍 — 카피 OK / NG

**앱이 스스로 말하는 문구 (UI chrome)**

| ✅ OK | ❌ NG |
|---|---|
| `이 항목 동료 토론` | `이 항목 권고 보기` |
| `원내 적용 메모 · 학회 지침 아님` | `우리 병원 권고사항` |
| `학회 지침과 내용이 다릅니다. 학회 원문이 공식 기준입니다.` | `학회 지침보다 이 방법을 권장합니다` |
| `맥락 단서 3 · 개인 경험 포함` | `이런 환자에게는 이렇게 하세요` |
| `의문 3` (중립 카운트) | `이 권고는 논란 중` (앱의 판정) |
| `우리 과 논의 결과 …로 정리됨` | `결론: …을 투여하기로 함` |
| `교육·토론용 · 진료 판단은 의료진의 책임입니다` | `전문가 추천` · `임상적으로 검증된 방법` |

**사용자가 쓰는 문구 (UGC)** — 임상 의견 자체를 막지는 않되, 앱이 그것을 **지시문처럼 렌더하지 않는다**:

| ✅ OK (게시 허용) | ❌ NG (린트 차단 + 리라이트 제안) |
|---|---|
| "우리 병원에서는 이 기준에서 보류한 경우가 많았습니다" | "이 경우에는 보류하세요" |
| "저희 과는 목표를 더 낮게 운영합니다 (개인 경험)" | "목표를 더 낮게 설정할 것을 권고합니다" |
| "고령·저체중에서 이 용량은 부담됐다는 인상입니다" | "고령 환자에게는 절반 용량을 투여하세요" |

- 린트는 **차단 후 대안 제시**형이다. 무통보 삭제·자동 치환은 하지 않는다 (사용자 신뢰 손상).
- 모든 UGC 상세 화면에 F120 sticky footer. 원내 메모 변형: `원내 참고용 · 학회 공식 지침이 아니며 진료 판단은 의료진의 책임입니다`.

### 7. 정보 위계 (변경 불가)

```
[0] 학회 지침 — 메타데이터 + official_url deep link   ← 항상 최상단, 앱이 변형·요약·대체 X
[1] 원내 적용 메모 — 배지 + 검수 상태 + 최종 수정일     ← 아래, 중립(그레이) 컨테이너
[2] 개인 의견 — 인증 배지 + 확신도 라벨                 ← 그 아래, 약한 컨테이너
```

불일치는 **표시만 하고 중재하지 않는다**. 어느 쪽이 옳은지 계산·권고하면 그 순간 SaMD 다 (LEGAL §2.1).

---

## Success metrics

달력 목표는 쓰지 않는다. 릴리스·코호트·세션·표본 수 기준으로 측정한다.

### 정량 — 안전 지표 (하나라도 미달이면 출시 보류)

| # | 지표 | 목표 |
|---|---|---|
| S1 | 층위 오인율 — "이 화면의 학회 공식 문구는?" 정답률 (n≥8, 학생 3 포함) | **100%** |
| S2 | PHI 저장 사고 (게시 후 발견 포함) | **0건** |
| S3 | 저장 데이터 내 학회 본문 문자열 | **0 byte** (CI grep 게이트) |
| S4 | 게시된 콘텐츠의 F250 위반 | **0건** (게시 전 차단이 원칙 → 사후 발견 = 회귀) |
| S5 | 크로스-테넌트 유출 (위조 헤더·grant 에스컬레이션 시도 포함) | **0건** (RLS 테스트 전건 통과) |
| S6 | 신고 → 사람 검토 완료 | **100%** (미처리 잔량 0으로 수렴) |
| S7 | 만료·취소된 grant 로 읽기 성공 | **0건** |

### 정량 — 제품 지표

| # | 지표 | 목표 |
|---|---|---|
| Q1 | 포인트 맵이 있는 지침 중 스레드 1개 이상 보유 비율 | ≥ 40% |
| Q2 | 포인트 스레드 진입자의 학회 원문 deep link 탭 비율 | ≥ 25% (커뮤니티가 원문 소비를 **늘리는지** 확인) |
| Q3 | 원내 메모 보유 병원 중 활성 메모 ≥ 10개 병원 비율 | ≥ 50% |
| Q4 | 선택 공유의 수신자 열람률 | ≥ 60% (미달 = 전달 UX 실패) |
| Q5 | 원내 메모 중 `검수됨` 비율 | ≥ 50% |
| Q6 | 신선도 red(180일) 메모 비율 | ≤ 10% |
| Q7 | 작성 게이트 노출자 중 physician 인증 완료율 | ≥ 20% |
| Q8 | 케이스 발표 중 `정리 요약` 작성 비율 | ≥ 50% (완결 없는 토론은 자산이 아님) |
| Q9 | 맥락 단서 중 맥락 축 2개 이상 태깅 비율 | ≥ 60% (필터 유용성의 선행 지표) |

### 정성

- P1(R3)·P4(교수님) 인터뷰에서 "후배에게 같은 설명을 반복하는 횟수가 줄었다"는 진술이 반복 출현.
- P3(인턴)이 "원내 규칙 때문에 새벽에 전화하는 일이 줄었다"고 보고.
- 학회·champion 측에서 "우리 지침을 왜곡한다"는 컴플레인 0건 — 반대로 "현장 피드백이 보인다"는 반응 확보.
- 학생 사용자 인터뷰에서 원내 메모를 학회 권고로 인용하는 사례 0건.

---

## Open questions for Darren

1. **포인트 맵 큐레이션 소유자** — CM01 은 지침별 `pointKey` 맵 없이는 빈 기능이다. 초기 상위 ~20개 지침의 포인트 맵을 누가 만드나 (Darren 직접 / 콘텐츠 트랙 / 사용자 제안 후 검토)? CM01 의 실질 선행 조건이다.
2. **작성 티어의 현실성** — `caveat`·`case`·메모 작성을 physician 로만 열면 초기 콘텐츠가 안 쌓인다. R1 이상이 실제로 physician 인증을 통과할 수 있나, 아니면 `수련의` 중간 티어를 하나 더 둘까?
3. **병원 표시 기본값** — 게시물·메모에 병원명을 기본 노출할까(신뢰↑, 역익명화·병원 정치 리스크↑), 기본 비공개로 갈까?
4. **champion 지정 주체** — 의국 champion 을 누가 임명하나 (사용자 자천 + 우리 검토 / 병원 관리자 계정 / 초대 코드)? ARCHITECTURE OQ-C4 의 데이터 모델 선택이 여기 달려 있다.
5. **모더레이션 인력** — 임상 위험 신고의 사람 검토를 초기에 누가 하나 (Darren / 자문 의사 풀 / champion 위임)? 이 답이 CM05 큐의 운영 설계를 결정한다.
6. **케이스 이미지 OCR** — v1 은 EXIF strip + 수동 체크리스트만이다. burned-in 환자 라벨 위험을 베타에서 감수할까, OCR 검사를 출시 조건으로 둘까? (ARCHITECTURE OQ-C5)
7. **개원의 층** — 병원 소속이 없는 개원의(P5)에게 원내 메모의 대응물(`내 진료 메모`, 개인 전용)을 줄까, 커뮤니티 층만 제공할까?
8. **수익화 접점** — 커뮤니티/원내 층을 무료로 둘지, 병원 단위(원내 메모 + 선택 공유 + champion 검수)를 유료 티어로 둘지. HP06/HP07 의 ACL 세부에 영향을 준다.

---

## 반영 절차 (본 문서 → features.json)

1. 아래 `features_json_draft` 는 **초안이자 superset** 이다. 이미 `features.json` 에 기록된 CM01–CM06 / HP05–HP08 의 acceptance 를 **약화·삭제하지 않고 확장**한다 (CLAUDE.md 작업원칙 2).
2. `features.json` 직접 수정은 본 문서가 아니라 별도 트랙에서 수행한다.
3. 반영 전 필수: (a) Rule B 페르소나 검증 ≥5명 기록 후 `_persona_verified: true`, (b) qa-verifier 의 테스트 가능성 검토, (c) legal-counsel 의 LEGAL §5 체크리스트 통과.
4. 함께 갱신할 것:
   - ARCHITECTURE §9 Feature ID map → 위 인벤토리 표로 재배치 (데이터 모델·RLS·API 내용은 변경 없음).
   - ARCHITECTURE §6.2 배지 문자열 `병원 적용 메모` → `원내 적용 메모`.
   - `features.json` CM06 설명의 리액션 목록 `도움됨/우리는 다름/근거 요청/최신화 필요` → **`도움됨/의문/최신화 필요` 3종**. `우리는 다름` 은 CM03 맥락 단서로 표현한다 (위 "리액션 3종 결정" 참조). acceptance 항목 삭제가 아니라 enum 축소이며, 축소 사유가 본 문서에 기록되어 있다.

---

**features_json_draft**

```json
[
  {
    "id": "CM01",
    "category": "community",
    "phase": "P0",
    "priority": "P0",
    "description": "지침 포인트 토론 — guidelineId+pointKey 앵커 동료 스레드 (학회 본문 저장 0 byte, 원문 deep link 병기)",
    "steps": [
      "GuidelinePointRef substrate (guidelineId, pointKey, label ≤15 words, deepLink, licenseType)",
      "지침 상세 섹션 행 → '이 항목 동료 토론 (N)' 진입",
      "포인트 스레드: 헤더에 지침 메타 + '학회 원문 열기' + 층위 배지",
      "compose(앵커 프리셋) — 붙여넣기 가드 · F250 · PHI 통과 후 게시",
      "포인트 맵 없는 지침은 문서 단위로 degrade"
    ],
    "acceptance": [
      "point_key 스레드 수 N 이 UI 카운트와 일치하고 0 일 때 pill 이 노출되지 않는다",
      "저장 레코드에 학회 본문 문자열이 0 byte (스토어/DB 스냅샷 grep 테스트)",
      "15어절 초과 인용 시 저장 버튼이 비활성화되고 원문 링크 대체 안내가 노출된다",
      "앵커된 compose 에서 15어절 초과 붙여넣기 제출이 차단된다",
      "스레드 헤더의 '학회 원문 열기' 가 official_url 로 외부 이동한다",
      "F250 위반 본문을 서버가 400 f250_action_verb 로 거부한다",
      "visitor 는 게이트 화면만 보고 본문에 접근하지 못한다 (읽기 게이트 student)",
      "포인트 맵이 없는 지침은 문서 단위 스레드로 degrade 되고 헤더에 표기된다",
      "version_status=superseded 이면 '원문 개정됨' 배너가 노출된다",
      "F120 sticky footer 가 모든 스레드 화면에 존재한다",
      "오프라인에서 캐시 읽기가 동작하고 '오프라인 · 저장된 내용만 표시' 가 노출된다",
      "온라인 시 동일 계정의 다른 기기에서 같은 스레드가 보인다",
      "낙관적 게시 실패 시 failed 로 표시되고 조용히 사라지지 않는다",
      "앵커 미해석 스레드가 삭제되지 않고 문서 단위로 승격된다"
    ],
    "passing": false,
    "_persona_verified": false,
    "_research_origin": "docs/research/2026-08-12-community-hospital-gap.md (P0 CM01) + docs/ARCHITECTURE_COMMUNITY_HOSPITAL.md §1-2 + docs/plans/2026-08-12-community-hospital-guideline-plan.md"
  },
  {
    "id": "CM02",
    "category": "community",
    "phase": "P0",
    "priority": "P0",
    "description": "인증 작성 게이트 + 신원 배지 — HM01 티어 매트릭스(kind 별) + PII 없는 검증 가능 핸들 3단계",
    "steps": [
      "표면·kind 별 read/write 티어 매트릭스 정의",
      "서버 require_tier 의존성으로 쓰기 라우트 강제",
      "compose 상단 신원 공개 선택 (핸들 공개 / 분과만 / 완전 익명)",
      "AuthorBadge 렌더 (인증 · 분과 · 연차)",
      "visitor 는 게이트 화면 + /profile/license 유도"
    ],
    "acceptance": [
      "미인증 사용자가 쓰기 API 를 직접 호출하면 서버가 403 을 반환한다 (게이트 우회 경로 0건)",
      "caveat / case / adaptation 쓰기는 physician 티어에서만 성공한다",
      "authorUserId 가 어떤 응답에도 직렬화되지 않는다",
      "응답에 실명·면허번호·이메일 원문이 포함되지 않는다",
      "public_verified 스레드 응답에 hospitalCode 가 포함되지 않는다",
      "신원 공개 3단계를 게시물 단위로 선택할 수 있다",
      "인증 만료 시 기존 게시물 배지가 '인증 만료' 로 전환되고 신규 작성이 차단되며 과거 게시물은 삭제되지 않는다",
      "visitor 에게 작성 버튼이 숨겨지지 않고 인증 안내로 연결된다",
      "심사 대기(pending) 상태가 배지에서 구분 표시된다",
      "visitor 는 임상 쓰기 표면에서 어떤 경로로도 게시할 수 없다"
    ],
    "passing": false,
    "_persona_verified": false,
    "_research_origin": "docs/research/2026-08-12-community-hospital-gap.md (P0 CM02, F-AU-16/HM01) + docs/ARCHITECTURE_COMMUNITY_HOSPITAL.md §3.3 + docs/plans/2026-08-12-community-hospital-guideline-plan.md"
  },
  {
    "id": "CM03",
    "category": "community",
    "phase": "P0",
    "priority": "P0",
    "description": "환자 맥락 단서 ('이런 환자에서는') — caveat 스레드 구조화: 맥락 축 chips + 관찰 ≤300자 + 확신도 3단계 + 근거 링크, 축 기반 필터",
    "steps": [
      "맥락 축 chips 선택 (고령/저체중/CKD·투석/임신/소아/항응고 병용/1차의료/야간 — 1개 이상 필수)",
      "관찰 자유 서술 ≤300자 (F250 인라인 린트)",
      "확신도 선택 (개인 경험 / 우리 과 관행 / 문헌 근거 있음)",
      "근거 외부 링크 0-3개",
      "포인트 화면에서 맥락 축 필터로 조회"
    ],
    "acceptance": [
      "맥락 축을 1개도 선택하지 않으면 게시 버튼이 비활성화된다",
      "physician 티어에서만 작성할 수 있다 (CM02 caveat 행)",
      "관찰란 F250 위반 어절이 인라인 하이라이트되고 통과 전 제출되지 않는다",
      "확신도 '개인 경험' 카드에 회색 '개인 경험' 배지가 항상 렌더된다",
      "맥락 축 chip 필터가 동작하고 결과 수가 표시된다",
      "단서 카드가 학회 카드와 시각적으로 구분되고 하드코딩 hex 가 0건이다",
      "근거가 외부 링크로만 저장되고 본문 캐시를 만들지 않는다",
      "PHI 패턴 감지 시 게시가 차단되고 서버 판단이 최종이다",
      "연령 버킷만 선택 가능하고 정확한 나이 입력 필드가 없다",
      "모순되는 단서 2건이 병기되고 앱이 우열을 표시하지 않는다"
    ],
    "passing": false,
    "_persona_verified": false,
    "_research_origin": "2026-08-12 user request (patient-context caveats) + ThreadKind 'caveat' in docs/ARCHITECTURE_COMMUNITY_HOSPITAL.md §2.4 + docs/plans/2026-08-12-community-hospital-guideline-plan.md"
  },
  {
    "id": "CM04",
    "category": "community",
    "phase": "P0",
    "priority": "P0",
    "description": "증례회의 케이스 발표 — CP01 템플릿 재사용 + alias-only + EXIF strip + 논점별 앵커 + 마감 후 정리 요약",
    "steps": [
      "compose → 카테고리 '사례 공유' → 템플릿 '케이스 컨퍼런스' (CP01 구조 재사용)",
      "alias + 연령 버킷만 입력 (환자 식별 필드 없음)",
      "이미지 첨부: EXIF strip + 익명화 확인 체크",
      "논점마다 지침 포인트 앵커 0-3개 연결",
      "가시성 선택 (기본 hospital / public_verified 는 익명 강제) → 게시 → 마감 → 정리 요약"
    ],
    "acceptance": [
      "환자 식별자 입력 필드가 폼에 존재하지 않고 aliasGuard 규칙만 사용된다",
      "PHI 패턴 포함 본문을 서버가 400 phi_detected 로 거부한다",
      "phiScrubbed 는 서버만 설정하고 클라이언트 제공 값은 폐기된다",
      "이미지 EXIF/위치 메타데이터가 제거된다",
      "익명화 확인 체크 없이는 이미지 첨부가 완료되지 않는다",
      "정확한 나이·생년월일 입력 필드가 없고 연령 버킷만 존재한다",
      "기본 가시성이 hospital 이고 public_verified 선택 시 익명이 자동 강제되어 해제할 수 없다",
      "논점 앵커에서 역방향으로 해당 케이스를 찾을 수 있다",
      "마감 시 신규 댓글이 잠기고 정리 요약(≤500자) 탭이 노출된다",
      "정리 요약도 F250 린트를 통과해야 저장된다",
      "F120 sticky + '교육·토론용' 카피가 유지된다",
      "신고 reason=phi 1건으로 즉시 숨김 처리된다",
      "CM02 physician 게이트를 통과하지 않으면 작성할 수 없다"
    ],
    "passing": false,
    "_persona_verified": false,
    "_research_origin": "docs/research/2026-08-12-community-hospital-gap.md (case tier-2 gate + PHI scrub) + CP01 + docs/plans/2026-08-12-community-hospital-guideline-plan.md"
  },
  {
    "id": "CM05",
    "category": "community",
    "phase": "P0",
    "priority": "P0",
    "description": "신고 · 숨김 · 임상 이의 처리 — UGC 안전망 (네트워크 쓰기와 동시 출시 필수)",
    "steps": [
      "신고 reason enum (phi/copyright/clinical_error/spam/abuse/other)",
      "phi·copyright 는 1건 즉시 숨김, 그 외는 관리자 액션",
      "관리자 큐: hide / dismiss / remove + append-only 감사 로그",
      "작성자 통지 + 이의 1회",
      "원내 메모 신고는 의국 champion 우선 라우팅"
    ],
    "acceptance": [
      "신고 사유가 phi/copyright/clinical_error/spam/abuse/other 열거형이다",
      "phi·copyright 신고 1건으로 게시물이 즉시 숨김된다",
      "그 외 사유는 관리자 액션으로만 숨겨지고 카운트 임계 자동 숨김 경로가 없다",
      "숨김 게시물은 작성자에게 모더레이션 chip 과 함께 보이고 타인에게는 404 다",
      "숨김은 삭제가 아니며 검토 큐에 보존된다",
      "모든 모더레이션 결정이 append-only 감사 로그(주체·시각·대상·before/after 해시)에 남고 삭제할 수 없다",
      "감사 로그에 본문이 복사되지 않고 해시만 저장된다",
      "신고자 신원이 작성자에게 노출되지 않는다",
      "비-관리자가 모더레이션 큐에 접근하면 큐의 존재가 노출되지 않는다",
      "신고 rate limit (사용자당 20/h) 이 적용된다",
      "작성자가 결정에 1회 이의를 제기할 수 있다",
      "adaptation 대상 신고는 champion 우선 라우팅 후 전체 모더레이션으로 에스컬레이션된다",
      "CM01/CM03/CM04/HP05 와 동시 출시 가능하다 (Phase 0 로컬 신고 큐 포함)"
    ],
    "passing": false,
    "_persona_verified": false,
    "_research_origin": "docs/research/2026-08-12-community-hospital-gap.md (moderation risk) + docs/ARCHITECTURE_COMMUNITY_HOSPITAL.md §4.4/§7.7 + docs/plans/2026-08-12-community-hospital-guideline-plan.md"
  },
  {
    "id": "CM06",
    "category": "community",
    "phase": "P1",
    "priority": "P1",
    "description": "임상 리액션 시그널 롤업 — 도움됨/의문/최신화 필요 3종 고정 집계 + 분과 다이제스트 (좋아요 없음, 앱 해석 문구 생성 없음)",
    "steps": [
      "ClinicalReaction enum 3종 정의 (helpful/question/needs_update)",
      "사용자당 대상당 1개, 멱등 부여·취소",
      "포인트 헤더 집계 배지 (중립 카운트)",
      "표본 임계 미만 집계 비노출",
      "분과 다이제스트 목록 (편집 X)"
    ],
    "acceptance": [
      "리액션이 helpful/question/needs_update 3종으로 고정되고 좋아요·임의 이모지가 없다",
      "사용자당 대상당 1개이며 멱등하게 취소·재부여된다",
      "리액션한 사용자의 PII 노출이 0 이고 집계 수치만 반환된다",
      "포인트 배지가 중립 카운트만 표시하고 앱이 생성한 판정 문구가 없다",
      "표본 5 미만이면 집계가 비노출되고 '집계 표시 기준 미달' 이 표시된다",
      "분과 다이제스트가 목록만 제공하고 순위 근거를 임상 서술로 편집하지 않는다",
      "리액션이 검색·추천의 임상적 가중치로 사용되지 않는다",
      "지침 개정 전후 리액션이 버전별로 구분 표기된다",
      "레거시 upvotes 가 helpful 로 매핑되고 기존 테스트가 수정 없이 통과한다"
    ],
    "passing": false,
    "_persona_verified": false,
    "_research_origin": "KR_APP_PATTERNS §3 + docs/ARCHITECTURE_COMMUNITY_HOSPITAL.md §6.3 + docs/plans/2026-08-12-community-hospital-guideline-plan.md"
  },
  {
    "id": "HP05",
    "category": "hospital",
    "phase": "P0",
    "priority": "P0",
    "description": "원내 적용 메모 — 지침 지점에 연결된 원내 주석 (학회 카드 비파괴, divergence 표기, hospitalProtocols compat)",
    "steps": [
      "HospitalAdaptation 생성 (baseGuidelineId + pointKey, 기본 private/draft)",
      "divergence 선택 (aligned / narrower / broader / differs / unspecified)",
      "자작 prose 본문 작성 — 붙여넣기 가드 · PHI · F250 통과",
      "게시 → 학회 카드 아래 별도 컨테이너 렌더 + '원내 적용 메모 · 학회 지침 아님' 배지",
      "레거시 hospitalProtocols 행은 compat 어댑터로 '지침 연결 없음' 렌더"
    ],
    "acceptance": [
      "원내 메모 존재 여부와 무관하게 학회 카드 렌더가 불변이다 (스냅샷 테스트)",
      "adaptation 이 society 콘텐츠를 대체·접기·취소선 처리하는 경로가 0건이다",
      "메모 컨테이너에 '원내 적용 메모 · 학회 지침 아님' 배지 + 병원/의국 + 버전 + 최종 검수일이 항상 표시된다",
      "신규 HP05 레코드는 baseGuidelineId 없이 생성되지 않는다 (서버 400)",
      "레거시 행은 baseGuidelineId=null 로 '지침 연결 없음' + '연결하기' 액션과 함께 정상 렌더된다",
      "15어절 초과 붙여넣기 또는 인앱 지침 뷰어 출처 붙여넣기 시 저장이 차단된다",
      "PHI·F250 위반을 서버가 400 으로 거부한다",
      "편집 시 version 이 증가하고 immutable revision 행이 기록된다",
      "비-소속 병원 사용자의 조회가 0행을 반환한다 (RLS, 존재 비노출)",
      "신규 레코드 기본값이 visibility=private, status=draft 이고 draft 는 작성자에게만 보인다",
      "오프라인 작성분은 복구 시 draft 로 업로드되고 자동 게시되지 않는다",
      "작성자가 병원을 떠나도 메모가 병원 소유로 유지된다",
      "기존 hospitalProtocols 관련 테스트가 수정 없이 통과한다"
    ],
    "passing": false,
    "_persona_verified": false,
    "_research_origin": "docs/research/2026-08-12-community-hospital-gap.md (P0 HP05) + HOSPITAL_MODES tip layer + docs/ARCHITECTURE_COMMUNITY_HOSPITAL.md §2.2/§8.1 + docs/plans/2026-08-12-community-hospital-guideline-plan.md"
  },
  {
    "id": "HP06",
    "category": "hospital",
    "phase": "P0",
    "priority": "P0",
    "description": "선택 공유 — 원내 메모를 user/circle/department grant + 역할 + 만료 + 취소 + 열람 감사로 지정 공유",
    "steps": [
      "메모 상세 → '받는 사람 지정'",
      "대상 선택 (개인 / 서클(invite_only) / 분과) + 역할 (viewer/editor/admin)",
      "만료 설정 (링크 공유는 만료 필수, 최대 30일, 단일 사용)",
      "공유 → 수신자 인박스 알림",
      "작성자 '공유 현황' 에서 열람 로그 확인 및 취소"
    ],
    "acceptance": [
      "새 메모의 기본값이 private 이고 조치 없이 타인에게 보이는 경로가 없다",
      "named user / circle / department grant 로만 타 사용자 읽기가 가능하다",
      "역할 3종이 강제되고 작성자는 암묵적 admin 이며 강등될 수 없다",
      "viewer·editor 는 재공유할 수 없고 admin 재공유도 원 레코드 가시성 상한을 넘지 못한다",
      "만료 후 읽기가 거부되고 수신자에게 tombstone 이 보이지 않는다",
      "취소는 즉시 반영되고 감사를 위해 행 자체는 보존된다",
      "공유 링크 토큰이 단일 사용·만료 필수·동일 병원 인증 멤버만 상환 가능하며 상환이 감사 로그에 남는다",
      "크로스-테넌트 grant 발행이 불가능하다",
      "수신자 검색 결과에 실명·이메일 전체가 노출되지 않는다",
      "병원 전체 공개는 명시적 확인 단계를 거치며 수신자 확인 UI 없는 일괄 공유 경로가 없다",
      "시스템 공유 시트에 딥링크만 올라가고 본문이 포함되지 않는다",
      "공유 뷰에 수신자 핸들 + 시각 워터마크가 표시된다",
      "작성자가 열람 감사 로그를 볼 수 있고 수신자는 로깅 사실을 사전 고지받는다",
      "50명 이상 지정 시 확인 모달과 rate limit 이 적용된다"
    ],
    "passing": false,
    "_persona_verified": false,
    "_research_origin": "2026-08-12 user request (share to specific people) + docs/ARCHITECTURE_COMMUNITY_HOSPITAL.md §2.3/§7.1 + docs/plans/2026-08-12-community-hospital-guideline-plan.md"
  },
  {
    "id": "HP07",
    "category": "hospital",
    "phase": "P1",
    "priority": "P1",
    "description": "의국 champion 검수 + 신선도 — 검수 서명 + revision diff + 90일 amber / 180일 red 배지",
    "steps": [
      "champion 롤 지정 (physician + 소속 검증)",
      "검수 목록에서 메모 확인 → reviewedBy/reviewedAt 서명",
      "본문 수정 시 미검수로 자동 회귀",
      "lastVerifiedAt 경과에 따른 신선도 배지 자동 부여",
      "revision diff 열람"
    ],
    "acceptance": [
      "champion 롤이 physician 티어 + 소속 검증을 통과해야 부여된다",
      "검수 전 published 메모에 '미검수' chip 이 노출된다",
      "검수 완료 시 검수자·검수일 배지가 표시된다",
      "검수 후 본문 수정 시 상태가 자동으로 미검수로 회귀한다",
      "90일 경과 amber / 180일 경과 red 배지가 자동 부여된다",
      "신선도 경과 메모가 champion 목록 상단에 재검수 대상으로 노출된다",
      "revision 히스토리에서 이전 버전과의 텍스트 diff 를 볼 수 있다",
      "검수 이력(주체·시각·버전)이 삭제 불가능하게 보존된다",
      "champion 이 없는 분과에서도 작성·열람이 차단되지 않고 배지로만 구분된다",
      "champion 자가 검수는 허용되되 감사 로그에 '자가 검수' 로 표기된다"
    ],
    "passing": false,
    "_persona_verified": false,
    "_research_origin": "docs/research/2026-08-12-community-hospital-gap.md (P1 HP07) + insurance freshness pattern + docs/plans/2026-08-12-community-hospital-guideline-plan.md"
  },
  {
    "id": "HP08",
    "category": "hospital",
    "phase": "P1",
    "priority": "P0",
    "description": "층위 충돌 표시 — divergence 별 학회 우선 배너 + 정보 위계 고정 + 개정 감지 재검수 플래그",
    "steps": [
      "divergence 값 → 배너 문구 매핑 (ARCHITECTURE §6.2 표와 1:1)",
      "학회 → 원내 → 개인 의견 렌더 순서 고정",
      "deep-link CTA '학회 원문 열기'",
      "지침 version/version_status 변경 감지 → '원문 개정됨' + 재검수 플래그",
      "앵커 미해석 시 '연결 확인 필요' + 배너 억제"
    ],
    "acceptance": [
      "렌더 순서가 학회 → 원내 → 개인 의견으로 고정된다 (스냅샷 테스트로 순서 잠금)",
      "adaptation 이 society 텍스트를 대체하는 코드 경로가 0건이다",
      "divergence 값별 배너가 설계 문서 표와 1:1 대응하고 문자열이 단일 i18n 키로 관리된다",
      "differs 인 경우 '학회 원문이 공식 기준' 취지 배너와 원문 열기 CTA 가 함께 노출된다",
      "모든 배너 문구가 F250 금지어를 포함하지 않는다",
      "지침 version 또는 version_status 변경 시 연결 메모가 '원문 개정됨' + 재검수 플래그로 전환된다",
      "지침이 superseded 되어도 원내 메모가 자동 삭제되지 않는다",
      "앵커 미해석 시 '연결 확인 필요' 를 표시하고 divergence 배너를 추측 없이 억제한다",
      "검색 결과·북마크·공유 프리뷰에서도 원내 메모 배지가 누락 없이 유지된다",
      "divergence 가 섞인 다수 메모에서 differs > narrower/broader > aligned 순으로 배너가 승격된다",
      "official_url 이 dead link 이면 '학회 링크 확인 필요' 가 표기된다",
      "사용자 테스트(n≥8, 학생 3 포함)에서 '이 화면의 학회 공식 문구는 무엇인가' 정답률이 100% 이다"
    ],
    "passing": false,
    "_persona_verified": false,
    "_research_origin": "docs/research/2026-08-12-community-hospital-gap.md (P1 HP08 society-first) + LEGAL.md §2 + docs/ARCHITECTURE_COMMUNITY_HOSPITAL.md §6 + docs/plans/2026-08-12-community-hospital-guideline-plan.md"
  }
]
```

---

> 교육·참고용 · 진료 판단은 의료진의 책임입니다.
