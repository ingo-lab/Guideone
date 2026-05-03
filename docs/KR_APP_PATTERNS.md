# 한국 앱 UX 패턴 — GuideOne 적용 가이드

> **목적**: 토스·카카오뱅크·배민·카톡·인스타그램 등 한국 사용자에게 검증된 패턴을 의료 임상 도구 (GuideOne) 에 안전하게 이식하기 위한 reference.
> **scope**: 보안 / UI 직관성 / 커뮤니티 / 의료 적용 안전성 4개 축.
> **편집 원칙**: 무엇을 베끼고, 무엇을 베끼면 안 되는지 (의료 환경 특수성) 둘 다 명시.
> **작성**: product-manager, 2026-05-03.
> **참조**: `docs/PRD.md`, `docs/LEGAL.md`, `policies/medical-disclaimer-ko.md`, `features.json`.

---

## 0. 적용 원칙 (요약)

1. **베끼되 의료적 안전성 우위**: 일반 앱 UX 가 도파민·전환·소비를 노린다면, 의료 앱은 *정확성·재현성·기록성* 이 우선. UX 흐름이 빠르더라도 결정 책임은 임상의에게 항상 보이게.
2. **No SaMD action verbs**: 토스의 "보내기/송금" 같이 명령형 CTA 가 강한 패턴은, 의료에서는 "권고/처방/시행" 으로 번역되면 안 됨. CTA 는 "참고 보기", "노트에 저장", "계산하기" 까지만.
3. **Privacy-first analog**: 토스가 "잔액·계좌번호" 를 보호하듯, 우리는 "PHI·메모·검색 history" 를 보호. 자물쇠 패턴은 그대로, 보호 대상만 다름.
4. **광고 패턴 0**: 토스가 "No Ads Patterns" 를 외친 것처럼, GuideOne 도 inline 광고/배너/푸시-광고 사용 X. 임상의에게 광고로 의심되는 push 는 unsubscribe 1순위.

---

## 1. 보안 — 토스 / 카카오뱅크 / KB Pay 패턴

### 1.1 첫 진입 시 PIN/생체 인증

**출처**: 토스 앱 "암호 인증 설정" 에서 "앱 실행 시 매번" 옵션 선택 시 매 실행마다 비밀번호 또는 생체 인증 요구. 카카오뱅크는 PIN/지문/얼굴 중 택일.

**왜 작동하나**: 금융 데이터가 잠시라도 노출되면 큰 손해. "잠시 자리 비웠더니 가족이 잔액 봤다" 류 우려를 0 으로 만듦.

**GuideOne 에 어떻게 적용하나**:
- **반드시 베낌**: 앱 첫 진입 시 PIN 4자리 또는 생체 인증. 의국 컴퓨터 옆 핸드폰 두고 카페 갔다가 동기가 메모 다 보는 경우 차단.
- **Adapt**: 단, "당직실에서 1분에 5번 잠금 해제" 류 마찰은 줄여야 함 → "활성 사용 30분 이내 재인증 X" + "백그라운드 5분 후 재인증" 타협.
- **하지 말 것**: 토스 Level 2 (자산 보기에도 인증) 는 GuideOne 에 과함. 가이드라인 본문 자체는 공개 정보이므로 인증 게이트 X. 메모/즐겨찾기/구독에만 인증.

### 1.2 백그라운드 진입 시 화면 마스킹

**출처**: 카카오뱅크·KB Pay·토스 모두 앱이 백그라운드로 가면 iOS App Switcher 에 잔액/계좌번호 대신 로고 화면이 캡처됨. 안드로이드는 `FLAG_SECURE` 로 스크린샷 자체 차단.

**왜 작동하나**: iOS multitasking carousel 에 sensitive 정보 노출 X. 사회적 신뢰의 강한 시그널.

**GuideOne 에 어떻게 적용하나**:
- **반드시 베낌**: 메모 작성 화면, 점수 계산기 결과 화면 (환자 정보 입력 가능성), 사용자 프로필 — 백그라운드 시 GuideOne 로고 + "보호 중" 텍스트 마스킹.
- **iOS 구현**: `UIApplicationWillResignActiveNotification` 시점에 blur view 추가. Expo: `expo-screen-capture` + `AppState` listener.
- **Android 구현**: `FLAG_SECURE` + 메모/계산기 화면에만 적용 (전체 X — 학회 가이드라인은 공개 정보이므로 스크린샷 허용).
- **하지 말 것**: 모든 화면에 일괄 마스킹은 사용성 저하. 학회 본문 링크나 검색 결과는 그대로 보이게.

