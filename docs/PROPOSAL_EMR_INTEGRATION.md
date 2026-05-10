# PROPOSAL — EMR 통합 (실험적 기능)

> **상태**: DRAFT (spec only, no code) — 2026-05-11
> **owner**: solution-architect (제안) → 시험 후 mobile-dev + backend-dev + legal-counsel + clinical-validator 합동 리뷰
> **선결**: `docs/LEGAL.md` §1 (저작권) · §2 (의료기기법 SaMD) · `policies/medical-disclaimer-ko.md` §2 (의료기기 비해당)
> **기존 자산**: `mobile/src/features/emr-vision/*` (Phase 0 스캐폴드 — phiMask, anonymize, claudeVision, useEmrCapture, extractEMR 모두 존재). 본 제안은 이 모듈을 **확장 + 정합화** 하는 spec 이며, 신규 모듈 신설 X.

---

## 0. 한 줄 요약

> **EMR 화면 캡처 → 즉시 on-device PHI redact → 익명 학습 노트만 저장.**
> 환자 식별정보는 device 진입 직후 차단되며, 진단/권고/write-back 출력은 영구 차단.

본 기능은 **실험적 (experimental)** 라벨로 출시되며, **SaMD 회피 + PHI 자동 차단 + 사용자 명시 동의** 3가지 boundary 안에서만 동작한다. v1.0 의 GuideOne 핵심 가치 명제 ("교육·참고용 도구") 와 정합한다.

---

## 1. 무엇을 할 수 있는가 — 3 시나리오 (escalating risk)

### Tier 1 — 캡처 → 자동 익명화 → 메모 저장 (LOW risk · 실험적 출시 대상)

**플로우**: 사용자가 본인 책임 하에 EMR/외래/PACS 화면을 카메라로 촬영 → 앱이 on-device OCR → 자동 PHI redact (실명/주민번호/MRN/병동/처방번호 검은 박스) → **redacted text 만** caseNotes 에 저장.

**Privacy 보장**:
- 환자 식별정보는 device 에 영구 저장되지 않음 (OCR 직후 image bytes drop, 5초 timeout)
- 메모에는 마스킹된 텍스트 + 구조화 필드 (lab/vital/dx) 만 적재
- 안정 hashId (SHA-256(maskedText + deviceSalt)[:12]) 로 세션 상관 가능 — 역추적 불가능

**사용 사례**:
- "AF + CKD 70대 환자의 lab 추세 학습 노트"
- "STEMI 케이스의 혈압/심박/troponin 패턴 — 익명 reference 저장"
- "외래 처방 내용 기준의 학습용 회상"

**현재 자산 적합도**: `phiMask.ts` (Layer 5 — RRN/PT-/KCD/no-dash 전화/단위 보존/의료진명) + `anonymize.ts` (deviceSalt + sha256hex 이중 패스) + `extractEMR.ts` (Claude Vision + mock fallback) — **이미 80% 구현됨**. UI 진입점만 부재.

### Tier 2 — FHIR 직접 조회 (read-only, 사용자 명시 동의) (MEDIUM risk · v1.5+ 파일럿)

**전제**: 한국 표준 FHIR endpoint 보편화 (현재 SNUH/AMC 일부만 R4 지원, 2026 하반기 확산 예상).

**플로우**: 사용자가 환자 ID + 기관 EMR 자격증명 명시 입력 → 우리 백엔드는 **proxy X (직접 통신 X)** → device 로컬에서만 FHIR Bundle 조회 → 기본 lab/vitals/dx **표시만**, device storage X (in-memory only).

**SaMD 경계**:
- 표시 (display) + 인용 (citation) + 검색 (search) 만 — `policies/medical-disclaimer-ko.md` §2.2 부합
- 환자별 권고 / 진단 / 알림 X
- write-back X

**제약**:
- IRB / 정보보안팀 승인 필수 (기관 사용 시)
- 자격증명은 expo-secure-store 만 사용, 백엔드 전송 X
- Lab 추세 차트 등은 가능하나 "이 추세는 위험합니다" 같은 출력은 컴파일 거부 (F250 확장)

### Tier 3 — Write-back / Order / Note 작성 (절대 X · 영구 OUT OF SCOPE)

EMR 에 order, prescription, clinical note 를 작성하는 것은:
- 식약처 「의료기기 소프트웨어」 분류 — 거의 확실히 의료기기 (`docs/LEGAL.md` §2.1)
- 의료법 위반 가능성 (의료 행위 보조 = 면허 issue)

