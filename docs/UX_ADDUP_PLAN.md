# UX Add-up Plan — GuideOne

> **목적**: 한국 검증 앱 (토스/카뱅/배민/카톡/인스타) 의 패턴을 GuideOne 에 단계별로 이식.
> **scope**: 20개 구체 feature + Top 5 quick wins + DO NOT copy list.
> **Reference**: `docs/KR_APP_PATTERNS.md` (researched best practices), `docs/PRD.md` (v0 가설), `features.json` (existing F001~).
> **작성**: product-manager, 2026-05-03.

---

## 0. 평가 축

- **Effort**: S (≤ 1일) / M (2–5일) / L (1주+)
- **Impact**: low / med / high (사용자 만족 또는 의료 안전성 영향)
- **Risk**: low (일반 앱 동급) / med (의료 특수성 검토 필요) / high (clinical-validator 필수 사인오프)
- **Phase**: P0 (시험 후 즉시 v1) / P1 (M1–M3) / P2 (M4–M9 Phase 2-3) / P3 (v2+)

---

## 1. 홈 탭

### A1. 검색창 hero + 자동완성 + recently-used
- **1줄**: 홈 진입 = 검색창이 hero, 포커스 시 최근 검색 5개 + 분과별 인기 검색어 + 실시간 한/영 자동완성.
- **Inspired by**: 배민 홈 검색, 토스 검색.
- **Effort**: M (자동완성 endpoint 구축 필요)
- **Impact**: high (P1·P2 페르소나 모두 검색-우선 사용자)
- **Risk**: low
- **Phase**: P0
- **연관 features.json**: F010, F011 강화.

### A2. "오늘 한 일" 학습 미러
- **1줄**: 홈 하단에 "이번 주 본 가이드라인 N개 / 메모 N개 / 계산기 N회" 정보형 미러.
- **Inspired by**: 토스 홈 "이번 주 ○○만원" 요약.
- **Effort**: S
- **Impact**: med (재방문 유도, 단 gamification X)
- **Risk**: med — 의료적 quota·shaming 톤 X 검수.
- **Phase**: P1

### A3. 빈 상태에서도 다음 행동 제안
- **1줄**: 즐겨찾기·메모·구독 빈 화면 → "검색에서 ☆ 탭하세요" + 직접 검색 가기 CTA + 샘플 1개.
- **Inspired by**: 배민 즐겨찾기 빈 화면, 토스 거래내역 빈 화면.
- **Effort**: S
- **Impact**: med (onboarding drop-off 감소)
- **Risk**: low
- **Phase**: P0

---

## 2. 가이드라인 탭

### B1. 카테고리 → 세부 → 결과 3단 browse
- **1줄**: 검색 모드 외 분과 (내과·외과) → 질환 (심부전·심방세동) → 가이드라인 always-on browse.
- **Inspired by**: 배민 카테고리 navigation.
- **Effort**: M
- **Impact**: high (검색어 모를 때 entry point)
- **Risk**: low
- **Phase**: P0

### B2. Skeleton screen + No More Loading
- **1줄**: 검색 결과·가이드라인 본문 로딩 시 skeleton, 백그라운드 prefetch.
- **Inspired by**: 토스 No More Loading 원칙.
- **Effort**: M
- **Impact**: high (인지된 latency ↓)
- **Risk**: low — 단 가이드라인 본문은 pessimistic UI (서버 확정 후 표시).
- **Phase**: P1

### B3. 가이드라인 카드 = 즐겨찾기 ≠ 메모 저장 분리
- **1줄**: 카드에 ☆ 즐겨찾기 (빠른 접근) + 📓 메모에 저장 (본인 노트북) 별도 버튼.
- **Inspired by**: 인스타 좋아요 vs 북마크 분리.
- **Effort**: S
- **Impact**: med
- **Risk**: low
- **Phase**: P0

