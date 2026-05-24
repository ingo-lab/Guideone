# KOGL 1유형 자료 호스팅 — 법적 컴플라이언스 가이드

> **정식 명칭**: 공공누리 (KOGL, Korea Open Government License) 제1유형: 출처표시
> **법적 근거**: 국가, 지방자치단체, 공공기관이 보유한 저작권을 공중에 무료 개방하는 표준 라이선스
> **GuideOne 적용 범위**: 본문 인앱 렌더링 + Cloudflare R2 호스팅 + 검색·인용 가능

## 4가지 필수 준수 사항

KOGL 1유형 자료를 GuideOne 에 호스팅·표시할 때 반드시 지켜야 하는 4가지:

### 1. 출처표시 의무 (Attribution)

모든 사용에서 자료의 출처를 명시해야 합니다.

**필수 표시 형식**:
```
출처: {발간기관명} ({발간연도})
```

**예시**:
```
출처: 질병관리청 (2024)
```

**금지 사항**:
- 출처 미표시 또는 일부 생략
- "GuideOne 가이드라인", "GuideOne 권고" 등 우리가 저작자인 것처럼 표시

### 2. 변경 표시 의무

원본을 변경한 경우 변경 사실을 명시해야 합니다.

**GuideOne 정책**: 변경하지 않음.
- 원본 PDF 를 그대로 표시
- 가공·요약·번역·발췌 모두 금지 (R193 Phase 1 기준)
- 향후 요약·번역 기능 도입 시 별도 라이선스 검토 필수

### 3. 라이선스 라벨 표시

자료가 KOGL 1유형임을 명확히 표시해야 합니다.

**필수 라벨**:
```
공공누리 제1유형: 출처표시
```

또는 영문:
```
KOGL Type 1: Attribution
```

**위치**: 본문 화면 하단 footer 에 항상 노출 (스크롤해도 보이도록 sticky)

### 4. 정부 추천·보증 표시 금지

마치 발간기관이 GuideOne 을 추천·보증하는 것처럼 보이게 표시할 수 없습니다.

**금지 표현**:
- "질병관리청 추천 앱"
- "공식 가이드라인 앱"
- "정부 인증 의료 정보"

**허용 표현**:
- "질병관리청 발간 자료 인용"
- "공공누리 1유형 라이선스로 제공"
- "출처: 질병관리청 (KOGL Type 1)"

## GuideOne 구현 — 강제 메커니즘

### 코드 레벨

#### 1. `license_type` 화이트리스트

```typescript
// mobile/src/lib/guidelineBody.ts (R193 Phase 3 에서 수정)
const BODY_ELIGIBLE_LICENSES = [
  'KOGL_TYPE_1',
  'KOGL_TYPE_2',  // 비영리 베타 한정
  'KOGL_TYPE_3',  // 변경 금지 — 본문은 가능, 요약/AI 가공 불가
  'GOVT_PUBLIC',  // 법령 등
] as const;

function canRenderBody(licenseType: string): boolean {
  return BODY_ELIGIBLE_LICENSES.includes(licenseType as never);
}
```

#### 2. Attribution footer 강제

```tsx
// mobile/src/ui/atoms/KoglAttributionFooter.tsx (R193 Phase 3 추가)
export function KoglAttributionFooter({
  agency, year, licenseType,
}: { agency: string; year: number; licenseType: KoglLicenseType }) {
  return (
    <View style={styles.stickyBottom}>
      <Text>출처: {agency} ({year})</Text>
      <Text>{LICENSE_LABEL[licenseType]}</Text>
    </View>
  );
}
```

이 컴포넌트가 **모든** 본문 렌더링 화면에서 mandatory 로 import 되도록 ESLint 규칙 추가 예정 (F250 패턴과 동일).

#### 3. Backend endpoint 검증

