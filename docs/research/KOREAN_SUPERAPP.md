# 한국 슈퍼앱 UX 패턴 연구 — GuideOne 적용 가이드

> **목적**: 한국 사용자의 모바일 기대치는 KakaoTalk · Toss · Naver · Coupang · 배민 같은 슈퍼앱에 의해 형성됨. GuideOne 이 "서양 앱 번역체"가 아니라 **한국 임상 도구**로 느껴지려면 이 패턴을 빌려와야 함.
>
> **범위**: 9 개 한국 대표 앱 분석 → "한국적" UX 무브 추출 → GuideOne 의대생·전공의 맥락에 매핑 → Top 10 우선순위.
>
> **작성일**: 2026-05-08 · **작성자**: research agent · **다음 행동**: ui-ux-designer 가 `docs/DESIGN.md` v1 갱신 시 §10 한국화 섹션 추가.

---

## 1. 분석 대상 9 개 앱

| # | 앱 | 카테고리 | 한국 MAU | 핵심 한국적 UX 시그니처 |
|---|---|---|---|---|
| 1 | Toss (토스) | 종합 금융 | 24M+ | 1탭 중심, 큰 타겟, 미니멀 화면 |
| 2 | KakaoTalk + KakaoPay | 메신저·결제 | 48M+ | 채널 챗 임베드, 브랜드 톡 |
| 3 | Naver / Naver Map | 검색·지도 | 45M+ | 영수증 인증 리뷰, 지식 그래프 |
| 4 | Coupang | 이커머스 | 30M+ | 로켓배송 프라미스, 라이브 카운터 |
| 5 | 배달의민족 (Baemin) | 배달 | 20M+ | 캐릭터·게이미피케이션·B마트 |
| 6 | 당근 (Daangn / Karrot) | 하이퍼로컬 | 18M+ | 동네 6km 반경, 매너온도 |
| 7 | 올리브영 (Olive Young) | 뷰티·헬스 | 13M+ | 올리브포인트, 매장 픽업 |
| 8 | 네이버 스마트스토어 | 셀러 SaaS | 6M+ | 셀러 대시보드, 빠른 정산 |
| 9 | 카카오뱅크 (KakaoBank) | 인터넷전문은행 | 22M+ | 금융 미니 도구, 친근한 톤 |

---

## 2. 앱별 프로필 (각 ~25 줄)

### 2-1. Toss (토스) — 1탭 미니멀리즘의 정점

- **사업**: 비바리퍼블리카, 2014 P2P 송금 → 종합 금융 슈퍼앱. 24M+ MAU, 한국 성인 절반.
- **한국적 UX 시그니처**:
  - **1탭 = 1행동**. 데스크톱 3클릭 = 모바일 1탭 또는 아예 모바일에 없음. 핵심 태스크는 항상 1탭 거리.
  - **거대 타겟**. 주요 CTA 버튼은 화면 폭 대부분, 높이 56–64dp. iOS HIG 44pt 한참 초과.
  - **단일 화면 = 단일 메시지**. 대부분 화면이 1개의 결정만 요구. 스택 깊이 4–5 levels.
  - **간격 매우 넉넉**. 16–24dp padding, 카드 사이 12–16dp gap. 빈 공간 = 신뢰.
- **바이럴 메커니즘**:
  - **신용점수 무료 조회** (KCB/NICE) — 깔린 이유의 1번. 매일 점수 변동 알림.
  - **만보기/캐시백 1원**. 걸으면 1원, 매일 출석 1원 → 송금 가능. 미친 듯이 작은 보상으로 daily open 유도.
  - **친구에게 송금 1원** 챌린지 — 카톡 공유 viral.
- **트러스트 시그널**: 화면 하단 "금융감독원 등록" "예금자보호" pill, 다크 그레이 small caps. 절대 강조 X.
- **GuideOne 함의**: 시작화면 = "오늘 어떤 환자?" 단 1개 입력 + 큰 1탭 CTA. 만보기 ≈ "오늘의 가이드라인 1줄" daily nudge.

### 2-2. KakaoTalk + KakaoPay — 채널 챗 임베드의 왕

- **사업**: 카카오, 2010 메신저 → 슈퍼앱. 53.5M MAU, 한국 시장 점유율 97%.
- **한국적 UX 시그니처**:
  - **채널 (구 플러스친구)**. 브랜드/병원/학회가 카톡 안에서 직접 메시지·쿠폰·예약 발송. 사용자는 앱을 떠나지 않음.
  - **미니앱 / 톡채널 비즈니스 폼**. 카톡 채팅창 안에 폼·결제·예약이 임베드. 모달이 아니라 **chat-first**.
  - **카카오 i Open Builder** (챗봇)이 시나리오 기반 의료 Q&A 응답 가능. 의료 챗봇 다수가 이 위에 올라감.
  - **카나나 검색**(2025) — 채팅창 입력란에서 바로 AI 검색, 결과 공유.
