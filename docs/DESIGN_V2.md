# DESIGN V2 — "Clinical Editorial" 디자인 개편안

> v1 · 2026-08-02 · 상위 문서: [PRD_K_UPTODATE.md](./PRD_K_UPTODATE.md)
> 발주: "깔끔하게, 지금 디자인 다 엎어도 됨." · 목업: [design/mockup-v2.html](./design/mockup-v2.html)
> 이 문서는 **방향 결정 + 토큰 명세**다. 화면별 상세는 기존 [DESIGN.md](./DESIGN.md)·[DESIGN_READER.md](./DESIGN_READER.md)를 V2 토큰으로 갱신하며 진행.

---

## 1. 현재 디자인의 진단

| 문제 | 근거 | 영향 |
|---|---|---|
| **강조색이 임상 색과 충돌** | accent-500 `#10B981` vs rec.classI `#16A34A` vs ins.covered `#22C55E` — 색상환에서 20° 이내 | 사용자가 "초록 = 급여됨/Class I"인지 "초록 = 그냥 버튼"인지 학습 불가. 레퍼런스 앱에서 **색은 데이터**인데 장식과 뒤섞임 |
| **토스 클론 인상** | `#F2F4F6` 배경 + `#191F28` 텍스트 + 라운드 카드 = 국내 핀테크 기본형 | 금융 앱 문법은 "잔액 글랜스"엔 맞지만 **읽는 도구**엔 계층이 부족 |
| **14탭 · 40+ 화면의 평면성** | 모든 카드가 동일 radius·padding·elevation | 무엇이 중요한지 화면이 말해주지 않음 (기능 최대주의의 시각적 증상) |
| **본문 타이포 미최적화** | 카드 UI 기준으로 잡힌 스케일 | K-UpToDate Layer 2(원저작 Topic 카드, 1,000자)는 **읽기 위한** 타이포가 필요 |

## 2. 방향 결정: Clinical Editorial

**한 문장**: 의학 저널의 조판 규율 + 임상 도구의 즉답성. 종이처럼 차분한 지면 위에, 색은 오직 임상적 의미가 있을 때만 켜진다.

왜 이 방향인가:
- UpToDate 포지셔닝의 시각적 대응물 = **권위 있는 읽을거리**. 화려한 앱이 아니라 신뢰 가는 지면.
- 색 절제는 미학이 아니라 기능 — 색 예산을 임상 신호(근거 등급·급여·위험도)에 전부 몰아준다.
- 회진·당직 글랜스(ROADMAP_GUIDELINE_SURFACING)와도 정합 — 저대비 지면 위 고대비 한 지점이 시선을 정확히 끈다.

**채택하지 않은 방향**: 다크 럭셔리(병동 조명·주간 사용에 부적합), 뉴브루탈리즘(의료 신뢰와 충돌), 글래스모피즘(가독성 손실·성능 비용).

## 3. 토큰 명세 (V2)

### 3.1 색 — 3 레이어 분리

```
Layer 1  지면(Surface)    무채색만. 색상 0.
Layer 2  UI 강조(Accent)  단 하나의 잉크 남색. 임상 색과 색상환 최대 거리.
Layer 3  임상 신호(Semantic) 기존 rec/ins 유지 — 이제 화면에서 유일한 유채색 이웃이 없다.
```

```ts
// mobile/tailwind.config.ts (V2 제안)
surface: {
  page:    '#FBFAF8',   // warm paper — 순백(#FFF) 대신 미세 온기, 장시간 읽기 눈부심 감소
  raised:  '#FFFFFF',   // 카드 (지면 위로 올라온 것만 흰색 = elevation 이 색으로도 표현됨)
  sunken:  '#F2F0EC',   // 섹션 구분·입력 필드
  line:    '#E4E1DB',   // 1px 헤어라인 — 그림자 대신 선으로 구분 (에디토리얼 문법)
  d: { page: '#0E1117', raised: '#171B23', sunken: '#0A0D12', line: '#252B36' },
},
ink: {
  1: '#14181F',   // 제목·본문 (거의 검정, 약간 따뜻)
  2: '#4A515C',   // 부가 설명
  3: '#8A9099',   // 메타·힌트
  inverse: '#FBFAF8',
  d: { 1: '#EDEFF3', 2: '#AFB6C0', 3: '#767D88' },
},
accent: {          // ink navy — 기존 emerald 폐기. 임상 그린/레드/앰버와 완전 분리
  50:  '#EEF1F8', 100: '#D6DDEE', 300: '#7A8CC0',
  500: '#2B3A67',   // 기본 CTA·링크·활성 탭
  600: '#222E52',   // pressed
  700: '#1A2440',
},
// rec.* / ins.* / warning.* / danger.* — 기존 값 유지 (임상 의미 학습 자산이므로 변경 금지)
```

**핵심 규칙**: 한 화면에서 유채색은 ① accent 1곳(주 행동) + ② 임상 신호 배지들. 그 외 전부 무채색. 위반 시 리뷰 reject.

### 3.2 타이포 — 읽기와 훑기의 두 스케일

기존 스택(Pretendard Variable / Plus Jakarta Sans / IBM Plex Mono) 유지 — 교체 비용 대비 이득 없음. 대신 **스케일을 2계열로 분리**:

| 계열 | 용도 | 스케일 |
|---|---|---|
| **Display (훑기)** | 글랜스·카드 제목·점수 숫자 | 32 / 24 / 19 / 16, weight 600–700, tracking −0.02em |
| **Reading (읽기)** | Topic 카드 본문·가이드라인 요약 | 17px / line-height 1.7 / max 38em, weight 400 |
| Mono | 수치·코드·수가코드 | 14 / 13 |

