# 커뮤니티 2.0 + 병원별 가이드라인 커스터마이징 — 상세 계획

> **상태**: 계획 v1 · **작성일**: 2026-08-12 · **요청**: 의료 종사자 간 토론·케이스 공유 + 병원별 가이드라인 수정·선택 공유  
> **연관**: [`HOSPITAL_MODES.md`](../../research/HOSPITAL_MODES.md) · [`USER_GUIDE_HOSPITAL_PROTOCOLS.md`](../../USER_GUIDE_HOSPITAL_PROTOCOLS.md) · [`LEGAL.md`](../../LEGAL.md) · `features.json` HM01–04 · 커뮤니티 Round 44

---

## 1. 한 줄 요약

GuideOne 은 이미 **커뮤니티 PoC**(6 카테고리·댓글·PHI 가드)와 **의국 프로토콜**(병원/분과 공개 범위)의 뼈대가 있다.  
이번 계획은 그 위에 세 축을 **의도적으로 연결**한다:

1. **가이드라인 앵커 토론** — "이 권고가 우리 병원/이 환자군에는 안 맞는 것 같다"를 **학회 가이드라인 메타데이터에 붙여** 논의
2. **케이스·집중 토픽 허브** — 의국회의·자유 토론·Must-read 큐레이션을 **면허 인증 사용자**가 자유롭게 탐색
3. **병원 포크 + 선택 공유** — 학회 baseline 대비 **우리 병원 변형**을 diff 로 보고, **특정 사람/그룹**에게만 공유

**핵심 원칙 (LEGAL §0)**: 학회 가이드라인 본문은 저장·수정하지 않는다. 병원 변형은 **별도 UGC 레이어**(회색 뱃지)로만 존재한다.

---

## 2. 사용자 요청 → 기능 매핑

| 사용자 표현 | 해석 | 기존 자산 | 갭 |
|---|---|---|---|
| "가이드라인 포인트에서 안 맞는 것 같다" | 학회 권고 vs 현장 경험 토론 | `CommunityNotes` (가이드라인 detail 부속), `note` 카테고리 | **앵커(섹션/키워드) 단위** 스레드 없음, 작성 UX 없음(시드만) |
| "이런 환자에서는 조금 안 맞는다" | 환자군·예외 상황 논의 (PHI 없이) | `case` 카테고리, F250/PHI 가드 | **가이드라인↔케이스 크로스링크** 없음, "예외 상황" 템플릿 없음 |
| "케이스 발표 등 자유롭게" | 의국회의·증례 토론 | `CP01` 케이스 발표 **개인 준비** 도구, `case` 커뮤니티 카테고리 | **커뮤니티 게시 ↔ 발표 템플릿** 연결 없음, 구조화 필드 부족 |
| "집중해서 봐야 할 것들" | Must-read / 핀 / 주간 큐레이션 | ReactionBar, 북마크, `readLater` | **의국·분과별 큐레이션 보드** 없음 |
| "병원별 가이드라인 다를 수 있다" | Hospital fork | `HM02` config 변수, `profile/protocols` UGC | **학회 baseline 대비 diff UI** 없음, **포인트 단위 오버라이드** 없음 |
| "수정해서 반영" | Champion 편집 + 버전 | protocols CRUD + revision (Phase 1) | **승인 워크플로(champion)** 미완, **가이드라인 카드와 side-by-side** 없음 |
| "특정 사람에게 공유" | ACL 기반 공유 | visibility: hospital / department / draft | **`invite` / `named_group` / deep link share** 없음 |

---

## 3. 현재 구현 인벤토리 (2026-08-12)

### 3.1 커뮤니티 (Phase 0 — 로컬)

| 구성요소 | 경로 | 상태 |
|---|---|---|
| 피드 6카테고리 | `communityCategories.ts` | note / board / case / quiz / career / anonymous |
| 피드 UI | `app/(tabs)/community/*` | 탭 숨김(5탭 IA)이나 라우트 유지 |
| 작성 | `compose.tsx`, `story-compose.tsx` | PHI·F250·이미지 가드 |
| 댓글 | `userPosts.ts` + `noteComments` | 로컬 persist |
| 가이드라인 연결 | `CommunityNotes.tsx` | **읽기 전용** 시드 노트, guidelineId 필터 |
| 임상팁 브리지 | R216 `communityDepartments.ts` | 과/직업 필터 |

**한계**: Supabase sync 없음 · 면허 게이트 느슨 · 가이드라인 detail 에서 **새 토론 시작** 불가 · 서버 모더레이션 없음.

