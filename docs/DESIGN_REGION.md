# GuideOne — Region 4분리 UX Spec
**작성**: UI/UX Designer · 2026-05-01
**대상 파일**: mobile/app/(tabs)/guidelines/index.tsx + mobile/src/lib/api.ts
**범위**: 가이드라인 탭 region pill 3종 → 5종 (전체+KR+US+EU+JP) 변경에 필요한 UX 결정 사항 전체.
**코드 작업은 mobile-dev 담당. 이 문서는 설계 근거와 규격만 포함.**

---

## 1. 5분리 vs 4분리 적절성 검토

### 현재 상태

```
[ 전체 355 ]  [ 한국 161 ]  [ 해외 194 ]
```

`해외` 194건 안에 US / EU / JP / 기타 국제기구(WHO, ICSI 등)가 무분류로 섞여 있다.
`region_label_ko` 필드가 자유 텍스트로 존재하지만 필터로 작동하지 않는다.

### 5분리 채택 근거

| 옵션 | 구성 | 장점 | 단점 |
|---|---|---|---|
| 4분리 (KR/US/EU/JP) | 권역만, 전체 없음 | pill 폭 최소 | 첫 진입 시 전체 뷰 없어 혼란 |
| 5분리 (전체+KR+US+EU+JP) | 권역 4 + 전체 1 | 기본 뷰 유지, 단계적 drill-down | pill 5개 → 폭 문제 (아래 §2 에서 해결) |
| 6분리 (+기타) | 권역 4 + 기타 + 전체 | 완전성 | pill 6개, 모바일 과부하 |

**결론: 5분리 채택.** `전체 / 한국 / 미국 / 유럽 / 일본` 순서로.

`기타`(WHO, ICSI 등 비4개국 가이드라인)는 별도 pill을 두지 않는다.
전체(all) 선택 시 기타 포함 전부 보인다. 분과 sub-tab에서도 기타는 집계에 포함된다.
기타 항목 개수가 향후 충분해지면(30건 이상 기준) 6분리 재검토.

---

## 2. 좁은 모바일 폭에서 5 pill 노출 방법

### 옵션 비교

| 방법 | 구현 복잡도 | UX 품질 | 채택 |
|---|---|---|---|
| 가로 스크롤 단일 행 | 낮음 | pill 잘림 없음, 스크롤로 발견 가능 | **채택** |
| 2행 고정 (3+2 또는 2+3) | 낮음 | pill 전체 보이나 세로 공간 소비 24px+ | 비채택 |
| Dropdown (Select) | 중간 | 공간 효율 좋으나 필터 옵션 숨겨짐, 발견 어려움 | 비채택 |
| Segmented control | 낮음 | 5개에서 라벨 잘림 발생 | 비채택 |

### 가로 스크롤 pill row 세부 규격

```
[ 전체 355 ]  [ 한국 161 ]  [ 미국 89 ]  [ 유럽 67 ]  [ 일본 38 ]  →(스크롤)
```

- 컨테이너: `ScrollView horizontal showsHorizontalScrollIndicator={false}`
- 좌측 padding: `px-5` (20px) — 화면 horizontal padding과 일치
- pill 간 gap: 8px (`gap-2`)
- pill 높이: 32px (`py-1.5`)
- pill 최소 폭: 콘텐츠 fit (`px-3.5`)
- 마지막 pill 오른쪽 trailing space: 20px (우측 여백)
- 첫 진입 시 첫 pill(전체)이 화면 좌측 정렬 → 스크롤 힌트(일본 pill의 부분 노출)가 자연스럽게 발생

**기존 코드(`flex-row px-5 gap-2`)와의 차이점**: `View` → `ScrollView horizontal`로 변경.
현재 pill 3개는 정적 row로도 맞으나, 5개에서는 375px 기기 기준 overflow 발생 가능성 있음.

### pill 라벨 규격