### 1.3 30분 자동 잠금 (자동 lockout)

**출처**: 토스 "암호 인증 설정" 의 시간 기반 게이트, 카카오뱅크 인증서 발급 후 30분 미서명 시 폐기. 일반 핀테크 앱은 5–30분 비활성 시 재인증 요구.

**왜 작동하나**: 사용자가 잠금 깜빡한 경우 (당직실 야간 화장실 등), 시스템이 자동 보호.

**GuideOne 에 어떻게 적용하나**:
- **반드시 베낌**: 백그라운드 5분 비활성 → 메모/계산기/즐겨찾기에 재인증. 30분 비활성 → 전체 앱 잠금.
- **Adapt**: 시간 사용자 설정 가능 (기본 5분, 1–60분 범위). 의국 노트북 옆에서 환자 옆 진료실까지 30분 걸리는 경우 고려.
- **하지 말 것**: 카카오뱅크처럼 인증서 자동 폐기 같은 destructive 액션은 의료 메모에서 X. 잠금만, 데이터 삭제 X.

### 1.4 "이 기기 등록" — known device list

**출처**: 토스·카카오뱅크 모두 새 기기에서 로그인 시 "이 기기를 등록하시겠습니까?" 모달, 등록된 기기 목록을 설정에서 확인 + 제거 가능.

**왜 작동하나**: stolen credential 시 본인 외 기기 즉시 인지. "내 폰 잃어버렸을 때 원격 로그아웃" 가능.

**GuideOne 에 어떻게 적용하나**:
- **반드시 베낌**: 설정 → 보안 → "내 기기 목록" 에서 등록된 기기·마지막 로그인 시각·위치 (도시 단위) 표시 + 원격 로그아웃 버튼.
- **Adapt**: 의대 본과생은 한 사람이 폰+태블릿+데스크톱 3개 기기 사용. 기기 슬롯 5개까지는 마찰 없이 허용.
- **하지 말 것**: GPS 좌표 단위 노출 X (개인정보 과수집). IP 기반 도시 (예: "서울 마포구") 정도까지만.

### 1.5 보안 활동 알림 (새 기기 로그인, 비번 변경)

**출처**: 토스·카카오뱅크 — 새 기기 로그인 시, 비밀번호 변경 시, 큰 거래 시 푸시 + 이메일 알림.

**왜 작동하나**: 본인이 모르는 활동을 즉시 인지 → 빠른 대응.

**GuideOne 에 어떻게 적용하나**:
- **반드시 베낌**: 새 기기 로그인, 비번 변경, 면허 인증 시도, 메모 대량 export 시 푸시+이메일.
- **Adapt**: "푸시 알림 강도 선택" — 카톡 패턴 차용 (1.13). 의료진은 야간 당직 중 알림 폭격 싫어함.
- **하지 말 것**: "오늘 메모를 3개 작성하셨어요" 류 engagement push 는 광고 모달과 동급, X.

### 1.6 권한 요청 시 명확한 이유

**출처**: 토스·당근마켓 등은 위치/카메라/연락처 권한 요청 전 "왜 필요한지" 사전 설명 화면 (priming) 한 단계 추가.

**왜 작동하나**: iOS/Android 시스템 권한 모달은 한 번 거절되면 설정 앱에서만 변경 가능. 사전 설명으로 거절율 ↓.

**GuideOne 에 어떻게 적용하나**:
- **반드시 베낌**: 카메라 (학회 PDF 스캔용), 사진 (저장된 가이드라인 OCR), 알림 (구독 가이드라인 개정 알림) 권한 요청 전 "왜" 화면 1개.
- **하지 말 것**: 위치 권한 요청 X. "근처 의국 찾기" 같은 v2 도 위치 X, 사용자 입력 우편번호로.

### 1.7 결제·송금 시 2단계 인증

**출처**: 토스 송금 시 지문 + 송금 비밀번호 분리. 카카오뱅크 큰 액수 송금 시 ARS.

**왜 작동하나**: 단일 인증 우회 risk 분산.

**GuideOne 에 어떻게 적용하나**:
- **Adapt**: 메모 일괄 삭제, 면허번호 변경, 계정 탈퇴 같은 destructive action 에만 2단계.
- **하지 말 것**: 점수 계산이나 메모 1개 작성에 2단계는 임상 흐름 깸. 흐름 우선.

### 1.8 카드/계좌 번호 마스킹 (tap-to-reveal)

**출처**: 토스·KB·카뱅 모두 계좌번호를 `***-***-1234` 로 마스킹, 탭 시 펼침 + 복사 버튼.

