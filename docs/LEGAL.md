# LEGAL — 저작권 / 의료기기 / 면책 가이드

> **상태**: v1 · 2026-04-28 · INGO Clinical 스펙 (`docs/plans/2026-04-27-orchestrator-phase-plan.md` 의 후속) 채택 시점.
> **이 문서는 모든 코드·콘텐츠 PR 작성자가 매번 참조해야 함.**

---

## 0. 한 줄 원칙

> **본문은 저장하지 않는다 · 권고는 만들지 않는다 · 출처는 항상 표시한다.**

---

## 1. 저작권 (Copyright) — Hard Constraints

### 1.1 절대 금지 (위반 시 서비스 종료급 리스크)

1. **가이드라인 본문 텍스트를 DB / 코드 / 시드 / 테스트 fixture 어디에도 저장하지 않는다.**
   - 본문 (paragraphs), 표 (tables), 플로우차트 이미지를 server·DB·repo 에 저장 X.
   - 사용자 device 캐시는 학회 사이트 fetch 결과의 일시적 저장에 한함 (24시간 max).

2. **표·그림을 캡쳐해서 앱에 임베드하지 않는다.**

3. **가이드라인 권고문을 그대로 인용하지 않는다.**
   - 부득이한 경우 15단어 미만 + 출처 표기 필수.

4. **유료 라이선스 점수 도구를 무단 구현하지 않는다.**
   - 금지 (Phase 1): PHQ-9, GAD-7 (Pfizer), MMSE/K-MMSE (PAR Inc.), APACHE II, HAM-D, MADRS.

### 1.2 안전 영역 (자유 사용 가능)

1. **메타데이터** — 제목, 저자, 발행 학회, 연도, URL · 사실(fact) 이라 저작권 약함.
2. **사실 기반 수치** — ADA 진단 기준 7.0 mmol/L, KDIGO CKD 단계 · 사실은 저작권 X.
3. **공공누리 (PUBLIC_NURI) 자료** — 질병관리청 / 보건복지부 / 심평원 · 상업적 이용 OK.
4. **공개 도메인 점수 도구** — GCS, mRS, NYHA, CHA₂DS₂-VASc, CURB-65, Wells DVT/PE, qSOFA, MELD, Child-Pugh, NIHSS, HAS-BLED.
5. **공식 기반 계산기** — BSA, eGFR, BMI, Cockcroft-Gault, Anion Gap 등 의학 공식.

### 1.3 LicenseType 분류 시스템 (DB 등록 강제 필드)

```ts
export enum LicenseType {
  PUBLIC_NURI          = 'public_nuri',           // 공공누리 — 상업적 OK
  PUBLIC_NURI_CANDIDATE = 'public_nuri_candidate', // 공공누리 추정 — 검수 대기 (본문 표시 X)
  PUBLIC_DOMAIN_US_GOV = 'public_domain_us_gov',  // 미국 연방 저작물 — 저작권 자체가 미성립 (17 USC §105)
  CC_BY                = 'cc_by',                 // CC BY — 상업적 OK
  CC_BY_ND             = 'cc_by_nd',              // 상업적 OK · 변경 금지
  CC_BY_NC             = 'cc_by_nc',              // 비상업적만
  CC_BY_NC_ND          = 'cc_by_nc_nd',           // 비상업적 · 변경 금지
  PROPRIETARY          = 'proprietary',           // 학회 자체 저작권
  UNKNOWN              = 'unknown',               // 확인 필요 (default — 본문 표시 X)
}
```

> **SoT**: 실행되는 토큰 집합은 `mobile/src/lib/api.ts` 의 `LicenseType` union 이다.
> 이 블록은 그 union 과 1:1 로 유지한다 (Round 307 에서 동기화).

**런타임 가드**:

```ts
const FULLTEXT_ALLOWED = new Set([
  LicenseType.PUBLIC_NURI,
  LicenseType.CC_BY,
  LicenseType.PUBLIC_DOMAIN_US_GOV,
]);

export function canDisplayFullText(license: LicenseType): boolean {
  return FULLTEXT_ALLOWED.has(license);
}
```

`PUBLIC_DOMAIN_US_GOV` (US CDC · USPSTF 등 연방 저작물) 은 17 USC §105 상 저작권이
성립하지 않으므로 본문 표시가 합법이다. `docs/GUIDELINE_LICENSE_TIERS.md` Tier 1 의
"미국 연방 정부 저작물 (US gov public domain)" 항목과 일치.