### 3.2 병원·프로토콜

| 구성요소 | 경로 | 상태 |
|---|---|---|
| Config 변수 (D2B, sepsis 1h/3h) | `HM02`, `hospitalConfig.ts` | ✅ shipped |
| 의국 프로토콜 CRUD | `profile/protocols/*`, `hospitalProtocols.ts` | ✅ 로컬 + 백엔드 스캐폴드 |
| Multi-tenant RLS | `HM04`, `004_hospital_protocols.sql` | ✅ migration 준비 |
| 면허 3-tier | `HM01`, `profile/license/*` | ✅ UI + backend queue |
| Hospital modes 연구 | `HOSPITAL_MODES.md` | champion + crowdsource hybrid 권장 |

**한계**: 프로토콜이 **독립 문서** — 학회 가이드라인과 **diff/링크** 없음 · 공유 범위가 hospital/department/draft 3단계뿐.

### 3.3 관련 but 별도

- `CP01` 케이스 발표 템플릿 — **개인 준비** (SOAP/ISBAR), 커뮤니티 미연동
- `PG01` paging — 의국 메시징은 **카톡 대체 아님** (HOSPITAL_MODES HM-R03)
- JTBD-4 / Phase 3 "노하우 레이어" — PRD 에 예정, **이번 계획이 구체화**

---

## 4. 제품 비전 — "3-layer clinical knowledge"

```
┌─────────────────────────────────────────────────────────────┐
│  Layer A — 학회 가이드라인 (blue)                           │
│  메타데이터 + deep link ONLY · 수정 불가 · 전국 공통         │
└───────────────────────────┬─────────────────────────────────┘
                            │ anchor (guideline_id + anchor_key)
┌───────────────────────────▼─────────────────────────────────┐
│  Layer B — 병원 포크 (gray)                                 │
│  우리 병원/분과 변형 · champion 승인 · diff vs Layer A       │
│  visibility: hospital | department | group | named_users     │
└───────────────────────────┬─────────────────────────────────┘
                            │ link / cite
┌───────────────────────────▼─────────────────────────────────┐
│  Layer C — 커뮤니티 토론 (amber)                            │
│  경험·예외·케이스 · PHI 0 · F250 · 익명 handle               │
│  types: guideline_point | case_conference | must_read        │
└─────────────────────────────────────────────────────────────┘
```

**충돌 시 UI 규칙** (HOSPITAL_MODES 부록 A): Layer A 우선 표기 + "병원 변형 · 토론은 참고" disclaimer. Layer B/C 는 **절대** "권고/처방" 동사 사용 금지 (F250).

---

## 5. Epic CM — Clinical Community 2.0

### CM02 · 가이드라인 포인트 토론 (Guideline Point Thread)

**JTBD**: 전공의가 STEMI 가이드라인 D2B 권고를 보다가 "우리 cath lab 스케줄 때문에 90분이 현실적이지 않다"고 **같은 병원 동료**와 논의.

#### 5.1 사용자 스토리

| ID | As a… | I want to… | So that… |
|---|---|---|---|
| CM02-01 | Tier-2 physician | 가이드라인 detail 에서 "이 부분 토론" 시작 | 해당 권고 맥락을 잃지 않고 질문 |
| CM02-02 | Tier-2 physician | 토론 목록을 **앵커별**로 필터 | 같은 쟁점만 모아 읽기 |
| CM02-03 | R3+ | "도움됨" 많은 댓글을 상단 고정 | 현장 consensus 빠르게 파악 |
| CM02-04 | Any verified | PHI 없이 "이런 환자군" 태그 선택 | 개인정보 없이 예외 논의 |

#### 5.2 UX 흐름

1. 가이드라인 detail (`/guidelines/[id]`) 하단 — 기존 `CommunityNotes` 아래 **「이 가이드라인 토론 N건」** CTA
2. **새 토론** → 앵커 선택:
   - `전체` / `진단 기준` / `치료 알고리즘` / `약물` / `주의사항` / `기타(키워드 입력)`
   - **학회 본문 인용 금지** — 앵커는 **섹션 라벨 + 사용자 1줄 요약**(max 80자)만
3. 토론 타입 칩: `현장 불일치` · `예외 상황` · `병원 프로토콜 질문` · `일반`
4. 환자군 태그 (선택, PHI 아님): `고령` · `CKD` · `임신` · `항응고 중` · `다약제` · `기타(자유)`
5. 스레드 detail → 댓글 · ReactionBar · **「관련 병원 프로토콜 보기」**(있으면)