**왜 작동하나**: 어깨 너머 보이는 sensitive 정보 보호 + 한 번 탭 = 의도 명시.

**GuideOne 에 어떻게 적용하나**:
- **반드시 베낌**: 면허번호, 본인 메모 내 환자 식별 가능 정보 (사용자가 PHI 입력했을 시 자동 마스킹). 기본 `김**님 (37/F)` 형태로 표시, 탭 시만 풀.
- **Adapt**: 메모에 환자 이름/주민번호 패턴 감지 시 자동 마스킹 + onboarding 시 "PHI 입력 X" 명확 안내.

### 1.9 보안 비밀번호 분리 (앱 비번 vs 결제 비번)

**출처**: 토스·카뱅 — 앱 잠금 비번 ≠ 송금 비번. 별도 6자리.

**왜 작동하나**: 어깨 너머 한 비번 노출돼도 다른 액션 차단.

**GuideOne 에 어떻게 적용하나**:
- **Adapt — v1.5+**: 앱 잠금 비번 ≠ 메모 export 비번. 본격 적용은 메모가 commercially sensitive 해진 시점부터.
- **v1.0 X**: 의료 메모는 송금만큼 high-stake 아님. 기본 잠금 1개로 충분.

---

## 2. UI 직관성 + 편리성 — 토스 / 배민 패턴

### 2.1 한 화면 한 결정 (One Thing per One Page)

**출처**: 토스 핵심 UX 원칙 — "한 화면에 하나의 정보 / 하나의 질문 / 하나의 결정". 회원가입 시 [이름] → [생년월일] → [전화번호] 각각 별도 화면.

**왜 작동하나**: 인지 부하 ↓, 완료율 ↑. 토스 회원가입 abandonment rate 가 다른 핀테크 대비 낮은 핵심 이유.

**GuideOne 에 어떻게 적용하나**:
- **반드시 베낌**: onboarding (segment 선택 → 분과 선택 → 알림 설정 → 면책 확인) 각각 별도 화면. 점수 계산기 입력도 길면 page 분할.
- **Adapt**: 단, 가이드라인 본문 자체는 한 화면에 모든 정보 + 인덱스 (의료적 reference 특성). 임상 결정 직전에 "다음 화면 가야 다음 정보" 는 위험.
- **하지 말 것**: 검색 결과 페이지를 1개씩 분할 X. 의료 검색은 비교 사용 패턴, 한 화면에 결과 리스트.

### 2.2 한 손 디자인 — primary CTA 화면 하단

**출처**: 토스·배민 — 주요 CTA (다음·결제·주문) 가 항상 화면 하단 풀폭. 한 손 엄지 reach 영역.

**왜 작동하나**: 6.7" 폰 시대, 상단 CTA 는 양손 필요. 의료진 새벽 당직 한 손 사용 빈번.

**GuideOne 에 어떻게 적용하나**:
- **반드시 베낌**: "검색", "계산하기", "메모 저장", "다음" 등 primary CTA 화면 하단 풀폭 sticky.
- **Adapt**: bottom-tab 위로 secondary action sheet (즐겨찾기·공유·인쇄) 패턴. 토스 거래 상세 화면과 동일.

### 2.3 진행 단계 표시 (1/4, 2/4)

**출처**: 토스 회원가입 / 배민 주문 — 화면 상단에 진행률 바 또는 step indicator.

**왜 작동하나**: "얼마나 남았지" 불안 ↓ → abandonment ↓.

**GuideOne 에 어떻게 적용하나**:
- **반드시 베낌**: onboarding 진행률, 점수 계산기 다단계 입력 시 (1/3, 2/3, 3/3).
- **Adapt**: 가이드라인 본문 스크롤은 page 단위가 아니므로 "본문 30% 읽음" 같은 reading progress bar.

### 2.4 큰 터치 영역 (≥ 48dp)

**출처**: 토스·카카오뱅크 — 모든 tap target 48dp 이상. iOS HIG (44pt), Android Material (48dp) 준수 + 여유.

**왜 작동하나**: 손가락 굵은 사용자 / 흔들리는 차 안 / 한 손 / 장갑.

**GuideOne 에 어떻게 적용하나**:
- **반드시 베낌**: 모든 button·tab·list-item ≥ 48dp. 의료진 당직 중 떨리는 손 / 장갑 (수술방 근처) 고려.
- **Adapt**: 점수 계산기의 +/− 버튼은 56dp 이상. 입력 빈도가 높음.

### 2.5 자동완성 + recently-used

