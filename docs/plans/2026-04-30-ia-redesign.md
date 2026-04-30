# Information Architecture Redesign — 2026-04-30

> **Trigger**: User feedback — search-only discovery is too narrow. Wants
> guidelines/cards/insurance as **separate top-level tabs** with internal
> sub-tabs (과별 → 분과별 등).
>
> **Status**: design first → implement.

---

## 1. 현재 IA 의 문제

```
홈 / 둘러보기 / 내 정보   (3 tabs)
  ├─ 검색 (modal) — guidelines + cards + insurance 통합 결과
  └─ /guidelines (push route) — 25 가이드라인 카탈로그

문제:
- 검색 안 하면 카드 / 보험 발견 어려움
- /guidelines 는 push route 라 깊이 hidden
- 둘러보기 탭은 dev-info 페이지로 사용자 가치 낮음
- 검색 화면의 4-way filter chip 이 좁은 화면에서 squash (UX 버그)
```

## 2. 새 IA — 5 bottom tabs + 각 탭 내부 sub-tabs

```
┌─────────────────────────────────────────────────────────┐
│  🏠 홈   📚 가이드라인   🩺 카드   💊 보험   👤 내 정보  │
└─────────────────────────────────────────────────────────┘
   1        2              3        4         5
```

### 2.1 TAB 1 · 홈 (변경 최소)
- Greeting + 검색바 + quick actions + 어제 보던 카드 + peer trending + stats
- Quick action 4개 destination 갱신:
  - 증상으로 → /search?q=흉통 (동일)
  - **분과별 → 가이드라인 탭으로 이동 (in-app tab switch)**
  - 점수 계산 → /scores (동일)
  - 약물 공식 → /calc 첫 페이지 (BSA/BMI/eGFR — Round 9 잔여작업)
- "어제 보던 카드" → /cards/[id] (동일)

### 2.2 TAB 2 · 가이드라인 (신규, 둘러보기 대체)
**Hero**: "한국 임상 가이드라인 25개" + 분과 카운트.

**Sub-tabs (top-level filter strip)**:
```
[전체 25] [순환기 7] [내분비 8] [감염 7] [호흡기 2] [중환자 1]
```
- 가로 ScrollView, 각 chip 큰 tap target
- active = 검정 fill, inactive = white border

**Inside each sub-tab**:
- 분과 그룹 헤더 (sub-tabs 가 분과 1개로 좁힌 경우엔 헤더 없음)
- 각 row: 학회 pill + 연도 + LicenseBadge + 제목 + 키워드 4개 + ExternalLink
- Tap → Linking.openURL(official_url) — 학회 사이트 직진

**스펙 §1.1 준수**: 본문 X · 메타데이터 + 외부 링크만.

### 2.3 TAB 3 · 카드 (신규)
**Hero**: "임상 카드 N개" (현재 STEMI 5장).

**Sub-tabs (by card_type — 의학 분류)**:
```
[전체 5] [진단 1] [치료 3] [주의 1]
```

**Inside each sub-tab**:
- 가이드라인 group 헤더 (지금은 STEMI 1개라 한 그룹)
- 각 row: rec.classI 색 dot + Class I/IIa/IIb/III + 제목 + 1줄 부제 (가이드라인+버전)
- Tap → /cards/[id] (existing screen)
- 즐겨찾기 chip + 검수일 표시

미래 확장: 학회 추가 시 자연스럽게 group 추가됨.

### 2.4 TAB 4 · 보험 (신규)
**Hero**: "보험 카드 N개" (현재 5).

**Sub-tabs (by item_type — HIRA 분류)**:
```
[전체 5] [약 4] [시술 1] [검사] [재료]
```

**Inside each sub-tab**:
- 보험 분류 group: 급여 / 선별급여 / 비급여
- 각 row: 코드 (mono font) + 자기부담률 highlight + 이름 + 학회/고시 연도 + RenewalWarningBadge
- Tap → /insurance/[code] (existing)