- **결제 (KakaoPay)**: 송금 = 채팅처럼 자연스러움. 송금 카드 = 이모티콘처럼 채팅창에 노출.
- **트러스트 시그널**: 카카오 인증서 (PKI 대체), 채널 인증마크 (☑️ 노란 체크).
- **GuideOne 함의**:
  - 카카오 채널 통한 "GuideOne 학회 알림" — 가이드라인 업데이트 = 카톡 메시지로 도착.
  - 의국 단톡방 안에 GuideOne 가이드라인 카드 임베드 공유 ("환자케이스 + STEMI 카드" 1탭 share).
  - Kakao i 챗봇 통한 가이드라인 검색 — 채팅으로 "STEMI 진단 기준" → 카드 답변.

### 2-3. Naver / Naver Map — 신뢰 검색과 영수증 리뷰

- **사업**: 네이버, 한국 검색 1위 (60%+), 2025년 11월 V6 리디자인 (5탭 하단).
- **한국적 UX 시그니처**:
  - **영수증 인증 리뷰**. "방문 인증" 배지가 일반 리뷰보다 우선 노출. 가짜 후기 차단의 한국적 해법.
  - **지식 그래프 = 블로그 + 카페 + 뉴스 + 쇼핑 통합**. "STEMI" 검색하면 의학 카페 글, 학회 뉴스, 약물 가격까지 한 화면.
  - **장소 페이지 정보 밀도 매우 높음**. 메뉴 사진 + 가격 + 영업시간 + 진짜 후기 + 블로그 리뷰 + 길찾기 = 1 스크린.
  - **한국어 전용 검색 알고리즘**. 형태소 분석, 영어 의학용어 ↔ 한국어 매핑.
- **UX 도전**: 정보 밀도 높음 → 서양인 사용자에게는 답답해 보이지만 한국인은 **"한 번에 다 보여줘"** 를 기대.
- **트러스트 시그널**: 영수증 인증, 사장님 답글, 신고 누적, 장소 등록증.
- **GuideOne 함의**:
  - 가이드라인 카드 = "한국심장학회 인증 + 발행일 + 다음 갱신일 + 학회 로고 + 원문 PDF link + 내 의국 메모" 한 화면 밀집.
  - "환자 사례 검색" → 가이드라인 + 약물 + 점수계산기 + 보험코드 통합 결과 (1 swipe).
  - 의학 용어 reverse mapping: 영어 입력 ("dyspnea") → 한국어 매칭 ("호흡곤란").

### 2-4. Coupang — 로켓배송 프라미스 + 라이브 어반

- **사업**: 쿠팡, 2010 → 한국 이커머스 1위. 30M+ Rocket WOW 회원, 99.6% 24시간 내 배송.
- **한국적 UX 시그니처**:
  - **"내일 도착" 컬러 배지**. 빨간 로켓 아이콘 = 99.6% 24시간 내 배송 보장. 한국 사용자 = 시간 약속을 시각적으로 강조.
  - **타임 카운터 / 카운트다운**. "X시간 X분 안에 주문하면 내일 도착" — 매 화면, 라이브로 갱신.
  - **소셜 프루프 라이브**. "이 상품 보고 있어요 X명", "방금 X명 구매" — 라이브 카운터로 FOMO 생성.
  - **라이브 커머스 + 타임드 드롭**. 한정 시간 한정 수량 번들, 실시간 Q&A.
- **트러스트 시그널**: 와우 보장, 무료 반품 30일, 로켓 배지 = 쿠팡 직접 배송.
- **GuideOne 함의**:
  - "이번 주 인턴 N명이 본 가이드라인" — 동료 행동 social proof.
  - "한국심장학회 N월 N일 발행 → 다음 갱신 D-X일" 시각적 카운터.
  - "나만 모르나? 동기 12명 중 9명 봤음" 배지 — 학습 압박 (게이미피케이션).

### 2-5. 배달의민족 (Baemin) — 캐릭터·B마트·금요일 밤

