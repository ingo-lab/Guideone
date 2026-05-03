# Information Architecture Proposal v2

> **상태**: v0 proposal · **작성일**: 2026-05-02 · **작성자**: product-manager.
> **연계**: `COMPETITIVE_ANALYSIS.md`, `ROADMAP_ADDUP.md`, `DESIGN.md`.
> **결정 권한**: Darren + ui-ux-designer + 시험 후 인터뷰 30명 검증.

---

## 0. 현재 IA (v1)

**6 bottom tab**: 홈 / 가이드라인 / 메모 / 커뮤니티 / 발견 / 내 정보.

**문제 가설**:
1. 5-tab 권장치 (Healthcare UX 2026 best practice — 5개 초과 시 인지 부담↑).
2. **검색이 홈 일부일 뿐, primary action 이 아님** — UpToDate/DynaMed 대비 약함.
3. 메모 + 커뮤니티 = 두 탭이지만 P0 (학생/인턴) 사용률 가설상 낮음 → 자리 낭비 risk.
4. 발견 vs 가이드라인 경계 모호 (계산기는 어디? 약은? 보험은?).

---

## 1. 평가 기준

- **JTBD-1 30초 안에 답** — 검색 latency 가 가장 중요. 검색 항상 thumb reach.
- **Segment view** — 학생 vs 전공의 vs 전문의 entry point 다름.
- **5-tab 이하** — 인지 부담.
- **확장성** — 보험·DUR·AI·커뮤니티 잘 흡수.

---

## 2. 대안 A — Search-First (UpToDate 패턴)

```
[Top: persistent search bar with mic + AI badge]
[Body: contextual content based on tab]

Bottom tabs (4):
  검색 (Search) — default, 검색 + recent + AI 답변
  도구 (Tools) — 가이드라인 / 계산기 / 약 / 보험 unified browse
  학습 (Learn) — 메모 + Daily 카드 + Anki + 학습 카드
  내 정보 (Me) — 인증 + 설정 + 커뮤니티 entry
```

**Pros**:
- JTBD-1 (30초 답) 에 가장 fit. 검색 = 첫 화면.
- UpToDate / DynaMed / Epocrates 모두 search-first → 의사 mental model 일치.
- 4-tab → 인지 부담 ↓.
- AI Q&A (F-AU-02) 가 자연스럽게 검색 결과 상단에 들어감.

**Cons**:
- 학생 segment 는 browse-first 선호 가능 (무엇을 검색할지 모름) — onboarding 으로 보완.
- 커뮤니티가 sub-tab 으로 강등 → MediGate 같은 community-first app 과 차별 약화.
- Daily 카드, What's New 같은 push-based 콘텐츠가 검색 첫 화면에 어색 → 검색창 아래 carousel 로 해결.

---

## 3. 대안 B — Left-Rail / Drawer (AMBOSS 패턴, 모바일 = drawer)

```
[Top bar: hamburger + search + 알림]
[Body: full-screen content]

Drawer items:
  ★ 즐겨찾기
  📚 가이드라인 (specialty 별 tree)
  🧮 계산기
  💊 약물
  🏥 보험·DUR
  🔬 알고리즘
  🎓 학습 (메모 + Anki)
  💬 커뮤니티
  ⚙️ 설정

Bottom tabs (3): 검색 / 즐겨찾기 / 내 정보
```

**Pros**:
- Specialty / 약 / 보험 등 평면화된 deep tree 를 한 drawer 로 정리.
- 검색·즐겨찾기·내 정보 만 thumb reach (3-tab 단순).
- AMBOSS · DynaMed 데스크톱 패턴과 일관 (cross-platform).
- 콘텐츠 카테고리 추가 (예: 면허 시험, 윤리, 영상 학습) 가 drawer 에 그냥 추가.

**Cons**:
- Drawer 는 모바일 native pattern 약함 (iOS HIG 비추, Material 도 점차 deprecate).
- "찾으려면 hamburger 열어야" — 1tap 추가 = 30초 JTBD 위반.
- 학생 onboarding 시 "탭 6개 살아있는 IA" 보다 학습 곡선 가파름.

---

## 4. 대안 C — Segment-Adaptive 4-tab (GuideOne 차별화 패턴)

```
온보딩에서 segment 선택 (학생 / 전공의 / 전문의·연구자)
→ 탭 구성 + 첫 화면 콘텐츠가 segment 별 다름.

공통 4 tabs:
  홈 (Home)        — Segment-specific landing
  찾기 (Find)      — 검색 + 가이드라인 + 계산기 + 약 + 보험 unified
  학습/도구 (Learn or Work) — segment 별 라벨 swap
  내 정보 (Me)     — 인증 + 커뮤니티 + 설정

학생 segment:
  홈 = 오늘의 카드 + Daily 가이드라인 + Anki streak
  학습 = Anki + 메모 + 30초 카드 feed (F-AU-13)

전공의 segment:
  홈 = 본인 specialty quick grid + 보험 빠른 확인 + What's New
  Work = 회진 모드 + AI scribe + 메모

전문의·연구자:
  홈 = What's New (개정 feed) + PubMed 추천 + 즐겨찾기
  Work = 메모 + 커뮤니티 + 데이터 export
```

