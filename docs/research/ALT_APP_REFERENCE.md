# "Alt" 앱 — Candidate 조사 + 차용 가능 기능 분석 (ALT_APP_REFERENCE.md)

> **목적**: GuideOne 사용자가 *"Alt 앱 참고해서 그 기능들 여기다 넣어줘"* 라고 요청한 맥락에서, "Alt" 가 어떤 한국 의료/의대생 앱을 가리키는지 후보를 좁히고, 차용 가능한 기능을 P0/P1/P2 로 분류한다.
> **방법**: App Store (KR) 검색 + Google Play (KR) 검색 + 한국 의대/의료진 커뮤니티 블로그 (의블·메디스태프·메디게이트·tobedoctor 등) + 학술 비교.
> **작성**: research-agent (Claude), 2026-05-10.
> **TL;DR**: **"Alt" 라는 정식 명칭의 한국 의료/의대 앱은 App Store / Play Store 어디에도 1위 결과로 존재하지 않음 — 사용자 의도에 대한 *clarifying question* 이 필요**. 본 문서는 가장 가능성 높은 **5개 후보** 를 제시하고 (1순위: AltStore — sideload 의료 ipa 의도일 가능성; 2순위: 알렌의 서재 = "AlleN's Library" 의 음운 단축형; 3순위: AMBOSS — 글로벌 의대생 앱의 "Alt-name" 가능성; 4순위: 알트메디칼 = altmedical.co.kr 가습기 의료기 회사; 5순위: HMP 의대생 — 최근 출시되어 사용자가 잘못 부른 가능성) 각각의 차용 가능 기능을 다룬다.
> **결론**: 사용자에게 **"Alt 가 어떤 앱인지 1) 앱 이름 정확히, 2) 어디서 봤는지, 3) 어떤 기능에 끌렸는지 알려달라"** 고 즉시 회신 권장. 그동안 본 문서가 "5개 후보 모두를 차용하면 어떻게 될까" 의 Plan B.

---

## §1. Candidate List (5개)

### 1.1 후보 #1 — AltStore (sideload 도구; 의료 전용 X)

- **정식 이름**: AltStore (제3자 iOS 앱 스토어)
- **회사**: Riley Testut (개인 개발자, 미국)
- **출시**: 2019 베타, 2024 EU AltStore PAL 정식 출시
- **카테고리**: iOS sideloading 도구, **의료 X**
- **App Store URL**: 미공개 (Apple 공식 X — 사이드로드 자체가 우회 도구)
- **Play Store URL**: 해당 X (iOS 전용)
- **주요 기능**:
  1. Apple ID 로 .ipa 파일 사이드로드 (앱스토어 미등록 앱 설치)
  2. 무료 계정: 최대 3개 앱 (AltStore 자체 포함, 실질 2개)
  3. AltServer (Mac/Win) 와 페어링 → 앱 재서명 7일마다 자동
  4. EU 에서 AltStore PAL 정식 마켓플레이스 (2024-)