- **사업**: 우아한형제들, 한국 배달 1위. 20M+ MAU, 2025 'Baemin 2.0' 리브랜딩.
- **한국적 UX 시그니처**:
  - **캐릭터·이모티콘 중심 톤**. "한나체" / 신규 'WORK' 폰트 = 한국 거리 간판 감성. 친근한 말투, 농담 카피.
  - **게이미피케이션**. 배민 라이더 앱 자체가 게임처럼 — 배지, 레벨, 미션. 사용자 앱도 출석체크 + 쿠폰 룰렛.
  - **B마트** = 새벽배송 + 1시간 무한 카테고리. 가격 단계별 피드백 (최소주문, 무료배달팁) 점진적 노출.
  - **시간대 큐레이션**. 금요일 저녁 = 치킨/피자 push, 일요일 아침 = 해장 큐레이션.
- **트러스트 시그널**: 가게 등록증 인증, 위생등급, 별점 + 진짜 리뷰 사진.
- **GuideOne 함의**:
  - "이번 주 인턴이 가장 본 가이드라인 TOP 5" 큐레이션 — 시간대별, 시즌별 (감기·인플루엔자 = 12월).
  - GuideOne 캐릭터 ("가이드원 의사 캐릭터") — 뻣뻣한 의학 톤 깨기. 면책 문구도 캐릭터가 말하는 톤.
  - 출석체크 = "오늘의 임상 한 줄" 배지 적립 → 학회 발표 카드 보상.

### 2-6. 당근 (Daangn / Karrot) — 6km 동네 + 매너온도

- **사업**: 당근마켓, 2015 → 하이퍼로컬 슈퍼앱. 18M+ MAU.
- **한국적 UX 시그니처**:
  - **6km 반경 강제**. "내 동네" = 위치 인증된 사용자만. 거리 = 신뢰의 proxy.
  - **매너온도** (36.5°C 시작, 거래 평가에 따라 ±). 정량적 평판 게이미피케이션.
  - **"동네"** 단어 자체가 UI 곳곳. "동네 생활", "동네 가게", "동네 모임".
  - **챗 우선**. 거래 = 채팅에서 시작 → 오프라인 대면. "당근 ↔" 약속 의미.
- **트러스트 시그널**: 동네 인증 (GPS), 매너온도, 신고 누적, 본인 인증.
- **GuideOne 함의**:
  - **"내 의국"** = 우리 병원 동료의 노하우 카드. 병원 도메인 인증된 사용자만 공유.
  - **매너온도 ≈ 학습 활동도** — "임상지수 36.5°C" 출발, 카드 사용 / 발표 / 리뷰 작성에 따라 상승.
  - "내 의국 노하우 카드" — STEMI 처치 시 우리 병원 응급실 실제 워크플로우 (본문 X, 메타 + 링크만).

### 2-7. 올리브영 (Olive Young) — 올리브포인트 + 매장 픽업

- **사업**: CJ올리브영, 한국 헬스·뷰티 1위. 13M+ MAU, 2024 올리브포인트 도입.
- **한국적 UX 시그니처**:
  - **올리브포인트** = 적립률, 사용 가능 금액 항상 화면 상단. 포인트가 "현금처럼" 보임.
  - **매장 픽업 + 배송 선택**. 한국 사용자는 **"지금 가까운 매장에 있나"** 를 즉시 알고 싶음. 재고 라이브.
  - **올리브 클래스** = 강좌·체험 콘텐츠. 단순 할인 X, 경험 제공.
  - **스캔/바코드** = 매장 스캔하면 앱 후기 + 가격비교. 옴니채널.
- **트러스트 시그널**: 올리브영 인증, 정품 배지, 진짜 후기 사진.
- **GuideOne 함의**:
  - **GuideOne 포인트** — 카드 본 횟수 × 0.5점, 학회 발표 카드 만들면 100점, 의학 reviewer 사인오프 받으면 500점 → 포인트로 학회 등록비 할인 / OSS 후원 / 커피 쿠폰 (저작권/의료기기 회피 위해 의학 보상 X).
  - **GuideOne 클래스** = 가이드라인 해설 라이브 (학회 인증 reviewer).
  - **매장 픽업 ≈ 내 의국 픽업** = "이 가이드라인 우리 병원에서 누가 마지막으로 봤나" → 멘토링 연결.

### 2-8. 네이버 스마트스토어 — 셀러 대시보드

- **사업**: 네이버, 셀러 SaaS. 6M+ 셀러, 네이버 검색 통합.
- **한국적 UX 시그니처**:
  - **실시간 매출 대시보드**. 한 화면에 매출, 주문, 재고, 광고 ROI 통합.
  - **"적은 수수료 + 빠른 정산"** 마케팅이 화면 전체 가치제안.
  - **분석 = 네이버 애널리틱스 통합**. 검색어 → 클릭 → 구매 funnel 1 화면.
