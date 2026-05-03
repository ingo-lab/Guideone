# Quick Wins — 10 features ≤ 1 day each

> **상태**: 시험 직후 즉시 착수 후보 · **작성일**: 2026-05-02 · **작성자**: product-manager.
> **연계**: `ROADMAP_ADDUP.md` (큰 그림), `COMPETITIVE_ANALYSIS.md` (출처).
> **원칙**: feature 1개당 ≤ 8h. 면책 (F120/F121), test, acceptance 절대 약화 X.

---

| # | Feature | One-line | ROI estimate | Ref app |
|---|---|---|---|---|
| QW-01 | Search bar 옆 mic icon (UI only) | 음성 검색 진입점만 노출, 실제 동작은 P1. "곧 출시" 토스트. | UX 신뢰 ↑, 사용자 기대 setting. **저** but signal **고**. | UpToDate |
| QW-02 | Evidence Level color badge | 카드의 evidence A/B/C 옆 빨강/노랑/초록 dot. CSS 1줄. | 30초 의사결정 즉시 ↑. P0/P1 segment 모두 reach. | DynaMed |
| QW-03 | Specialty quick filter chip on home | 홈 상단 "내과·소아과·외과·..." chip row, tap → 가이드라인 list filter. | 학생 onboarding 후 즉시 가치 체감. 8h. | Calculate by QxMD |
| QW-04 | Daily push 1개 ON/OFF toggle | 내 정보 → 알림 → "오늘의 가이드라인 받기" toggle. 백엔드 cron 은 P0 별도. | Retention hook 의 첫 단추. UI only 4h. | AMBOSS, Read by QxMD |
| QW-05 | "What's New" 임시 페이지 (curated) | content-curator 가 매주 수동 update 하는 정적 list. 자동화 P0. | 전문의 segment 첫 hook 즉시. 큐레이션 1주 1회 30분. | UpToDate What's New |
| QW-06 | 야간 모드 toggle (다크 + larger tap) | 시스템 dark mode 외에 "회진 모드" 별도 toggle — 글자 +2, tap 영역 +20%. | 인턴/전공의 segment 신뢰 즉시. 6h. | Epic Haiku |
| QW-07 | Brand ↔ Generic toggle (UI only, hard-coded 약 10개) | 약 detail 위 toggle. 데이터는 stemi-card 등 high-traffic 약 10개 hard-code. 전체 KPIC sync 는 P1. | "한국 reality 반영" signal. 4h. | Epocrates, KPIC |
| QW-08 | 즐겨찾기 (★) — local only | 카드/계산기에 별표, 홈에 "내 즐겨찾기" carousel. AsyncStorage 기반. 동기화 P1. | 모든 segment retention. 8h. | UpToDate, AMBOSS |
| QW-09 | 검색 placeholder rotation | 검색창 placeholder 가 5초마다 회전: "STEMI", "metoprolol", "CHA2DS2-VASc", "도네페질 급여". | 학생이 "뭐 검색할지 모름" 문제 즉시 해결. 2h. | 닥터나우 |
| QW-10 | 면책 footer 항상 보이게 | 모든 카드/계산기 하단 fixed strip "draft, 임상 판단 대체 X". 이미 정책상 필요. | 법적 안전성 ↑, F120/F121 강화. 4h. | (정책 — Anti-pattern 회피) |

---

## 우선 순위 (시험 첫 주 일정 가정)

**Day 1**: QW-02, QW-09, QW-10 (모두 CSS/카피 — 즉시).
**Day 2**: QW-03, QW-06.
**Day 3**: QW-08 (AsyncStorage).
**Day 4**: QW-01, QW-04, QW-07.
**Day 5**: QW-05 (curation 콘텐츠 작업).

10개 모두 1주 안에 ship. P0 정식 시작 전 "체감 폭" 큰 release 1개.

---

## Acceptance (간단)

각 quick win 은 features.json 에 `F-QW-NN` ID 로 등록 — passing 기준은:
- 시각적으로 보임 (스크린샷 attach).
- 면책 안 깨짐 (F120, F121 모니터 통과).
- code-reviewer + qa-verifier 사인오프.

**금지**: 어떤 quick win 도 "가이드라인 본문 저장" / "환자 진단 액션 단어" / "PHI 요청" 을 introduce 하면 안 됨. CLAUDE.md §작업 원칙 1, 4, 6 재확인.