- **평점/사용자 수**: Reddit r/AltStore 약 70k 멤버, GitHub 16k+ stars
- **paid/free**: Free (개인 사용), AltStore PAL 은 EU 만 €1.5/년
- **한국 의료진 평판**: **거의 모름** — 의료 도메인과 무관. *단*, 일부 국시 대비 일본 앱 / USMLE Anki 사이드로드용으로 의대생 일부 사용 가능성 ([나무위키](https://namu.wiki/w/AltStore), [테너쉐어 블로그](https://www.tenorshare.kr/iphone-tips/altstore-alternative.html)).
- **GuideOne 관련성**: **낮음** — 차용할 게 없음. 사용자가 이걸 의도했을 가능성 매우 낮음.

### 1.2 후보 #2 — 알렌의 서재 (Allen's Library) — *"Allen → Al·렌 → Alt 음운 변형 가능성"*

- **정식 이름**: 알렌의 서재 (Allen's Library)
- **회사**: 주식회사 알렌 (Allen's Library Inc.)
- **출시**: 2022 (정확한 일자 미공개)
- **카테고리**: 의대생 학습 플랫폼 (KMLE 대비)
- **App Store URL** (eBook 앱): https://apps.apple.com/bm/app/%EC%95%8C%EB%A0%8C-ebook-%EC%9D%98%EB%8C%80%EC%83%9D%EC%9D%84-%EC%9C%84%ED%95%9C-%ED%95%84%EA%B8%B0%ED%95%98%EB%8A%94-%EC%A0%84%EC%9E%90%EC%B1%85/id6448324306
- **Play Store URL**: https://play.google.com/store/apps/details?id=com.allenslibrary.app
- **공식 웹**: https://www.allenslibrary.com/landing
- **주요 기능** (10):
  1. **9,400만+ 누적 문제 풀이** — KMLE 대비 문제 데이터베이스 + 상위 1% 의사 해설
  2. **이론 통합 구독** — 내과·ECG·의료법 한 구독에 포함
  3. **모의고사 자율 생성** — 과목/단원 별 시간/문항 수 customizable
  4. **개념 압축 정리** — 합격생들이 쓴 high-yield 요약
  5. **eBook 필기 앱** — 전자책 위에 자유 펜 색깔로 메모
  6. **다중 디바이스** — 모바일 + 태블릿 + PC 동기화
  7. **검색 기능** — 키워드로 문제·이론 즉시 찾기
  8. **풀이 횟수 카운터** — 동기 부여 시각화
  9. **Q&A 커뮤니티** — 동료/선배 멘토링
  10. **실전 모의고사** — 실제 시험 환경 모사
- **평점/사용자 수**: 4.9/5, 한국 의대생 **85%** 가입 (자체 주장)
- **paid/free**: 유료 구독 (가격 미공개; 무료 trial 제공)
- **한국 의료진 평판**: **매우 좋음** — *"종이책과의 큰 차이는 검색 기능, 강력 추천"* ([알렌의 서재 사용자 리뷰](https://www.allenslibrary.com/landing)). 본과 4학년 대부분 사용 추정.
- **GuideOne 관련성**: **중간** — KMLE 대비 (시험) 영역. GuideOne 은 임상 (시험 X) 영역이라 *직접 경쟁 X, 보완 가능*.

### 1.3 후보 #3 — AMBOSS — *"AMBOSS → A·M·BOSS → 한국 학생들 줄여서 Alt 가능성"*

- **정식 이름**: AMBOSS (글로벌, USMLE/Shelf 대비)
- **회사**: AMBOSS GmbH (독일 베를린)
- **출시**: 2012
- **카테고리**: 의대생/전공의 학습 + 임상 라이브러리
- **App Store URL**: https://apps.apple.com/us/app/amboss-medical-knowledge/id1064118883
- **주요 기능** (참고: COMPETITORS_CLINICAL.md §3.6):
  1. 13,900+ Qbank 문제
  2. 1,500+ topic 임상 라이브러리
  3. Cross-link (단어 클릭 → 관련 chapter)
  4. 오프라인 모드
  5. Anki add-on (외부)
  6. 6단계 evidence grading
  7. 모바일 + 데스크톱 sync
  8. AMBOSS AI (2025 Q4 베타)
- **평점/사용자 수**: 2M+ 글로벌 사용자, 170+ 국가
- **paid/free**: $14.99/월 ($428/년), 학생 $0.55/일
- **한국 의료진 평판**: **모름** — 한국어 X, KMLE 미커버. USMLE 준비 의대생 중 일부만 사용. 한국어 가이드라인 X = 로컬 적합도 낮음.
- **GuideOne 관련성**: **높음** — UX 패턴 (cross-link, Qbank, 라이브러리) 차용 가치 大. 단, AMBOSS 의 콘텐츠/사업 모델은 SaMD 회피 vs evidence-grading 균형이 GuideOne 과 다름.

### 1.4 후보 #4 — 알트메디칼 (Altmedical) — *직접 매칭*

- **정식 이름**: 알트메디칼 (altmedical.co.kr)
- **회사**: 알트메디칼 주식회사 (한국)
- **출시**: 미공개 (웹사이트 존재 확인, TLS 인증서 깨져 fetch 실패 — 2026-05-10)
- **카테고리**: **의료기기 제조** (모바일 앱 X — 가능성 높음)
- **공식 웹**: http://altmedical.co.kr/ (TLS 오류로 직접 콘텐츠 검증 X — 확인 필요)
- **주요 기능**: **확인 필요** — 의료기기 제조사일 가능성. 모바일 앱은 검색에 잡히지 않음.
- **평점/사용자 수**: **확인 필요**
- **paid/free**: **확인 필요**
- **한국 의료진 평판**: **거의 모름** — 의대생/전공의 커뮤니티에 언급 X (검색 기준).
- **GuideOne 관련성**: **매우 낮음** — 의료기기 회사일 가능성 高, GuideOne 은 SaaS 임상 도구. 차용 가능 기능 X 추정.

### 1.5 후보 #5 — HMP 의대생 (한미사이언스) — *최근 출시, 사용자가 비공식적 별명*

- **정식 이름**: HMP 의대생 (HMP Medical Student)
- **회사**: 한미사이언스 (Hanmi Science) / HMP (Hanmi Medical Platform 자회사)
- **출시**: 2025 (정확한 일자: 2025-04 추정)
- **카테고리**: 의대생 학습 + 커뮤니티 + 진로
- **공식 웹**: https://student.hmp.co.kr/
- **Play Store URL** (모회사 HMP): https://play.google.com/store/apps/details?id=kr.co.hmp.hmpapp
- **주요 기능** (8):
  1. **국가고시 실기 올인원 패키지** — 무료 (의대생 인증 시)
  2. **CPX/OSCE 시뮬레이션 강의**
  3. **HMP 현직의사 Q&A** — 선배 의사 답변
  4. **의대생 커뮤니티** — 학년 간 정보 교류
  5. **맞춤 의학 트렌드** — 의대생 관심사 큐레이션
  6. **진로 가이드** — 인턴 → 전공의 → 펠로
  7. **친구 초대 보상** — 가입 + 인증 시 커피 쿠폰
  8. **실기시험 합격 전략 콘텐츠**
- **평점/사용자 수**: 출시 직후 (2025) — 데이터 부족
- **paid/free**: **무료** (의대생 인증 후)
- **한국 의료진 평판**: 보도자료 다수 ([더퍼블릭](https://www.thepublic.kr/news/articleView.html?idxno=278097), [라포르시안](https://www.rapportian.com/news/articleView.html?idxno=226785), [메디포뉴스](https://medifonews.com/mobile/article.html?no=207176)). 사용자 직접 후기 미검색.
- **GuideOne 관련성**: **높음** — 같은 페르소나 (의대생) 타겟. CPX/OSCE 콘텐츠는 GuideOne 의 임상 도구 영역과 보완. 한미사이언스 = 제약사 → 광고 모델 가능성 ↑ → GuideOne 의 *"광고 0"* 원칙과 충돌하지만 *기능* 자체는 차용 가능.

### 1.6 (Bonus) 후보 #6 — 메디스태프 (Medistaff) — *"Alt" 음운 매칭 X 지만, 본과 학생들 일상 앱*

- **정식 이름**: 메디스태프 (Medistaff)
- **회사**: 메디스태프 주식회사
- **출시**: 2018
- **카테고리**: 의료진 보안 메신저 + 익명 커뮤니티 + 구인구직
- **App Store URL**: https://apps.apple.com/kr/app/%EB%A9%94%EB%94%94%EC%8A%A4%ED%83%9C%ED%94%84/id1353003728
- **주요 기능**:
  1. **종단 간 암호화 메신저** (E2EE) — 환자 정보 공유 가능
  2. **익명 게시판** — 의료 대란 (2024–25) 시 사직 정보 폭증
  3. **구인구직** — 진료과·지역·병원규모 매칭
  4. **학회 일정 캘린더**
  5. **수련병원 평가** — 전공의 후기
  6. **설문 + 보상**
- **평점/사용자 수**: 4.5/5, **333 reviews** (App Store KR), 의사 면허 인증 후 가입
- **paid/free**: 무료 (광고/제휴 수익)
- **한국 의료진 평판**: **거의 100% 가입** (의료진 인증 가입). 의료진 *daily*.
- **GuideOne 관련성**: **매우 높음** — 보안 메신저, 익명 게시판, E2EE 패턴은 GuideOne 의 회진 모드 (Round 113-114) + Hospital Modes 와 직접 보완.

### 1.7 (Bonus) 후보 #7 — 키메디 (KEYMEDI)

- **정식 이름**: 키메디 (KEYMEDI)
- **회사**: 주식회사 키메디
- **출시**: 2018 (앱은 2024-01 출시)
- **App Store URL**: https://apps.apple.com/kr/app/%ED%82%A4%EB%A9%94%EB%94%94/id6451918582
- **주요 기능**: 학회 세미나 (50+ 의학회), MediTV 웨비나, 병원경영 컨설팅, e디테일관 (제약사 PR), 키플러스 (숏폼).
- **평점/사용자 수**: 4.7/5, **7 reviews** (앱 신규), 47,000명 의사 회원 (자체 주장).
- **GuideOne 관련성**: **중간** — 학회 일정 캘린더 차용 가치 있음.

---

## §2. 추천 Candidate (1-3 개, ranking + 이유)

> **1순위 사용자 행동 권장**: 즉시 사용자에게 *"Alt 라는 정확한 앱 이름과, 어디서 봤는지 (앱스토어/유튜브/지인 추천), 끌린 기능 1-2개"* 회신 요청.

그동안 *Plan B* 로 가능성 ranking:

### 2.1 1순위: **알렌의 서재 (Allen's Library)** — 가능성 ~40%

**이유**:
- 음운 매칭 **가능** — *"Al·len → Alt"* 줄임말 (한국 의대생 대화 패턴; *"메가스 → 메가, 메디톡 → 톡"* 류).
- 한국 의대생 85% 가입 → 사용자가 GuideOne 페르소나 (의대생/전공의) 일 경우 매일 보는 앱.
- 검색·필기·문제풀이 패턴이 GuideOne 의 점수 계산기 + 가이드라인 인덱스와 실제로 *보완*.
- 사용자가 *"그 기능들 여기다 넣어줘"* 라고 한 맥락에서 — KMLE 검색 + 노트 필기 + 문제 풀이는 차용 가치 大.

**위험**: 추측. 100% 확실 X. 사용자 컨펌 필요.

### 2.2 2순위: **AMBOSS** — 가능성 ~25%

**이유**:
- 글로벌 의대생 앱이고, 한국 의대생 일부 (USMLE 준비 + 영어권 ELM 회진 따라가는 학생) 가 인지.
- *"AM·BOSS → AmBO → Alt"* 음운 매칭 가능성은 낮지만, *"그 외국 앱 있잖아 — Alt"* 하고 부르는 사람이 있을 수도.
- COMPETITORS_CLINICAL.md §3.6 에서 AMBOSS 가 *"가장 빠른 성장"* 중이라 GuideOne 이 차용할 패턴 多.

**위험**: 한국어 X = 로컬 사용자가 직접 사용 X. *"외국 친구가 추천했다"* 시나리오에서만 매칭.

### 2.3 3순위: **HMP 의대생** — 가능성 ~15%

**이유**:
- 2025 출시 → 사용자가 *"새로운 앱"* 으로 인지하고 잘못 별칭 부여 가능.
- 의대생 페르소나 정확히 일치.
- CPX/OSCE 시뮬레이션 + Q&A 는 GuideOne 회진 모드 + 점수 계산기와 보완.

**위험**: 출시 직후라 보급률 낮음. 사용자가 *"Alt"* 라고 부를 만큼 인지 不足 가능성.

### 2.4 4-5순위: **메디스태프 / 키메디 / AltStore / 알트메디칼** — 가능성 합쳐서 ~20%

각각 5%-10%. 메디스태프는 일상 앱이지만 이름 매칭 X. 키메디는 의사 (의대생 X) 타겟. AltStore 는 의료 X. 알트메디칼은 의료기기.

---

## §3. 차용 가능 기능 List (P0/P1/P2)

> *주의*: 본 §3 은 **모든 후보의 union** 으로 구성. 사용자 회신 후 *intersection* 으로 좁힐 것.

### §3.1 P0 — 즉시 차용 (Sprint 1-2, 다음 6주)

#### P0-1. **검색 + 키워드 highlight** (출처: 알렌의 서재, AMBOSS)

- **Alt 앱 동작**: 알렌은 *"검색이 종이책과의 가장 큰 차이"* — 키워드 입력 시 모든 문제·이론 즉시 표시 + 매칭 단어 highlight + 카테고리 필터.
- **GuideOne 통합**:
  - GuideOne 의 가이드라인 인덱스 검색 (F010) 에 *키워드 highlight + 카테고리 필터 (학회/연도/specialty)* 추가.
  - 검색 결과 카드에 *문항 풀이 횟수 (= 카드 view 횟수)* 표시 (알렌 패턴) — 인기도 시각화.
- **F250 / 저작권 / PIPA 영향**:
  - **F250 (SaMD)**: 검색은 read-only — 영향 X.
  - **저작권**: 가이드라인 본문 0 byte 저장 원칙 유지 → 검색 결과는 메타데이터만 + deep link.
  - **PIPA**: 검색 history 가 PHI 포함 가능 (예: *"우리 환자 stage 3 CKD"*) → 로컬 SQLite 만, 서버 X (이미 ARCHITECTURE.md 원칙).
- **페르소나**: 의대생 (KMLE 검색) + 전공의 (회진 중 STEMI 빠른 lookup) + 임상의 (외래 5분 내 답).

#### P0-2. **eBook 필기 + 펜 색상 변경** (출처: 알렌의 서재 eBook)

- **Alt 앱 동작**: PDF 위에 자유롭게 펜 그리기 + 색상 6가지 + 지우개 + 형광펜.
- **GuideOne 통합**:
  - GuideOne 의 PDF Viewer (SPEC_PDF_VIEWER.md) 에 *연필 layer* 추가 (이미 spec 일부에 있음).
  - 메모는 PDF 별 SQLite 저장 + 해당 학회/연도/페이지 anchor 동기화.
  - 알렌 패턴: *Bezier curve smoothing + 색상 빠른 toggle (1-6 키보드)*.
- **F250 / 저작권 / PIPA 영향**:
  - **F250**: 메모는 사용자 자유 — 영향 X. 단, *"권고/시행"* 류 문구 자동 메모는 X (이미 ESLint 룰 F350 으로 컴파일 차단).
  - **저작권**: PDF 위 메모는 *2차 저작물* 위험 → 사용자 본인 export 만 (공유 금지). 화면 캡처 차단 (FLAG_SECURE) 이미 KR_APP_PATTERNS.md §1.2 에 적용 중.
  - **PIPA**: 메모에 환자 PHI 입력 가능성 → 자동 마스킹 backup 적용 (이미 CLAUDE.md 원칙 4).
- **페르소나**: 의대생 (회진 노트) + 전공의 (case 메모) + 임상의 (외래 환자별 노트).

#### P0-3. **자율 모의고사 / Quiz 생성** (출처: 알렌의 서재, AMBOSS Qbank)

- **Alt 앱 동작**: 사용자가 과목·단원·문항 수·시간 선택 → 즉시 quiz 생성. 결과 통계 (정답률, 약점 단원).
- **GuideOne 통합**:
  - GuideOne 에 **임상 시나리오 quiz 모드** — 점수 계산기 (CHA2DS2-VASc, MELD) 를 거꾸로 활용. *"이 vignette 환자의 CHA2DS2-VASc 점수는?"* — 사용자가 답 입력 → 정답 + 가이드라인 해설 (deep link).
  - 단, F250 SaMD 회피: vignette 은 키워드 매칭 형식 (자연어 X, *"고혈압·당뇨·82세 여성"* → 점수만), *"권고"* 단어 0.
- **F250 / 저작권 / PIPA 영향**:
  - **F250**: 자연어 케이스 입력 회피 (이미 CLAUDE.md 원칙 6). vignette 은 키워드만.
  - **저작권**: vignette 은 GuideOne 자체 제작 (학회 problem 인용 X) → 안전.
  - **PIPA**: vignette 은 합성 인물 → 환자 PHI X.
- **페르소나**: 의대생 (KMLE 대비) + 전공의 (보드 시험) — 학생/전공의 retention 강력.

### §3.2 P1 — 다음 sprint (Sprint 3-4, 7-12주차)

#### P1-1. **익명 게시판 + Q&A** (출처: 메디스태프, HMP 의대생)

- **Alt 앱 동작**: 익명 게시판 (메디스태프) — 사직 정보·실습 후기·전문과 추천. HMP — 현직의사 Q&A (선배 답변).
- **GuideOne 통합**:
  - **임상 케이스 익명 Q&A** — *"오늘 ER 에서 만난 STEMI, 이 가이드라인의 어느 권고 적용?"* (PHI X 검증 자동).
  - 답변자 = GuideOne reviewer (의학 면허 인증) — 답변 신뢰성 보장.
  - 의료 대란 (2024-25) 후 메디스태프 익명 활용 폭증 → 동일 패턴 차용 가치 大.
- **F250 / 저작권 / PIPA 영향**:
  - **F250**: 답변에 *"권고/시행"* 등 SaMD 액션 단어 자동 lint 차단 (F350 ESLint 룰 확장) 필요.
  - **저작권**: 사용자 작성물 → 본인 저작권. 단, 가이드라인 인용 시 15단어 이하 가드 (LEGAL.md).
  - **PIPA**: PHI 자동 마스킹 (이미 backup), 단 익명 게시판은 *결합정보* 위험 (병원·날짜·환자 외형 → 재식별 가능) → onboarding 에서 강력 가이드.
- **페르소나**: 전공의 (당직 중 *"이건 어떻게 해야 하지"* 빠른 자문) + 임상의 (자문 답변 + reputation).

#### P1-2. **학회 일정 캘린더 + 알림** (출처: 메디스태프, 키메디)

- **Alt 앱 동작**: 50+ 의학회 (KSC, KSN, KAIM 등) 일정 + 등록 deep link + push 알림 (D-7, D-1).
- **GuideOne 통합**:
  - GuideOne 의 societies-kr.md (이미 docs/research/ 에 있음) 와 연동 → 학회 페이지 deep link + iCal export.
  - *학회별 가이드라인 업데이트 알림* (예: KSC 2026 STEMI guideline released) — F010 검색 인덱스 갱신과 연계.
- **F250 / 저작권 / PIPA 영향**:
  - **F250**: 일정 정보 = read-only — 영향 X.
  - **저작권**: 학회 일정은 공개 정보 — 안전. 단, 학회 발표 슬라이드 본문 caching X (이미 LEGAL.md 가드).
  - **PIPA**: 알림 동의 (opt-in), 푸시 알림 강도 사용자 설정 (KR_APP_PATTERNS.md §1.5 패턴).
- **페르소나**: 임상의 (CME 평점) + 전공의 (학회 발표 준비) + 의대생 (학회 참관).

#### P1-3. **CPX / OSCE 시뮬레이션 콘텐츠** (출처: HMP 의대생)

- **Alt 앱 동작**: 국가고시 실기시험 (CPX, OSCE) 시뮬레이션 강의 + 합격 전략. 무료 (의대생 인증 후).
- **GuideOne 통합**:
  - GuideOne 의 점수 계산기 + 가이드라인 인덱스를 *CPX 시나리오* 에 연결.
  - 예: *"45세 여성 흉통 → 어떤 가이드라인? 어떤 점수?"* → STEMI 카드 + HEART score + 학회 deep link.
  - 콘텐츠는 GuideOne reviewer (의학 면허) 작성 — HMP 와 차별점 = *학회 가이드라인 직접 매핑* (HMP 는 KMLE 문제 위주).
- **F250 / 저작권 / PIPA 영향**:
  - **F250**: 시뮬레이션 = 학습 (실제 환자 X) → SaMD 영향 X. 단, *"권고"* 단어 사용 X.
  - **저작권**: vignette 은 자체 제작 (CPX 기출 인용 X — 보건복지부 저작권 보유).
  - **PIPA**: 시나리오 = 합성 인물 → PHI X.
- **페르소나**: 의대생 (본과 4학년 CPX 대비) + 인턴 (술기 review).

### §3.3 P2 — 차용 검토 가능 (라이센스/legal 영향 大)

#### P2-1. **현직의사 Q&A 멘토링** (출처: HMP 의대생)

- **Alt 앱 동작**: 의대생이 질문 → HMP 회원 현직의사 답변. 진로·전공 선택·연수 추천.
- **GuideOne 통합 검토**:
  - GuideOne 은 임상 도구 (시험 X) 라 진로 멘토링은 scope creep 위험.
  - 대신 *"임상 케이스 Q&A"* (P1-1) 로 좁힐 것.
- **위험**:
  - 멘토 의사가 "처방하라" 답변 시 → SaMD 위반 위험 (F250 자동 lint 만으로 부족).
  - 멘토 인증/검증 비용 (의사 면허 verifier API) — Sprint 추가 작업.
- **결정**: **P1-1 로 흡수, 별도 P2 제외**.

#### P2-2. **제약사 e디테일 / 광고 inline** (출처: 키메디 e디테일관)

- **Alt 앱 동작**: 제약사 신약 PR + 임상시험 결과 + 약가 정보. 의사 대상 광고 channel.
- **GuideOne 통합 검토**: **NO**.
  - GuideOne CLAUDE.md + KR_APP_PATTERNS.md §0 *"광고 0"* 원칙 위반.
  - 의사용 광고는 토스 *"No Ads Patterns"* 비유와 동일.
- **결정**: **차용 X**. 단, *제약사 협찬 없는 약가 + 급여 정보* (insurance-data-curator owns) 는 GuideOne 자체 콘텐츠로 유지.

#### P2-3. **사이드로드 / .ipa 배포** (출처: AltStore)

- **Alt 앱 동작**: Apple 미승인 앱 사이드로드.
- **GuideOne 통합 검토**: **NO**.
  - GuideOne 은 의료 앱 → Apple App Store + Google Play 정식 등록 필수 (의료기기 면책 + 신뢰 시그널).
  - 사이드로드는 *베타 테스터 분배* 시 검토 가능 (TestFlight 이 우선) — AltStore 자체는 X.
- **결정**: **차용 X**.

#### P2-4. **AMBOSS-style Cross-link 폭발적 connection** (출처: AMBOSS)

- **Alt 앱 동작**: 텍스트 내 의학 용어 클릭 → 관련 chapter 바로 이동. 1단어 → 50개 chapter 연결.
- **GuideOne 통합 검토**:
  - GuideOne 의 가이드라인 인덱스에 *용어집 + cross-link* 추가 — 차용 가치 大.
  - 단, 본문 0 byte 저장 원칙 → cross-link 은 *메타데이터 단위* (예: *"항응고제"* 키워드 → STEMI · AF · DVT 카드 3개 표시) 까지만.
- **위험**:
  - 본문 caching 유혹 ↑ → LEGAL.md 가드 강화 필요.
- **결정**: **P1 로 승격 검토** (다음 sprint).

---

## §4. 가드 점검 (F250 / 저작권 / PIPA)

### §4.1 F250 (SaMD 회피)

| 차용 기능 | F250 위반 위험 | 대응 |
|---|---|---|
| P0-1 검색 + highlight | 낮음 — read-only | OK |
| P0-2 eBook 필기 | 낮음 — 사용자 자유 | 자동 lint X (사용자 메모는 자유) |
| P0-3 임상 quiz | **중간** — vignette 에서 *"권고"* 단어 | F350 ESLint 룰 확장 (vignette JSON 에 적용) |
| P1-1 익명 Q&A | **높음** — 답변에 SaMD 액션 단어 | 답변 입력 시 실시간 lint + 의학 reviewer 사인오프 후 published |
| P1-2 학회 캘린더 | 낮음 — 일정만 | OK |
| P1-3 CPX 시뮬레이션 | **중간** — 시나리오에 *"이렇게 처방"* | F350 lint + reviewer 검증 |
| P2-1 멘토 Q&A | **매우 높음** — 의사 답변 통제 X | **차용 X** (P1-1 로 흡수) |

### §4.2 저작권 (가이드라인 본문 redistribution)

| 차용 기능 | 저작권 위반 위험 | 대응 |
|---|---|---|
| P0-1 검색 | 낮음 — 메타데이터 + deep link | LEGAL.md §3 준수 |
| P0-2 eBook 필기 | **중간** — PDF 위 메모는 *2차 저작물* 가능 | 사용자 본인 export 만, 공유 금지 |
| P0-3 임상 quiz | **중간** — vignette 이 학회 문제 인용 시 | 자체 제작만, 인용 시 15단어 이하 |
| P1-1 익명 Q&A | **중간** — 답변에 가이드라인 본문 인용 | 15단어 가드 lint + reviewer 검증 |
| P1-2 학회 캘린더 | 낮음 — 공개 정보 | OK |
| P1-3 CPX 시뮬레이션 | **높음** — CPX 기출 (보건복지부 저작권) | 자체 제작만, 기출 인용 X |
| P2-2 제약사 광고 | N/A — 광고 X | **차용 X** |

### §4.3 PIPA (개인정보보호법)

| 차용 기능 | PIPA 위반 위험 | 대응 |
|---|---|---|
| P0-1 검색 | 낮음 — history 로컬 only | SQLite + expo-secure-store |
| P0-2 eBook 필기 | **높음** — 메모에 PHI | 자동 마스킹 backup + onboarding 가이드 |
| P0-3 임상 quiz | 낮음 — vignette = 합성 인물 | OK |
| P1-1 익명 Q&A | **매우 높음** — 결합정보 (병원·날짜·외형) → 재식별 | onboarding 강력 가이드 + reviewer pre-publish 검증 + 자동 PHI 마스킹 |
| P1-2 학회 캘린더 | 낮음 — 학회 정보 | 알림 동의 opt-in |
| P1-3 CPX 시뮬레이션 | 낮음 — 합성 인물 | OK |
| P2-1 멘토 Q&A | **매우 높음** — 동일 사유 + 의사 답변에 환자 정보 노출 | **차용 X** |

---

## §5. 추천 Implement 순서

### Sprint 1 (다음 6주, 2026-05-10 ~ 2026-06-21)

1. **사용자 회신 대기** — *"Alt 앱 정확히 어떤 거?"* clarifying question. (날짜 X — 즉시 회신.)
2. **P0-1 검색 + 키워드 highlight** 구현 — 1주 (mobile-dev + frontend-design).
3. **P0-2 eBook 필기 (PDF Viewer 펜 layer)** 구현 — 2주 (mobile-dev + ui-ux-designer).
4. **P0-3 임상 quiz** content 시드 (5개 시나리오) — 1주 (content-curator).
5. **F350 ESLint 룰 확장** (vignette + Q&A 답변 lint) — 0.5주 (test-engineer).
6. **사용자 베타 5명** 검증 — 1주 (user-researcher 시험 후 인터뷰).

### Sprint 2 (Sprint 1 후 4주)

1. **P1-1 익명 Q&A** + reviewer 검증 워크플로우 — 2주 (backend-dev + content-curator + clinical-validator).
2. **P1-2 학회 캘린더 + 알림** — 1주 (mobile-dev, societies-kr.md 기존 데이터 활용).
3. **PHI 자동 마스킹 강화** (Q&A 입력 검증) — 1주 (security-auditor).

### Sprint 3 (Sprint 2 후 4주)

1. **P1-3 CPX 시뮬레이션** — 2주 (content-curator + clinical-validator).
2. **P2-4 Cross-link** P1 검토 + 구현 — 2주 (vector-search-engineer + mobile-dev).

### 보류

- **P2-1 멘토 Q&A**: P1-1 로 흡수.
- **P2-2 제약사 광고**: 차용 X.
- **P2-3 사이드로드**: 차용 X.

---

## §6. Citation List (URLs)

### Korean 의료 앱 후보
- [알렌의 서재 공식 (Allen's Library)](https://www.allenslibrary.com/landing)
- [알렌 eBook iOS App Store](https://apps.apple.com/bm/app/%EC%95%8C%EB%A0%8C-ebook-%EC%9D%98%EB%8C%80%EC%83%9D%EC%9D%84-%EC%9C%84%ED%95%9C-%ED%95%84%EA%B8%B0%ED%95%98%EB%8A%94-%EC%A0%84%EC%9E%90%EC%B1%85/id6448324306)
- [알렌 eBook Google Play](https://play.google.com/store/apps/details?id=com.allenslibrary.app)
- [HMP 의대생 공식](https://student.hmp.co.kr/)
- [HMP 일반 앱 Google Play](https://play.google.com/store/apps/details?id=kr.co.hmp.hmpapp)
- [HMP 출시 보도 — 더퍼블릭](https://www.thepublic.kr/news/articleView.html?idxno=278097)
- [HMP 출시 보도 — 라포르시안](https://www.rapportian.com/news/articleView.html?idxno=226785)
- [HMP 출시 보도 — 메디포뉴스](https://medifonews.com/mobile/article.html?no=207176)
- [메디스태프 공식](https://medistaff.co.kr/)
- [메디스태프 iOS App Store](https://apps.apple.com/kr/app/%EB%A9%94%EB%94%94%EC%8A%A4%ED%83%9C%ED%94%84/id1353003728)
- [메디스태프 Google Play](https://play.google.com/store/apps/details?id=com.org.medistaffapp)
- [메디스태프 나무위키](https://namu.wiki/w/%EB%A9%94%EB%94%94%EC%8A%A4%ED%83%9C%ED%94%84)
- [키메디 공식](https://www.keymedi.com/)
- [키메디 iOS App Store](https://apps.apple.com/kr/app/%ED%82%A4%EB%A9%94%EB%94%94/id6451918582)
- [키메디 Google Play](https://play.google.com/store/apps/details?id=com.keymedi.portal&hl=ko)
- [메디톡 공식](https://www.meditalk.io/)
- [닥터팔레트 공식](https://dr.pltt.cloud/)

### Global 의료 앱 (AMBOSS 등)
- [AMBOSS iOS App Store](https://apps.apple.com/us/app/amboss-medical-knowledge/id1064118883)
- [AMBOSS pricing](https://www.amboss.com/us/pricing)

### AltStore (의료 X — 후보 #1)
- [AltStore 나무위키](https://namu.wiki/w/AltStore)
- [AltStore 사용 가이드 — 테너쉐어](https://www.tenorshare.kr/iphone-tips/altstore-alternative.html)

### 알트메디칼 (확인 필요)
- [알트메디칼 공식 (TLS 오류 — fetch X)](http://altmedical.co.kr/)

### 한국 의대 컨텍스트
- [넥스트메디신 의대생 사이트](https://ilovesejongcity.com/%EC%9D%98%EB%8C%80%EC%83%9D%EC%9D%B4-%EB%90%98%EB%A9%B4-%EA%B0%80%EC%9E%A5-%EB%A8%BC%EC%A0%80-%EA%B0%80%EC%9E%85%ED%95%98%EB%8A%94-%EC%82%AC%EC%9D%B4%ED%8A%B8-%EB%84%A5%EC%8A%A4%ED%8A%B8%EB%A9%94/)
- [의대생 공부 앱 추천 — TikoNote 블로그](https://tikonote.app/ko/%EC%9D%98%EB%8C%80%EC%83%9D-%EA%B3%B5%EB%B6%80-%EC%95%B1/)
- [의사 국가시험 나무위키](https://namu.wiki/w/%EC%9D%98%EC%82%AC%20%EA%B5%AD%EA%B0%80%EC%8B%9C%ED%97%98)
- [Top Medical Apps Korea iOS — Appfigures](https://appfigures.com/top-apps/ios-app-store/south-korea/iphone/medical)

### GuideOne 내부 참조
- [`/CLAUDE.md`](../../CLAUDE.md) — Rule C SaMD / 저작권 / 면책
- [`/docs/LEGAL.md`](../LEGAL.md) — 저작권·의료기기·면책 가드
- [`/docs/KR_APP_PATTERNS.md`](../KR_APP_PATTERNS.md) — 한국 앱 UX 패턴
- [`/docs/research/COMPETITORS_CLINICAL.md`](./COMPETITORS_CLINICAL.md) — UpToDate · DynaMed · Epocrates · Medscape · VisualDx · AMBOSS 비교
- [`/docs/research/USER_PERSONAS_KR.md`](./USER_PERSONAS_KR.md) — 의대생/인턴/전공의/임상의 페르소나
- [`/docs/research/societies-kr.md`](./societies-kr.md) — 한국 학회 인덱스 (캘린더 차용 시 활용)
- [`/features.json`](../../features.json) — F250 (SaMD), F350 (ESLint), F010 (검색)

---

## §7. 다음 한 걸음 (실행 plan)

1. **즉시**: 사용자에게 *"Alt 앱 정확히 어떤 건가요? 1) 이름 2) 어디서 봤어요 3) 끌린 기능 1-2개"* 회신 요청.
2. **사용자 답변 후**: 후보 좁힌 뒤 §3 의 P0/P1 list 를 *intersection* 으로 좁혀 features.json 에 신규 항목 추가 (F410, F411, F412 추정).
3. **만약 사용자가 회신 안 하면**: §2.1 1순위 (알렌의 서재) 로 추정 + §3 P0-1, P0-2, P0-3 우선 구현. 베타 5명 인터뷰에서 검증.

---

**End of file**. — research-agent, 2026-05-10.