- **트러스트 시그널**: 사업자 인증, 정산 완료 배지, 별점.
- **GuideOne 함의**:
  - **의학 reviewer 대시보드** — 내가 사인오프한 카드 N개, 마지막 갱신 D-X, 다음 갱신 due 카드 X개.
  - "내 카드 본 횟수 / 즐겨찾기 수" 분석 → reviewer 가 자신의 영향력을 시각화 (학회 활동 인증 자료).
  - 콘텐츠 큐레이터 / 의국 admin 역할 가시화.

### 2-9. 카카오뱅크 (KakaoBank) — 친근한 금융 미니 도구

- **사업**: 한국 인터넷전문은행 1위, 22M+ 사용자. 세계 최고 수익성 네오뱅크.
- **한국적 UX 시그니처**:
  - **AI 금융 계산기** (2025-06) — 예금 이자, 적금 목표, 대출 한도, 환율 12종 1탭 계산.
  - **계좌명·색깔 사용자 지정**. "엄마 용돈", "여행 적금" + 이모지. 금융 = 경직된 톤 깨기.
  - **e-KYC 7분 계좌 개설**. 한국 사용자가 절대 떠나지 않을 속도.
  - **금융 = 친근한 캐릭터** (라이언 등 카카오프렌즈). 어른용 색감 + 캐주얼 polish.
- **트러스트 시그널**: 금융감독원 인증, 예금자보호, FDS 사기탐지.
- **GuideOne 함의**:
  - **임상 미니 도구** = CHA2DS2-VASc, HAS-BLED, GFR, BMI 1탭 계산기 (점수만 노출, 권고 X — 의료기기 회피).
  - 가이드라인 메모 = 사용자 지정 색깔 + 이모지 + 별명 ("내 응급실 cheat sheet").
  - 7분 가입 → 최초 카드 보기까지 30초 미만 (한국 사용자는 30초 이상이면 이탈).

---

## 3. Top 10 한국적 UX 무브 — GuideOne 우선순위 랭킹

| # | 패턴 | 출처 | GuideOne 적용 | 우선순위 |
|---|---|---|---|---|
| 1 | **1탭 거대 CTA** ("STAT 콜") | Toss | 홈 = "지금 환자 보기" 단 1개 56–64dp 버튼 + sub 액션 4개 | P0 |
| 2 | **카톡 채널 임베드** | KakaoTalk | 의국 단톡방에 STEMI 카드 share = 카톡 안에서 카드 미리보기 | P0 |
| 3 | **영수증 인증 = 학회 인증** | Naver | 카드마다 "한국심장학회 2024-11-15 인증" pill + 학회 로고 + reviewer 사인 | P0 |
| 4 | **로켓 D-day 카운터** | Coupang | "다음 갱신 D-15" "마지막 검토 D+90 (경고)" 라이브 표시 | P0 |
| 5 | **소셜 프루프 라이브** | Coupang | "이번 주 인턴 N명이 본 카드" "내 동기 X명 즐겨찾기" | P1 |
| 6 | **친근한 캐릭터 톤** | Baemin / KakaoBank | 면책 문구도 GuideOne 캐릭터 ("닥터원") 톤 — 딱딱함 깨기 | P1 |
| 7 | **6km 동네 = 내 의국** | Daangn | 우리 병원 도메인 인증 → 의국 노하우 카드 비공개 공유 | P1 |
| 8 | **매너온도 = 임상지수** | Daangn | 36.5°C 시작, 카드 사용·리뷰·학회 발표마다 상승 | P1 |
| 9 | **올리브포인트 → GuideOne 포인트** | Olive Young | 의학 보상 X / 학회 등록비·OSS 후원·커피 보상 (법무 회피) | P2 |
| 10 | **시간대 큐레이션** | Baemin | 12월 = 인플루엔자 카드, 응급당직 = 외상·심정지 카드 | P2 |

추가 무브 (P2/P3, 향후 라운드):

- **만보기 ≈ "오늘의 한 줄"** (Toss). daily open 유도.
- **친구 송금 1원 ≈ "동기에게 카드 1탭 share"** 챌린지.
- **AI 금융 계산기 ≈ AI 점수 계산기** (KakaoBank). 자연어 입력은 v1.0 X (SaMD 회피), 키워드만.
- **카드 색깔·이모지 별명** (KakaoBank). 사용자 지정 메모 + 컬러 태깅.
- **매장 픽업 ≈ 내 의국 픽업** (Olive Young). "이 카드 우리 병원 마지막 사용자" → 멘토링.
- **셀러 대시보드 ≈ Reviewer 대시보드** (Smart Store). 의학 reviewer 가 자신의 카드 영향력 시각화.
- **카카오 i 챗봇** (Kakao). 채팅으로 가이드라인 검색.