**출처**: 배민 — 검색창 클릭 시 즉시 (a) 최근 검색어 (b) 인기 검색어 (c) 추천 카테고리 노출. 입력 시 실시간 자동완성.

**왜 작동하나**: 입력 부담 ↓, 의도 발견 ↓.

**GuideOne 에 어떻게 적용하나**:
- **반드시 베낌**: 검색창 포커스 시 (a) 최근 검색 5개 (b) 자주 보는 가이드라인 5개 (c) 분과별 인기 검색어. 입력 시 실시간 한/영 자동완성.
- **Adapt**: 의학 약어 (MI = myocardial infarction) → 양방향 자동완성. 한국어 음차 ("신부전" → "renal failure") 도 매핑.
- **하지 말 것**: 광고성 추천 검색어 X. 토스의 "No Ads Patterns" 원칙.

### 2.6 결과 확정 시 큰 피드백

**출처**: 토스 송금 완료 화면 — 큰 체크 아이콘 + haptic + "○○님께 50,000원 보냈어요" hero 텍스트. 배민 주문 완료도 비슷.

**왜 작동하나**: 사용자의 "정말 됐나?" 의심 즉시 해소. 도파민이 아니라 안심.

**GuideOne 에 어떻게 적용하나**:
- **반드시 베낌**: 메모 저장 완료, 점수 계산 완료, 가이드라인 즐겨찾기 추가 시 hero 피드백 (체크 + 짧은 텍스트 + 부드러운 haptic).
- **Adapt**: 단, "○○님 진단 완료" 같은 의료적 단정 X. "메모 저장됨" / "계산 결과: CHA₂DS₂-VASc = 4점" 같이 사실만.
- **하지 말 것**: 토스의 "축하해요!" 류 emotive copy X. 임상 도구는 ceremony 최소화.

### 2.7 빈 상태 (Empty State) 에서도 다음 행동 제안

**출처**: 배민 즐겨찾기 빈 화면 → "마음에 드는 가게를 즐겨찾기해보세요" + CTA. 토스 거래 내역 빈 화면 → "첫 거래를 시작해보세요" + CTA.

**왜 작동하나**: 빈 화면 = 학습 기회. 사용자가 다음 동작 모를 때 손잡고 안내.

**GuideOne 에 어떻게 적용하나**:
- **반드시 베낌**: 즐겨찾기 빈 → "검색에서 마음에 드는 가이드라인을 ☆ 탭하세요" + 검색 가기 CTA. 메모 빈 → "첫 메모를 작성해보세요" + 샘플 메모 1개.
- **Adapt**: 의료 도구 톤 — emoji 와 친근한 어조 X. 차분하고 정보적.

### 2.8 "건너뛰기" 항상 명시

**출처**: 토스·배민 — 모든 onboarding 단계에 "건너뛰기" 명확. 회원가입 외 부가 정보 입력은 강제 X.

**왜 작동하나**: 사용자 자율성 보장. 강제 입력은 abandonment 직행.

**GuideOne 에 어떻게 적용하나**:
- **반드시 베낌**: onboarding (segment·분과·알림·면허) 모든 단계에 "나중에" 또는 "건너뛰기". 면허는 일부 기능 제한 안내 + 건너뛰기 가능.
- **하지 말 것**: 의료 면책 동의 (US-002, F120) 는 건너뛰기 X. 법적 필수.

### 2.9 검색 = 첫 대기 화면

**출처**: 배민 홈 = 검색창이 hero. 토스 도 검색 prominent.

**왜 작동하나**: 검색 의도가 압도적인 사용자에게 zero-friction 진입.

**GuideOne 에 어떻게 적용하나**:
- **반드시 베낌**: 홈 hero = 검색창. 그 아래 "최근 본 가이드라인" + "내 분과 신착" + "오늘의 케이스 (큐레이션)".
- **Adapt**: 의료진은 검색 = 1순위. 다른 entry point (브라우즈, 카테고리) 는 secondary.

### 2.10 카테고리 → 세부 → 결과 3단 navigation

**출처**: 배민 — 카테고리 (한식·중식) → 세부 (찌개·구이) → 가게 리스트.

**왜 작동하나**: 검색어 모를 때 browse 경로 제공.

**GuideOne 에 어떻게 적용하나**:
- **반드시 베낌**: 분과 (내과·외과) → 질환 (심부전·심방세동) → 가이드라인 리스트. 검색 모드와 별개로 always-on browse.

### 2.11 "오늘 한 일" 요약 화면

**출처**: 토스 홈 — "이번 주 ○○만원 썼어요" 류 personal summary.

**왜 작동하나**: 사용자에게 자신의 활동 mirror → engagement 자연스러움.