### B4. 한 손 CTA — primary action 화면 하단 sticky
- **1줄**: "계산하기·메모 저장·다음" CTA 화면 하단 풀폭, 한 손 엄지 reach.
- **Inspired by**: 토스·배민 모든 화면.
- **Effort**: S (디자인 토큰 일괄 변경)
- **Impact**: high (의료진 한 손 사용 빈번)
- **Risk**: low
- **Phase**: P0

### B5. 면책 + 출처 항상 보임
- **1줄**: 모든 가이드라인 카드 하단 "참고용 / 임상 결정 의료진 책임 / 출처 + 발행일" 작지만 항상.
- **Inspired by**: 토스 작은 면책 글씨 패턴 + 의료 의무.
- **Effort**: S (이미 F120, F121 존재 — 강화)
- **Impact**: high (법적 + 신뢰)
- **Risk**: high — clinical-validator 사인오프 필수, 자동 monitor.
- **Phase**: P0

---

## 3. 메모 탭

### C1. 백그라운드 진입 시 메모 화면 마스킹
- **1줄**: 메모 작성·열람 화면 백그라운드 시 GuideOne 로고 + "보호 중" 마스킹. iOS App Switcher 캡처 차단.
- **Inspired by**: 카카오뱅크·KB Pay·토스.
- **Effort**: M (`expo-screen-capture` + AppState listener)
- **Impact**: high (privacy 신뢰)
- **Risk**: med — 안드로이드 FLAG_SECURE 메모 화면만 적용 (전체 X).
- **Phase**: P0

