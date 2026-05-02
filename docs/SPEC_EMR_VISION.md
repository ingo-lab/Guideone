# EMR Vision PoC — Spec

> 작성: 2026-05-02 · Round 32 spec (구현 별도 라운드) · 우선순위: M3-M4

## 개요

사용자가 EMR/PACS/외래 화면을 사진 찍으면 → 디바이스 로컬에서 PHI 자동 마스킹 → Claude Vision API → 임상 데이터만 추출 → 관련 가이드라인/점수/약물 deep-link.

**핵심 안전 원칙**: PHI는 절대 cloud 도달 X, 디바이스 OCR 후 마스킹된 이미지만 API 전송.

## 데이터 흐름

```
1. 사진 촬영 (expo-camera) 또는 갤러리 선택 (expo-image-picker)
2. 디바이스 로컬 OCR — react-native-mlkit-text-recognition (Google ML Kit, on-device)
3. PHI 휴리스틱 마스킹:
   - 이름 (한글 2-3자 + 성씨 사전)
   - 주민번호 \d{6}-\d{7}
   - 병록번호 (M\d{6,9}, P\d{6,9}, 병원별 패턴 사전)
   - 전화번호 010-\d{4}-\d{4}
   - 주소 (시/도 + 구/군 시작)
   - 생년월일
   → 검출된 박스를 검정색 overlay 로 덮음
4. 사용자 confirm step — "PHI 모두 가려졌나요?" + 직접 그리기 추가 마스킹
5. 마스킹된 이미지 → Claude Vision (Sonnet 4.6, extended thinking)
6. 응답: structured JSON {
     vitals: { bp, hr, rr, spo2, temp },
     labs: [{ test, value, unit, abnormal }],
     dx: [{ icd10, ko }],
     current_meds: [{ kdc, name, dose }],
     suggested_guidelines: [{ id, why }],
     suggested_scores: [{ code, why }],
     suggested_calculators: [{ code, why }]
   }
7. 결과 카드 — 가이드라인/점수/계산기 deep link
```

## 라이브러리 (개인정보 침해 X 검증)

- **expo-camera** — Apple/Google 공식 권한 모델 따름 ✓
- **expo-image-picker** — ✓
- **expo-image-manipulator** — 크롭/리사이즈만, 외부 전송 X ✓
- **@anthropic-ai/sdk** — Claude API. 사용자 토큰 디바이스 secure-store ✓
- **react-native-mlkit-text-recognition** — on-device OCR, 데이터 외부 전송 X ✓ (Google open source)
- **react-native-image-marker** — 박스 overlay drawing ✓ (open source)

거부 후보: tesseract.js (cloud variant), 사용자 동의 없는 cloud OCR API.

## UI Wireframe

```
┌─ Camera 화면 ─────────────────┐
│  [라이브 미리보기]            │
│                                │
│  📸 셔터 + 갤러리 진입         │
└────────────────────────────────┘
↓ 촬영
┌─ 마스킹 미리보기 ─────────────┐
│  [원본 + 검정 박스 overlay]   │
│  검출된 PHI: 이름 1, 번호 1   │
│  추가 마스킹 (자유 그리기)    │
│  [다시 찍기]   [분석 시작 →]  │
└────────────────────────────────┘
↓ 분석
┌─ 결과 카드 ───────────────────┐
│  V/S: BP 140/90, HR 88…       │
│  Labs: Cr 1.5 ↑, …            │
│  Dx 추정: 고혈압 + CKD        │
│  📖 추천 가이드라인           │
│   · KSHS 2022 → tap           │
│   · KDIGO BP 2021 → tap       │
│  🧮 추천 계산기                │
│   · eGFR (CKD-EPI) → tap       │
└────────────────────────────────┘
```

## 보안 가드 (Phase 0 / Phase 1 / Phase 2)