#### 5.3 데이터 모델 (Phase 1 Supabase)

```ts
interface GuidelineThread {
  id: string;
  guideline_id: string;           // Layer A id
  anchor_key: 'diagnosis' | 'algorithm' | 'meds' | 'cautions' | 'custom';
  anchor_summary_ko: string;      // max 80, no quote from society body
  thread_type: 'mismatch' | 'exception' | 'protocol_q' | 'general';
  patient_context_tags: string[]; // controlled vocabulary
  hospital_code: string | null;   // null = public (Tier-2+ only)
  visibility: 'public' | 'hospital' | 'department' | 'group';
  author_handle: string;          // anonymous, no PII
  author_segment: Segment;
  body_ko: string;
  created_at: string;
  pinned_reply_id?: string;
}
```

#### 5.4 Acceptance

- [ ] 가이드라인 detail 에서 스레드 시작 시 `guideline_id` + `anchor_key` 자동 저장
- [ ] F250 + PHI grep 통과 (제목·본문·댓글)
- [ ] Tier-0/1 은 **읽기만**, Tier-2+ 작성
- [ ] `hospital` visibility 시 RLS 로 타 병원 SELECT 0행
- [ ] 학회 URL deep link + F120 footer 항상 표시

---

### CM03 · 케이스 컨퍼런스 보드 (Case Conference)

**JTBD**: 외과 R2 가 의국회의 전 **증례 토론 글**을 올리고, 동료가 가이드라인·점수 링크로 답한다.

#### 5.5 CP01 연동

| CP01 (개인) | CM03 (커뮤니티) |
|---|---|
| SOAP/ISBAR 템플릿 작성 | 동일 템플릿 → **「커뮤니티에 올리기」** export |
| 질환명 → 가이드라인 제안 | 게시 시 `linked_guideline_ids[]` 자동 첨부 |
| 로컬 메모 | `case` 카테고리 + 구조화 필드 |

#### 5.6 구조화 필드 (case 카테고리 확장)

```ts
interface CaseConferencePost extends UserPost {
  category: 'case';
  template: 'soap' | 'isbar' | 'free';
  sections: {
    presentation?: string;   // S — PHI guard
    assessment?: string;       // A — "가이드라인과 다른 점" 강조
    questions?: string;        // 토론 질문
  };
  linked_guideline_ids: string[];
  linked_score_ids: string[];
  deidentified_confirmed: boolean; // 필수 체크박스
}
```

#### 5.7 탐색 UX

- 커뮤니티 → **「증례·토론」** 탭 (case + guideline_point 통합 필터)
- 분과 · 병원 · `must_read` · `이번 주 활발` 정렬
- **Must-read**: 분과 R3+ 또는 champion 이 pin (병원/workspace scope)

#### 5.8 Acceptance

- [ ] CP01 → CM03 원탭 게시 (필드 매핑)
- [ ] `deidentified_confirmed` 없으면 submit 차단
- [ ] 이미지 첨부 시 PHI confirm dialog (기존 compose 유지)
- [ ] linked guideline → tap 시 detail (본문 X, 메타+링크)

---

### CM04 · Must-read & 집중 토픽

**JTBD**: ER 인턴이 당직 전 **「이번 주 ER must-read 5」** 를 한 화면에서 본다.

| 소스 | Must-read 후보 |
|---|---|
| Champion pin | 병원 프로토콜 · 공지 스레드 |
| Reaction 집계 | `도움됨` ≥ N (주간) |
| Guideline update | 개정 알림 연동 스레드 |
| 수동 | R3+ 「팀에게 공유」|

**UI**: `community/must-read.tsx` — 병원+분과 scope, 주간 리셋, 오프라인 캐시.

---

### CM05 · 커뮤니티 IA 재배치

현재 5탭 IA 에서 community 탭 숨김 → **재노출 전략**:

| 옵션 | 설명 | 권장 |
|---|---|---|
| A | 하단 5탭에 「토론」추가 (6탭) | ❌ 인지 부 burden |
| B | **가이드라인 detail + 홈 위젯** 진입 중심, 커뮤니티는 `/community` deep link | ✅ Phase 1 |
| C | 내 정보 → 「의료자 토론」 | ✅ 보조 진입 |

**Phase 1**: Tier-2+ 사용자 홈에 **`CommunityGlance`** 위젯 (must-read 3건 + 미답변 내 스레드).

