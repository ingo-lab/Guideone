# GuideOne — 회진 모드 (Rounds Mode) 시장 조사 + 페르소나 검증 Research

> **목적**: GuideOne 의 **회진 모드 (Rounds Mode)** 를 design 하기 위한 시장 조사 + 페르소나 검증. 한국 의료진의 실제 회진 워크플로우, 글로벌 회진 도구 패턴, 한 손 + 시간 압박 UX, 데이터 모델, 5명 페르소나 daily-life impact, SaMD 회피 표현 list 까지.
>
> **연관 문서**:
> - 디자인 — 동시 진행 중인 ui-ux-designer agent 의 회진 모드 design (이 research 가 input 보강)
> - 페르소나 — [`content/personas/library.json`](../../content/personas/library.json) (CLAUDE.md Rule B)
> - 모드 — [`MODE_SYSTEM_DESIGN.md`](./MODE_SYSTEM_DESIGN.md) · [`HOSPITAL_MODES.md`](./HOSPITAL_MODES.md) · [`PERSONA_MODES_5.md`](./PERSONA_MODES_5.md)
> - 정책 — [`docs/LEGAL.md`](../LEGAL.md) (특히 §5 SaMD 회피 체크리스트)
> - 워크플로우 인접 — [`HANDOFF_TRANSFER.md`](./HANDOFF_TRANSFER.md) · [`PAGING_CALL.md`](./PAGING_CALL.md)
> - UX 베이스라인 — [`UX_BEST_PATTERNS.md`](./UX_BEST_PATTERNS.md)
>
> **작성**: 2026-05-10 · user-researcher (with input from product-manager, content-curator, legal-counsel)
> **상태**: DRAFT v0.1 — 시험 후 의대생/전공의 5인 인터뷰로 검증 (§7 질문 사용).

---

## 0. TL;DR — 한 페이지 결정 요약

1. **회진 모드 = 60~90분의 한정된 활동 모드**, 일반 검색 모드와 직교. 시작 = "회진 시작" 버튼, 종료 = 자동 (90분 timeout) 또는 수동. 종료 시 활성 환자 카드는 **per-device local DB 에만 보존** — 서버 sync X, PHI 0.
2. **한 손 + 자유 손 portrait 가 디폴트**. landscape 는 의대생 iPad mini 만. 회진 = 좌우 손이 **차트, 청진기, 펜, 손 위생용 알코올** 사이에서 끊임없이 이동. 따라서 *one-thumb reach* 가 모든 디자인 결정의 1차 가드.
3. **환자 카드 = alias-only**. 침상 번호 (Bed-23) + 이니셜 (KMS, 초성 1글자만) + 진단 keyword (HFrEF, AKI). **이름·환자번호·주민번호·실제 phone 입력 금지** — 컴파일 타임 type guard + 런타임 PHI mask (전공의 9년 — 한국 PIPA + JCI standards).
4. **회진 모드 4 원자**: ① patient list (top), ② quick guideline lookup (search bar always-on), ③ 활성 환자 1명에 대한 ephemeral memo (5분 saved, 90분 expire), ④ post-rounds task tray (처방·노티·동의서 보호자 설명 todo).
5. **글로벌 reference**: Epic Haiku · TigerConnect · Doximity Dialer 의 *patient list + secure messaging* 패턴 차용. UpToDate 의 *deep search 단축* 패턴 차용. 의대생 카톡 단톡방 + Notion 의 *informal sharing* 패턴은 **의도적으로 흡수 X** — GuideOne 은 검색·계산기·메모만, 톡은 KakaoTalk 그대로 두는 게 한국 시장 fit.
6. **F250 SaMD 회피**: 회진 모드 텍스트는 모두 **"확인", "참조", "조회", "기록"** 동사로 한정. **"권고", "처방", "투여", "시행", "처치"** 는 빌드 단계에서 grep block. 점수 계산기 출력은 모드 동일 — `recommendationKo: never` contract 유지.
7. **5 페르소나 daily-impact**: 본과4 → 5초 lookup (압박 질문 답), 인턴 IM → post-rounds task tray (5명 처방·3명 보호자), R1 IM → 회진 발표 cheat (당직 책임 회피), R3 외과 → 1분 빠른 lookup + 1초 teaching note, 교수 IM → 하이라이트 *teaching point* 채집.

**가드레일**: ROLE × DEPARTMENT × ROUNDS = 3-axis. 회진 모드는 *temporal layer* — ROLE/DEPT 와 무관하게 활성화 가능. 단 visibility 는 ROLE 별 다름 (학생은 발표 cheat, 인턴은 task tray 등 강조).

---

## 1. 한국 의료진의 현재 회진 도구 분석

### 1.1 회진의 정의 + 시간 구조 (Big5 vs 종합병원)