**GuideOne 에 어떻게 적용하나**:
- **Adapt**: "이번 주 본 가이드라인 5개 / 작성 메모 3개 / 계산기 사용 8회" 류 학습 미러. 단, gamification (포인트·레벨·뱃지) X.
- **하지 말 것**: 의료적 quota 표시 ("이번 주 3건만 봤네요!") X — passive shaming. 정보적 미러만.

### 2.12 토스 디자인 시스템 (TDS) — 일관된 컴포넌트

**출처**: 토스 TDS — 모든 화면 동일 button / input / list / sheet. 디자이너는 "어떤 컴포넌트 쓸까" 고민 X, 제품 고민에 집중.

**왜 작동하나**: 사용자 학습 비용 ↓, 개발 비용 ↓, 일관성 = 신뢰감.

**GuideOne 에 어떻게 적용하나**:
- **반드시 베낌**: NativeWind + 자체 design tokens (color·spacing·typography). 모든 button 은 `<Button variant="primary">` 형태로 통일.

### 2.13 No More Loading

**출처**: 토스 UX 원칙 — "기다리지 않는 경험". skeleton screen, optimistic update, 백그라운드 prefetch.

**왜 작동하나**: 인지된 latency = 실제 latency 의 절반 이상이 스켈레톤 유무로 결정.

**GuideOne 에 어떻게 적용하나**:
- **반드시 베낌**: 검색 결과·가이드라인 본문·계산기 — skeleton screen. 메모 저장 = optimistic UI (저장 실패 시 toast 로 복원).
- **Adapt**: 가이드라인 본문은 "공식 데이터" 이므로 optimistic 처리 X (정확성 우위). 메모·즐겨찾기는 OK.

---

## 3. 소통 / 커뮤니티 — 카카오톡 / 인스타그램 패턴

### 3.1 즉시 반응 (이모지 reaction, double-tap)

**출처**: 카톡 메시지 long-press → 이모지 reaction 5종. 인스타그램 더블탭 = 좋아요. 카톡 2025 업데이트: 더블탭으로 reaction 즉시 보냄.

**왜 작동하나**: "잘 봤어요" 한 마디 댓글 → 1 tap 이모지로 마찰 ↓ → 참여율 ↑.

**GuideOne 에 어떻게 적용하나**:
- **베낌 — Phase 3 노하우 댓글**: 의국 노하우 카드에 reaction 5종 (`도움됨`, `경험 있음`, `질문 있음`, `의문`, `최신화 필요`).
- **Adapt**: 일반 좋아요 ❤️ 대신 임상적으로 의미 있는 분류. "도파민 hook" 으로 변질 X.
- **하지 말 것**: 인스타 doom-scroll 류 무한 reaction count 노출 X. 노하우는 "도움됨 12명" 정도까지만, 순위 매기기 X.

### 3.2 멘션 (@user) + 답글 트리

**출처**: 카톡 단톡방 @멘션, 메시지 long-press → 답장. 인스타 댓글 답글 트리.

**왜 작동하나**: 단톡방 N명 중 특정인 호출. 답글로 컨텍스트 명확.

**GuideOne 에 어떻게 적용하나**:
- **베낌 — Phase 3**: 노하우 카드 댓글 답글 트리. @의국선배 멘션 시 푸시.
- **Adapt**: 의료 환경은 hierarchy 강함. 멘션은 같은 의국·같은 학회 회원에 한정 (스팸 방지).
- **하지 말 것**: 익명 사용자 → 익명 사용자 멘션 X. 신원 검증 안 된 멘션은 트롤링 risk.

### 3.3 읽음 표시 (본 사람 N명)

**출처**: 카톡 1:1 = "1" 표시, 단톡 = "본 사람 N명". 인스타 스토리 = "본 사람 명단".

**왜 작동하나**: 송신자 안심 + 미열람자 사회적 압력.

**GuideOne 에 어떻게 적용하나**:
- **Adapt — Phase 3**: 노하우 카드에 "본 의국원 N명". 단, 명단 노출 X (개인 식별 ↓).
- **하지 말 것**: 1:1 메시지 X (v1 에서는 직접 메시지 기능 없음). 노하우만 broadcast.
- **하지 말 것**: 카톡 "1" 표시 = 읽씹 알림 = 사회적 부담. 의료진 새벽 당직 시 부담. 디폴트 OFF.

### 3.4 작성 중 표시 ("Dr. Kim 입력 중…")

**출처**: 카톡 1:1 채팅 "○○님이 입력 중…".