---

## 6. Epic HM — Hospital Guideline Fork & Share

### HM05 · 학회 baseline 대비 병원 포크 (Guideline Fork)

**JTBD**: 순환기 R3 가 KSC STEMI 가이드라인 옆에 **「우리 ED activation flow」** 를 diff 로 붙인다.

#### 6.1 Fork ≠ 본문 수정

| 허용 | 금지 |
|---|---|
| Layer B markdown UGC (자체 작성) | Layer A 메타/본문 overwrite |
| `fork_of_guideline_id` + `override_points[]` | 학회 권고문 15단어+ 인용 |
| Config 변수 (HM02) + narrative 보충 | "학회보다 우선" 카피 |

#### 6.2 Override point 스키마

```ts
interface ProtocolOverridePoint {
  id: string;
  fork_of_guideline_id: string;
  anchor_key: string;              // CM02 와 동일 vocabulary
  society_summary_ko: string;      // **사용자 작성 1줄** (인용 X)
  hospital_variant_ko: string;     // 우리 병원 practice (max 500자)
  rationale_ko?: string;         // 왜 다른지 (교육 목적)
  evidence_links?: string[];     // URL only (PubMed, intranet — Phase 2)
}
```

#### 6.3 Diff UI (`profile/protocols/[id]` 확장)

```
┌──────────────────────────────────────────┐
│ 🔵 학회 baseline (링크)                  │
│    D2B 목표: 90분 (KSC 가이드라인)       │
├──────────────────────────────────────────┤
│ ⚪ 우리 병원 변형 (v3 · 2026-05)         │
│    D2B 목표: 60분 (cath 상시)            │
│    근거: cath lab 24h 상주               │
└──────────────────────────────────────────┘
```

- Side-by-side (모바일: stacked cards)
- **「토론 열기」** → CM02 스레드 pre-filled anchor

#### 6.4 Champion 워크플로 (HOSPITAL_MODES §7)

```
draft → proposed → published
         ↑ champion approve
         ↓ reject + reason
```

- 90일 미갱신 → stale 배지 (HM02 패턴 재사용)
- Dose/token 변경 diff → `clinical-validator` 큐 (자동 flag)

---

### HM06 · 선택 공유 (Selective Share ACL)

**JTBD**: 작성자가 프로토콜/토론을 **「심장내과 R2–R4 + 김○○ 전공의」** 에만 공유.

#### 6.5 Visibility 확장

```ts
type ShareVisibility =
  | 'draft'           // 본인
  | 'named_users'     // user_id[] (max 20)
  | 'group'           // workspace group id
  | 'department'      // 기존
  | 'hospital'        // 기존
  | 'link'            // expiring token URL (7일, view-only)
  ;
```

#### 6.6 Group 모델

```ts
interface ShareGroup {
  id: string;
  hospital_code: string;
  name: string;                    // "심장 R2 라운드"
  member_user_ids: string[];
  created_by: string;
  max_members: 50;
}
```

**UX**:
- 공유 시트: **사람 검색** (병원 내 handle) · **그룹 선택** · **링크 복사**
- 수신자: 알림(in-app) + 선택적 카카오 share-out (deep link, 메시징은 카톡)

#### 6.7 RLS 정책 (Postgres)

```sql
-- SELECT allowed if:
--   visibility = 'hospital' AND user.member_of(hospital_code)
--   OR visibility = 'department' AND user.dept matches
--   OR visibility = 'named_users' AND user.id = ANY(shared_user_ids)
--   OR visibility = 'group' AND user.id IN group_members
--   OR visibility = 'link' AND valid_token AND NOT expired
```

---

### HM07 · 가이드라인 detail 통합 뷰

가이드라인 detail 화면 **3탭**:

| 탭 | 내용 |
|---|---|
| 개요 | 기존 메타 + deep link + HM02 timer |
| 우리 병원 | HM05 fork (있으면) + protocols list |
| 토론 | CM02 threads + CommunityNotes |

---

### HM08 · 버전 비교 & 감사

- Protocol revision diff (markdown line diff, Phase 1)
- `audit_log` append-only (누가 공유 ACL 변경했는지)
- 계정 탈퇴 시: UGC anonymize, hospital 소유권 유지 (USER_GUIDE FAQ)

---

## 7. 인증·접근 제어 매트릭스