> **미해결**: Tier 1 문서는 `CC_BY_ND` 와 WHO/IGO 오픈 라이선스도 fulltext-OK 로 적지만
> 본 §1.3 의 `FULLTEXT_ALLOWED` 에는 없다. 코드는 본 §1.3 을 따른다 (보수적).
> 두 문서 정합은 legal-counsel 판단 사항 — 토큰 정렬(Round 307) 범위 밖.

`UNKNOWN` / `PROPRIETARY` / `CC_BY_NC*` → **링크-only 모드**. 본문 영역 자체 숨김.

### 1.4 현재 GuideOne 의 위반 / 수정 진행 (2026-04-28 기준)

| 자산 | 현재 상태 | spec 위반 | 조치 |
|---|---|---|---|
| `content/samples/stemi-card.json` | 대한심장학회 STEMI 본문 (5 카드 본문, 약 list, 진단 기준) 저장 | 🔴 §1.1 #1 | **Round 5 에서 메타데이터 + 링크로 교체** |
| `content/samples/stemi-insurance-cards.json` | 보험 카드 본문 (인정기준 / DUR) | 🟡 fact 기반은 OK 지만 표현이 인용에 가까움 | Round 5 에서 자체 작성으로 rewrite |
| `mobile/src/features/search/synonyms.ts` | 한국 의학 용어 cluster (자체 작성) | ✅ safe | 유지 |
| `mobile/app/cards/[id].tsx` | 본문 section 6종 렌더 | 🔴 §1.1 #1 + §1.1 #2 | Round 5 에서 메타데이터 + 외부 링크 모드로 |
| Score 계산기 3개 (Wells/qSOFA/CURB-65) | 모두 public domain | ✅ safe per §1.2 | 유지 (이번 라운드에 medical-device 회피로 추가 정비) |

---

## 2. 의료기기법 (식약처 「의료기기 소프트웨어 허가·심사 가이드라인」 2025.5)

### 2.1 분류 매트릭스

| 기능 | 의료기기 여부 | 구현 가능 |
|---|---|---|
| 가이드라인 메타데이터 검색·링크 | ❌ 비의료기기 | ✅ |
| 공식 기반 계산기 (BSA, eGFR) | ❌ 비의료기기 | ✅ |
| 표준화 점수 계산 (점수만 표시) | ❌ 비의료기기 | ✅ |
| 점수 → 액션 권고 ("입원하세요") | ⚠️ 의료기기 가능성 | ❌ |
| 환자 증상 → 진단 후보 제시 | ⚠️ 2등급 의료기기 | ❌ |
| AI 기반 권고 | 🔴 거의 확실히 의료기기 | ❌ |

### 2.2 출력 가드 — 점수 계산기

**원칙**: 수치만 출력. 해석·권고는 사용자에게 맡긴다. 가이드라인 원문 권고를 *인용 형태로* 보여주는 것은 가능 (단순 정보 제공이라 의료기기 X).

**예시**:

```
✅ OK:  "CURB-65: 3점"
✅ OK:  "CURB-65: 3점  [관련 가이드라인 보기 →]"
✅ OK:  "CURB-65: 3점 · Lim WS et al. Thorax. 2003;58(5):377-382."
❌ NG:  "CURB-65: 3점 → 입원 권고"
❌ NG:  "CURB-65: 3점 → 입원 고려"
❌ NG:  "CURB-65: 3점 → 항생제 시작"
```

### 2.3 자동화 가드 — 코드 레벨

`mobile/src/features/score/types.ts` 의 `ScoreTier.recommendationKo` 는 `never` 타입으로 **컴파일 단계에서 거부**. 새 score def 작성 시 IDE 가 빨간 줄.

**금지 단어 패턴** (백엔드 / 콘텐츠 검토 시 grep):

```
권고 · 시행 · 처방 · 투여 · 입원 · 권합니다 · 필요합니다 · 추천 ·
하세요 · 해야 합니다 · 권장 · 시작합니다
```

이 패턴이 **score 결과·계산기 output·UI 라벨** 에 들어가면 PR 차단.

### 2.4 v1 스코어 계산기 변경 (2026-04-28 적용)

| Score | 변경 전 (위험) | 변경 후 (안전) |
|---|---|---|
| Wells DVT high | "Compression ultrasound 곧장 시행 권고." | tier label 만 "높음" + 확률 53% + Wells PS et al. Lancet 1997 references |
| qSOFA 양성 | "패혈증 의심. lactate · 혈액배양 · 광범위 항생제 1시간 내 시작." | tier label 만 "양성" + Singer M et al. JAMA 2016 references |
| CURB-65 high | "입원 + ICU 평가 권고 (~22% 사망률)." | tier label 만 "높음" + 사망률 22% + Lim WS et al. Thorax 2003 references |