**`docs/PROPOSAL_EMR_INTEGRATION.md` v1 에서 영구 out-of-scope 선언.** 미래 변경 시 별도 PROPOSAL 필요.

---

## 2. Tier 1 구현 spec (현실적, 4 라운드 PoC)

### 2.1 데이터 흐름 (기존 README 와 합치)

```
shutter (expo-camera)
  │  CapturedImage { uri, base64, width, height, capturedAt }
  ▼
on-device OCR
  │  Phase 0: react-native-mlkit-text-recognition (Android Vision Framework / iOS Vision)
  │  Phase 1+: Claude Vision (사용자가 API key 명시 입력 시만)
  │  rawText
  ▼
maskPHI(rawText, context='case_note')        ← Layer 5 강화 (이미 구현됨)
  │  { masked, redactedFields }
  ▼
draw black overlays at redactedFields bounding boxes
  │  maskedImageUri (preview only, not persisted)
  ▼
user confirm step ("PHI 가 모두 가려졌나요?")
  │
  ▼
anonymizeAndExtract → AnonymizedMemo { maskedText, fields, hashId, suggestedTitle }
  │
  ▼
caseNotes.upsert ({ id: hashId, body: maskedText, title, links: [...], encounterDate: today })
  │
  ▼
discard image bytes (image.base64 = undefined; filesystem unlink)
  │
  ▼
navigate /notes/from-emr/[id]
```

### 2.2 신규 화면 (1개)

**`mobile/app/notes/from-emr/capture.tsx`** — 기존 `[id].tsx` 의 _entry_.
- 카메라 권한 prompt (expo-camera) — 의도 명시 ("EMR 화면 학습 노트용")
- Capture button → "처리 중 (PHI 자동 차단)" loading
- Preview: redacted text + detected count badge (이름 N건, RRN N건, MRN N건...)
- 사용자 edit 가능 (실수 redact 보완 OK; PHI 추가 입력은 차단)
- "저장" → caseNotes 추가 → router.push(`/notes/from-emr/${hashId}`)

### 2.3 명시 disclaimer (모든 EMR 화면 상단)

```
⚠️ 실험 기능입니다.
• 환자 식별정보는 자동 차단되지만 항상 confirm 필수.
• 화면 캡처 image 는 처리 후 즉시 삭제됩니다 (filesystem 영구 저장 X).
• 본 기능은 의학 교육·학습 목적으로만 사용하며, 환자 진료 결정에 사용하지 마십시오.
• 기관 내 사용 시 IRB / 정보보안팀 승인을 권장합니다.
```

DisclaimerFooter (F120) 는 별도 — 본 disclaimer 는 capture.tsx 진입 시 modal.

### 2.4 코드 시그니처 (참조 — 구현 X)

```typescript
// mobile/src/features/emr-vision/captureFlow.ts (NEW — wraps existing modules)

import { useEmrCapture } from './useEmrCapture';
import { anonymizeAndExtract } from './anonymize';
import type { AnonymizedMemo } from './types';

export interface CaptureFlowResult {
  memo: AnonymizedMemo;
  detectedPHI: {
    names: number;
    rrn: number;
    mrn: number;
    phone: number;
    ward: number;
    physician: number;
  };
  warnings: string[];   // OCR confidence < 0.7 시 사용자 confirm 강제
}

export async function runCaptureFlow(): Promise<CaptureFlowResult> {
  // 1. capture
  // 2. anonymizeAndExtract (image.base64 → anonymized memo + auto unlink)
  // 3. count redactedFields by kind → detectedPHI
  // 4. assemble warnings
  // 5. caller decides save vs discard
}
```

---

## 3. Privacy + Security 요건 (강제)

| 요건 | 현재 자산 | 추가 필요 |
|---|---|---|
| 카메라 권한 explicit prompt + 거부 시 fallback (수동 입력) | 부재 (useEmrCapture stub) | expo-camera 통합 |
| Image 처리 100% on-device (Tier 1) | claudeVision 은 네트워크 — 옵션화 필요 | Phase 0 = mlkit; Phase 1 = Claude Vision (사용자 동의 시만) |
| Image 즉시 삭제 (5초 timeout) | extractEMR 에서 base64 = undefined 만 호출 | filesystem unlink + setTimeout 추가 |
| Redacted text 만 store | anonymize.ts 가 maskedText 만 반환 | caseNotes.body 에 maskedText 만 저장 강제 (lint rule) |
| F120 DisclaimerFooter | mobile/ui/molecules/DisclaimerFooter 존재 | capture.tsx + from-emr/[id].tsx 에 추가 |
| Sentry beforeSend hook (PHI drop) | README 에 명시되지만 미구현 | Phase 1 enforce |
| 안정 hashId (역추적 불가) | anonymize.ts 의 deviceSalt 이미 구현 | expo-secure-store 통합 (현재 placeholder) |