| 기능 | Tier-0 | Tier-1 Student | Tier-2 Physician | Tier-3 Hospital staff |
|---|---|---|---|---|
| 학회 가이드라인 검색 | ✅ | ✅ | ✅ | ✅ |
| 커뮤니티 읽기 (public) | ✅ | ✅ | ✅ | ✅ |
| 커뮤니티 작성 | ❌ | ❌ (읽기만) | ✅ | ✅ |
| Hospital 스코프 읽기 | ❌ | ❌ | ✅ (membership) | ✅ |
| Protocol 작성 | ❌ | ❌ | ✅ | ✅ |
| Protocol publish | ❌ | ❌ | propose | champion approve |
| named_users 공유 | ❌ | ❌ | ✅ | ✅ |
| Must-read pin | ❌ | ❌ | ❌ | champion / R4+ |

---

## 8. 법무·SaMD·저작권 가드 (필수)

| 가드 | 적용 |
|---|---|
| F250 | 모든 UGC 입력·댓글·프로토콜 — action verb compile + ESLint |
| F120 | 모든 clinical/community 화면 DisclaimerFooter |
| PHI | `looksLikePhi` — 성씨·주민번호·전화·차트번호 |
| §1.1 | 학회 본문 DB 저장 금지 — fork UI 에도 inline 본문 X |
| §1.1 #3 | 15단어 미만 인용 + 출처 — override point 에서 **사용자 재서술** 강제 |
| SaMD | "이 환자에게" 금지 → "이런 환자군에서" / "현장에서는" |
| 면책 | Layer B/C 상단: **「학회 가이드라인·공식 protocol 우선」** |
| PIPA | 공유 링크 view log — 최소 수집, 30일 retention option |
| Moderation | 신고 → hide (기존 ReactionBar) + champion queue (Phase 1) |

---

## 9. 기술 아키텍처 (Phase 1)

### 9.1 Backend (FastAPI + Supabase)

| Router | 엔드포인트 |
|---|---|
| `community/threads` | CRUD + list by guideline_id |
| `community/cases` | structured case posts |
| `protocols/forks` | override points + revision |
| `sharing/groups` | group CRUD + ACL |
| `sharing/invites` | token link generate/revoke |

**RLS**: HM04 패턴 재사용 — `hospital_code` + `visibility` + junction tables.

### 9.2 Mobile

| 신규/수정 | 파일 |
|---|---|
| Guideline detail 3탭 | `app/(tabs)/guidelines/[id].tsx` |
| Thread compose | `app/community/thread/compose.tsx` |
| Must-read | `app/community/must-read.tsx` |
| Share sheet | `ui/organisms/ShareAclSheet.tsx` |
| Fork diff | `ui/molecules/GuidelineForkDiff.tsx` |
| Stores | `stores/guidelineThreads.ts`, `stores/shareGroups.ts` |
| CP01 bridge | `features/casePresentation/exportToCommunity.ts` |

### 9.3 Sync 전략

- Phase 0: 기존처럼 local-first + optimistic UI
- Phase 1: TanStack Query + Supabase realtime (댓글만)
- Offline: thread list + must-read 캐시 (본문은 secureStorage)

---

## 10. 구현 로드맵

### Phase 0.5 — Quick wins (로컬, Supabase 없이)

| # | 항목 | Effort | Impact |
|---|---|---|---|
| 1 | 가이드라인 detail → compose deep link (`?guidelineId=&anchor=`) | S | H |
| 2 | `case` 카테고리 구조화 필드 + CP01 export | M | H |
| 3 | Protocol `fork_of_guideline_id` optional 필드 + UI badge | S | M |
| 4 | Share visibility `named_users` mock (로컬 user pick list) | M | M |

### Phase 1 — Supabase + RLS (베타)

| Sprint | Deliverable |
|---|---|
| S1 | CM02 threads API + RLS + guideline detail 탭 |
| S2 | HM05 fork points + diff UI + champion propose/approve |
| S3 | HM06 groups + named share + link token |
| S4 | CM04 must-read + CommunityGlance 홈 위젯 |
| S5 | Moderation queue + community-moderator playbook |

### Phase 2 — 성숙

- Intranet PDF import (champion, HOSPITAL_MODES 옵션 3)
- ML dose-change flag → clinical-validator
- 메디스태프 SSO (OQ-HM-2)
- Revision diff UI + email digest

### Phase 3 — Enterprise

- Schema-per-tenant (빅5)
- 학회 partnership — dispute escalation to society

---

## 11. features.json 제안 delta