**왜 작동하나**: 비동기 채팅에 동기 단서 → 자연스러운 turn-taking.

**GuideOne 에 어떻게 적용하나**:
- **하지 말 것 — v1**: 라이브 채팅 기능 X (SaMD 회피 + 운영 부담). v3+ 의국 단톡 도입 시 재검토.

### 3.5 게시물 저장 (즐겨찾기와 별도)

**출처**: 인스타 북마크 (private save) — 좋아요와 별도. 카톡 "북마크".

**왜 작동하나**: 좋아요 = 공개 reaction, 저장 = private 내 자료실.

**GuideOne 에 어떻게 적용하나**:
- **반드시 베낌**: 가이드라인 카드에 (a) 즐겨찾기 (b) 메모에 저장 별도 버튼. 즐겨찾기 = 빠른 접근, 메모 = 본인 노트북.
- **Adapt**: 검색 결과에서 long-press → "저장 폴더 선택" 액션 시트.

### 3.6 푸시 알림 강도 선택

**출처**: 카톡 채팅방 알림 설정 — 모두 / 멘션만 / 끄기. 인스타 — 좋아요·댓글·DM 별도 toggle.

**왜 작동하나**: 사용자가 알림 부담 통제 → unsubscribe 대신 mute 선택.

**GuideOne 에 어떻게 적용하나**:
- **반드시 베낌**: 설정 → 알림 → 카테고리별 (가이드라인 개정 / 노하우 답글 / 보안 / 마케팅) on/off. 야간 (22:00–07:00) 자동 음소거 옵션.
- **Adapt — 의료 특화**: "당직 모드" 토글 → 모든 푸시 음소거, 단 보안 알림은 예외.

### 3.7 친구끼리 공유 (DM)

**출처**: 카톡 메시지 공유, 인스타 DM 공유.

**왜 작동하나**: 컨텐츠 viral loop 의 핵심.

**GuideOne 에 어떻게 적용하나**:
- **Adapt**: 가이드라인 카드 → "공유" → 시스템 share sheet (카톡·메일·복사). 앱 내 DM X.
- **베낌 — Phase 1 카카오 봇**: 단톡방에 봇으로 가이드라인 검색 → 결과 share. 자연스러운 viral.
- **하지 말 것**: 환자 메모 공유 X. 메모는 본인만 접근, share API 제외.

### 3.8 그룹 (의국별/병원별)

**출처**: 카톡 단톡방, 인스타 close friends.

**왜 작동하나**: 신뢰의 동심원 — 공개 < 같은 병원 < 같은 의국.

**GuideOne 에 어떻게 적용하나**:
- **베낌 — Phase 3**: 노하우 작성 시 visibility = (공개 / 같은 학회 / 같은 의국). 의국은 면허·소속 검증 후만.
- **Adapt**: 의국 인증은 v1 무리 — Phase 4+ 학회 파트너십 후. v1 은 "공개" 또는 "내 메모" 만.
- **하지 말 것**: 병원 단위 자동 매칭 (이메일 도메인 등) X. 신원 도용 risk.

### 3.9 스토리 (24시간 임시)

**출처**: 인스타 스토리. 카톡 멀티프로필 "내 스토리".

**왜 작동하나**: 가벼운 공유 → 일상 공유 빈도 ↑.

**GuideOne 에 어떻게 적용하나**:
- **하지 말 것 — v1**: 스토리 X. 일상 공유는 의료 도구 scope 밖. SaMD 회피 + 운영 부담.
- **재검토 — v3+**: "오늘의 임상 케이스" 24시간 카드 (의료 reviewer 검수) 형태로 도입 가능. 사용자 free-post X, 큐레이션만.

### 3.10 익명 옵션

**출처**: 블라인드, 잡플래닛, 카톡 오픈채팅 — 익명/닉네임 옵션.

**왜 작동하나**: 위계 강한 환경에서 진솔한 발화 가능.

**GuideOne 에 어떻게 적용하나**:
- **베낌 — Phase 3 노하우**: 작성 시 "닉네임 (예: 서울대병원 R3)" 표시. 본명 X.
- **Adapt**: 단, "신원 검증된 익명" — 면허·소속 검증한 사용자만 익명 닉네임 사용. 비검증 사용자는 read-only.
- **하지 말 것**: 완전 익명 free-post X. 의료 misinformation risk. 닉네임 기반이지만 신고 시 운영자가 본인 추적 가능.

### 3.11 신고 + 차단 + 모더레이션

**출처**: 카톡·인스타·당근 — 신고 (스팸/욕설/허위정보) + 차단 + 자동 모더레이션 + 인간 검토.