**Pros**:
- **GuideOne 의 segment-aware** 차별화를 IA 에 새김 (PRD 의 P1/P2/P3 view 가설을 UI 가 반영).
- 4-tab 인지 부담 ↓.
- 한 앱 안에서 학생 → 전공의 → 전문의 lifecycle 자연스럽게 진화.
- 검색은 Find 탭의 top bar 에 항상 — 30초 JTBD 충족.

**Cons**:
- 구현 복잡도 ↑ (segment 별 home composer + 라벨 swap + 분석).
- Segment 잘못 선택 시 entire UX 가 wrong fit — "segment 변경" entry 잘 보여야 함.
- A/B test 없이 결정하기 어려움 — 인터뷰 필수.

---

## 5. 비교 매트릭스

| 기준 | 현재 (6-tab) | A. Search-First | B. Drawer | C. Segment-Adaptive |
|---|---|---|---|---|
| JTBD-1 (30초) | ★★ | ★★★ | ★ | ★★★ |
| 학생 fit | ★★ | ★★ | ★★ | ★★★ |
| 전공의 fit | ★★ | ★★★ | ★★ | ★★★ |
| 전문의 fit | ★★ | ★★★ | ★★★ | ★★★ |
| 인지 부담 | ★ (6 too many) | ★★★ | ★★★ | ★★★ |
| 확장성 | ★★ | ★★ | ★★★ | ★★ |
| 구현 비용 | (현재) | M | M | L |
| 글로벌 표준 부합 | ★★ | ★★★ | ★★ | ★ (unique) |
| GuideOne 차별화 | ★ | ★ | ★ | ★★★ |

---

## 6. 권고 — 단계적 진화

**v1.0 (M1-M3, 시험 직후)** → **대안 A (Search-First 4-tab)** 채택.
- 이유: 가장 빠른 ship, 글로벌 mental model 부합, 4-tab 단순.
- 검색 + Daily 카드 + AI Q&A 한 화면에 — 30초 JTBD 즉시 충족.
- 구현: 메모/커뮤니티/발견을 도구·학습·내 정보 로 흡수 (콘텐츠는 살아 있음, IA 만 정리).

**v1.5 (M4-M6, 전공의 segment 베타 후)** → **대안 C (Segment-Adaptive)** 점진 도입.
- 홈 탭만 segment-aware 로 시작.
- 다른 3 tab (찾기·학습·내 정보) 는 공통 유지.
- 인터뷰로 "segment 별 home 다르게 보고 싶은가" 검증.

**v2.0 (M7+)** → 데이터로 결정. Drawer 는 데스크톱·태블릿에만 (모바일 X).

---

## 7. 권고 IA — v1.0 최종

```
┌──────────────────────────────────────┐
│ [🔍 가이드라인·약·보험 검색]   🎤 🔔 │  ← persistent top bar
├──────────────────────────────────────┤
│  AI 답변 (검색 시)                    │
│  ─────                                │
│  오늘의 가이드라인 1개  (Daily)       │
│  What's New (개정 feed)               │
│  Specialty quick grid (즐겨찾기)      │
│  최근 본 카드                         │
└──────────────────────────────────────┘
[ 검색 ] [ 도구 ] [ 학습 ] [ 내 정보 ]
```

- **검색**: 위 wireframe (홈 = 검색 default).
- **도구**: 가이드라인 / 계산기 / 약 / 보험·DUR / 알고리즘 (top filter chips).
- **학습**: 메모 / Daily 누적 / Anki / 30초 카드 feed (P2).
- **내 정보**: 프로필 / 인증 / 커뮤니티 entry / 알림 / 면책 / 설정.

---

## 8. Open question (인터뷰로 검증)

- OQ-IA-1: 학생은 정말 검색-first 가 fit 인가, browse-first 가 fit 인가? (가설: 학생 = browse, 전공의 = search.)
- OQ-IA-2: 커뮤니티를 별도 탭으로 두지 않고 "내 정보 → 커뮤니티" sub-entry 로 넣어도 retention 떨어지지 않는가?
- OQ-IA-3: 4-tab 에서 "도구"·"학습" 라벨이 한국 의사·학생에게 직관적인가? (대안: "참고"·"공부".)
- OQ-IA-4: Segment 변경 entry 를 어디에 둘 때 가장 misuse 적은가?

답은 시험 후 30명 인터뷰 + 1차 베타 click-stream.