---

## 4. 3 가지 전략 원칙

### 원칙 1. **"1탭 = 1결정" 룰**

> 한국 사용자는 화면당 1 결정만 기대함. Toss · KakaoBank 가 증명한 패턴.

**GuideOne 적용**:

- 홈 화면 = "오늘 환자" 1개 + 큰 1탭 CTA. 다른 액션은 하단 보조 4개로 격리.
- 카드 화면 = "지금 시행 / 다음 단계" 1개 강조. 출처/메모/공유는 부가.
- 회피: "5개 동등한 버튼이 한 화면에 다 있는" 서양 대시보드 스타일 X.

### 원칙 2. **"한 화면 정보 밀도 + 인증 신호 무한 신뢰"**

> 서양 앱: 정보 분산 + 흰 여백. 한국 앱: 1 화면 정보 밀집 + 인증마크 폭격. Naver · Coupang 가 증명.

**GuideOne 적용**:

- 카드 1 화면에 학회 로고 + 발행일 + 갱신 D-day + reviewer 이름 + 원문 PDF + 의국 메모 + 즐겨찾기 + 공유 모두 표시 (스크롤 X).
- 트러스트 시그널 다층화: 학회 인증 ☑️, MFDS 면책 pill, 의학 reviewer 사인, 사용자 후기 별점, "최근 본 사람 N명".

### 원칙 3. **"모든 단계는 30초 / 다음 행동은 1분"**

> 한국 사용자는 30초 이상 onboarding 이면 이탈. Toss e-KYC 7분 = 한국 표준. KakaoBank 7분 계좌 개설.

**GuideOne 적용**:

- 첫 실행 → 첫 카드 노출까지 30초 미만 (병원·의국 입력은 onboarding 후 유도).
- "다음 단계 1분 안에 됨" 진행 indicator (Toss 패턴) — 점수 계산, 약물 계산, 가이드라인 검색 모두 60초 budget.
- 면책 + 회원가입 + 첫 가이드라인 = 단일 흐름, 모달 cascade X.

---

## 5. 적용 시 주의사항 (Atelier 가드)

| 한국 패턴 | 위험 | 가드 |
|---|---|---|
| Coupang 식 "지금 X명이 봐요" | 의학 의사결정에 사회적 압력 = 위험 | "참고용 통계" 라벨 + 구체적 임상 권고와 분리. 면책 강화. |
| Baemin 식 캐릭터 톤 | 의학적 진지함 훼손 | 면책 문구는 캐릭터 X, 정형 톤 유지. 캐릭터는 환영 / 출석 / 격려 영역만. |
| Toss 식 1원 만보기 | 의학 학습 보상이 행위 유도 시 의료기기 (SaMD) | 보상은 학회 등록비·OSS 후원·커피로만. 약물·시술 권고와 무관. |
| 당근 매너온도 | 의사 평가 자동화 = 의료법 위반 가능 | "임상지수" 는 카드 사용·발표 활동만 반영. 환자 상호작용·치료 결과 X. |
| 올리브영 매장 픽업 ≈ 의국 멘토링 | 의국 내 위계·갑질 매개 | 비공개·익명 옵션, 멘토링 동의 후 연결, 신고 기능. |
| 카카오 채널 의학 알림 | 가이드라인 본문 = 저작권 침해 | 메타 + 학회 deep link 만. 본문 발송 절대 X. |
| Naver 영수증 인증 ≈ 학회 인증 | 학회 로고 = 라이선스 필요 | 학회 사전 동의 (partnership-coordinator), 또는 텍스트 인증만. |

---

## 6. Sources (15+)

### 한국 앱·플랫폼