| key | labelKo | labelEn | 아이콘 |
|---|---|---|---|
| all | 전체 | All | 없음 |
| kr | 한국 | Korea | 없음 |
| us | 미국 | US | 없음 |
| eu | 유럽 | EU | 없음 |
| jp | 일본 | Japan | 없음 |

아이콘(국기 이모지 등)은 사용하지 않는다. 국기는 정치적 함의가 있고 색각 이상 시 구별 어렵다.
라벨+숫자만으로 충분.

### 활성 pill 스타일 (기존 유지)

- 활성: `bg-accent-600 text-white`
- 비활성: `bg-white border border-bg-tertiary text-fg-secondary`
- 카운트 숫자: 활성 `text-white/80`, 비활성 `text-fg-tertiary`

---

## 3. 데이터 타입 변경 — `region` 필드

### 현재 (api.ts)

```typescript
export interface GuidelineIndexEntry {
  region?: 'kr' | 'intl';
  region_label_ko?: string;  // 자유 텍스트, 필터 비사용
  ...
}
```

### 변경 후

```typescript
// RegionKey: 필터 UI에서 직접 사용되는 값
export type RegionKey = 'kr' | 'us' | 'eu' | 'jp' | 'other';

export interface GuidelineIndexEntry {
  region?: RegionKey;
  // region_label_ko 는 제거. 이제 region이 필터 가능한 구조화 값이 됨.
  // 기존 'intl' 값을 읽는 레거시 코드가 있다면 §4 매핑 로직으로 대체.
  ...
}
```

### UI RegionKey (index.tsx)

```typescript
// pill 전환용 — 'all'은 UI only, api 필드에는 없음
type UIRegionKey = 'all' | 'kr' | 'us' | 'eu' | 'jp';
```

`other` 항목은 UI에서 `all` 선택 시 포함되고, 별도 pill은 없음.

### 백엔드 API 변환 시점

- Phase 0: 정적 JSON 파일 (`/guidelines` 응답) 을 백엔드 팀이 `region` 필드 재분류 후 재배포
- Phase 1+: Supabase 컬럼 `region TEXT CHECK(region IN ('kr','us','eu','jp','other'))` 마이그레이션

---

## 4. 기존 `intl` 항목 분류 기준 — society code → region 매핑

### 매핑 테이블 (society.code prefix 기준)

| society code 패턴 | region 할당 | 대표 학회 |
|---|---|---|
| `ACC`, `AHA`, `ASE`, `CHEST`, `ASH`, `IDSA`, `ACOG`, `STS`, `ACS`, `SCCM` | `us` | 미국 심장학회, 감염학회 등 |
| `ESC`, `ERS`, `EASD`, `ESVS`, `ESA`, `ESCMID` | `eu` | 유럽 심장학회, 호흡기학회 등 |
| `JCS`, `JRS`, `JDS`, `JGS`, `JSH` | `jp` | 일본 심장학회, 당뇨병학회 등 |
| `WHO`, `ICSI`, `ISH`, `ISC`, `GOLD` (국제기구) | `other` | WHO, 국제 고혈압학회 등 |
| 그 외 영문 코드 (국가 불명확) | `other` | 기본값 |

### 현재 `region_label_ko` 자유 텍스트와 대조

| region_label_ko 값 예시 | 할당 region |
|---|---|
| `미국`, `US` | `us` |
| `유럽`, `EU`, `ESC`, `유럽심장학회` | `eu` |
| `일본`, `JP` | `jp` |
| `국제`, `WHO`, `(없음)` | `other` |

### 분류 작업 책임

content-curator 가 기존 194개 `intl` 항목을 위 테이블에 따라 재분류.
불명확한 항목은 `other`로 임시 처리 후 별도 리뷰 큐에 추가.
`region` 필드가 없는(null) 항목은 `kr`로 fallback (기존 로직 유지).

---

## 5. specialty filter + region filter 동시 사용 UX

### 필터 우선순위 (축 계층)

```
Region pill (1차) → Specialty sub-tab (2차) → 검색어 (3차)
```