| 단계 | 가드 |
|---|---|
| Phase 0 | 사용자 디바이스 OCR + 자가 confirm + 마스킹 후 전송 + 결과 디바이스만 저장 |
| Phase 1 | API 호출 로그 정책 — Anthropic의 zero-retention 옵션 활용 (프롬프트/응답 30일 보존 X) |
| Phase 2 | FDA / 식약처 SaMD 검토 — "참고 결과" 명시 + clinical decision support 분류 |

## 추정 비용 (Anthropic API)

- Claude Sonnet 4.6 + Vision: $3/M input tokens, $15/M output
- 1 EMR 사진 ~ 1500 input + 800 output → 약 $0.017/회
- 일 100회 사용 시 월 $50 정도

### Phase 1 actual — claude-haiku-4-5 (vision)

Round 33+ 구현은 cost-floor 모델 `claude-haiku-4-5` 로 wiring.
2025 가격 기준 1회 분석 ≈ **$0.001 (≈ ₩1.5)**. 일 100회 = 월 약 ₩4,500.
사용자 직접 발급 키 → Anthropic 측 직접 과금 → 앱 운영 비용 0.

## 출시 체크리스트

- [ ] 사용자 동의: "EMR 사진은 마스킹 후 Anthropic API 로 전송됩니다. 의료진 책임 하에 사용하세요."
- [ ] zero-retention 옵션 활성
- [ ] 디바이스 로컬 사진 30일 자동 삭제 (보관 X)
- [ ] PHI 검출 휴리스틱 정확도 검증 — 한국 EMR 5종 (Hyper / OCS / EzCare / Asan / Samsung) 샘플 50장
- [ ] FDA 분류 검토 (선택) — 미국 출시 시
- [ ] 식약처 의료기기 분류 검토 — 한국 출시 시 (참고용 명시 → 비의료기기 가능성)

## v1 vs v2

- **v1 (M3-M4)**: 사용자가 직접 마스킹한 사진만 + AI 가이드라인 매칭만
- **v2 (M9)**: 자동 PHI 검출 정확도 95%+ + 결과 자동 카드 추가 옵션

## 미해결 결정 (사용자 선택 필요)

1. Anthropic API 키 — 앱 자체 키 vs 사용자 자기 키
2. 결과 캐시 — 한 번 분석한 사진 재분석 막기 vs 매번 fresh
3. 자동 마스킹 정확도 임계값 — < 95% 면 사용자 confirm 강제

---

## Phase 1 — implementation roadmap

> Round 33 (2026-05-02): scaffolded code stubs landed. 실제 카메라 / Vision API 결선은 Phase 1 에서 진행.

### Landed (Phase 0 stubs)

| 파일 | 역할 |
|---|---|
| `mobile/src/features/emr-vision/types.ts` | `CapturedImage`, `OCRResult`, `EMRField`, `MaskedField` 공개 타입 |
| `mobile/src/features/emr-vision/phiMask.ts` | 순수 함수 — RRN / 전화 / 이메일 / 환자번호 regex 마스킹 (구현 완료) |
| `mobile/src/features/emr-vision/extractEMR.ts` | `extractEMR(image)` — Phase 0 mock, Phase 1 Claude Vision 콜 위치 TODO 표시 |
| `mobile/src/features/emr-vision/useEmrCapture.ts` | 카메라 권한 + 촬영 hook stub (expo-camera 미설치 OK) |
| `mobile/src/features/emr-vision/index.ts` | barrel |
| `mobile/src/features/emr-vision/README.md` | 모듈 아키텍처 문서 |
| `mobile/src/features/emr-vision/__tests__/phiMask.test.ts` | Jest 6 케이스 (RRN / 전화 / 이메일 / 혼합 / no-match / 빈 입력) |
| `mobile/app/emr/capture.tsx` | 화면 — 권한 안내 + 셔터 + 결과 카드. `emrVisionEnabled` flag gate. |
| `mobile/src/stores/settings.ts` | `emrVisionEnabled: boolean` 추가 (default `false`, persist v2) |
| `mobile/app/(tabs)/profile.tsx` | "실험실" 섹션 — 옵트인 동의 알럿 → 활성 → 화면 진입 |

### Phase 1 작업 순서 (M3)