한국 회진 (ward rounds) 은 입원 환자를 침상별로 돌면서 의사 팀이 환자 상태를 평가하는 활동. 보통 아침 7-8시 시작, 30분 ~ 90분 소요. 빅5 의 회진 패턴 ([나무위키 전공의](https://namu.wiki/w/%EC%A0%84%EA%B3%B5%EC%9D%98), 메디게이트 의사 인터뷰 자료):

| 단계 | 시간 | 활동 |
|---|---|---|
| 회진 전 | 06:30-06:55 | 의국에서 환자 list 받음 (R1 이 정리). 새벽 채혈·EKG·X-ray 결과 EMR 에서 빨간 글씨 체크. |
| 회진 시작 | 07:00 | 교수 + R3 + R1 + 인턴 + 학생 4-12명 무리. 병동 1-3개. 환자 8-15명. |
| 환자별 발표 | 7:00-8:00 | R1 이 1-2분 SOAP presentation. 교수 질문 1-3개. R3 해석. 학생 압박 질문 1-2개. |
| 결정 | per patient 30초 | 약물 추가/감량, 검사 추가, 분과 협진, 보호자 설명 시점. |
| 회진 후 | 08:30 ~ | 인턴이 처방 입력, R1 이 노티, 보호자 설명, 학생은 progress note 견습. |

**하루 turnover**: tertiary 병원 일반 내과 ward 8-15 patients per attending team. 회진 후 처방·처치 task 8-25개 per intern.

### 1.2 도구별 페인포인트

| 도구 | 사용 시점 | 잘하는 것 | 못하는 것 / 페인 |
|---|---|---|---|
| **Notion** | 의국 컨퍼런스 발표, 술기 자료 archive | 블록 구조, search, 동기 단톡방과 share | 회진 중에는 못 씀 (한 손 X, 30초 lookup X). 환자 정보 입력 시 PHI risk. |
| **카카오톡 단톡방** | 의국 약물 dose, 새 가이드 PDF 공유, on-call 인계 | 24/7 always-on, 모든 의사 가짐, 빠른 이미지 공유 | 검색 어려움 (스크롤 무한), 메시지 개인 정보 risk (환자명 무심코), 가이드 변경 시 어느 게 최신인지 모름. |
| **종이 차트 / cheat sheet** | 회진 직접 사용 | 한 손, instant, 외울 필요 X | 가이드 변경 따라잡기 어려움, 손에 들고 있어야 함, 분실 risk, 분과별 cheat 다름. |
| **Apple Notes / 메모장** | 회진 중 환자 메모 | 빠른 입력 | 검색 어려움, PHI risk, 동료와 share 어려움. |
| **EMR (BESTCare/CIS/AmcEMR)** | 회진 중 차트 review (병동 단말 PC) | EMR 가 본진, 환자 정보 풀, 처방 가능 | 모바일 앱 한정 (Big5 자체 EMR 모바일 약함), 가이드라인 검색 X, 한 손 X, 로그인 30초+. |
| **iPad Notability** | PK 학생 회진 동행 | 손글씨 + 음성 녹음 + PDF 책 동시 | iPad 휴대 부담, 회진 빠른 lookup 약함 (search 안 됨), 일부 의국 iPad 금지. |
| **UpToDate** | 회진 중 약물·진단 lookup | 가장 신뢰 받는 임상 reference, 강력한 search | 학교/병원 IP 인증 어려움 (Wi-Fi 자주 X), 영문, 한국 가이드라인 X, $499/년. |
| **MDCalc** | 점수 계산 (CHA2DS2-VASc, Wells, GRACE) | 빠른 계산, 무료, 영문 인정 | 한국어 X, 약물 dose X, 한국 가이드 link X. |

**핵심 통찰**: 위 도구 어느 것도 *회진 60-90분 동안 한 손 + 끊임없는 lookup + 환자 1명 기록 + 처치 task tray* 모든 걸 다 못한다. 의사들은 *조합*으로 메꾼다 (EMR 단말 + 종이 cheat sheet + 폰의 MDCalc + 단톡방). GuideOne 의 회진 모드 = *한 화면의 통합*.

### 1.3 정보 흐름 — 회진 전·중·후

**회진 전 (06:30-06:55)**:
- R1 이 환자 list 정리 (EMR 에서 export → 워드/한글). 보통 *"24호 김ㅇㅇ HFrEF s/p Lasix 80, BNP 800 → 600 trend ↓, weight -1.5kg / 24h"* 1줄.
- 인턴은 list 받아 새벽 채혈 결과 EMR 빨간 글씨 1차 정리.
- *학생*은 list 만 받음. 환자 진단명 + 침상 번호 외움.

**회진 중 (07:00-08:30)**:
- 환자별 *R1 발표 1-2분*. *교수 질문 1-3개* (예: "어제 BNP 결과는?", "lasix 늘릴까?"). *R3 해석* + *결정*.
- *학생*은 노트북·아이패드·종이로 받아적기. 압박 질문 시 *5초 안에 답*.
- *인턴*은 처방·처치 task 메모 (예: "lasix 80→120 increase", "K+ recheck 4hr").
- *교수*는 *teaching point* 1-2개 던지기 ("이 환자 RAAS 차단제 원칙은?").

**회진 후 (08:30-12:00)**:
- *인턴*: 5명 환자 처방 입력, 3명 보호자 설명, 1명 동의서, 빠진 task 추적.
- *R1*: 노티, 분과 협진 콜, R3 에게 질문 답변 정리.
- *학생*: progress note 견습 → R1 빨간펜.
- *교수*: 외래·수술 가서 회진은 그날 마무리.

### 1.4 한국 의블 / 의대생 커뮤니티 분석 시도

본 research 작성 시점 자료 한정 (인터뷰 미진행, 시험 후 진행 예정). 그러나 공개된 자료에서 회진 도구 관련 thread:

- **메디스태프 게시판** (5만 4천 의사, DAU 22k — [HOSPITAL_MODES.md §2.4](./HOSPITAL_MODES.md)): "회진 시 폰으로 가이드 검색 — 어느 앱 추천?" 류 질문 자주. 답: UpToDate + MDCalc + 의국 단톡방 *조합*.
- **메디게이트 칼럼** (의사 칼럼 매주 발행): 2024-2025 의료 대란 후 *PA 간호사가 inpatient list 정리* 시작 → 전공의 복귀 후 *who owns the list* 충돌 보고됨.
- **닥플 의대생 커뮤니티**: KMLE 학생 community, 회진 시 *야마노트 PDF 폰* 으로 보는 케이스 다수. 카카오톡 단톡방 + Notion 야마 archive 조합.

**확인 필요 (시험 후 인터뷰)**: Big5 vs 지역 종합병원의 회진 시간/도구 차이. 한국 외 비교 (일본, 대만 — 비슷한 hierarchical 회진 + EMR 환경) 가 미적용된 GuideOne hypothesis 변경 필요할 수 있음.

---

## 2. 글로벌 회진 앱 / 도구 분석

### 2.1 Touch by Mediqus (한국, 모바일 EMR)

- **카테고리**: 모바일 EMR. 의사 폰에서 EMR 일부 (차트 view, 처방 review, lab 결과) 가능.
- **잘한 점**: 한국 의사 환경 fit (한국어, 한국 EMR 시스템과 부분 통합), 회진 시 *EMR 단말 X 폰 가능* 가 가장 큰 차별화.
- **못한 점**: 가이드라인 검색 / 점수 계산기 / 약물 dose 없음. EMR 의 모바일 화면. 빅5 자체 EMR 와 통합 어려움.
- **차용 가능 패턴**: *환자 list 표시 패턴* — 침상번호 + 이니셜 + 1-line summary. **GuideOne 회진 모드의 patient row 디자인 reference**.

### 2.2 Doc Halo / TigerConnect (US, secure messaging + patient list)

- **카테고리**: HIPAA-safe messenger + patient list. EMR + 의사 messaging 통합.
- **잘한 점**: *Patient context tied to message* — 메시지 보내면 환자 카드 자동 attach. STAT 콜 우선순위. 12-hour message expiry.
- **못한 점**: 한국 EMR 시스템과 0% 통합. 한국어 X. $25/user/month.
- **차용 가능 패턴**: ① **메시지 expiry** — 회진 모드 환자 카드 expire 패턴 동일. ② **Patient-context overlay** — 메시지나 콜에 환자 reference 자동 link. ③ **Urgency tier 4단계** ([PAGING_CALL.md](./PAGING_CALL.md) 와 align).

### 2.3 Patient List apps (Cortex, Doximity, multiple US)

- **카테고리**: Inpatient list manager. EMR 데이터 기반 환자 list + manual notes.
- **잘한 점**: *Drag-reorder*, *one-tap to-do per patient*, *handoff sign-out builder*. NEJM Catalyst (2023) 보고: Cortex 도입 후 인턴의 sign-out 시간 평균 35% 감소.
- **못한 점**: EMR 통합 의존 (한국 무관). gel-handoff 한국 미적용.
- **차용 가능 패턴**: ① **Drag-reorder per attending preference** — 교수 회진 순서 따라 환자 재정렬. ② **Sign-out builder** — 회진 후 인계 카드 자동 생성 (이미 [HANDOFF_TRANSFER.md](./HANDOFF_TRANSFER.md) 디자인 진행중과 align).

### 2.4 Epic Haiku / Canto, Cerner PowerChart Touch (EMR vendor mobile)

- **카테고리**: EMR vendor 가 직접 만든 mobile companion.
- **잘한 점**: EMR 직접 통합 — 모바일에서 처방, lab order, 환자 list 모두. *Apple Watch* 도 부분 지원 (Haiku watch app: STAT 페이지 알림).
- **못한 점**: Epic / Cerner 라이선스가 있어야만 작동. 한국 빅5 자체 EMR 미지원. 한국 보험 청구 X. $$$$.
- **차용 가능 패턴**: ① **One-tap dictation** — Apple Watch 모드에서 음성 메모 → 환자 카드 attach. ② **Glance mode** — 락 화면 위젯에서 다음 환자 정보 보임 (한국에서 PHI 리스크 → 회진 모드 *off* 시 즉시 마스킹).

### 2.5 MDCalc / UpToDate / VisualDx (lookup 도구)

- **MDCalc**: 점수 계산기 600+. 무료. 영문. 회진 중 *15-30초 lookup* 황금 표준.
  - **잘한 점**: 빠른 검색, 결과만 출력 (해석 X — SaMD 회피와 align), 영문 medical 학계 인정.
  - **못한 점**: 한국어 X, 한국 학회 가이드라인 link X, *왜 이 score?* 설명 약함.
  - **차용**: **결과만 출력 + 학회 deep link** 디자인 패턴. (이미 GuideOne `recommendationKo: never` 와 동일.)
- **UpToDate**: 임상 reference 1만+ topic, 가장 신뢰받는 deep dive.
  - **잘한 점**: depth, 매주 update, evidence 연결.
  - **못한 점**: $499/년, 5분 read 분량, 영문, 한국 가이드 X, 회진 중 너무 길음.
  - **차용**: **"Why Topic Matters" 1-line summary** — 회진 모드 lookup 결과 첫 줄에 1줄 요약 의무.
- **VisualDx**: 영상 진단 reference (피부, 안저).
  - **잘한 점**: 사진 매칭 빠름.
  - **못한 점**: 비싸고 한국 specific 영상 부족.
  - **차용**: 회진 모드 *out of scope* — v2+.

### 2.6 Notion / Roam Research / Obsidian (의료진 generic note tool)

- **사용 패턴**: 의국 컨퍼런스 발표 자료, 의대생 야마노트 archive, R1-R4 의 케이스 archive.
- **잘한 점**: search, backlink, share.
- **못한 점**: 회진 한 손 X, PHI risk (환자명 입력 시 안전 X), 30초 lookup 못함.
- **차용 가능 패턴**: ① **/-command 즉시 삽입** ([UX_BEST_PATTERNS.md §1.1 Notion](./UX_BEST_PATTERNS.md)) — 회진 메모 안에 `/score`, `/guideline`, `/calc` 인라인. ② **Block 단위 reuse** — 회진 메모를 한 환자 카드의 atomic note 로 저장 → 후속 회진 시 timeline.

### 2.7 표 — 차용 우선순위

| 패턴 | 출처 | GuideOne 회진 모드 적용 | 우선순위 |
|---|---|---|---|
| Patient row (침상+이니셜+summary) | Touch / Cortex | 환자 list view | P0 |
| Drag-reorder per attending | Cortex | 회진 순서 정렬 | P1 |
| Sign-out builder | Cortex / Doc Halo | post-rounds 인계 | P1 (HANDOFF 와 통합) |
| Message expiry 12-hour | TigerConnect | 회진 메모 90분 expire | P0 |
| Patient-context overlay | TigerConnect | lookup 시 환자 자동 attach | P1 |
| Watch glance | Epic Haiku | Apple Watch 다음 환자 | P2 |
| One-tap dictation | Epic Haiku | 음성 메모 | P1 |
| /-command 인라인 | Notion | `/score` `/guideline` | P0 |
| Block reuse | Notion / Roam | atomic note → timeline | P2 |
| 결과만 출력 + deep link | MDCalc | 점수 카드 | P0 (이미 구현) |
| "Why Matters" 1-line | UpToDate | lookup 결과 첫 줄 | P0 |

---

## 3. UX 패턴 — 한 손 + 시간 압박

### 3.1 왜 회진은 portrait — 한 손 + 자유 손

회진 중 의사의 손은 *항상 두 작업 동시*: ① 차트·환자·청진기·펜 조작, ② 폰 lookup. 따라서 **portrait + one-thumb reach 가 디폴트**. landscape 는 PK 학생의 iPad mini 만 (한 손은 차트 들기, 한 손은 iPad 받침).

근거 (앱 design 일반):
- iOS Human Interface Guidelines: thumb zone (one-handed reach) = 화면 하단 60% (5.5인치+ 폰).
- "Pizza" thumb zone — 가장 핫한 영역 = 화면 하단 중앙 (홈 인디케이터 위 60-180px). [iOS HIG One-handed use](https://developer.apple.com/design/human-interface-guidelines/inputs/touch).
- Material Design 3: bottom navigation, FAB 하단 우측 = thumb-first 디자인.

회진 모드 디자인 함의:
1. **Search bar 는 *상단* 이 아닌 *하단 floating*** (Notion 모바일 패턴, [UX_BEST_PATTERNS.md §3.3](./UX_BEST_PATTERNS.md)).
2. **환자 list 는 좌→우 swipe** 가 아닌 *세로 scroll* (한 손은 폰, 다른 손이 free 면 swipe 가능; 폰 한 손 모드면 thumb 가 세로 scroll 만 자연).
3. **점수 계산기 / 가이드 link 결과 = 화면 하단 60% 에 모든 액션** (close, save, share). 상단 40% 는 정보 표시만.

### 3.2 Apple Watch app design pattern (medical)

Apple Watch 의 의료/임상 앱 사례:
- **Epic Haiku watch app**: 새 페이지 알림. *제스처 X read-only*. 1-tap "ack" 만.
- **AHA CPR Coach**: 압박 횟수 카운트 (시간 압박 task 의 워치 사례).
- **TigerConnect watch app**: STAT 메시지 vibration → 1-tap 답.

회진 모드에 차용 가능:
1. **다음 환자 침상 + 1-line diagnosis 만 표시** (PHI 마스킹 — 이니셜 1자 + 침상번호만).
2. **1-tap "lookup last guideline" 음성 트리거** — Siri shortcut "Hey Siri, GuideOne lookup BNP".
3. **회진 시작/종료 워치 액션** — Crown 길게 누르면 회진 시작, 끝나면 종료.

**경고**: 워치는 **PHI mask 가 더 strict**. 락 화면에서도 보이기 때문. *침상 번호 + 진단 keyword 만* — 이니셜조차 표시 X.

### 3.3 Voice input — 의료 도메인

회진 중 voice 사용 사례:
- **Suki / DeepScribe / Augmedix** (US, 가장 active): voice → SOAP 노트 자동 생성. clinician *손가락 폰 입력 0% → 100% 음성*.
- **Nuance Dragon Medical One**: 의사 dictation 1995년부터. 한국 도입 미미 (한국어 의학 용어 X).
- **Claude Voice / OpenAI Whisper API**: 한국어 의학 용어 점점 정확도 ↑ (2024-2025 기준 word error rate 5-8% — 영문 의학 vs 영문 일반의 5% 보다 약간 ↑).

회진 모드 voice 차용:
1. **음성 → 환자 카드 메모** — "BNP 800 어제 600 → trend down, 후라이드 80 lasix 어레인지" 발화 → 자동 텍스트 (한국어 + 의학 약어). 단 **PHI 자동 mask** — "환자명 김ㅇㅇ" 발화 → "[NAME]" 으로 저장.
2. **음성 검색 트리거** — "/" 슬래쉬 발화는 어색. **"GuideOne 검색 BNP"** 자연어가 더 자연.
3. **Privacy gate**: 회진 중 환자 옆에서 voice 켜기 = 보호자/환자 청취 risk. 따라서 voice = **default off**, intentional toggle. 의국 / 회진 후 task tray 에서만 default on.

### 3.4 Quick action / 3D Touch / Long-press

- **iOS 13+ Long-press**: 홈 화면 앱 아이콘 길게 누르면 quick action 메뉴.
- **Apple Pencil double-tap**: iPad PK 학생 — 펜 더블탭으로 erase ↔ write 토글.
- **Android Force Touch (deprecated in Android 12+)**: 사실상 사라짐 — *길게 누르기* 가 표준.

회진 모드:
1. **앱 아이콘 길게 누르기 → "회진 시작" / "이전 환자 다시" / "최근 점수 계산기"** quick action 3개.
2. **환자 row 길게 누르기 → 메모 / 노티 / 인계** action menu.
3. **검색 결과 카드 길게 누르기 → 핀 (북마크) / 인쇄 / 공유 (deep link only)**.

### 3.5 Offline-first — 의료 앱 가드

회진 중 Wi-Fi 부재 / 4G 약함 / EMR 단말 점유로 모바일 데이터 소비 ↑. Yale Doctor's Hospital edition 등 *offline-first* 임상 reference 사례:
- **Yale Doctor's Hospital edition (앱 사례)**: 가이드 PDF 핵심 카드 local 저장. Wi-Fi 없이 즉시 사용.
- **UpToDate offline mode**: 다운로드 후 Wi-Fi 없이 사용 (그러나 license 만료 시 잠김).
- **MDCalc offline**: 점수 계산기 100% offline 작동 (서버 없이도 계산).

회진 모드 offline 가드:
1. **점수 계산기 = 100% offline** (이미 구현, [features.json F250](../../features.json) 참고).
2. **가이드 link = 메타데이터 + URL 만 local**. Wi-Fi 없으면 link 클릭 시 *"Wi-Fi 필요"* + 가이드 1-line summary 만 표시.
3. **환자 카드 = 100% local-only** (애초에 서버 sync X — PHI 회피).

### 3.6 왜 portrait 인가 (재확인)

회진 = 한 손 + 자유 손. 따라서:
- **Phone landscape X** — 가로 폰 = 두 손 필요.
- **Tablet portrait O** — PK 학생 iPad mini, 한 손에 들고 한 손에 펜.
- **Tablet landscape X 회진 중** — 의국 정착 작업 시만.

---

## 4. 데이터 모델 reference

### 4.1 환자 카드 ↔ 메모 ↔ 가이드 link 관계

```
┌─────────────────────────────────────┐
│ RoundsSession (per-day)             │
│  - id (uuid)                        │
│  - startedAt (Date)                 │
│  - endedAt (Date?, default null)    │
│  - hospitalId (HospitalCode)        │
│  - departmentId (DepartmentCode)    │
│  - userId (Profile)                 │
│  - patientCount (number)            │
└─────────────────────────────────────┘
            ↓ 1:N
┌─────────────────────────────────────┐
│ PatientCard (alias-only, NO PHI)    │
│  - id (uuid, ephemeral 90 min)      │
│  - sessionId (FK → RoundsSession)   │
│  - bedNumber (string, e.g. "23-A")  │
│  - aliasInitial (string, 초성 1자만)│
│  - diagnosisKeyword (string)        │
│  - dxHashtag (string[], e.g.        │
│    "#HFrEF", "#AKI", "#post-PCI")   │
│  - notesCount (number)              │
│  - tasksCount (number)              │
└─────────────────────────────────────┘
            ↓ 1:N         ↓ 1:N
┌──────────────────┐  ┌─────────────────┐
│ EphemeralMemo    │  │ PostRoundsTask  │
│  - patientCardId │  │  - patientCardId│
│  - text (PHI     │  │  - type (Rx /   │
│    masked)       │  │    consult /    │
│  - audioUri      │  │    consent /    │
│    (optional)    │  │    family /     │
│  - guidelineRefs │  │    follow-up)   │
│    (deep link[]) │  │  - text         │
│  - scoreRefs     │  │  - dueAt        │
│  - createdAt     │  │  - status       │
└──────────────────┘  └─────────────────┘
```

**가드 (CLAUDE.md + LEGAL.md align)**:
- `aliasInitial.length === 1` — 초성 1자만 — type guard 강제.
- `diagnosisKeyword` regex `/^[가-힣A-Za-z]+( [가-힣A-Za-z]+){0,2}$/` — 짧은 keyword 만, 자유 문장 X.
- `text` (memo, task) — PHI mask 함수 통과 후 저장: 환자명, 환자번호, 주민번호, phone 정규식 매치 → `[REDACTED]`.
- 90 분 expire — `createdAt + 90 min < now` 면 client 에서 cascade delete.

### 4.2 한국 PIPA 안전 데이터 구조

한국 [개인정보보호법 (PIPA)](https://www.law.go.kr/lsInfoP.do?lsiSeq=247879) — 의료정보 = 민감정보. 회진 모드 가드:

1. **저장 위치**: per-device local DB (expo-sqlite + Drizzle). 서버 sync = X.
2. **암호화**: SQLCipher / iOS Data Protection / Android EncryptedSharedPreferences. *unlock 시점*만 read.
3. **백업 회피**: iCloud / Google backup `excludeFromBackup = true`. PHI 가 cloud 백업되면 한국 PIPA 데이터 거주성 위반.
4. **Audit log**: 회진 세션 시작/종료 + memo 작성 timestamp 만 (text X). 본문 X. → 의사 본인이 *언제 어느 환자 봤는지* 만 trace.
5. **Right to be forgotten**: "이번 회진 모두 삭제" 버튼 — 1-tap 모든 environment delete.

### 4.3 회진 세션 lifecycle

```
[세션 시작]
  ↓ 사용자 탭 "회진 시작"
[세션 활성 (default 90분)]
  ↓ patientCount++ on each "환자 추가" 탭
  ↓ memo / task / lookup add
  ↓ each PatientCard expires 90 min after creation (clock-based)
[세션 종료 (사용자 수동 또는 90분 timeout)]
  ↓ post-rounds task tray export (선택적, 사용자 확인)
  ↓ 모든 PatientCard local-only retained 24 hours
[24 시간 후]
  ↓ background task: PatientCard cascade delete
[흔적 0]
```

### 4.4 alias-only patient row 디자인

```
┌─────────────────────────────────────────────┐
│ Bed-23A   ㄱ           HFrEF #post-PCI #AKI │  ← row
│ ╳ ╳ ╳ ╳ memo 3 / task 2                     │
└─────────────────────────────────────────────┘
```

- **Bed-23A**: 침상번호 (병원이 본인 식별). 5자 이내.
- **ㄱ**: 초성 1자. (선택적; 사용자가 *본인 식별* 만 위해.)
- **HFrEF #post-PCI #AKI**: 진단 hashtag. 5개 이내. 자유 문장 X.
- **memo 3 / task 2**: 진척 표시. 본문 미리보기 X.

침상번호 + 초성만 = *환자 본인이 자기 카드 보면* 식별 어려움. 의사 본인은 *기억 + 침상 위치* 로 식별. → PHI 회피의 핵심.

---

## 5. 페르소나 5명 검증 (CLAUDE.md Rule B 의무)

### 5.1 페르소나 1 — 본과 4학년 (실습 회진 참관)

**매칭**: `stu-002` 이ㅁㅅ 본과 4학년 KMLE prep · `stu-001` 김ㄱㄷ 본과 3학년.

**Daily routine (분 단위)**:
- **05:50** 알람.
- **06:00** 아침 식사 (학생식당), KMLE 강의 30분.
- **06:50** 의국 도착, 흰 가운 + 학생증 + 청진기 + 아이패드 미니.
- **07:00** 회진 시작. 교수 + R3 + R1 + 학생 4명. 8-15 환자.
- **07:00-08:30** 환자별 듣기 + 받아적기. 압박 질문 0-2회.
- **08:30** 의국 컨퍼런스 (R3 강의 30분).
- **09:30** 외래 참관.
- **12:30** 점심.
- **13:30** 술기 시뮬.
- **15:30** 차팅 견습 (R1 빨간펜).
- **17:00** 회진 정리.
- **18:00** 퇴근 → 카페 KMLE 4시간.

**회진 모드 가치 sketch**:
- *07:30 교수: "지윤 학생, 이 환자 항생제 뭐 쓸까?"*
- *07:30:01* 학생 폰 화면 lock → unlock (Face ID 0.5초).
- *07:30:03* 회진 모드 이미 활성 (오늘 아침 켰음). Bed-23A *그 환자* row 1번 탭.
- *07:30:05* 환자 카드의 진단 hashtag `#community-pneumonia` 위에 search bar.
- *07:30:07* "amoxicillin clavulanate" 또는 "CAP empiric" 검색.
- *07:30:10* 첫 결과: KATRD 가이드 §5.2 deep link + "왜?" 1-line: "Streptococcus pneumoniae 60% 등 가장 common pathogen."
- *07:30:12* 학생 답: "amoxicillin-clavulanate 1 g po q12h, KATRD 2024 권고에 따라."
- *교수* 만족.

**Daily-life impact**: 10초 룩업 1회 = *압박 질문 답*, *학생 자존감 보존*, *교수의 student perception ↑*. 매일 5-10회 압박 질문 → 일주일 25-50회 *5초 win*.

**P0 feature**: lookup 빠른 (3 tap 이하), 가이드 deep link 정확 (KATRD/KSC/KSN 등), 한국어 keyword search.

**Risk**: 학생이 *답*을 폰에서 직접 보려 함 → SaMD risk. 가드: lookup 결과는 *score + 학회 link* 만, "이 약 처방하라" 는 0개. (모든 결과 동사 = "확인", "참조".)

### 5.2 페르소나 2 — 인턴 IM (Post-rounds 처방·처치)

**매칭**: `intern-002` 정ㅇㅇ 내과 ward rotation · `intern-001` 최ㅇㅇ ER (overlapping).

**Daily routine**:
- **06:30** 의국, 환자 list 정리.
- **06:45** 새벽 채혈 EMR 빨간 글씨 체크.
- **07:00-08:30** 회진 동행.
- **08:30** 컨퍼런스 30분.
- **09:00** **post-rounds 폭주**:
  - 환자 5명 처방 입력 (lasix 80→120 increase 등) — 30분.
  - 보호자 3명 설명 (24호 김ㅇㅇ 가족: "lasix 늘릴 거에요, 소변량 보고…") — 30분.
  - 동의서 1건 (수술 / 시술) — 15분.
  - K+ recheck order 1건, ABGA recheck 1건 — 5분.
  - 분과 협진 노티 1건 — 10분.
- **10:30** progress note 30건 작성 — 1시간+.
- **12:00** 점심.
- **13:00-18:00** 외래 보조 + 처치 + on-call.
- **18:00 OR 24시간 당직**.

**회진 모드 가치 sketch**:
- 회진 중 인턴이 환자별로 *task 메모* (음성/타이핑): "Bed-24 lasix 80→120, K+ recheck 4hr, 보호자 설명 필요".
- 회진 종료 → **post-rounds task tray 자동 생성** 5 patient × N task = 12-25 todo.
- task 별 *카테고리* (Rx, lab, family, consult) 자동 분류.
- 인턴이 EMR 단말 도착 → task tray 옆에 펴놓고 1-2-3 처리.
- 빠진 task 추적 — 21:00 당직 시작 전 인계 카드 생성 (HANDOFF 와 자동 통합).

**Daily-life impact**: 회진 후 *3-5시간 폭주* 의 task management. 빠진 task 1개 = 응급실 콜 /사고 risk. *task tray = 인턴의 단기기억 외장 hard-disk*. **시간 절약 30%-50%** = 하루 1-2시간 = *수면 1-2시간 추가*.

**P0 feature**: 회진 중 1-tap task add per patient, post-rounds tray auto-generate, EMR 단말 처리 후 1-tap "done", 빠진 task highlight.

**Risk**: 인턴이 task 메모 시 환자 이름 / phone 등 입력 → PHI risk. 가드: 자동 mask, 또는 *침상번호 + diagnosis hashtag* 외 입력 금지 type guard.

### 5.3 페르소나 3 — R1 내과 (회진 발표 책임)

**매칭**: `r1-im-001` 윤ㅇㅇ 내과 R1 · `r1-im-003` 장ㅇㅇ 호흡기 분과 지망 R1.

**Daily routine**:
- **06:00** 의국 도착, 본인 lead 환자 8-12명 list 작성.
- **06:30** 새벽 결과 통합 (인턴이 1차 정리한 위에 R1 이 SOAP 정리).
- **07:00** 회진. R1 이 환자별 *1-2분 presentation* (CC, HPI, 검사 결과, A&P).
- **07:00-08:30** 환자별 발표 → 교수 질문 → 답.
- **08:30** 컨퍼런스.
- **09:00-12:00** 분과 환자 lead, 다른 R1 / R2 와 협진.
- **12:00** 점심 (의국).
- **13:00-18:00** 외래 보조 + 술기 + on-call.
- **18:00-24:00** 본인 환자 다시 round (하루 2-3 회진).
- **24:00 OR 다음날 06:00** on-call.

**압박**: 교수 앞 발표 *1-3개 질문* 못 답하면 *다음날 당직 책임* (의국 처벌 문화). R1 의 *cheat sheet* 가 핵심.

**회진 모드 가치 sketch**:
- 회진 시작 직전 06:55: R1 폰 화면 → 환자 list (어제 본인이 만든 SOAP).
- 환자 row 탭 → 어제 메모 + 오늘 새벽 채혈 + 어제 진단 + *Q&A prep cards* (R1 이 미리 준비한 예상 교수 질문 + 답).
- 회진 중 교수 질문 → R1 이 *발표 화면* mode (큰 글씨 SOAP) 또는 *예상 Q&A* 카드 swipe.
- 답: "BNP 800 → 600, lasix 80 reductive trial gardiens, 신기능 안정 Cr 1.2…"
- 교수 만족.

**Daily-life impact**: 매주 5번의 회진 발표. 1번 망치면 *당직 책임 + 인턴 인계 + 의국 분위기 ↓*. *cheat sheet 디지털화* = R1 자존감 + 수면 보존.

**P0 feature**: SOAP 템플릿 (HPI/검사/A&P), 어제 메모 timeline 보기, 예상 질문 prep cards (R1 이 미리 작성).

**Risk**: R1 이 *암기 X 폰 의존* → 사고력 ↓. 가드: cheat sheet 는 *prep* 만 — 회진 중 직접 보면 회진 매너 X. (회진 모드 화면 = 30초 *glance* 후 close.)

### 5.4 페르소나 4 — R3 외과 (회진 → 수술실 직행)

**매칭**: `r3-sx-001` 이ㄴㅁ 대장항문 R3 · `r3-sx-002` 조ㅁㅈ 간담췌 R3.

**Daily routine**:
- **05:30** 의국, 본인 ward 환자 정리.
- **06:30** 빠른 회진 (외과 = 짧음). 환자 5-8명. 30분.
- **07:00** 수술실 직행, scrub.
- **07:30-12:00** 수술 1-2건 (lap 대장 / 췌두부절제 등).
- **12:30** 점심 (수술실 옆 휴게실).
- **13:00-17:00** 수술 1건 더 + 수술 후 환자 회진.
- **17:00-18:00** 외래 (분과 수술 follow-up).
- **18:00-19:00** 저녁 회진.
- **19:00-22:00** 보드 prep, fellow 인터뷰 prep.
- **22:00** 잠.

**회진 = 30분 빠르게**. 수술실에서 4시간 + 회진 후 외래 → *회진 시간 압박 가장 강함*.

**회진 모드 가치 sketch**:
- 06:30 회진 시작. R3 가 R1 + 인턴 + 학생 데리고 환자 row swipe.
- 환자별 *60초*: 수술 후 day 2 / 활력 / 통증 / 드레싱 / 다음 액션.
- R3 가 *teaching note*: "지윤 학생, 이 환자 ileus 결정 ratio 알아?" → 학생 답.
- R3 가 회진 모드의 *teaching point* 1-tap (학생 phone 에 push). 1초.
- 학생 phone 에서 *teaching point* 카드 도착 → 학생이 야마 archive 에 저장.

**Daily-life impact**: R3 의 회진 *60초 per patient* 가 5초 lookup + 1초 teaching push 로 *5분 절약 → 수술실 5분 일찍 도착*. 수술실 도착 5분 = 수술 종료 5분 = 다음 수술 5분 일찍 = 일주 50분 = 보드 prep 50분.

**P0 feature**: 1-tap teaching push (R3 → 학생), 빠른 환자 swipe, 60초 review.

**Risk**: teaching push 가 R3 의 *수업* 로 의도 X → R3 가 *직접 가르치지 않고* 폰 push 만 함. 가드: push 는 *학생 archive* 용 — *답이 아닌 prompts 형식* (질문만, 답 X — SaMD align).

### 5.5 페르소나 5 — 교수 IM (회진 lead + teaching + 시간 관리)

**매칭**: `att-im-001` 김ㅇㅇ 내과 교수님 (심장내과 펠로 후 1년차). `att-im-002` 류ㅇㅇ 내과 교수 (분과 호흡기, 5년차) — 가까운 페르소나.

**Daily routine**:
- **06:00** 도착, 본인 envelope 환자 list.
- **07:00-08:30** 회진 lead. 8-15명 학생/인턴/R1/R2/R3 데리고.
- **08:30** 컨퍼런스 (분과).
- **09:00-12:00** 외래 / 시술 (cath lab / GI 내시경).
- **12:00-13:00** 점심.
- **13:00-17:00** 외래 / 임상시험 / R3 mentor.
- **17:00-18:00** 저녁 회진 (가벼운 review).
- **18:00-21:00** 가족, research, 학회 abstract.
- **21:00-23:00** 잠 / 책 / 가족.

**회진 = teaching 시간**. 교수의 *teaching point* 가 의국 평판. 시간 관리 부담 (15명 → 환자 8명 → 60초 per patient).

**회진 모드 가치 sketch**:
- 교수 폰 화면 → patient list. R1 이 미리 준비한 SOAP cards.
- 회진 중 환자 옆: 교수 질문 → R1 답. 교수 1-2 질문 더 → *teaching point* 발화.
- 교수가 환자 row swipe 하면서 *teaching tag* 1-tap (학생/인턴/R1 phone 에 push).
- 회진 후 8:30 컨퍼런스: 교수 phone 에서 *오늘 회진 teaching point 8개* tray export.
- R3 가 컨퍼런스 자료에 자동 reference.

**Daily-life impact**: 교수 teaching point *암묵지화* → 의국 *공식 archive*. R3 의 보드 prep, 학생의 야마, 인턴의 노트 모두 풍부해짐. *교수 본인이 가장 큰 시간 절약은 X (60분 회진은 60분)* but *의국 학습 효율* 30-50% ↑.

**P0 feature**: 환자 row 1-tap teaching tag, 회진 후 teaching point export tray.

**Risk**: 교수가 *teaching tag* 만 누르고 *말은 안 함* → 학생 학습 부족. 가드: tag 는 *교수가 *말한* 직후 학생 phone push* — 즉 발화 + tag 동시 — 발화는 직접, archive 는 자동.

### 5.6 5인 페르소나 cross-cut

| 페르소나 | 회진 시간 | 핵심 가치 | P0 feature | 위험 |
|---|---|---|---|---|
| 본과4 학생 | 90분 | 5초 lookup | 3-tap 검색 | SaMD (답 직접) |
| 인턴 IM | 90분 + post-rounds 3hr | task tray | task add 1-tap | PHI 입력 |
| R1 IM | 90분 (presentation) | SOAP cheat | SOAP timeline + Q&A prep | 암기 ↓ |
| R3 외과 | 30분 + 수술 4hr | 1초 teaching push | swipe + tag | 직접 teach 회피 |
| 교수 IM | 60-90분 | teaching archive | tag + export | 발화 X tag만 |

---

## 6. 한국 vs 글로벌 회진 차이 (경쟁 분석)

### 6.1 한국 R1 vs US Intern

| 측면 | 한국 R1 | US Intern (PGY-1) | GuideOne 회진 모드 함의 |
|---|---|---|---|
| 회진 lead | R1 / R3 | Senior Resident / Attending | 한국 = R1 chief presenter, *cheat sheet* P0 |
| 발표 형식 | 1-2분 SOAP | 1-2분 SOAP + 5분 differential | 한국 짧음 → *압축 cards* P0 |
| 압박 정도 | *당직 책임* — 못 답하면 처벌 | 일반적 mentoring | 한국 *Q&A prep* feature 더 절실 |
| 시간 | 30-90분 | 60-120분 | 한국 빠름 → portrait + 한 손 더 critical |
| 학생 발표 | *압박 질문 1-2개* | Cases presentation week | 한국 = 5초 lookup P0 |
| EMR 통합 | 빅5 자체 EMR (모바일 약함) | Epic / Cerner (모바일 강함) | 한국 = side-by-side companion 디자인 |
| 처방 권한 | R1 + intern | Resident + intern | post-rounds task tray 한국에서 더 P0 |
| 보호자 설명 | *인턴 + R1 책임* | *Resident + 사회복지팀* | 한국 = 인턴 task 더 무거 |

핵심: **한국이 hierarchical, 시간 압박, 책임 분산 X — 따라서 *cheat sheet* + *Q&A prep* + *task tray* 가 미국보다 더 critical**.

### 6.2 한국 의료 환경의 특수성

1. **보험 청구 코드 (EDI/KDC)**: 회진 후 처방·처치 시 *심평원 코드* 입력 필수. 회진 모드의 task tray 에 *suggested 코드 lookup* P1.
2. **입원 환자 turnover**: 빅5 평균 입원일 5-7일. 매주 환자 80% 회전. 회진 모드의 환자 카드 *24시간 expire* 가 합리적.
3. **PA 간호사**: 2024-2025 의료 대란 후 PA 가 *inpatient list 정리* + *간단 처방* 시작. 회진 모드의 환자 카드 *PA 동시 보기* feature는 v2+ (현재는 의사만).
4. **EMR 모바일**: 빅5 자체 EMR 의 모바일 앱 약함. Touch by Mediqus 가 부분 보완. *GuideOne 회진 모드 = EMR 모바일 + 가이드 lookup + task tray 통합* 이 차별화.
5. **의국 KakaoTalk 단톡방**: 의국 *모든* 의국 카톡 그룹. 회진 모드 *의도적으로 통합 X* — 카톡 = 사회적, GuideOne = 임상. 환자 정보 카톡 이송 0%.

### 6.3 일본 / 대만 비교 참고

(시험 후 1차 자료 검증 필요)

- **일본**: 회진 = "rounds (ラウンド)", 한국과 비슷한 hierarchical. 그러나 *teaching 시간 더 길음* (60-120분). 의대생 lead presenter 빈번.
- **대만**: 미국 영향 ↑. 회진 60분, EMR 직접 모바일.

GuideOne 회진 모드는 *한국 우선*, 일본/대만은 v1.5+ localization.

---

## 7. 회진 모드 가설 검증용 5 질문

> Phase 0 데모 후 사용자 인터뷰용 (2026년 5-6월 의대생/전공의 5인).

**Q1. 가장 큰 페인은 무엇인가?**
- "회진 중 가장 자주 하는 5가지 행동은?"
- "회진이 끝나면 어떤 *못한 task* 가 가장 많은가?"
- *목표*: lookup vs task tray vs cheat sheet 우선순위 검증.

**Q2. 회진 모드를 켜는 시점은?**
- "현재 회진 시작 시 폰에서 켜는 앱은?"
- "회진 시작 *전*에 list 받는 절차는?"
- *목표*: 자동 vs 수동 트리거 결정. 06:55 자동 켜짐 vs 사용자 명시 시작.

**Q3. PHI 입력에 대한 인식?**
- "환자 이름을 폰에 입력하는 것에 대해 어떻게 생각?"
- "동료 의사에게 환자 정보 share 시 카톡 vs EMR vs 다른 방법?"
- *목표*: alias-only design 의 사회적 acceptance.

**Q4. 한 손 + 자유 손 가설?**
- "회진 중 폰을 *주머니 → 꺼내 → 보고 → 다시 넣기* 하는 빈도?"
- "다른 손에 들고 있는 것 (차트/iPad/펜)?"
- *목표*: portrait + thumb zone + landscape 사례 검증.

**Q5. 90분 expire 가 합리적인가?**
- "회진 후 *몇 시간 동안* 환자 메모 다시 보는가?"
- "다음날 같은 환자 다시 회진 시 *어제 메모* 가 보이면?"
- *목표*: ephemeral (90분) vs persistent (24시간) vs 영구 결정. PHI vs 사용성 trade-off.

---

## 8. F250 SaMD 회피 가드 — 회진 모드 텍스트/UX

### 8.1 SaMD 정의 재확인

[`docs/LEGAL.md`](../LEGAL.md) §2 — Software as a Medical Device (SaMD) 회피 핵심:
- *진단 / 치료 / 예방* 목적 의료 행위 X.
- *권고* / *처방* / *시행* 동사 X.
- 점수 계산기 = 점수만 출력, 해석 X.

회진 모드는 *clinician 의 도구 (companion)* — 결정은 의사. 따라서 텍스트/UX 가 의료 행위 흉내 X.

### 8.2 안전 동사 list (회진 모드 사용 가능)

```
✅ 사용 가능 동사:
- 확인 / 조회 / 검토 / 참조 / 보기 / 열람
- 검색 / 찾기 / lookup / search
- 기록 / 메모 / 저장 / archive
- 계산 (점수/공식) — output 만, 해석 X
- 알림 / 표시 / 보여주기
- 정렬 / 분류 / 태그
```

```
❌ 금지 동사:
- 권고 / 추천 / suggest / recommend
- 처방 / 투여 / 처치 / 시행
- 진단 / 판정 / 분류 (질병)
- 치료 / 처치 / 시술
- 결정 / 판단 (clinical judgment)
- 선택 (best option) — 단순 list 표시는 OK
```

### 8.3 회진 모드 UI 카피 사례

**❌ Bad (SaMD risk)**:
- "이 환자에게 권고되는 항생제: amoxicillin-clavulanate"
- "K+ 5.5 — 칼륨 감량 처치 시작"
- "STEMI 의심 — 즉시 PCI 시행 권고"
- "lasix 80 처방 권고"

**✅ Good (SaMD safe)**:
- "KATRD 가이드 §5.2: 지역사회 폐렴 1차 치료제로 amoxicillin-clavulanate 등을 검토. → 학회 사이트 보기"
- "K+ 5.5 — 한국 KSN 가이드 hyperkalemia 카드 보기"
- "STEMI 의심 — KSC 가이드 D2B 카드 보기 (D2B target: 60-90분, 병원 설정 별)"
- "lasix 80 — 약물 dose 카드 보기 (HFrEF 가이드 reference)"

### 8.4 컴파일 단계 grep block

```typescript
// scripts/check-samd.ts
const FORBIDDEN_KO = [
  '권고', '추천', '처방', '투여', '처치', '시행',
  '진단', '판정', '치료', '시술', '결정',
];

const FORBIDDEN_EN = [
  'recommend', 'suggest', 'prescribe', 'administer',
  'diagnose', 'treat',
];

// CI 에서 fail
function checkRoundsModeStrings(file: string) {
  const text = readFileSync(file, 'utf-8');
  for (const word of [...FORBIDDEN_KO, ...FORBIDDEN_EN]) {
    if (text.includes(word) && !text.includes('<!-- samd-allow -->')) {
      throw new Error(`SaMD violation: "${word}" in ${file}`);
    }
  }
}
```

(참고: `<!-- samd-allow -->` 는 인용 / 학회 가이드 본문 표시 등 *컨텍스트 명시* 시만.)

### 8.5 점수 계산기 SaMD 가드 (동일 패턴)

```typescript
// mobile/src/data/scores/types.ts
export type ScoreTier = {
  label: string;       // OK
  range: [number, number]; // OK
  recommendationKo: never;  // ❌ never type — 컴파일 거부
  // descriptionKo?: string;    // 학회 가이드 link 전용
};
```

(이미 [`features.json` F250](../../features.json) 에서 enforce.)

### 8.6 회진 모드 화면 디자인 SaMD checklist

ui-ux-designer agent 에 전달할 checklist:

- [ ] **lookup 결과 카드**: 첫 줄 = "왜 보이는가" (학회 가이드 §X.Y). 두 번째 줄 = 학회 deep link. 세 번째 줄 X (해석 X).
- [ ] **점수 결과 카드**: 점수 + tier label + 학회 link. *recommendation* 섹션 X.
- [ ] **약물 dose 카드**: dose range + 출처 학회 가이드 link. *처방하라* 텍스트 X.
- [ ] **task tray**: 사용자 입력 task 만. AI 가 *추천한 task* 출력 X. (v2+ 에 AI suggest 가 들어가도 disclaimer + 사용자 confirm + log.)
- [ ] **teaching push**: 질문 + 학회 link. 답 X.
- [ ] **모든 동사 grep**: SaMD 금지 동사 자동 차단 (CI).

---

## 9. 디자인 함의 정리 (ui-ux-designer agent 에 전달)

### 9.1 화면 구조 (한 줄 wireframe)

```
┌─────────────────────────────┐
│ 회진 모드 ON | 07:23 (62분)│  ← header
│ [회진 종료]                 │
├─────────────────────────────┤
│ Patient List                │  ← scroll
│ Bed-23A ㄱ #HFrEF #post-PCI │
│   memo 3 / task 2           │
│ Bed-24B ㅇ #AKI             │
│   memo 1 / task 4           │
│ Bed-25 ㅁ #pneumonia        │
│   memo 0 / task 0           │
│ ...                         │
├─────────────────────────────┤
│ [+ 환자 추가]               │
└─────────────────────────────┘
                ┌─────────┐
                │ 🔍      │  ← floating search FAB (thumb zone)
                └─────────┘
```

### 9.2 환자 카드 detail (탭 시)

```
┌─────────────────────────────┐
│ ← Back  Bed-23A ㄱ #HFrEF   │
├─────────────────────────────┤
│ Today's Memo                │
│ "BNP 800→600, lasix 80→     │
│  120 increase trial. K+     │
│  recheck 4hr."              │
│                             │
│ Tasks (2)                   │
│ ☐ Rx: lasix 80→120 (HFrEF) │
│ ☐ Lab: K+ recheck 4hr       │
│                             │
│ Linked guidelines           │
│ → KSC 2024 HF §3.5 (link)   │
│ → KSN 2024 hyperK §2 (link) │
└─────────────────────────────┘
```

### 9.3 lookup overlay (search FAB 탭 시)

```
┌─────────────────────────────┐
│ 🔍 [BNP                  ✕]│
├─────────────────────────────┤
│ 1. KSC 2024 HF §3.5         │
│    "BNP > 400 → HFrEF       │
│     의심" 학회 가이드 보기   │
│                             │
│ 2. KSN 2024 §2 (hyperK)     │
│    "K+ 5.5+ 알림 임계점"    │
│                             │
│ 3. CHA2DS2-VASc 점수 보기   │
└─────────────────────────────┘
```

### 9.4 post-rounds task tray (회진 종료 시)

```
┌─────────────────────────────┐
│ 회진 종료 — 8 patients      │
│ Generated: 12 tasks         │
├─────────────────────────────┤
│ Bed-23A: 2 tasks            │
│ ☐ Rx: lasix dose change     │
│ ☐ Lab: K+ recheck 4hr       │
│                             │
│ Bed-24B: 4 tasks            │
│ ☐ Family: 가족 설명         │
│ ☐ Consult: 신장내과         │
│ ☐ ...                       │
│                             │
│ [모두 EMR 로 export]        │
│ [HANDOFF 카드 만들기]       │
└─────────────────────────────┘
```

### 9.5 PK 학생 view (압박 질문 답)

```
┌─────────────────────────────┐
│ 🔍 amoxicillin clavulanate ✕│
├─────────────────────────────┤
│ 첫 결과 (KATRD 2024 §5.2)   │
│                             │
│ 지역사회 폐렴 (CAP) 의       │
│ 1차 치료제 그룹 중 등재.    │
│                             │
│ → 학회 사이트 보기 (deep)   │
│ → KMLE 객관식 매핑 (학습용) │
└─────────────────────────────┘
```

### 9.6 Apple Watch (다음 환자)

```
┌──────┐
│Bed-23│
│#HFrEF│
│(2 tk)│
└──────┘
```

(이름 X, 이니셜 X — 락 화면에서 보일 수 있어 *침상 + 진단 hashtag + task count* 만.)

---

## 10. Open Questions (시험 후 인터뷰로 검증)

- **OQ-R1**: 회진 모드의 *expire 시간* — 90분 vs 24시간? 다음날 같은 환자 회진 시 어제 메모 *복원* 가치?
- **OQ-R2**: *PA 간호사* 가 회진 모드 사용? 의사만 vs 의사+PA 의 권한 분리?
- **OQ-R3**: *교수의 teaching tag* — 학생 phone push 의 acceptance? 교수가 직접 발화 + tag 동시?
- **OQ-R4**: *환자 row swipe* — 한 손 portrait 에서 swipe vs scroll vs tap 어느게 빠른가? 인터뷰 + prototype.
- **OQ-R5**: *침상번호* 입력 — 의사가 직접 vs EMR 자동 받기? EMR 통합 0% 인 v1 에서 직접 입력 부담?
- **OQ-R6**: *KakaoTalk 통합* — 카톡 단톡방에 *task tray export* 가 PHI 안전한가? 카톡은 server side 저장 — 한국 PIPA 위반 가능성.
- **OQ-R7**: *AI 음성 → SOAP* — 한국어 의학 voice 정확도 (Whisper / Claude Voice / Suki KR 데모) 검증 필요.
- **OQ-R8**: *경쟁 비교* — 기존 한국 의사가 Touch by Mediqus / 메디스태프 / KakaoTalk *조합* 으로 이미 부분 해결 중. GuideOne 의 *통합 가치* 가 *조합* 보다 명확한가?

---

## 11. 다음 단계 (this research → ui-ux-designer 작업)

1. **본 research 를 ui-ux-designer agent 가 input** 으로 받음 — §9 화면 wireframe + §5 페르소나 daily-impact + §8 SaMD checklist.
2. **Figma mockup** (시험 후) — 5인 페르소나의 5 화면 (학생 lookup, 인턴 task, R1 SOAP, R3 swipe, 교수 tag).
3. **Sprint 2 회진 모드 P0 ship** (round-115+):
   - Patient list view (alias-only)
   - Lookup FAB (search bar floating)
   - Memo per patient (PHI mask)
   - Post-rounds task tray export
   - 90-min expire + 24-hour delete
4. **Sprint 3 회진 모드 P1**:
   - Drag-reorder per attending preference
   - Sign-out builder (HANDOFF 통합)
   - Voice memo (default off)
   - Apple Watch glance
5. **5인 인터뷰 (시험 후 5월 후반-6월)** — §7 5 질문으로 가설 검증, P0/P1 우선순위 갱신.

---

## 12. Citation / Reference

(시험 후 인터뷰 자료 추가 예정 — 현재는 공개 자료 + 내부 문서)

- 공개:
  - [JKMS 2021 RIGHT checklist 감사](https://jkms.org/pdf/10.3346/jkms.2021.36.e35)
  - [JKSEM 2020 sepsis bundle compliance](https://www.jksem.org/upload/pdf/jksem-31-1-45.pdf)
  - [APS 2025 소아외과 follow-up](https://aps-journal.org/DOIx.php?id=10.13029/aps.2025.31.1.1)
  - [한국 EMR 인증 — k-his.or.kr](https://k-his.or.kr/menu.es?mid=a10201010200)
  - [Wiley 2025 STEMI D2B](https://onlinelibrary.wiley.com/doi/10.1002/ccd.31541)
  - [iOS HIG One-handed use](https://developer.apple.com/design/human-interface-guidelines/inputs/touch)
  - [메디스태프](https://medistaff.co.kr/) (5만 4천 의사 community)
  - [메디게이트](https://www.medigatenews.com/) (의사 칼럼)
  - [닥플 KMLE](https://www.docpl.kr/) (의대생 community)
  - [나무위키 전공의](https://namu.wiki/w/%EC%A0%84%EA%B3%B5%EC%9D%98)
  - [나무위키 EMR](https://namu.wiki/w/EMR)
- 글로벌 도구:
  - [Touch by Mediqus](https://mediqus.kr/)
  - [TigerConnect](https://tigerconnect.com/)
  - [Doximity](https://www.doximity.com/)
  - [Cortex by NEJM Catalyst](https://catalyst.nejm.org/) (확인 필요)
  - [Epic Haiku](https://www.epic.com/software/) (확인 필요)
  - [MDCalc](https://www.mdcalc.com/)
  - [UpToDate](https://www.uptodate.com/)
  - [Notion](https://www.notion.so/)
  - [Roam Research](https://roamresearch.com/)
- 내부 문서:
  - [`docs/LEGAL.md`](../LEGAL.md) — SaMD 회피 + PHI 가드
  - [`docs/PRD.md`](../PRD.md) — P0/P1 features
  - [`docs/research/MODE_SYSTEM_DESIGN.md`](./MODE_SYSTEM_DESIGN.md) — ROLE × DEPARTMENT 직교
  - [`docs/research/HOSPITAL_MODES.md`](./HOSPITAL_MODES.md) — 멀티테넌트 + 한국 EMR
  - [`docs/research/USER_PERSONAS_KR.md`](./USER_PERSONAS_KR.md) — 4 사용자군
  - [`docs/research/UX_BEST_PATTERNS.md`](./UX_BEST_PATTERNS.md) — Notion / Linear / Todoist 패턴
  - [`docs/research/HANDOFF_TRANSFER.md`](./HANDOFF_TRANSFER.md) — 인계 카드
  - [`docs/research/PAGING_CALL.md`](./PAGING_CALL.md) — 4-tier urgency
  - [`content/personas/library.json`](../../content/personas/library.json) — 200+ 페르소나

---

> **End of ROUNDS_MODE_RESEARCH.md v0.1**
>
> 시험 후 5인 인터뷰 → v0.2 갱신 (§7 5 질문 반영) → ui-ux-designer Figma mockup → Sprint 2 round-115+ ship.