### 2.5 TAB 5 · 내 정보 (변경 최소)
- 즐겨찾기 / 콘텐츠 / 앱 설정 / 계정 / 약관 등 그대로
- 새 row 추가: 데이터 통계 (찜 N개, 본 카드 N개) — 기존 hero stats 와 별개

---

## 3. 검색 모달 변경

기존: 4-way filter chip row (전체 / 가이드라인 / STEMI 카드 / 보험)

새: **filter row 제거** — 결과 그대로 통합 표시. 사용자가 특정 종류만 보고 싶으면 해당 **탭으로 이동**해서 sub-tab 으로 좁히기.

검색의 역할: "찾고 싶은 것이 있을 때" + 동의어 expand 매칭. browse 는 탭에서.

---

## 4. 새 컴포넌트

### `src/ui/molecules/SubTabBar.tsx`
```ts
interface SubTab { key: string; labelKo: string; count?: number; }
interface Props { tabs: SubTab[]; active: string; onChange: (key: string) => void; }
```
가로 ScrollView, active black-fill, count 표시 옵션, 양쪽 padding fade.

3 신규 탭 (가이드라인 / 카드 / 보험) 모두 사용.

---

## 5. 구현 순서

1. **SubTabBar 컴포넌트** (shared)
2. **(tabs)/_layout.tsx** — 5 탭으로 확장, 둘러보기 제거
3. **(tabs)/guidelines.tsx** — 기존 /guidelines 로직 + SubTabBar 사용
4. **(tabs)/cards.tsx** — STEMI 카드 catalog by card_type
5. **(tabs)/insurance.tsx** — 보험 catalog by item_type
6. **app/explore.tsx 또는 (tabs)/explore.tsx** — 폴더 정리 (기존 둘러보기 제거)
7. **search.tsx** — filter row 제거 (간소화)
8. **Home quick action label 갱신** — 분과별 → 가이드라인 탭 in-app switch
9. **build:web → MCP verify → commit → push**

---

## 6. 라우팅 매트릭스 (after redesign)

| URL | 진입 경로 |
|---|---|
| `/(tabs)/` (홈) | 첫 진입 |
| `/(tabs)/guidelines` | 탭 클릭, 홈 quick action |
| `/(tabs)/cards` | 탭 클릭 |
| `/(tabs)/insurance` | 탭 클릭, 카드 detail 의 linked code |
| `/(tabs)/profile` | 탭 클릭 |
| `/cards/[id]` | 카드 탭 row tap |
| `/insurance/[code]` | 보험 탭 row tap, 카드 detail 의 linked code |
| `/scores` | 홈 quick action, 프로필 row |
| `/scores/[code]` | scores list row |
| `/calc/[code]` | 홈 quick action (Round 9 wiring 잔여) |
| `/search` | 홈 검색바 tap (modal slide-from-bottom) |
| `/onboarding` | 첫 진입 (gate) |
| `/auth` `/legal/[type]` `/bookmarks` `/data-export` | 프로필 row |

---

## 7. 폐기 / 변경 후순위

- **(tabs)/explore.tsx** — 둘러보기 탭 자체 제거. 콘텐츠 (지금 작동 / 곧 추가) 는 프로필 → 약관 옆 "GuideOne 소개" row 로 이동 (선택).
- **app/guidelines.tsx (push route)** — (tabs)/guidelines.tsx 로 대체. push route 는 보존하지 않고 redirect.

---

## 8. 비-목표 (이번 라운드)

- ❌ 학회별 분류 axis (현재 분과만)
- ❌ 즐겨찾기 sub-tab in 카드 / 보험 탭 (현 round 외)
- ❌ 검색 안의 filter chip 살리기 (제거)
- ❌ Calc tab (BSA/BMI/eGFR 별도 라운드)

---

## 9. 검증 (round 종료 시 MCP)

- 5 bottom tabs 다 click 가능
- 각 탭 sub-tab 토글 시 count + content 변화
- 모든 row tap → 정확한 detail 또는 외부 링크
- /search 결과 표시 정상 (filter 제거 후)