```json
{
  "CM02": {
    "category": "community",
    "phase": "Phase-1",
    "priority": "P0",
    "description": "가이드라인 포인트 토론 — anchor thread + patient context tags",
    "depends_on": ["HM01", "GL02"],
    "acceptance": [
      "guideline detail 에서 thread 시작 시 anchor_key 저장",
      "Tier-2+ 작성, Tier-0/1 읽기만",
      "hospital visibility RLS 격리",
      "F250/PHI 0 violations"
    ]
  },
  "CM03": {
    "category": "community",
    "phase": "Phase-1",
    "priority": "P0",
    "description": "케이스 컨퍼런스 — CP01 연동 + 구조화 case post",
    "depends_on": ["CP01", "CM02"]
  },
  "CM04": {
    "category": "community",
    "phase": "Phase-1",
    "priority": "P1",
    "description": "Must-read 큐 — champion pin + weekly digest"
  },
  "HM05": {
    "category": "hospital",
    "phase": "Phase-1",
    "priority": "P0",
    "description": "Guideline fork — override points + diff vs baseline",
    "depends_on": ["HM04", "protocols"]
  },
  "HM06": {
    "category": "hospital",
    "phase": "Phase-1",
    "priority": "P0",
    "description": "Selective share — named_users, group, expiring link",
    "depends_on": ["HM05", "HM01"]
  },
  "HM07": {
    "category": "hospital",
    "phase": "Phase-1",
    "priority": "P1",
    "description": "Guideline detail 3-tab (개요/우리병원/토론)"
  }
}
```

---

## 12. 페르소나 검증 (Rule B — 구현 전 5명)

| Persona | Daily-life impact (요약) |
|---|---|
| **intern-001 (ER PGY-1)** | 당직 중 가이드라인-현장 gap 을 R3 에 카톡 대신 스레드로 남김. friction: Tier-2 전까지 작성 불가 → 인턴은 읽기+멘션만 필요 |
| **r2-im-001** | 우리 병원 CKD 환자 anticoag 예외 토론 archive. risk: PHI 실수 → 환자군 태그 UX critical |
| **r3-sx-001** | 의국회의 case 를 CP01→CM03 으로 올려 토론. replaces: 카톡 PDF 전달 |
| **r4-anesth-001** | MH protocol fork diff 를 후배 그룹에 named share. friction: 그룹 멤버 관리 UI |
| **fel-sx-thoracic-001** | must-read pin 으로 division 교육. risk: stale fork 90일 배지 무시 |

**카테고리 커버**: 인턴 · R2 내과 · R3 외과 · R4 마취 · 펠로우 (5/8).

---

## 13. 성공 지표 (Phase 1 베타)

| Metric | Target |
|---|---|
| Guideline detail → thread 시작 전환율 | ≥ 3% of detail views |
| Thread with ≥1 reply within 72h | ≥ 40% |
| Hospital fork created (per hospital workspace) | ≥ 3 forks in first 30d |
| Named share 사용 (vs hospital-wide) | ≥ 25% of new protocols |
| PHI incident | 0 |
| F250 violation in UGC | 0 |

---

## 14. Open questions

| ID | Question | Owner |
|---|---|---|
| OQ-CM-1 | 커뮤니티 탭을 5탭 IA 에 다시 노출할 것인가, 위젯-only 로 갈 것인가? | product + ui-ux |
| OQ-CM-2 | 학생(Tier-1)에게 case **읽기** 허용 범위 — 교육 목적 public case? | legal |
| OQ-HM-1 | Champion 없는 병원 — auto-approve vs read-only hospital fork? | product |
| OQ-HM-2 | Expiring link 를 카카오로 share 시 PHI leak 책임 — watermark 필요? | legal |
| OQ-HM-3 | Override point 에 numeric dose 허용 범위 — auto-flag threshold? | clinical-validator |

---

## 15. 권장 다음 액션 (Operations Lead)

1. **Darren 확인**: §14 Open questions 3건 (IA·학생 읽기·champion 부재)
2. **Phase 0.5 스프린트** (1 PR): guideline detail → compose deep link + case 구조화 필드
3. **features.json** 에 CM02–CM04, HM05–HM07 등록 (passing: false)
4. **Supabase migration** `005_community_threads.sql`, `006_share_acl.sql` 스케치
5. Rule B 페르소나 5명 → `docs/persona-verification.md` 섹션 추가 (구현 PR 시)

---

> 교육·참고용. 학회 가이드라인·공식 병원 protocol 이 임상 결정의 기준입니다. Layer B/C 는 동료 경험 공유이며 진료 권고가 아닙니다.