- [Toss Design System (TDS) Mobile](https://tossmini-docs.toss.im/tds-mobile/)
- [토스 디자인 시스템 (TDS) | 앱인토스 개발자센터](https://developers-apps-in-toss.toss.im/design/components.html)
- [Toss — Make finance easier](https://toss.im/en)
- [Toss — Apps on Google Play](https://play.google.com/store/apps/details?id=viva.republica.toss&hl=en)
- [Viva Republica (Toss) — Wikipedia](https://en.wikipedia.org/wiki/Viva_Republica)
- [KakaoTalk: Korea's Super App Ecosystem (Medium / BigKoreanCJ)](https://medium.com/@cjyoonpro/kakaotalk-not-just-a-messaging-app-but-koreas-super-app-ecosystem-721a5abeba97)
- [KakaoTalk Beyond Messaging — Comms8](https://www.comms8.com/blog/2024/kakaotalk-beyond-messaging-why-is-south-koreas-super-app-so-popular)
- [How KakaoTalk Runs Korea (Comms8)](https://www.comms8.com/blog/kakaotalk-korea-brand-culture-commerce)
- [KakaoTalk and AI — if(kakao)25 — Kakao official](https://www.kakaocorp.com/page/detail/11725?lang=ENG)
- [KakaoBank — World's most profitable neobank (Substack)](https://uniteconomics.substack.com/p/kakao-bank-worlds-most-profitable)
- [KakaoBank: 30% Faster Design Delivery with Figma](https://www.figma.com/customers/kakaobank-faster-design-delivery-with-figma/)
- [KakaoBank Azure OpenAI Conversational AI — Microsoft](https://www.microsoft.com/en/customers/story/24967-kakao-bank-azure-openai)
- [Naver Map V6 redesign 2025 — Korea Insider](https://korea-insider.com/naver-map-guide/)
- [Naver vs Google in Korea — Dynamic Language](https://www.dynamiclanguage.com/navigating-digital-landscapes-the-duel-of-dominance-between-naver-and-korea-google/)
- [Naver remains dominant — The Korea Times](https://www.koreatimes.co.kr/business/tech-science/20260416/naver-remains-dominant-player-in-koreas-search-market)
- [Naver Map vs KakaoMap (HaniSeoul)](https://www.haniseoul.com/travels/korea/map-app-korea)
- [How Coupang Conquered South Korean E-commerce — Quartr](https://quartr.com/insights/edge/how-coupang-conquered-south-korean-ecommerce)
- [Coupang Marketing Strategy — Latterly.org](https://www.latterly.org/coupang-marketing-strategy/)
- [South Korea E-Commerce Live Commerce — Trade.gov](https://www.trade.gov/market-intelligence/south-korea-ecommerce-live-commerce)
- [Coupang — Wikipedia](https://en.wikipedia.org/wiki/Coupang)
- [Baemin App Analysis — UX Psychology (Medium)](https://medium.com/@mina.h.domou/analyzing-baemin-food-delivery-app-service-through-ux-psychology-4072545768be)
- [Baedal Minjok rebranding 'Baemin 2.0' — Design Compass](https://designcompass.org/en/2025/07/23/baemin-2-rebranding/)
- [Baemin infrastructuralisation — Wiley NTWE](https://onlinelibrary.wiley.com/doi/10.1111/ntwe.12311)
- [Baedal Minjok — Wikipedia](https://en.wikipedia.org/wiki/Baedal_Minjok)
- [Karrot (Daangn) Series C — TechCrunch](https://techcrunch.com/2020/06/01/danggeun-market-the-south-korean-secondhand-marketplace-app-raises-33-million-series-c/)
- [Rise of Second-Hand Marketplaces in Korea — Flipkorea](https://www.flipkorea.com/post/the-rise-of-second-hand-marketplaces-in-korea)
- [Karrot UI iconography — daangn/karrot-ui-icon GitHub](https://github.com/daangn/karrot-ui-icon)
- [KarrotListKit — daangn GitHub](https://github.com/daangn/KarrotListKit)
- [CJ Olive Young Olive Point — AsiaE](https://www.asiae.co.kr/en/print.htm?idxno=2026041008455398703)
- [Olive Young app — Google Play](https://play.google.com/store/apps/details?id=com.oliveyoung&hl=en_US)
- [Naver Smart Store overview (NamuWiki)](https://namu.wiki/w/%EB%84%A4%EC%9D%B4%EB%B2%84%20%EC%8A%A4%EB%A7%88%ED%8A%B8%EC%8A%A4%ED%86%A0%EC%96%B4)
- [닥터나우 — App Store](https://apps.apple.com/kr/app/%EB%8B%A5%ED%84%B0%EB%82%98%EC%9A%B0-%EB%8C%80%ED%95%9C%EB%AF%BC%EA%B5%AD-1%EC%9C%84-%EB%B9%84%EB%8C%80%EB%A9%B4%EC%A7%84%EB%A3%8C-%EC%95%B1/id1513718380)
- [닥터나우 — NamuWiki](https://namu.wiki/w/%EB%8B%A5%ED%84%B0%EB%82%98%EC%9A%B0)
- [Korean Telemedicine App Privacy Penalty — DailyMedi](https://www.dailymedi.com/news/news_view.php?wr_id=897682)
- [Korean medical superapp competition — DailyMedi](https://www.dailymedi.com/news/news_view.php?wr_id=883851)

### 글로벌 UX 디자인

- [Mobile Accessibility Target Sizes — Smart Interface Design Patterns](https://smart-interface-design-patterns.com/articles/accessible-tap-target-sizes/)
- [Touch Targets on Touchscreens — NN/g](https://www.nngroup.com/articles/touch-target-size/)
- [Top 10 Fintech UX Design Practices 2026 — Onething Design](https://www.onething.design/post/top-10-fintech-ux-design-practices-2026)
- [Fintech UX Design Best Practices — TheSkinsFactory](https://www.theskinsfactory.com/uiux-design-blog/fintech-ui-ux-design)
- [Push Notification UX Design Guide 2025 — UXCam](https://uxcam.com/blog/push-notification-guide/)
- [Mobile App Onboarding Guide 2026 — VWO](https://vwo.com/blog/mobile-app-onboarding-guide/)

---

## 7. 한국어 NLP / 톤 패턴 — GuideOne 카피라이팅 가이드

한국 슈퍼앱의 톤 분석에서 도출한 GuideOne 카피라이팅 룰 (의료 정확성 X 친근함 균형).

### 7-1. 존댓말 baseline + 친근 톤 mix

- **Toss · KakaoBank**: "~해요" / "~예요" 친근체. 절대 반말 X (의학 맥락 부적절). 사용자 호칭 = "선생님" (의대생 입장에선 어색하지 않음).
- **Baemin**: 캐릭터 발화는 "~함" / "~다요" 같은 정겨운 어말 가능. 단 면책 영역 X.
- **법적 문구 = 정형체 ("~합니다")**. 면책, 약관, 의학 reviewer 사인오프, 학회 인증 텍스트는 캐주얼 X.

**GuideOne 톤 매트릭스**:

| 영역 | 톤 | 예시 |
|---|---|---|
| 환영 / Empty state | 캐릭터 친근체 | "선생님, 오늘 어떤 환자부터 보실래요?" |
| 카드 본문 메타 | 정형 객관체 | "한국심장학회 STEMI 진료지침 (2024-11-15 발행)" |
| 면책 / 의료기기 회피 pill | 정형체 | "본 도구는 의학적 권고를 제공하지 않습니다." |
| 점수 계산 결과 | 중립 객관체 | "CHA2DS2-VASc 점수: 4점 — 위험도 분류 표 보기" |
| 출석 / 격려 | 캐릭터 친근체 | "선생님, 오늘도 1탭 더 — 화이팅!" |
| 에러 / 네트워크 | 정형 차분체 | "잠시 후 다시 시도해 주세요. (오프라인 캐시는 사용 가능합니다.)" |

### 7-2. 의학 용어 영문 ↔ 한국어 reverse mapping

Naver 검색 영감. 의대생은 영어 용어로도, 한국어로도 검색함. GuideOne 검색은 양방향 필수.

**예시 인덱싱 룰**:

```
입력 "dyspnea"   → 매칭: 호흡곤란, dyspnea, SOB, breathlessness
입력 "심정지"    → 매칭: cardiac arrest, asystole, 무수축
입력 "AKI"      → 매칭: 급성신손상, acute kidney injury, 신부전
입력 "STEMI"    → 매칭: ST 분절 상승 심근경색, ST elevation MI
```

- `content-curator` 가 카드 indexing 시 ko / en / abbrev 필드 모두 채워야 함 (글로벌 의학용어 1차 = MeSH + KMLE 매핑).
- 사용자 입력 normalize: 띄어쓰기 무시, 한글-영어 자동 detection.

### 7-3. 사투리 / 존댓말 toggle (v2.0+ 후순위)

- 한국 사용자는 표준어 우선이지만 의국 노하우 카드는 지역 사투리/은어 가능 (응급실 행동 코드 등).
- v1.0 = 표준 존댓말만. v2.0 검토 = "사투리 검색 보조" (예: 부산·전라 의국 카드 검색).

### 7-4. 의료 + 친근의 균형 — 캐릭터 "닥터원" 컨셉

- 캐릭터 명: **닥터원** (제안). 흰 가운, 청진기, 동그란 안경, 라이언풍 친근형. (Baemin · KakaoBank 캐릭터 영감)
- **출현 영역**: 환영, 출석체크, 첫 카드 안내, 빈 검색결과, 학습 격려, 학회 reviewer 사인오프 후 축하.
- **출현 X 영역**: 면책 문구, 약물 계산 결과, 점수 결과, 에러, 환자 데이터 입력 화면.

---

## 8. 한국 모바일 시간·세션 패턴 — 푸시 알림 / nudge 설계

| 시간대 | 한국 모바일 사용 패턴 | GuideOne nudge 후보 |
|---|---|---|
| 오전 7–8시 (출근 전) | Toss / KakaoBank 잔액 확인, 카톡 폭주 | "오늘의 한 줄 가이드라인" (1행 메시지) |
| 오전 11시 / 오후 2시 (커피브레이크) | Coupang 검색, Naver 뉴스 | "이번 주 인턴이 가장 본 카드 TOP 3" |
| 오후 6시 (퇴근) | 배민 주문, 카톡 약속 | "오늘 본 카드 정리 — 메모 추가하기" |
| 밤 10–11시 (잠 전) | 카톡 + 인스타 + 당근 | "내일 회진 준비 — 지난주 본 카드 다시 보기" (선택형) |
| 새벽 2–3시 (당직) | GuideOne 의 골든 타임 | 응급 카드 access + 오프라인 캐시 보장 — push X |

**핵심**: 한국 사용자 = 푸시 알림 폭주 환경. **하루 2개 이하** 가 마지노선. 알림 = 항상 사용자 OFF 가능. 의국 단톡방으로 push (KakaoTalk 채널) = 별도 동의.

---

## 9. 한국 시각 디자인 토큰 — Toss·Baemin·Naver 분석

### 9-1. 색채

- **Toss**: 토스 블루 (#0064FF), 블랙·화이트 압도적, 액센트 최소.
- **Baemin (2.0)**: 라이트 민트 (#76C7B7 풍) + 블랙. "한나체 / WORK" 폰트 = 거리 간판 감성.
- **KakaoTalk**: 카카오 옐로 (#FEE500), 흑백 메시지 베이스.
- **Naver**: 네이버 그린 (#03C75A), 화이트 압도적.
- **GuideOne 제안**: 의료 신뢰 = 화이트 베이스 + 절제된 액센트 1색 (의료 블루 #0066CC 또는 의국 그린 #00A878). 응급/위험 = 빨강 (다크 #D32F2F, Material 표준에 맞춤).

### 9-2. 타이포그래피

- **한글 폰트**: Pretendard (오픈소스) 권장 — 토스·당근 등이 Pretendard 변형 사용. SF Pro / Roboto 와 시각 매칭.
- **트래킹**: 한글은 영문보다 좁게 (-0.01em ~ -0.02em). 의학 용어 영문 부분만 normal 트래킹.
- **줄간격**: 한글 1.5–1.6 (영문보다 한 단계 넉넉).

### 9-3. 간격·터치 타겟

- **Toss 패턴**: CTA 56–64dp 높이, 폭은 화면 폭 - 32dp. 카드 padding 16–24dp.
- **WCAG / iOS HIG 최소**: 44pt × 44pt. **GuideOne 한국화 = 56dp 이상**.
- **카드 사이 간격**: 12–16dp (한국 = 정보 밀집 + 명확 구분).

### 9-4. 모션·피드백

- **Toss**: 미니멀 햅틱 (성공·실패 차별), 페이지 전환 250ms ease-out.
- **Baemin**: 캐릭터 모션이 적극적 (출석체크, 룰렛). GuideOne = 캐릭터 영역만 사용.
- **공통**: 1탭 후 즉시 반응 (지연 = 한국 사용자 신뢰 손실).

---

## 10. 다음 행동 (handoff)

- **ui-ux-designer**: `docs/DESIGN.md` v1 갱신 시 §10 "한국화 무브" 섹션 신설. Top 10 항목 → 화면 와이어프레임 1:1 매핑.
- **product-manager**: `features.json` 에 P0/P1 항목 7개 추가 (1탭 CTA, 카톡 share, 학회 인증 pill, D-day 카운터, social proof, 캐릭터 톤, 의국 도메인 인증).
- **legal-counsel + compliance-officer**: §5 가드 7개 항목 → `docs/LEGAL.md` §5 체크리스트 통합.
- **content-curator**: 학회 로고 사용권 → partnership-coordinator 와 공동 추진 (한국심장학회·대한내과학회 우선).
- **mobile-dev** (시험 후): Toss TDS 참고하여 NativeWind 토큰 — `--tap-min-h: 56` `--card-padding: 20` `--korean-hangul-tracking: -0.01em`.

> **요약**: 9 개 한국 슈퍼앱 = 4 개 핵심 시그널 (1탭, 정보 밀집 + 인증, 친근 톤, 30초 룰). GuideOne 은 의료 가드 안에서 7 개 P0/P1 패턴 (1탭 CTA · 카톡 share · 학회 인증 pill · D-day · social proof · 캐릭터 톤 · 의국 도메인) 으로 한국화. 의료 보상·자연어 입력은 v1.0 X (SaMD/저작권 회피).