### C2. PHI 자동 마스킹 + tap-to-reveal
- **1줄**: 메모에 환자명/주민번호 패턴 감지 시 자동 `김**` 마스킹, 탭 시만 펼침.
- **Inspired by**: 토스·카뱅 계좌번호 `***-1234` tap-to-reveal.
- **Effort**: M (regex + UX)
- **Impact**: high (CLAUDE.md 작업 원칙 #4)
- **Risk**: high — onboarding 부터 "PHI 입력 X" 안내 우선, 마스킹은 backup.
- **Phase**: P0

### C3. Optimistic 메모 저장
- **1줄**: 메모 저장 즉시 UI 반영, 실패 시 toast + retry. 가이드라인 본문은 절대 X.
- **Inspired by**: 토스 송금 optimistic.
- **Effort**: S
- **Impact**: med
- **Risk**: low
- **Phase**: P1

### C4. 메모 저장 hero 피드백
- **1줄**: 저장 완료 시 hero 체크 + "메모 저장됨" + 부드러운 haptic. 단정 X.
- **Inspired by**: 토스 송금 완료 hero.
- **Effort**: S
- **Impact**: low (delight)
- **Risk**: low
- **Phase**: P1

---

## 4. 커뮤니티 탭 (Phase 3, M7-9)

### D1. 노하우 카드 reaction 5종
- **1줄**: 댓글 대신 long-press → `도움됨 / 경험 있음 / 질문 / 의문 / 최신화 필요` 5종. 좋아요 ❤️ X.
- **Inspired by**: 카톡 메시지 reaction.
- **Effort**: M
- **Impact**: high (참여 마찰 ↓)
- **Risk**: high — clinical-validator + 모더레이션 워크플로우 사인오프.
- **Phase**: P2

### D2. 신원 검증된 익명 닉네임
- **1줄**: 노하우 작성 시 본명 X, "서울대 R3" 류 익명 닉네임. 단, 면허·소속 검증된 사용자만.
- **Inspired by**: 블라인드 + 의료 변형.
- **Effort**: L (면허 검증 파트너 필요)
- **Impact**: high (위계 환경에서 진솔한 발화)
- **Risk**: high — 신원 도용 risk, 신고 시 운영자 추적 가능 구조.
- **Phase**: P2

### D3. 노하우 신고 + 자동 키워드 필터
- **1줄**: 신고 카테고리 (의학적 부정확 / 위험한 권고 / 광고 / 욕설) + 자동 SaMD 액션 동사 detect.
- **Inspired by**: 카톡·인스타 신고 시스템.
- **Effort**: M
- **Impact**: high (플랫폼 신뢰)
- **Risk**: high — 인간 reviewer (clinical-validator) 사인오프 워크플로우 필수.
- **Phase**: P2

### D4. 푸시 알림 강도 선택 + 당직 모드
- **1줄**: 카테고리별 (가이드라인 개정 / 노하우 답글 / 보안 / 마케팅) on/off + "당직 모드" 토글 (보안 외 모두 음소거).
- **Inspired by**: 카톡 알림 설정 + 의료 특화.
- **Effort**: M
- **Impact**: high (burnout 방지)
- **Risk**: low
- **Phase**: P1

---

## 5. 발견 탭

### E1. 큐레이션 "오늘의 가이드라인 한 컷"
- **1줄**: 매일 1개 가이드라인 핵심 권고 + 출처 카드. 사용자 free-post X, content-curator + clinical-validator 검수만.
- **Inspired by**: 인스타 스토리 (큐레이션 변형).
- **Effort**: M (운영 워크플로우 필요)
- **Impact**: med (재방문 유도)
- **Risk**: med — clinical-validator 매주 사인오프.
- **Phase**: P2

### E2. 분과별 신착 + 개정 알림
- **1줄**: 본인 분과 가이드라인 신규/개정 시 알림. P3 페르소나 (R3+) 핵심 JTBD.
- **Inspired by**: 토스 거래 알림 패턴.
- **Effort**: L (개정 detect pipeline 필요)
- **Impact**: high (P3 재방문 핵심)
- **Risk**: med — 개정 detect 정확성, 누락 시 임상 risk.
- **Phase**: P1

---

## 6. 내 정보 / 보안 탭

### F1. 첫 진입 PIN 4자리 + 생체 인증
- **1줄**: 앱 첫 실행 시 PIN 설정 의무 + 생체 인증 옵션. 가이드라인 본문은 인증 게이트 X (공개 정보), 메모/구독/계산기만.
- **Inspired by**: 토스 "앱 실행 시 매번", 카뱅 PIN/지문/얼굴.
- **Effort**: M (`expo-local-authentication` + secure-store)
- **Impact**: high (보안 신뢰)
- **Risk**: med — 의료진 마찰 (당직 1분에 5번 잠금 해제) 차단을 위해 30분 grace 적용.
- **Phase**: P0
- **연관 features.json**: F001, F002 강화.

### F2. 자동 lockout + 사용자 설정 시간
- **1줄**: 백그라운드 5분 → 메모/계산기 재인증, 30분 → 전체 잠금. 기본 5분, 1–60분 사용자 조절.
- **Inspired by**: 토스 시간 기반 게이트.
- **Effort**: S
- **Impact**: high
- **Risk**: low
- **Phase**: P0

### F3. 내 기기 목록 + 원격 로그아웃
- **1줄**: 설정 → 보안 → 등록된 기기·마지막 로그인 시각·도시 + 원격 로그아웃. 5개 기기까지 마찰 0.
- **Inspired by**: 토스·카뱅 기기 관리.
- **Effort**: M
- **Impact**: high (stolen credential 대응)
- **Risk**: low — GPS 좌표 X, 도시 단위만.
- **Phase**: P1

### F4. 보안 활동 알림
- **1줄**: 새 기기 로그인, 비번 변경, 면허 인증 시도, 메모 대량 export 시 푸시+이메일. "당직 모드" 에서도 켜짐.
- **Inspired by**: 토스·카뱅 보안 알림.
- **Effort**: S
- **Impact**: high
- **Risk**: low
- **Phase**: P1

### F5. 권한 요청 priming 화면
- **1줄**: 카메라 (학회 PDF 스캔), 알림 (개정 알림) 권한 요청 전 "왜 필요한지" 1단계.
- **Inspired by**: 토스·당근 priming.
- **Effort**: S
- **Impact**: med (권한 거절율 ↓)
- **Risk**: low — 위치 권한 요청 X (v1 X).
- **Phase**: P0

---

## 7. 공통 / 디자인 시스템

### G1. 한 화면 한 결정 (onboarding)
- **1줄**: onboarding 의 segment·분과·알림·면책을 1 page 1 step 로 분할.
- **Inspired by**: 토스 회원가입 1-thing-per-page.
- **Effort**: M
- **Impact**: high (drop-off ↓)
- **Risk**: low — 단 면책 동의 (F120) 는 명시적 opt-in 필수.
- **Phase**: P0

### G2. 진행 단계 표시 (1/4, 2/4)
- **1줄**: onboarding·계산기 다단계 입력 시 step indicator + 가이드라인 본문에 "30% 읽음" reading progress.
- **Inspired by**: 토스·배민 step indicator.
- **Effort**: S
- **Impact**: med
- **Risk**: low
- **Phase**: P1

### G3. 큰 터치 영역 (≥ 48dp, 계산기 ≥ 56dp)
- **1줄**: 모든 button·tab·list-item ≥ 48dp. 점수 계산기 +/− 56dp.
- **Inspired by**: 토스·카뱅 모든 화면.
- **Effort**: S (디자인 토큰)
- **Impact**: high (장갑·차량·당직)
- **Risk**: low
- **Phase**: P0

---

## 8. Top 5 Quick Wins (각 ≤ 1일 작업)

| # | Feature | Effort | Impact | Phase |
|---|---------|--------|--------|-------|
| 1 | **A3. 빈 상태 안내 + CTA** | S | med | P0 |
| 2 | **B3. 즐겨찾기 ≠ 메모 저장 분리** | S | med | P0 |
| 3 | **B4. 한 손 CTA 화면 하단 sticky** | S | high | P0 |
| 4 | **F2. 자동 lockout (5분/30분) + 사용자 조절** | S | high | P0 |
| 5 | **G3. 터치 영역 48dp / 56dp 일괄 적용** | S | high | P0 |

→ 시험 끝나고 1주 안에 모두 ship 가능. 임팩트 대비 effort 최고.

---

## 9. Top 1 Long-bet — D2. 신원 검증된 익명 닉네임 + 노하우 커뮤니티

**왜 long-bet**:
- 면허 검증 파트너 (대한의사협회 또는 학회 직접) 필요 — 1–6개월 협상.
- "신원 검증 + 익명" 의 균형이 GuideOne 의 진짜 해자. UpToDate·Medscape Connect 가 못 하는 영역.
- P1 (학생) 부터 P3 (R3+) 까지 모두에 가치. 학생은 윗년차 노하우 read-only, 윗년차는 후배 교육 + 본인 권위 build.
- 한국 의료 위계 환경에 "익명이지만 검증된" 발화는 블라인드보다 더 강력 (블라인드는 회사 도메인만 검증, 의료적 권위 X).

**risk**:
- 신원 도용 (면허 사진 도용)
- 모더레이션 부담 (clinical-validator 24/7)
- 첫 1년은 noise 적은 작은 의국에서 closed beta

**roadmap**: P3 (M7–9) read-only 노하우 카드 → P3 후반 reaction 5종 → v2 (M10+) 본격 글쓰기 → v2 후반 의국 visibility.

---

## 10. 가장 큰 발견된 갭 (Biggest Gap)

**Toss/카뱅의 보안 패턴이 GuideOne 에 거의 없음.**

PRD v0 의 보안 관련 features 는 F001 (auth), F120 (면책), F121 (출처) 정도. 하지만 토스가 30분 lockout, 백그라운드 마스킹, 기기 목록, 보안 알림, PIN, 생체, priming, 2단계 7가지를 layer 로 쌓는 동안, GuideOne 은 "로그인 + 면책" 2개만.

**왜 이게 의료에 결정적**:
- 의료진은 환자 정보 유출 = 본인 면허 risk. 일반 앱보다 훨씬 보수적.
- 카페에서 "토스 잠금이 더 무거운데 의료 메모가 더 가볍다?" → 즉시 unsubscribe.
- 보안 layer 가 신뢰의 visual proof. 잠금 화면 자체가 marketing.

**해결**: F1–F5 + C1–C2 가 모두 P0. 시험 후 sprint 1 (1–2주) 에 보안 layer 통째로 ship. UI 보다 보안이 P0 우선순위.

---

## 11. DO NOT Copy List (의료 부적합 한국 앱 안티패턴)

| 안티패턴 | 어디서 본 패턴 | GuideOne 에 부적합한 이유 |
|---|---|---|
| 광고 모달 / 전면 광고 | 다수 무료 앱 | 토스 No Ads + 의료진 신뢰 즉시 ↓ |
| 마케팅 푸시 ("오늘 30% 할인") | 배민·쿠팡 | 의료 도구에서 광고로 의심 → unsubscribe |
| 신용점수 / 자산 dashboard | 토스 | 사회적 비교 sensitive (월급 차이) |
| 출석체크 / 스트릭 / 뱃지 | 다수 학습 앱 | 의료 학습은 외재 동기 부적합 |
| 알림 적색 dot 폭격 | 카톡 | 당직 burnout. 카테고리별 mute 디폴트. |
| 좋아요 수 공개 ranking | 인스타 | popularity ≠ clinical correctness |
| 무한 스크롤 피드 | 인스타·X | doom scroll 의료 시간 낭비 |
| 자동 재생 비디오 | 인스타 reels | 데이터 + 새벽 무음 환경 부담 |
| personalization 알고리즘 (필터버블) | 인스타·유튜브 | 가이드라인은 모두 평등 노출 |
| 다크 패턴 (뒤로가기 어렵게) | 다수 | 의료 동의는 명시적 opt-in 필수 |
| 친구 초대 보상 | 토스·당근 | 의료 사용자 개별 결정, 추천 보상 = 광고 |
| 게이미피케이션 leaderboard | 토스 만보기 | 의료 학습은 비교 X, 자기-개선 |
| 스토리 free-post | 인스타 | 의료 misinformation risk, 큐레이션만 (E1) |
| 명령형 CTA ("권고", "처방", "시행") | (의료 적용 시 risk) | SaMD action verb. 컴파일 단계 차단. |
| 즉시 메시지 (1:1 채팅) | 카톡 | 운영 부담 + SaMD risk, v3+ 재검토 |

---

## 12. 단계별 Roadmap 요약

### P0 (시험 후 즉시, 1–2주 sprint)
- A1, A3, B3, B4, B5, C1, C2, F1, F2, F5, G1, G3
→ 보안 layer + 한 손 UI + 기본 안전성. 12개.

### P1 (M1–M3 MVP)
- A2, B2, C3, C4, D4, E2, F3, F4, G2
→ delight + 알림 정교화 + 개정 detect. 9개.

### P2 (M4–M9 Phase 2-3)
- D1, D2, D3, E1
→ 커뮤니티 + 큐레이션. clinical-validator 협업 필수. 4개.

### P3 (v2+)
- 의국 단톡 (재검토), 1:1 메시지 (재검토), 사용자 free-post 스토리 (재검토)
→ 운영 부담 큰 기능, 베타 사용자 데이터 후 결정.

---

## 13. features.json 에 추가될 항목 (예상)

본 plan 의 20개 feature 는 features.json 에 다음 prefix 로 매핑:
- **A1–A3** → F200–F202 (홈)
- **B1–B5** → F210–F214 (가이드라인)
- **C1–C4** → F220–F223 (메모)
- **D1–D4** → F230–F233 (커뮤니티)
- **E1–E2** → F240–F241 (발견)
- **F1–F5** → F250–F254 (내 정보 / 보안)
- **G1–G3** → F260–F262 (공통)

상세 acceptance criteria 는 product-manager 가 features.json v1 작성 시 추가.

---

**End of document.**