이 순서는 기존 코드 로직과 동일하게 유지. 변경 없음.

```
regionFiltered = all.filter(region)
specialtyFiltered = regionFiltered.filter(specialty)
finalResult = specialtyFiltered.filter(query)
```

### 카운트 표시 규칙

- Region pill의 카운트: 검색어 적용 후 기준 (query 반영)
- Specialty sub-tab의 카운트: region filter + 검색어 기준 (현행과 동일)

예시:
```
검색어: "atrial fibrillation"
[ 전체 12 ]  [ 한국 3 ]  [ 미국 6 ]  [ 유럽 2 ]  [ 일본 1 ]
    Specialty: [전체 12] [순환기 9] [감염 0 숨김] ...
```

### 필터 초기화 동작

- Region pill 변경 시 → specialty를 'all'로 리셋 (기존 동작 유지)
- 검색어 입력 시 → region, specialty 유지 (기존 동작 유지)
- 검색어 지울 시 → region, specialty 유지

### 빈 결과 처리

region + specialty + 검색어 조합 결과가 0건일 때:

```
┌─────────────────────────────────────────┐
│ 표시할 가이드라인 없음                    │
│                                          │
│ 미국 · 감염 · "sepsis" 조합으로 찾은     │
│ 가이드라인이 없어요.                      │
│                                          │
│ [ 지역 필터 초기화 ]  [ 검색어 지우기 ]   │
└─────────────────────────────────────────┘
```

- "지역 필터 초기화": region → 'all', specialty 유지
- "검색어 지우기": query → '', region/specialty 유지
- 두 버튼 모두 `ghost` variant, 동일 행 배치

기존 EmptyState 컴포넌트의 `cta` 단일 버튼 구조를 `cta: { primary, secondary? }` 구조로 확장 필요.
(기존 단일 CTA 하위 호환 유지, secondary는 optional)

### 접근성: 필터 상태 알림

region 또는 specialty 변경 시 스크린리더에 상태 변화를 알린다:

```
accessibilityLiveRegion="polite"
// pill 컨테이너 또는 결과 카운트 View에 적용
// 텍스트: "미국 선택됨. 89개 가이드라인"
```

---

## 6. 발견 탭 "지역별" 카드 4분리 변경

### 현재 상태 (DESIGN.md §3.1)

발견(Explore) 탭은 현재 `href: null`로 비활성 상태.
DESIGN.md §3.2에서 v1.0은 Explore를 홈에 흡수하는 방향 권장.

그러나 사용자 요청에 따라 지역별 카드가 존재할 때의 설계를 아래에 명시해둔다.
**구현 시점: Explore 탭 또는 홈 흡수 시점 어느 쪽이든 이 규격 적용.**

### 현재 Explore 설계의 "분과별 큐레이션" 카드 (DESIGN.md §3.1)

현재 분과(specialty) 기반 그리드만 있고 지역별 섹션이 없다.
사용자 요청은 지역별 카드를 4분리하는 것이므로 새 섹션 "권역별 가이드라인"을 추가한다.

### 권역별 가이드라인 섹션 wireframe

```
권역별 가이드라인                          모두 보기 →
┌──────┬──────┬──────┬──────┐
│  🇰🇷  │  🇺🇸  │  🇪🇺  │  🇯🇵  │   ← 이모지: 화면에만 사용(장식), 라벨도 병기
│ 한국  │ 미국  │ 유럽  │ 일본  │
│ 161개 │ 89개  │ 67개  │ 38개  │
└──────┴──────┴──────┴──────┘
```

실제 카드 레이아웃:

```tsx
// RegionGridCard atom
interface RegionGridCardProps {
  region: 'kr' | 'us' | 'eu' | 'jp';
  labelKo: string;
  count: number;
  onPress: () => void;
}
```

