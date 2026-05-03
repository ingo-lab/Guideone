# GuideOne Publish 로드맵 (iOS / Android / Web / Desktop)

> 작성: 2026-05-01 · Owner: Darren · Phase 0 → 베타 → v1.0

---

## 0. 결정 사항 요약

- **개인 사용 → 좁은 의국 → 회원제 베타 → 공개**: 4단계 점진 출시
- 저작권 강제 제거 (개인/사적 사용 한정)
- 의료기기 인증 회피 가드는 유지 (콘텐츠는 풍부, 자연어 답변은 EBM 출처 인용 필수)
- 핵심 가치: **한국 임상 + 학회 자료 + 보험 + AI 보조** 통합

---

## 1. 플랫폼 매트릭스

| 플랫폼 | 기술 | 빌드 도구 | 배포 채널 | 출시 시점 |
|---|---|---|---|---|
| **iOS** | Expo SDK 54 + RN | EAS Build → IPA | TestFlight → App Store | M3 (3개월) |
| **Android** | Expo SDK 54 + RN | EAS Build → AAB | Internal → Play Store | M3 |
| **Web (PWA)** | Expo Web export | `npm run build:web` | Vercel / Surge | **이미 가동** |
| **Desktop (macOS/Win/Linux)** | Tauri 2 + 같은 RN web bundle | Tauri CLI | DMG / MSI / AppImage | M5 |
| **Watch (선택)** | Apple Watch — 빠른 점수 계산 | watchOS native | App Store companion | M9+ |

---

## 2. iOS / Android (M1-M3)

### 2.1 사전 준비 (W1)
- Apple Developer Program ($99/yr) 등록
- Google Play Console ($25 1회) 등록
- `app.json`: bundle id 확정 — `com.ingo.guideone`
- App icons + splash (1024×1024 PNG, dark+light)
- Privacy manifest (iOS) — 무엇을 수집하는지 명시
- Data safety form (Play Store)

### 2.2 EAS 빌드 설정 (W1-2)
```bash
# eas.json 추가
{
  "build": {
    "preview": { "distribution": "internal" },
    "production": { "ios": { "autoIncrement": true } }
  },
  "submit": { ... }
}
```
- TestFlight internal (5명) → external (100명) → 일반 출시
- Play Store: 내부 테스트 (100명) → 비공개 → 공개

### 2.3 native dependency check
- expo-secure-store (auth token) ✅
- expo-notifications (Round 17 알림 push) ⚠️ 등록 필요
- expo-camera (Round 26 EMR 촬영) ⚠️ 권한 명세
- expo-haptics ✅

### 2.4 스토어 메타데이터
- 카테고리: Medical / Reference (Education 보조)
- 면책 카피: 모든 description 첫 단락 = "교육·참고용. 의료진 책임"
- 키워드: 임상지침, 진료지침, 가이드라인, 보험 EDI, 수련의, 인턴
- 스크린샷: 6장 (홈/검색/카드/계산기/알림/학습)
- 제출시 거부 위험 회피 — "광고 X / 결제 X / PHI 수집 X" 명시

### 2.5 의료 앱 카테고리 정책
- App Store: medical advice X 명시. "Reference only".
- Play Store: medical-grade 주장 X. SaMD 분류 회피.

---

## 3. Web (PWA) — 이미 작동 중

- `npm run build:web` 정적 export → Vercel / Surge
- service worker 추가 시 오프라인 가능 (다음 라운드)
- 모바일 web 도 모든 기능 동작 — App Store 거부될 경우 fallback

---

## 4. Desktop (Tauri) — Round 27

### 4.1 왜 Tauri (Electron 아님)
- 번들 크기: Tauri ~5MB vs Electron ~150MB
- 메모리: Tauri WebView 사용으로 50-80% 적음
- 같은 web export bundle 재사용 → 코드 중복 X

### 4.2 셋업
```bash
npm create tauri-app  # 별도 desktop 디렉토리
# main.rs 가 mobile/dist/index.html 을 로드
# 추가 native 기능: 메뉴바, 단축키, 시스템 알림
```

### 4.3 Desktop 전용 기능 (모바일에 없는 것)
- 단축키: `⌘K` 검색 / `⌘B` 즐겨찾기 / `⌘1-6` 탭 전환
- 사이드바 navigation (mobile=tab bar / desktop=sidebar)
- 다중 창 (가이드라인 + 계산기 동시 열기)
- 클립보드 자동 PHI 마스킹 안내
- 전역 단축키 (백그라운드에서 ⌘⇧G 로 검색 띄우기)

### 4.4 코드분기 최소화
- `Platform.OS` 가 "web" + `window.__TAURI__` 체크로 desktop 분기
- DesktopShell 컴포넌트가 sidebar layout, 그 안에 기존 라우터

---

## 5. EMR 익명화 vision feature (Round 26)

### 5.1 흐름
```
사용자 EMR 화면 사진 촬영
  ↓
1차: 클라이언트 OpenCV / RN Vision 으로 텍스트 박스 검출
2차: 휴리스틱 PHI 마스킹 (이름/주민번호/병록번호/날짜/주소)
  - 이름 패턴 (3자 한글 + 성씨 사전)
  - 주민번호 (\d{6}-?\d{7})
  - 병록번호 (M+\d{6,8} 등 병원 패턴)
  - 자동 회색 박스 overlay
  ↓
Claude Vision API (Sonnet 4.6 + extended thinking)
  prompt: "환자 정보는 모두 가렸음. 임상 데이터 (V/S, 검사, 진단, 처방) 만 추출.
           PHI 가 보이면 답변 거부."
  output: structured JSON {
    chief_complaint, vitals, labs, dx, current_meds,
    suggested_guidelines: [{id, why}],
    suggested_scores: [{code, why}]
  }
  ↓
앱 내 가이드라인/점수/약물 deep-link 카드로 렌더
```