---

## 4. 의료기기 회피 boundary (절대 위반 X)

### 4.1 금지

- EMR write-back (order, Rx, note 작성)
- 진단 추론 출력 ("이 환자는 STEMI 입니다", "AF 가능성 높음")
- 자동 위험 score 계산 후 alert ("CHA2DS2-VASc 4 → 항응고제 시작")
- 환자별 추천 / 권고
- 자연어 케이스 입력 → 진단 후보 ("docs/LEGAL.md §2.1 매트릭스")

### 4.2 허용

- 화면 OCR + 익명화 (학습 노트 목적)
- redacted text 메모 저장
- 일반 가이드라인 deep link (메타데이터 only)
- 점수 계산기 (점수만, 권고 X — 기존 F250 enforce)
- Lab/vital 표시 + 단위 보존 (사실 정보 — 저작권/SaMD safe)

### 4.3 컴파일 가드 확장

기존 `mobile/src/features/score/types.ts` 의 `ScoreTier.recommendationKo: never` 패턴을 EMR 출력에도 적용:

```typescript
// mobile/src/features/emr-vision/types.ts (확장 spec)
export interface EMRField {
  kind: EMRFieldKind;
  key: string;
  value: string;
  unit?: string;
  flag?: 'H' | 'L' | 'A' | null;
  confidence?: number;
  // ↓ 추가
  recommendationKo?: never;   // 컴파일 거부
  diagnosisKo?: never;        // 컴파일 거부
  actionKo?: never;           // 컴파일 거부
}
```

ESLint 4룰 (`no-action-verbs`, `disclaimer-required`, `citation-required`, `quote-length`) 도 EMR 화면 path 에 적용.

---

## 5. Phase 매트릭스

| Phase | Tier 1 OCR | Tier 2 FHIR | Tier 3 Write |
|---|---|---|---|
| **0 (현재)** | scaffold only — UI 진입점 X | X | X never |
| **0+ (Round 143~146)** | PoC (실험 라벨) | X | X never |
| **1 (베타, 2026 Q3)** | experimental 안정화 | X | X never |
| **1.5 (2026 Q4)** | stable (오픈) | SNUH/AMC 파일럿 | X never |
| **2 (2027 H1)** | stable | FHIR R4 read-only (다중 기관) | X never |

**Tier 1 의 "experimental → stable" 기준**:
- PHI redact false-negative rate < 0.5% (1000개 케이스 기반 manual audit)
- OCR 정확도 > 92% (한글 의료 용어 200개 sample)
- 사용자 unsolicited feedback 30+ 긍정 비율 > 80%
- legal-counsel + clinical-validator 합동 sign-off

---

## 6. 구현 우선순위 — Round 143 ~ 146 (4 라운드)

| Sprint | 작업 | 추정 size | 변경 모듈 |
|---|---|---|---|
| **Sprint 1 (R143)** | PHI redactor 강화 — 한글 성씨 100+ aliasGuard 통합, MRN 패턴 기관별 추가 (SNUH `S\d{8}`, AMC `A\d{7}` 등 5개), 단위 보존 추가 (BUN, Tnl, NTproBNP) | S — 1 라운드 | phiMask.ts + 새 패턴 테스트 50+ |
| **Sprint 2 (R144)** | expo-camera + on-device OCR PoC. iOS=Vision framework, Android=MLKit. useEmrCapture stub → 실구현. Image bytes 5초 timeout 삭제 | M — 1 라운드 | useEmrCapture.ts + extractEMR.ts (mlkit branch 추가) |
| **Sprint 3 (R145)** | Capture UI — `app/notes/from-emr/capture.tsx`. 권한 prompt → 캡처 → preview (redactedFields overlay) → user confirm → save | M — 1 라운드 | 신규 capture.tsx + from-emr/[id].tsx 미세 수정 |
| **Sprint 4 (R146)** | caseNotes 통합 + experimental flag 정비. `useSettingsStore.emrVisionEnabled` 활성화 토글 (default false). DisclaimerFooter 강화. Sentry beforeSend hook | S — 1 라운드 | settings store + caseNotes adapter + Sentry config |