UI 는 사용자 안내 한 줄 추가:
> "해석·다음 단계는 아래 출처 또는 관련 가이드라인을 참고하세요. 본 앱은 임상 권고를 제공하지 않습니다."

---

## 3. 의료광고법 / 면책

### 3.1 앱 시작 화면 (Onboarding) 면책 강제

이미 구현 (`mobile/app/onboarding.tsx`):
- "본 앱은 의료기기가 아닙니다"
- "진단·치료 결정 도구가 아닙니다"
- "모든 진료 판단은 자격 있는 의료진의 책임입니다"
- 3 consent 체크박스 강제 (면책 + Privacy + Terms)

### 3.2 Sticky footer (F120) — 모든 카드/계산기/보험 detail 화면

이미 구현 + ESLint hook (`.claude/hooks/validate-disclaimer.sh`) 로 자동 검증.

> "교육·참고용 · 진료 판단은 의료진의 책임입니다"

보험 카드는 변형:

> "참고용 · 정확한 보험 처리는 원무과 또는 건강보험심사평가원 확인 필요"

### 3.3 광고성 문구 금지

코드·콘텐츠·앱스토어 설명 어디에도 다음 문구 사용 X:

- "정확한 진단" · "최고의 치료" · "전문가 추천" · "확실한 효과" · "100% 안전"
- 의약품 / 의료기기 광고 X (학회·학술대회 알림은 허용)

---

## 4. 데이터 거주성 (PIPA)

- 사용자 PII 한국 region 저장 — Supabase Seoul region 시점에 활성 (시험 후)
- 14세 미만 가입 차단 (생년월일 검증 — 시험 후 Supabase Auth 도입 시 강제)
- 사용자 데이터 export·삭제 30일 내 처리 (이미 `/data-export` 화면 stub 존재)
- 외부 SDK PII 수집 audit (Sentry PII 마스킹 시험 후 활성)

---

## 5. 코드 리뷰 체크리스트 (PR 머지 전)

- [ ] 가이드라인 본문 텍스트가 DB·코드·테스트 데이터 어디에도 없는가
- [ ] 새 계산기에 `references` 필드가 채워져 있는가
- [ ] 계산기 output / UI 에 액션 권고 단어 (§2.3 금지 패턴) 가 없는가
- [ ] 라이선스 `UNKNOWN` 가이드라인이 본문 표시 모드로 노출되지 않는가
- [ ] 새 외부 fetch 코드가 본문이 아닌 메타만 가져오는가
- [ ] 면책 footer 가 모든 detail 화면에 sticky 로 살아있는가 (ESLint hook 통과 확인)
- [ ] 새 third-party SDK 가 user 입력 / 의학 콘텐츠를 외부로 보내지 않는가

---

## 6. 학회 라이선스 문의 템플릿 (참고)

```
제목: [GuideOne / INGO Clinical] 임상진료지침 앱 내 활용 문의 — [학회명]

안녕하세요, OOO학회 담당자님께.

저는 충남대학교 의과대학 본과 [학년] [Darren] 학생이며,
의대생·전공의·임상의를 위한 임상진료지침 통합 뷰어 앱
(GuideOne / INGO Clinical) 을 개발하고 있습니다.

현재 [가이드라인 제목] (OOO년판) 의 활용 방안에 대해 문의드립니다.

[옵션 A — 링크만 사용]
앱 내에서는 학회 공식 페이지로의 링크와 메타데이터만 표시하며,
가이드라인 본문은 학회 사이트로 이동하여 열람하도록 구현 예정입니다.
이 경우 별도 라이선스 없이 진행 가능한지 확인 부탁드립니다.

[옵션 B — 본문 임베드 라이선스 요청]
앱 내에서 가이드라인 핵심 내용을 표시할 수 있는 라이선스를
요청드리고자 합니다. 사용자 베이스, 수익 모델, 출처 표기 방식 등
구체적인 협의를 위해 미팅 가능하시다면 알려주시기 바랍니다.

감사합니다.
[Darren / 충남대학교 의과대학]
[연락처]
```

---

## 7. 참고

- 식약처 「의료기기 소프트웨어 허가·심사 가이드라인」 2025.5 개정
- 개인정보보호법 (PIPA)
- 공공저작물 자유이용 라이선스 (공공누리)
- 저작권법 §28 (공표된 저작물의 인용)
- ingo_clinical 스펙 v0.1 (2026-04-28) — `docs/plans/` 의 동일자 synthesis doc 참조