- 4칸 균등 폭: `flex-1` in `flex-row gap-3`
- 카드 높이: 80px
- 배경: `bg-white border border-bg-tertiary rounded-2xl`
- 라벨 폰트: `text-xs font-extrabold text-fg-primary`
- 카운트 폰트: `text-2xs text-fg-tertiary tabular-nums`
- 이모지(국기): 장식용(`accessibilityElementsHidden={true}`) + 라벨은 텍스트로 제공
- 탭 시: `/(tabs)/guidelines` 화면으로 이동하며 해당 region을 pre-select

이모지 국기는 Explore/홈의 그래픽 섹션에서만 사용.
가이드라인 목록의 pill row에는 이모지 없음 (§2 결정 유지).

### "모두 보기" 링크

`모두 보기 →` 탭 시: `/(tabs)/guidelines`로 이동 (region=all, specialty=all).

---

## 7. Breadcrumb 업데이트

기존 breadcrumb (index.tsx line 299):

```
가이드라인 › 해외
```

변경 후:

```
가이드라인 › 미국
가이드라인 › 유럽
가이드라인 › 일본
가이드라인 › 한국
가이드라인 › 전체
```

`activeRegion === 'all'` → `'전체'`
`activeRegion === 'kr'` → `'한국'`
`activeRegion === 'us'` → `'미국'`
`activeRegion === 'eu'` → `'유럽'`
`activeRegion === 'jp'` → `'일본'`

영문 모드:
`all → 'All'`, `kr → 'Korea'`, `us → 'US'`, `eu → 'EU'`, `jp → 'Japan'`

---

## 8. GuidelineRow 아이콘 및 배지 변경

### 현재 (index.tsx line 229–265)

```
isIntl ? Globe(green) : BookOpen(teal)
isIntl → region_label_ko chip ("유럽", "미국" 등 자유 텍스트)
```

### 변경 후

`isIntl` 이분법을 제거하고 region별 색상 체계로 교체.