총 **4 라운드 → Tier 1 PoC 완성** (실험 라벨로 베타 사용자 30~50명에 한정 노출).

**병렬 가능성** (Atelier+ Rule A 적용):
- R143 = phiMask 강화 (mobile-dev) + 한국 EMR 기관별 패턴 조사 (research agent — SNUH/AMC/SMC/세브란스 chart No 형식) — 동시
- R144 = OCR 통합 (mobile-dev) + on-device OCR 정확도 evaluation harness (test-engineer) — 동시
- R145 = Capture UI (mobile-dev) + UX flow 검증 (ui-ux-designer + 5 페르소나 daily-life impact — Rule B) — 동시
- R146 = 통합 (mobile-dev) + clinical-validator 사인오프 + legal-counsel 면책 문구 검토 — 동시

---

## 7. Risk + 책임

### 7.1 가장 큰 risk — PHI redact false-negative

**Risk**: 한글 환자명/MRN/처방번호의 일부가 redact 누락되어 caseNotes 에 영구 저장. PIPA + 의료법 양쪽 위반 가능. 단일 leak 만으로 서비스 종료 risk.

**완화**:
1. **이중 패스 redact** — 이미 `anonymize.ts` 구현됨 (extractEMR 내부 + secondPass). 유지.
2. **사용자 confirm 강제** — preview 화면에서 "PHI 모두 가려졌나요?" Yes 가 아니면 저장 차단.
3. **Detected count badge** — 0건 검출 시 사용자에게 "이상하게 적습니다 — 다시 확인하세요" warning.
4. **Audit harness** — features.json 에 `EMR-001` 항목 — 100개 sample EMR 텍스트에 대해 PHI redact recall ≥ 99.5% 자동 테스트. 이하 시 PR 차단.
5. **Confidence threshold** — OCR confidence < 0.7 인 token 은 "확신 없음" 라벨 + 사용자 강제 review.
6. **Manual override 차단** — 사용자가 redact 된 토큰을 unmask 하는 UI X. 추가 redact 만 가능.

### 7.2 책임 명시 (capture.tsx 모달 + 메모 footer)

- 본 기능은 **실험적**. 의료 행위 관련 결정에 사용 X.
- PHI 자동 redact 는 best-effort. 100% 보장 X — 사용자 confirm 필수.
- 기관 내 사용 시 IRB / 정보보안팀 승인 권장.
- Anthropic API 사용 (Tier 1 Phase 1) 시 데이터 처리 약관 별도 동의 + zero-retention 모드 enforce.

### 7.3 부차 risk

| Risk | 완화 |
|---|---|
| 사용자가 자기 image 를 갤러리에 백업 | 앱 차원에서 차단 X — disclaimer 로 "기관 정책 준수 책임" 안내 |
| Claude Vision 호출 시 image 외부 전송 | Phase 0 = mlkit (on-device only); Claude Vision 은 사용자가 명시 API key 입력 + 동의 시만 |
| OCR 오인식으로 lab 값 잘못 표시 | confidence 표시 + 사용자 edit 가능 + "참고용" disclaimer |
| 기관 EMR ToS 위반 (스크린 캡처 금지) | disclaimer 에서 "기관 정책 준수 책임은 사용자" 명시 |

---

## 8. 다른 의료앱 대비 차별점

| 앱 | EMR 통합 방식 | GuideOne 차별점 |
|---|---|---|
| **UpToDate** | 일부 기관에서 Epic/Cerner SSO + context-aware lookup (환자 dx → 관련 토픽). PHI 는 EMR 내부에 머무름. | UpToDate 는 본문 fulltext 라 저작권 OK (자체 콘텐츠). GuideOne 은 가이드라인 본문 0byte 정책 — 다른 게임. EMR 통합 면에서는 UpToDate 가 더 깊지만, 본 제안의 **on-device PHI redact + experimental 라벨** 은 UpToDate 에 없음. |
| **Medscape** | EMR 통합 거의 없음 (drug interaction 입력 필요). 광고 모델. | GuideOne = 광고 X + 한국 가이드라인 + 보험 layer. EMR 측면에서 Medscape 보다 **deeper integration** 가능 (단 Tier 1 한정). |
| **Epocrates** | Drug 중심. Patient context X. | GuideOne 은 score/calc/insurance/EMR 학습노트의 통합 — 한국 전공의 워크플로우 fit. |
| **MD Calc** | EMR 통합 X. Score/calc 만. | Tier 1 EMR 캡처 → 자동으로 lab 값 추출 → score 계산기에 prefill 가능. **이게 차별점.** (단 v1.5+ feature) |
| **Apple Health Records / FHIR consumers** | 환자 본인 device → 환자 본인 사용. 의료진용 X. | GuideOne 은 의료진용. 환자 device 가 아니라 **의료진의 학습 노트 도구** 로서 EMR 캡처 — niche. |