1. `npx expo install expo-camera expo-image-manipulator expo-image-picker`
2. `npm i @anthropic-ai/sdk react-native-mlkit-text-recognition react-native-image-marker`
3. `useEmrCapture` 본문을 `expo-camera` `useCameraPermissions` + `<CameraView>` `takePictureAsync({ base64: true, quality: 0.7 })` 로 교체
4. `extractEMR` 본문 교체:
   - on-device OCR (`MlkitOcr.detectFromUri(image.uri)`) → raw text + bounding boxes
   - `maskPHI(rawText)` → 마스킹 텍스트 + 영역
   - `react-native-image-marker` 로 redactedFields 좌표에 검정 box overlay 적용 → maskedImageUri
   - 사용자 confirm step 화면 (자유 그리기 추가 마스킹) — `app/emr/confirm.tsx` 신규
   - Anthropic SDK Sonnet + Vision 호출 (zero-retention 헤더 포함) → JSON parse → `EMRField[]`
   - `image.base64 = undefined` 후 반환 (image 폐기)
5. Sentry `beforeSend` hook — message / breadcrumb 에 PHI regex 매칭 시 drop. CI 통합 테스트.
6. 결과 카드 → 가이드라인 / 점수 / 계산기 deep link wiring (이미 존재하는 `/g/[id]` route 재사용)
7. EMR Vision 사용 동의 화면 (`app/emr/consent.tsx`) — 약관 + 면책 + zero-retention 표시 + accepted_at 저장
8. `clinical-validator` + `compliance-officer` + `security-auditor` 사인오프 후 internal beta channel 토글

### Open questions (Phase 1 escalation)

- **OQ-A. Claude Vision 비용** — 사용자 일 100회 · 30일 = 월 3000회 = 약 ₩70,000. 무료 회수 cap (예: 일 5회) + 그 이상 사용자 자기 키 옵션이 정답인가?
- **OQ-B. On-device 대안** — Apple Vision Framework + Google ML Kit 만으로 lab/vital 추출 가능 정도 측정. Vision API 없이도 "MVP" 가능?
- **OQ-C. 라이선스 경계 — 병원 EMR 화면** — 의료기관의 EMR 화면 UI 자체가 (Hyper, EzCare, OCS 등) 저작물인가? 우리는 추출된 *임상 데이터* 만 보유하므로 "user-owned medical record" 항목은 안전하다고 보지만, 학회·HIRA 자문 필요.
- **OQ-D. 식약처 SaMD 분류** — "추천 가이드라인 / 점수" 출력은 clinical decision support → 의료기기 2등급 가능성. v1 출시 전 식약처 사전 검토 신청 (3개월 소요).
- **OQ-E. 자동 PHI 검출 정확도 게이트** — Phase 1 이 임계 95% 미달이면 사용자 confirm step 강제 (현재 default). 95% 도달 측정 방법 — 합성 한국 EMR 5종 sample 50장 + reviewer 라벨링.

---

## Phase 1.5 — match feature (Round 33+)

마스킹된 메모를 카탈로그(665건) 와 매칭. 자세한 spec → [`SPEC_EMR_MATCH.md`](./SPEC_EMR_MATCH.md).

| 파일 | 역할 |
|---|---|
| `mobile/src/features/emr-vision/matchGuidelines.ts` | 순수 함수 — 토큰 / ICD-10 overlap 점수, top-5 반환 |
| `mobile/src/features/emr-vision/saveAsMemo.ts` | OCRResult → 한국어 메모 + specialty / ICD hint |
| `mobile/src/features/emr-vision/__tests__/matchGuidelines.test.ts` | HTN / DM / 혼합 / no-match 4 케이스 |
| `mobile/app/emr/match.tsx` | 매칭 결과 화면 (memo query string 입력) |
| `mobile/app/emr/capture.tsx` | "관련 가이드라인 찾기" 버튼 추가 → `/emr/match` |

LLM hint (Anthropic Claude Haiku re-rank) 는 Phase 2 — `matchGuidelines.ts` 내 TODO 마크.