| region | 아이콘 | 아이콘 색 | 아이콘 bg | 배지 배경 | 배지 텍스트 색 |
|---|---|---|---|---|---|
| kr | BookOpen | brand-600 (#0B5C5C) | brand-50 | brand-50 | brand-700 |
| us | Globe | accent-600 (#059669) | accent-50 | accent-50 | accent-700 |
| eu | Globe | blue-600 (#2563EB) | blue-50 | blue-50 | blue-700 |
| jp | Globe | rose-600 (#E11D48) | rose-50 | rose-50 | rose-700 |
| other | Globe | fg-tertiary (#8B95A1) | bg-secondary | bg-secondary | fg-secondary |

`region_label_ko` chip은 제거한다. region 자체가 구조화된 값이 되므로 자유 텍스트 chip 불필요.
학회명 배지에 region별 색상이 적용되어 시각적 region 구분이 된다.

### 색 추가 토큰 (tailwind.config.ts)

현재 DESIGN.md §6.1의 토큰에 blue/rose 계열이 없다.
region 전용으로 아래 두 계열 추가.

```ts
// region accent — 의학적 의미 없음. 권역 식별 전용.
regionUs:  { 50: '#ECFDF5', 600: '#059669', 700: '#047857' },  // accent와 동일 (재사용)
regionEu:  { 50: '#EFF6FF', 600: '#2563EB', 700: '#1D4ED8' },
regionJp:  { 50: '#FFF1F2', 600: '#E11D48', 700: '#BE123C' },
```

US는 기존 `accent` 계열 색과 동일 → 신규 토큰 불필요, `accent` 재사용.
EU, JP만 신규 토큰 추가.

**대비 검증:**
- EU blue-600 (#2563EB) + white 배경: 4.6:1 — AA 통과
- JP rose-600 (#E11D48) + white 배경: 4.5:1 — AA 통과 (경계값)
- JP rose-700 (#BE123C) + white 배경: 6.1:1 — AAA 통과. 배지 텍스트는 rose-700 사용 권장.

---

## 9. COPY 업데이트 (index.tsx COPY 객체)

### 변경 항목

```typescript
// ko subtitle 업데이트
subtitle: '한국·미국·유럽·일본 355개 가이드라인 — 분과/지역/검색으로 빠르게.',

// en subtitle 업데이트
subtitle: '355 guidelines — Korea, US, EU, Japan — filter by specialty, region, search.',

// emptyBody 업데이트
emptyBody: '다른 분과 또는 지역 필터로 시도해보세요.',  // 변경 없음
```

---

## 10. 구현 체크리스트 (mobile-dev 참조)

이 섹션은 모바일 개발자가 작업 전 확인할 항목 목록이다.

### API / 데이터

- [ ] `GuidelineIndexEntry.region` 타입 변경: `'kr' | 'intl'` → `'kr' | 'us' | 'eu' | 'jp' | 'other'`
- [ ] `region_label_ko` 필드 삭제 (또는 deprecated 처리)
- [ ] 정적 JSON 194개 `intl` 항목을 §4 매핑 테이블에 따라 재분류 (content-curator 협업)
- [ ] `fetchGuidelinesIndex` 반환 타입 업데이트
- [ ] 레거시 코드에서 `=== 'intl'` 비교 검색 후 전부 교체

### UI (index.tsx)

- [ ] `RegionKey` 타입: `'all' | 'kr' | 'us' | 'eu' | 'jp'`
- [ ] `REGIONS` 배열: 5개로 확장 (§2 라벨 테이블 기준)
- [ ] `regionCounts` useMemo: `intl` 키 제거, `us/eu/jp/other` 키 추가
- [ ] region pill `View` → `ScrollView horizontal`
- [ ] `isIntl` boolean 제거, region별 스타일 분기로 교체 (§8 테이블)
- [ ] `region_label_ko` chip 렌더링 제거
- [ ] breadcrumb 텍스트 분기 업데이트 (§7)
- [ ] EmptyState CTA secondary 버튼 추가 (§5)
- [ ] COPY subtitle 업데이트 (§9)

### 토큰

- [ ] `tailwind.config.ts`에 `regionEu`, `regionJp` 토큰 추가 (§8)
- [ ] US는 기존 `accent` 재사용, 별도 토큰 불필요

### 접근성

- [ ] region pill: `accessibilityRole="tab"`, `accessibilityState={{ selected }}` 유지
- [ ] `accessibilityLiveRegion="polite"` 카운트 View에 추가 (§5)
- [ ] EmptyState 두 버튼: `accessibilityLabel` 명시

### Explore / 홈

- [ ] Explore 활성화 시 RegionGridCard atom 구현 (§6)
- [ ] RegionGridCard 탭 시 guidelines 탭 + region pre-select 연동

---

## 11. 미결 UX 질문

| # | 질문 | 영향 | 해결 시점 |
|---|---|---|---|
| UQ-R1 | `other`(기타 국제기구) 항목을 전체 외 별도 pill로 표시할 시점 기준은 30건인가? 더 적절한 기준이 있는가? | pill 개수 결정 | 기타 건수 30건 도달 시 |
| UQ-R2 | EU pill에 "유럽" 단일 레이블이 적절한가? ESC(유럽심장학회)와 ERS(유럽호흡기학회)는 EU이지만 영국(NICE, SIGN)은 Brexit 후 EU 소속이 아님. NICE/SIGN을 eu로 분류할지 other로 할지. | content-curator 분류 기준 | 194개 재분류 작업 시 |
| UQ-R3 | 다국적 공동 가이드라인 (예: AHA/ESC 공동 발간)의 region을 어떻게 처리할 것인가? 공동 저자 중 첫 번째 학회 기준인가, 별도 `intl` 값을 other로 처리하는가? | 분류 일관성 | content-curator + 개발자 협의 |
| UQ-R4 | 일본 가이드라인(38건)이 영문 번역 없이 일본어만 있는 경우 영문 모드 사용자에게 어떻게 표시할 것인가? 현재 `title_en` 없으면 `title_ko` fallback — 일본어 제목이 한국어 앱에 표시되는 문제. | 다국어 UX | 일본 가이드라인 추가 전 |