**핵심 차별점 (한 줄)**:
> **"EMR 화면을 학습 자료로 변환하는 의료진용 도구"** — 진료 보조가 아닌 **학습/회상** 목적. SaMD 회피 + PHI 자동 차단의 결합은 시장에 거의 없음.

---

## 9. 의사 페르소나 검증 (Rule B — 최소 5 페르소나)

본 PROPOSAL 채택 시 검증할 페르소나 (`content/personas/library.json` 참조):

1. **본과 4학년 (실습생)** — 외래 참관 후 "오늘 본 케이스 패턴 학습" → Tier 1 핵심 사용자. 사용 가능 ✓
2. **PGY-1 인턴 (ER rotation)** — 응급실 케이스 회상용. 사용 가능 ✓ (단 disclaimer 강조)
3. **레지던트 R1 (내과)** — 회진 후 lab 추세 학습. 사용 가능 ✓
4. **레지던트 R3 (소아과)** — 소아 dose 메모용. **추가 검증 필요** — 소아 dose 는 sensitive, 자동 계산 X 명확화
5. **펠로우 (심장내과)** — STEMI/NSTEMI 케이스 collection. 사용 가능 ✓

**daily-life impact 가설**:
- 학습 노트 작성 시간 50% ↓ (수기 메모 → 자동 추출 + redact)
- 사례 재호출 시간 ↓ (hashId + suggestedTitle 로 검색 가능)

이 가설은 R145 UX 검증에서 5 페르소나 walkthrough 로 확인.

---

## 10. Open Questions (orchestrator 에 escalate)

1. **OCR 엔진 선택** — Phase 0 mlkit (off-network) vs Claude Vision (off-device). mlkit 의 한국어 의료 용어 정확도 sample 측정 필요. → research agent task.
2. **기관별 MRN 패턴 카탈로그** — SNUH, AMC, SMC, 세브란스, 분당서울대 등 주요 의료원의 chart No 형식. → research + content-curator 합동.
3. **experimental flag UX** — Settings 의 어디 위치? "실험실 (Labs)" 섹션 신설? → ui-ux-designer.
4. **Sentry beforeSend hook 설계** — 기존 PHI 패턴 외에 EMR 특화 패턴 (lab 값 자체) 도 drop 할지? → security-auditor.
5. **Tier 2 FHIR 파일럿 시점** — SNUH/AMC R4 endpoint 실제 가용성 시점. → partnership-coordinator (시험 후 활성).
6. **Audit harness 데이터** — 100개 sample EMR 텍스트를 어떻게 합성? 실 EMR 사용 X → mock 데이터 생성 spec 필요. → test-engineer.

---

## 11. 채택 시 features.json 추가 항목 (제안)

```json
{
  "EMR-001": {
    "title": "EMR 화면 캡처 → 익명 학습 노트 (Tier 1, experimental)",
    "priority": "P2",
    "phase": "0+",
    "acceptance": [
      "PHI redact recall ≥ 99.5% (100 sample EMR text)",
      "Image bytes 가 filesystem 에 5초 이상 머무르지 않음 (integration test)",
      "experimental flag default false",
      "F120 DisclaimerFooter 모든 EMR 화면 표시",
      "EMRField 에 recommendationKo / diagnosisKo / actionKo 컴파일 거부"
    ],
    "owner": "mobile-dev + clinical-validator",
    "depends_on": ["F250 (action verb compile guard)", "F120 (disclaimer footer)"]
  }
}
```

---

## 12. 채택 안 함 옵션 (do nothing)

본 제안을 채택하지 않을 경우:
- 기존 `mobile/src/features/emr-vision/*` 모듈은 dead code 가 되거나 추후 정리
- 시장 차별점 1개 상실 (UpToDate/Medscape 와 평준화)
- 단, 위반 risk 0 — 가장 안전한 선택

권장: **채택 + experimental 라벨로 천천히 출시**. 4 라운드 투자 대비 차별점 가치 큼.

---

**문서 끝.** legal-counsel + clinical-validator + mobile-dev sign-off 후 Round 143 진입.