**왜 작동하나**: 자정 작용. 플랫폼 신뢰 기반.

**GuideOne 에 어떻게 적용하나**:
- **반드시 베낌 — Phase 3**: 노하우 카드 신고 (의학적 부정확 / 위험한 권고 / 광고 / 욕설). 신고 후 임시 hide → reviewer 인간 검토.
- **Adapt — 의료 특화**: 자동 키워드 필터 (SaMD 액션 동사 "권고/처방/시행" 등) + 면책 누락 자동 detect. clinical-validator agent 가 매주 review.
- **하지 말 것**: 대중 voting 으로만 hide 결정 X. 의료적 정확성은 인간 reviewer 필수.

---

## 4. 의료 적용 안전성 — 기존 앱이 못 한 부분

### 4.1 명령형 CTA → 정보형 CTA 전환

일반 앱: "보내기", "주문하기", "결제하기" — 명령·약속.
의료 앱: "참고 보기", "메모에 저장", "계산하기", "출처 열기" — 정보 제공만.

**왜**: SaMD 회피. "권고" 이상의 단어는 의료기기 인허가 issue.

**GuideOne 적용**: 모든 button 텍스트 컴파일 단계에서 액션 동사 차단 (`ScoreTier.recommendationKo: never` 형 type 검사).

### 4.2 Optimistic UI → Pessimistic UI 전환 (가이드라인 본문)

토스: 송금 = optimistic (먼저 보여주고 실패 시 복원).
GuideOne: 가이드라인 본문 = pessimistic (서버 확정 전 표시 X). 메모는 OK.

**왜**: 가이드라인 표시 오류 = 임상 의사결정 오류 risk.

### 4.3 도파민 패턴 차단

인스타 stories, 토스 "오늘의 추천 상품" — engagement loop 자극.
GuideOne: passive engagement. 푸시는 (a) 보안 (b) 구독한 가이드라인 개정 (c) 멘션 답글 — 3종만.

### 4.4 면책 + 출처가 항상 보임

토스: "투자 손실 가능" 작은 글씨.
GuideOne: 모든 가이드라인 카드 하단 "참고용 / 임상 결정은 의료진 책임 / 출처: 학회 + 발행일" 작지만 항상.

**구현**: features.json F120, F121 — ANY build 에서 깨지면 안 됨, 자동 monitor.

### 4.5 데이터 거주성 + region

토스: 한국 internal.
GuideOne: Supabase Singapore → Seoul 이전 (PRD OQ-5). 한국 환자 정보 잠재 보유 시 거주성 필수.

---

## 5. "Do Not Copy" — 한국 앱 안티패턴

| 안티패턴 | 출처 | 왜 의료에 부적합 |
|---|---|---|
| 광고 모달 (앱 진입 시 전면 광고) | 다수 무료 앱 | 토스 No Ads 원칙 + 의료진 신뢰 즉시 ↓. |
| 푸시 알림 마케팅 ("오늘만 30% 할인") | 배민·쿠팡 | 의료 도구에 마케팅 푸시는 광고 의심 → unsubscribe. |
| 신용점수·자산 노출 dashboard | 토스 홈 | 사회적 비교 → 의료 환경에는 sensitive (월급 차이 등). |
| 도파민 hook (스트릭, 출석체크, 뱃지) | 다수 학습 앱 | 의료 학습은 외재 동기 부적합. 임상 결정 quality 가 reward. |
| 즉시 알림 적색 dot 폭격 | 카톡 | 당직 중 알림 폭격 = burnout. mute by default 옵션. |
| 좋아요 수 공개 ranking | 인스타 | 노하우의 popularity ≠ clinical correctness. |
| 무한 스크롤 피드 | 인스타·X | doom scroll 의료 시간 낭비. 우리는 검색·browse 중심. |
| 자동 재생 비디오 | 인스타 reels | 데이터 비용 + 새벽 당직 무음 환경 부담. |
| 추천 알고리즘 personalization (필터버블) | 인스타·유튜브 | 의료는 모든 가이드라인 평등 노출. 알고리즘 편향 risk. |
| 다크 패턴 ("뒤로 가기" 어렵게, 결제 흐름 기본 동의) | 다수 | 의료 동의는 명시적 opt-in 필수. |
| 게이미피케이션 leaderboard | 토스 만보기 | 의료 학습은 비교가 아니라 자기-개선. |
| 친구 초대 보상 (revenue-sharing) | 토스·당근 | 의료 사용자는 개별 결정. 추천 보상 = 광고로 의심. |

---