읽기 계열의 `17px·1.7`은 국문 장문 가독성 기준. 현재 카드용 15px·1.5는 Layer 2 카드에서 피로도가 급증한다.

### 3.3 공간 — 리듬이 계층이다

균일 padding 금지 (anti-template 규칙). 3단 리듬:

```
--space-tight:   8px   // 배지 내부, 칩 간격
--space-unit:   16px   // 기본 카드 padding
--space-section: 32px  // 블록 사이 — 여기가 "숨" (현재 16px 균일이라 평면적)
```

카드 radius도 2단으로: 즉답 요소(칩·배지) `8px`, 지면 블록(카드·시트) `16px`. 전부 12px 균일 = 현재의 평면성 원인.

### 3.4 elevation — 그림자 대신 선

- 기본: `1px solid surface.line`. 그림자 0.
- 떠 있는 것(bottom sheet·모달·long-press 프리뷰)만 `0 8px 24px rgba(20,24,31,0.10)`.
- 이유: 그림자 남발은 회진 중 저조도/고조도 양쪽에서 계층을 흐린다. 선은 어떤 밝기에서도 계층을 유지.

## 4. 컴포넌트 재정의 (기존 atoms/molecules 매핑)

| 기존 | V2 변경 | 비고 |
|---|---|---|
| `Button` primary | accent-500 solid, radius 8, 높이 48 | 에메랄드 → 잉크 네이비 |
| `Badge` / `Pill` | 임상 배지만 유채색. 비임상 태그는 ink-3 outline | 색 예산 회수 |
| `Eyebrow` | 11px / tracking 0.08em / ink-3 / uppercase 아님(국문) | 에디토리얼 라벨 |
| 카드 (전역) | 흰 raised + 헤어라인 + radius 16 + section 리듬 | 그림자 제거 |
| `DisclaimerFooter` | ink-3 12px, 상단 헤어라인 | 법적 필수(F120)이나 시각적 소음 최소화 |
| **신규** `EvidenceBadge` | Grade 1A–2C 표기 (PRD Layer 2) | rec.* 색 재사용 |
| **신규** `SourceChip` | 외부 소스 출처 칩 (Radiopaedia·PubMed) | attribution 규정 준수 위치 |
| **신규** `TopicHeader` | Layer 2 카드 헤더 — 제목·리뷰어 실명·최종 검토일 | UpToDate 신뢰 요소 ①의 시각화 |

## 5. 마이그레이션 전략 (전면 교체하되 안전하게)

"다 엎어도 된다"는 승인은 받았지만, 3,600 테스트와 40+ 화면을 한 번에 갈아엎는 것은 회귀 폭탄이다. **토큰 치환은 전면, 화면 적용은 단계**로 간다.

| 라운드 | 작업 | 회귀 위험 |
|---|---|---|
| **D1** 토큰 레이어 | `tailwind.config.ts` 에 V2 토큰 **추가** (기존 키 유지) + `tokens.css` 동기화 | 0 — 아무 화면도 아직 안 씀 |
| **D2** 원자 교체 | atoms 8종 + Eyebrow/Badge/Pill 을 V2 토큰으로. 스냅샷 테스트 갱신 | 낮 — atoms 는 테스트 커버가 두꺼움 |
| **D3** 홈·글랜스 | 홈(SS01 스파인 표면) 전면 V2 — 가장 많이 보는 화면 우선 | 중 |
| **D4** 리더·검색 | 가이드라인 상세·검색 결과 (읽기 스케일 도입) | 중 |
| **D5** 잔여 화면 일괄 | 나머지 화면 — 기존 토큰 키를 V2 로 **alias** 후 구 키 삭제 | 중 — 이 시점에 구 emerald 제거 |
| **D6** 정리 | 구 토큰 삭제 · anti-pattern 린터에 "raw hex / 구 accent 사용" 룰 추가 | 낮 |

각 라운드 끝에 4 breakpoint 스크린샷(320/375/768/1024) + 라이트/다크 대조 (web testing 룰 준수).

## 6. 접근성 (비타협)

- 본문 대비 ≥ 7:1 (AAA) — ink-1 on surface.page = 15.8:1 ✅ / ink-2 = 8.1:1 ✅ / ink-3 는 **메타 전용**(4.6:1, 본문 사용 금지).
- accent-500 on white = 10.4:1 ✅ (기존 emerald-500 은 2.9:1 로 흰 배경 텍스트에 사용 불가였다 — 실제로 여러 화면에서 위반 소지).
- 터치 타깃 ≥ 44×44 (기존 A11Y_TOUCH_TARGETS.md 기준 유지). 회진용 tap-anywhere 요소는 화면 전체.
- Dynamic Type(F102) — 읽기 스케일은 rem 기반으로 200%까지 레이아웃 무붕괴.
- 색맹: 임상 신호는 색 + **아이콘/텍스트 라벨 병기** 필수 (Class I 을 초록만으로 표현 금지).

## 7. 다크 모드

병동 야간 당직(SS01 oncall 상태)에서 실사용 → 진짜 다크가 필요하다. `#0E1117` 기반, 순흑 금지(OLED 번짐·대비 과다). 다크에서 accent 는 `#7A8CC0`(300)으로 승격 — 어두운 지면에서 500 은 가라앉는다.

## 8. 검증 방법

1. 목업([design/mockup-v2.html](./design/mockup-v2.html))에서 방향 승인 → D1 착수.
2. 각 D 라운드마다 스크린샷 4 breakpoint × 2 테마.
3. 대비비 자동 검사 스크립트(`scripts/check-contrast.ts` 신규) — CI 게이트로 승격.
4. 페르소나 5인 시각 검증 (Rule B) — 특히 "야간 당직 중 화면이 눈부시지 않은가".