### 5.2 안전 가드
- 사진은 device 로컬에만 저장 (비-cloud)
- 처리 끝나면 옵션: 30일 자동 삭제
- "PHI 가 잘 가려졌나?" 사용자 confirm step
- 결과는 "참고용" + 출처 가이드라인 인용 필수

### 5.3 기술 스택
- `expo-camera` 또는 `expo-image-picker`
- `expo-image-manipulator` (해상도 조정 + 크롭)
- 클라이언트 PHI mask: pure JS regex + 한국 이름 사전
- Server-side: Claude Vision API (`@anthropic-ai/sdk`)

### 5.4 v1 vs v2
- v1 (M6): 사용자가 직접 검은 박스로 가린 사진만 받음. AI 는 매칭만.
- v2 (M9): 자동 PHI 검출 + 마스킹 (FDA/식약처 가이드 follow)

---

## 6. Community (Round 25)

### 6.1 핵심 제품
- **의국 노하우 layer**: 카드 본문 옆 익명 코멘트 (인증 의사만 작성)
- **Q&A 게시판**: 분과별, 인턴/R1/Fellow segment 별
- **즐겨찾기 collection 공유**: "STEMI 회진 deck" 같은 카드 묶음
- **개정 알림 소셜**: "이 가이드라인 개정됨" 알림에 동료 코멘트

### 6.2 인증
- 의사면허번호 검증 — 의사인증 API 활용
- 학생: 학번 + 학교 이메일 인증
- 익명 표시 + 직역/연차만 노출 ("R3, 순환기")

### 6.3 데이터 모델 (Supabase)
```
users (id, segment, hospital, segment_verified_at, anonymity_handle)
comments (card_id | guideline_id, user_id, body_md, created_at, upvotes)
collections (id, owner_id, title, card_ids[], visibility)
qna (id, segment_filter, title, body, replies)
```

### 6.4 Phase
- v1.0: read-only 의국 노하우 (관리자가 작성)
- v1.5: 인증된 의사 코멘트 작성
- v2.0: collection 공유 + Q&A

---

## 7. 통합 전략

### 7.1 다른 앱과의 연계
- **Anki**: flashcard TSV/APKG export — `/learn` 결과에서 download (M3)
- **Notion / Obsidian**: 카드를 markdown 으로 export — Sharing API
- **카카오 채널 봇** (Phase 2 spec): 단톡에서 검색
- **Slack / Discord**: 의국 내부 ChatOps — 가이드라인 검색 webhook

### 7.2 OS 통합
- iOS Spotlight: 카드/가이드라인 검색 indexing (CSSearchableItem)
- Android App Actions: "STEMI 처치" 음성 → 직접 카드 표시
- macOS Quick Look: PDF preview 공유
- Apple Watch complication: "오늘 본 카드" 표시

### 7.3 외부 데이터 통합
- **HIRA OpenAPI** (시험 후): 보험 등재 변경 자동 sync
- **NCBI E-utilities**: PubMed (이미 작동)
- **ClinicalTrials.gov**: 임상시험 검색
- **drugbank.ca**: 약물 interaction DB (API license 필요)

---

## 8. 타임라인

| Milestone | 시점 | 산출물 |
|---|---|---|
| M0 (Phase 0) | now | Web export demo (현재 상태) |
| M1 — 콘텐츠 | +2주 | PDF body ingest (Round 24) → 본문 풍부 |
| M2 — 인프라 | +4주 | Supabase + Push + 카카오 SSO |
| M3 — Mobile 베타 | +6주 | TestFlight + Play Internal |
| M4 — Desktop | +8주 | Tauri build (macOS) |
| M5 — Community v1 | +12주 | 의국 노하우 read-only |
| M6 — EMR vision v1 | +16주 | 사용자 마스킹 사진 + AI 매칭 |
| M7 — Public store | +20주 | App Store / Play Store 일반 출시 |
| M8 — Community v2 | +24주 | 인증 + 코멘트 + 공유 |
| M9 — EMR vision v2 | +30주 | 자동 PHI 검출 |

---

## 9. 위험 / 미결

- **App Store 의료 카테고리 거부 위험** → "Reference only" 카피 + Privacy 명세 + 면책 footer 강력
- **PHI 처리 법적** → device-local 처리 + 사용자 confirm + 30일 auto-delete + 명시 동의
- **의사 인증 API**: 시험 후 후보 조사 (의협 API / Doctor's Verification)
- **콘텐츠 신선도**: 학회 가이드라인 매년 개정. 자동 크롤 매월 + 수동 검수 분기마다
- **Korean medical 용어 검색 정확도**: 동의어 사전 확장 + 전문가 review

---

## 10. 다음 한 걸음 (지금)

1. Round 24 PDF body ingest 백그라운드 진행 중 — 시간 충분
2. Round 25 Community spec → DB schema 설계 → 다음 라운드
3. Round 26 EMR vision PoC — Claude Vision 단순 매칭 데모
4. Round 27 Tauri scaffold — desktop 빌드
5. Round 28 publish 체크리스트 — Apple Developer 등록