## 6. 핵심 적용 우선순위 (UX_ADDUP_PLAN.md 와 연동)

상세는 `docs/UX_ADDUP_PLAN.md` 참고. 이 문서는 reference, 그쪽이 actionable plan.

**TL;DR**:
- **P0 (시험 후 즉시)**: 백그라운드 마스킹, PIN 잠금, 자동 lockout, 검색 자동완성, 한 손 CTA, empty state.
- **P1 (M1-M3)**: skeleton screen, 진행 단계 표시, 푸시 알림 강도, recently-used.
- **P2 (M4-M9)**: 신원 검증된 익명 reaction, 노하우 신고, 의국 visibility, 카카오 봇 공유.

---

## 7. 출처

- [토스 디자인 시스템 (TDS) | 앱인토스 개발자센터](https://developers-apps-in-toss.toss.im/design/components.html)
- [UX 라이팅 | 앱인토스 개발자센터](https://developers-apps-in-toss.toss.im/design/ux-writing.html)
- [토스의 제품 원칙, 제품 전략 그리고 UX 원칙](https://maily.so/eddy/posts/knrjvlp1rld)
- [토스의 UX 철학: One page - One thing | Disquiet*](https://disquiet.io/@rafa/makerlog/%ED%86%A0%EC%8A%A4%EC%9D%98-ux-%EC%B2%A0%ED%95%99-one-page-one-thing)
- [UX 원칙 - One thing per page (brunch)](https://brunch.co.kr/@chulhochoiucj0/31)
- [토스에서 찾아본 10가지 UX 법칙 | 모비인사이드](https://www.mobiinside.co.kr/2023/03/29/toss-ux-2/)
- [누구나 편리한 토스 UI·UX 개발 이야기 | DIGITAL iNSIGHT](https://ditoday.com/%EB%88%84%EA%B5%AC%EB%82%98-%ED%8E%B8%EB%A6%AC%ED%95%9C-%ED%86%A0%EC%8A%A4-ui%C2%B7ux-%EA%B0%9C%EB%B0%9C-%EC%9D%B4%EC%95%BC%EA%B8%B0/)
- [토스 로그아웃 + 앱 잠금 정리 | 픽잇스마트](https://pickitsmart.com/toss-logout-lock/)
- [편리하면서도 안전하게, 카카오뱅크 보안 설정하기](https://blog.kakaobank.com/45)
- [당신이 몰랐던 카카오뱅크 — 보안 기능 200% 활용하기](https://event.kakaobank.com/p/contents5)
- [카카오뱅크 인증/보안 FAQ](https://m.kakaobank.com/FaqTag;tag=%EB%B3%B4%EC%95%88%EC%84%A4%EC%A0%95)
- [Toss | Biometric Update](https://www.biometricupdate.com/companies/toss)
- [UX 라이팅, 배민은 이렇게 시작했어요](https://bcut.baemin.com/6287/)
- [배민 2.0 리브랜딩 (2025) | designcompass](https://designcompass.org/en/2025/07/23/baemin-2-rebranding/)
- [셀프서비스 디자인시스템 | 우아한형제들 기술블로그](https://techblog.woowahan.com/6305/)
- [KakaoTalk Function | NamuWiki (en)](https://en.namu.wiki/w/%EC%B9%B4%EC%B9%B4%EC%98%A4%ED%86%A1/%EA%B8%B0%EB%8A%A5)
- [KakaoTalk Update | NamuWiki (en)](https://en.namu.wiki/w/%EC%B9%B4%EC%B9%B4%EC%98%A4%ED%86%A1/%EC%97%85%EB%8D%B0%EC%9D%B4%ED%8A%B8)
- [How Instagram Stories Work in 2025 | inro.social](https://www.inro.social/blog/how-instagram-stories-work-in-2025-features-faqs-tips)
- [Hide Sensitive Information in iOS App Switcher | Geoff Hackworth](https://hacknicity.medium.com/hide-sensitive-information-in-the-ios-app-switcher-snapshot-image-25ddc9b8ef5f)
- [Mobile Screenshot Prevention Cheatsheet | Minded Security](https://blog.mindedsecurity.com/2021/05/mobile-screenshot-prevention-cheatsheet.html)
- [Best Medical Apps for Physicians in 2025 | Mobius MD](https://www.mobius.md/blog/best-medical-apps-for-physicians-in-2025)
- [Medscape Physician Connect](https://www.medscape.com/connect/form2)
- [Digital Healthcare 2025 - South Korea | Chambers](https://practiceguides.chambers.com/practice-guides/digital-healthcare-2025/south-korea)

---

**End of document.**