```python
# backend/routers/guidelines.py (R193 Phase 2 에서 수정)
@router.get("/{guideline_id}/body")
async def get_body(guideline_id: str):
    entry = await find_guideline(guideline_id)
    if entry.license_type not in BODY_ELIGIBLE_LICENSES:
        raise HTTPException(403, "License does not permit body rendering")
    return RedirectResponse(
        url=signed_r2_url(entry),
        headers={
            "X-KOGL-License": entry.license_type,
            "X-Attribution-Agency": entry.society.name_ko,
            "X-Attribution-Year": str(entry.publication_year),
        },
    )
```

### Storage 레벨 (Cloudflare R2)

#### Bucket 구조

```
guideone-kogl-bodies/
├── KOGL_TYPE_1/
│   ├── I05_결핵_2024.pdf
│   ├── I06_성인예방접종_2024.pdf
│   └── ...
├── KOGL_TYPE_2/  (비활성)
└── _metadata/
    └── attributions.json  (각 PDF의 출처/연도/라이선스)
```

#### Public bucket 정책

- KOGL_TYPE_1 PDF 만 public-read
- 모든 PDF 응답에 attribution metadata header 포함
- CORS 정책: `https://guideone.pages.dev` + `https://*.guideone.app` 만 허용

### UI 레벨

#### 본문 화면 mandatory 요소

1. **상단 헤더** — 학회/기관 + 발간연도 + 버전
2. **본문 영역** — PdfViewer (원본 그대로 표시)
3. **하단 sticky footer**:
   ```
   ─────────────────────────────────────
   출처: 질병관리청 (2024)
   공공누리 제1유형: 출처표시
   ─────────────────────────────────────
   ```
4. **detail 화면 license 패널** — 탭하면 KOGL 1유형 전문 + 허용 사용 안내

#### 공유·내보내기 정책 (R193 Phase 3)

- **공유 활성화**: 링크 공유만 (PDF 첨부 X) — 받는 사람도 GuideOne 에서 보도록
- **PDF 추출 비활성화**: KOGL 1유형 은 변경 표시 의무 + 출처표시 의무 부담스러우니 일단 disable
- **인쇄 가능**: 출처/라이선스 footer 자동 인쇄

## 검증 워크플로우 (R193)

### Phase 1 (현재)
1. `python3 scripts/audit-kogl-candidates.py` 실행 → `docs/kogl-license-audit.md` 생성
2. 사용자가 각 후보 PDF 수동 검증
3. KOGL_TYPE_1 으로 확정된 entry list 작성

### Phase 2 (다음 라운드)
1. Cloudflare R2 bucket 생성 (account ID 본인 보유 필요)
2. KOGL_TYPE_1 PDF 업로드 스크립트
3. backend `/guidelines/{id}/body` endpoint 활성화
4. license_type 컬럼 정확히 update (DB migration)

### Phase 3 (그 다음)
1. `KoglAttributionFooter` atom 신설
2. PdfViewer 에 attribution footer 강제 props
3. ESLint rule: 본문 렌더링 screen 은 footer 필수
4. F012 KOGL Public Library → passing

## 법적 면책

- 본 가이드는 KOGL 라이선스의 기본 의무를 코드 레벨에서 강제하는 운영 정책입니다.
- 모호한 사례 (예: 정부+학회 공동발간) 는 학회 측 별도 동의 + 변호사 자문 권장.
- KOGL 라이선스 자체는 한국 공공저작물의 표준이며, 위반 시 라이선스 자동 종료 + 손해배상 가능성.
- GuideOne 은 본문 화면 footer 노출 + license_type 화이트리스트로 자동 컴플라이언스 보장.

## 참고

- KOGL 공식 사이트: https://www.kogl.or.kr
- KOGL 1유형 사용 안내: https://www.kogl.or.kr/info/license.do
- 한국저작권위원회 공공저작물: https://www.copyright.or.kr
- 관련 법령: 「공공저작물 자유이용허락 표시 기준」 (문화체육관광부 고시)
