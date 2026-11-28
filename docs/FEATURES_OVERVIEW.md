# GuideOne 전체 기능 총람 (Features Overview)

> v1 · 2026-08-02 · 기준: features.json 92 엔트리 (82 passing) + 라우트 구조 + HANDOFF R289 시점.
> 목적: 어떤 세션/팀원이든 이 한 장으로 "지금 앱에 무엇이 있는가"를 파악.
> 갱신 규칙: 신규 feature ship 시 해당 도메인 섹션에 1줄 추가 (features.json 과 동일 commit).

---

## 한눈에 보기

| 지표 | 값 |
|---|---|
| features.json 등록 기능 | 92개 (passing 82 / fail 10) |
| 앱 라우트 스크린 | 40+ (탭 14 + 스택 다수) |
| 테스트 | ~3,600 (mobile ~3,465 + backend 139) |
| TypeScript strict | 0 errors |
| i18n | 1,259 keys (KO/EN), 커버리지 갭 0 |
| 저장 원칙 | **라이선스 3티어** — Tier 1(공공누리·CC)만 본문 저장·표시, Tier 2/3은 메타 + deep link ([정책](./GUIDELINE_LICENSE_TIERS.md)) |

**fail 10개의 성격**: 대부분 Phase 1 외부 의존 (SSO F001–F003, 카카오 봇 F070/F071, 푸시 F080, nightly sync F061) + 실험 단계 (MT01 내 관, CT02 팁 UGC, RG01 ReasoningGate). 코드 결함이 아니라 인프라/계정 대기.

---

## 1. 인증 · 프로필 (auth 6 + HM01)

| ID | 기능 | 상태 |
|---|---|---|
| F001–F003 | 이메일 가입 · 카카오 SSO · Apple SSO | fail (Phase 1, Supabase/계정 대기) |
| F004 | 온보딩 의료 면책 + 3종 동의 (면책·Privacy·Terms) | PASS |
| F005 | Profile segment 변경 (학생/인턴/전공의/펠로우/교수/연구자) | PASS |
| HM01 | 면허 검증 3-tier (visitor / student / physician) — LicenseBadge | PASS |

segment 는 앱 전역의 개인화 축: 홈 위젯 구성(R217 모드 기반), 역할 추천 도구(RT01), 검색 role-aware 랭킹(R219–220)이 모두 이 값에서 파생.

## 2. 검색 (search 6 + VS01)

- **F010/F011** 한국어·영어 통합 검색 — 가이드라인·계산기·보험 카드 단일 검색창.
- **F012/F013** 필터 (학회·연도·doc_type) + 최근 검색 히스토리.
- **F210** citation-pinned 한국어 검색 — 결과는 항상 학회 사이트 deep link 로 연결 (저작권 회피 핵심).
- **VS01** 음성 검색 — 마이크 버튼 (핸즈프리 진입점, ROADMAP_GUIDELINE_SURFACING.md 참조).
- 의학 동의어 76 그룹 (R128) · backend role-aware 랭킹 `role_ranking.py` (segment optional, 미전달 시 바이트동일).

## 3. 가이드라인 리더 · 카드 (card 4 + DR10 + GA01)

- **F020** 카드 상세 (진단·치료·약·주의사항·면책) / **F021** 한·영 토글.
- **F022/F023** 카드 내 약명→보험 카드, 점수명→계산기 크로스링크.
- **리더 UX** (docs/DESIGN_READER.md): 추출본↔원본 view-mode 토글 · 본문 내 검색 (InGuidelineSearch) · noisy-body quality gate · §-단위 section anchor (SECTION_ANCHOR_AUDIT.md).
- **CardLongPressPreview** (R129) — 목록에서 long-press → bottom-sheet 미리보기, 내비게이션 없이 훑기.
- **DR10** 가이드라인 버전 간 변경 비교 (7 diffs, 메타+deep link 만).
- **GA01** 분과별 가이드라인 업데이트 추적 + 오프날 리뷰 넛지 (R283 OffReviewNudge).
- **3-level fallback**: network → SQLite cache → bundled JSON 665 entries (F240, 전 라이브러리 < 1MB).

## 4. 계산기 · 점수 (score 3 + C2 + UC01 + ES01)

- **F030/F031** 점수 계산기 30개 + 해석. **F250** `recommendationKo: never` 컴파일 enforce — 점수만 출력, 액션 권고 0 (SaMD 회피, ban-word 테스트 141개).
- **C2** 약물 용량 계산기 — 신/간 조정 + KFDA + DUR + HIRA 연동.
- **UC01** 임상 단위 변환기 (SI↔관용, 15 항목 + vitals).
- **ES01** EBM 통계 계산기 — 2×2 진단검사 (Sn/Sp/PPV/NPV/LR±) + 치료효과 (ARR/RRR/RR/NNT).
- CalcCompactRunner (R274) — 계산기 인라인 실행 컴팩트 UI.

## 5. 보험 · 수가 (insurance 3 + DR07)

- **F040/F041** 약·검사/시술 보험 카드 (급여 기준 메타).
- **F042** 갱신 경고 배지 (90일 경고 / 180일 빨강).
- **DR07** HIRA 수가코드 검색 (50 codes, 7 categories).

## 6. 북마크 · 오프라인 (bookmark 3 + offline 2 + F240)

- **F050/F051** 즐겨찾기 + 메모, Bookmarks 탭.
- **F340** 외래 5분 quick-card — 1탭으로 자주 쓰는 20개.
- **F060** 오프라인 진입 시 캐시 카드 열람 ("캐시" copy 통일, R128). **F061** nightly 동기화 (fail, backend 대기).

## 7. 학습 · 교육 (learn 4 + education 3 + student 3)

- **EDU01** FSRS 간격반복 카드 (가이드라인 §-단위) / **EDU02** 계산기 결과 → SR 카드 자동 생성 (경쟁사 없는 UNIQUE).
- **F090** 학생 segment 학습 카드 자동 생성 / **F091** Anki .apkg export.
- **RQ01** 복습 큐 — 로그북에서 3일+ 안 본 도구를 FSRS 큐로 1탭 투입.
- **MN01** 의학 니모닉 48개 (감별 16·해부 12·병력 10·병태생리 10).
- **MS01** 신체 진찰 가이드 (8 systems) / **MS02** 의무기록 작성 (SOAP/H&P 등 5 템플릿 + 약어 40) / **MS03** OSCE/CPX (12 stations).
- **RG01** ReasoningGate (P2, fail) — "정답을 미루는 도구" 방향성 실험.

## 8. 당직 · 근무 스파인 (duty 11 + paging 2) — 최대 클러스터

- **SS01 근무 스파인** (R275–290) — "내 근무가 곧 홈" wedge. 근무 상태(근무·당직·오프)를 resolver (manual > roster > nightshift > time 우선순위)로 판정 →
  ShiftStateGlance 배너 + 상태별 도구 레일 (ShiftToolsRail: 당직→콜·약물·인계·집중리더 / 근무→회진·인계·체크·약물 / 오프→복습·니모닉·EBM·D-day) +
  다음 당직 D-n 글랜스 + roster 자동감지 (ddayEvents '당직' + oncall 당직표 내 이름 매칭 rosterBridge) + 당직 예보 (D-1 pre-stage) + 당직 항적 (D+1 closure) + 콜드스타트 코칭.
- **DR01** 당직 모드 (응급 프로토콜 + 약물 + 에스컬레이션 트리거) / **NS01** 첫 당직 서바이벌 키트.
- **DR02** 로테이션 퀵스타트 / **DR03** 경험적 항생제 가이드 / **DR06** 약물 상호작용 퀵체크 (33약물×45).
- **DR11** 당직 콜 지진계 — 콜 1탭 기록 → 24h 히트맵.
- **PG01** 페이징 urgency 4-tier + 1탭 acknowledge / **PG02** 당직표 라우팅 + '오늘 당직' 위젯 (Excel/카톡 당직표 대체).
- **DD01** 수련 D-day 카운터 (전문의시험·초록마감·당직·휴가, KST whole-day).

## 9. 회진 · 인계 · 체크리스트 (rounds + handoff 2 + checklist 3)

- **Rounds 모드** (`app/rounds/`): start → patient (alias-only, PHI 0) → end 플로우 + 회진 타이머 + RoundsCheckList + 차트 스캔 (R215, emr-vision 재사용, alias 강제).
- **DR08** 교수 라운드 프렙 — 체크리스트 + 교수 빈출 질문 12 템플릿.
- **DR04** 인수인계 — SBAR / I-PASS / 외과 수술 후 3 템플릿. **F230** 재진 follow-up 체크리스트.
- **CL02** 집중 리더 — 체크리스트를 한 단계씩 거대표시 + tap-anywhere (장갑 손) / **CC01** 내 체크리스트 빌더.
- **HO01** 진료의뢰서 PDF Wizard (별지 제4호) / **HO04** 받은 의뢰서 inbox + 증상→가이드라인 매칭.
- **F500** 퇴원 요약 조직화.
- 시니어 회진 블록 3종 (R217): consult-queue / oversight / teaching-prep.

## 10. 참고 레퍼런스 (reference 8)

- **LB01** 검사 수치 해석 (30 검사, 정상범위 + 연관 소견) / **AB01** 의학 약어 사전 (오프라인).
- **LB02** 자동 수련 로그북 — 도구 열람에 passive piggyback, '내 활동' 집계.
- **CD01** 캐디 카드 — 보고 있는 진단에서 자주 여는 도구 1–2개 무설정 사전개봉 (내비게이션만, 권고 X).
- **RT01** 역할 추천 도구 홈 레일 / **DR05** 환자 설명 카드 (쉬운 한국어, 4 카테고리 25 cards).

## 11. 커뮤니티 · 팁 · 논문 · 발표

- **CT01** 분과별 임상 팁 열람 / **CT02** 팁 UGC (fail, 인증 대기). 커뮤니티 브리지 (R216): 과/직업 필터 + 댓글 PHI 가드.
- **PP01** 분과별 논문 추천 피드 / research 탭.
- **CP01** 케이스 발표 템플릿 / **CP02** 저널클럽 Critical Appraisal 체크리스트.
- **RS01** 1탭 공유 (딥링크·클립보드·QR) + ShareSheet.

## 12. 참여 · 리텐션 (engagement 3)

- **EN01** SR Streak + Freeze tokens + Duolingo-style 위젯.
- **EN02** Daily 5-min 가이드라인 큐레이션 (decision fatigue 제거).
- **MT01** 내 관 (fail, 실험) — 반복 동선 개인화.
- HomeWidgetRenderer (R218) — segment 별 홈 레이아웃 실차별화 (ResearchSummary/TeachingCases/StudyProgress 등).

## 13. 병원 · 멀티테넌트 (hospital 3)

- **HM02** 병원별 config 변수 (stemi_target_min, sepsis_bundle_h 등).
- **HM03** 과 모드 프리셋 9종 (ER/IM/Sx/Peds/Anesth/Psych/FM/Intern/Student).
- **HM04** Multi-tenant Postgres + RLS (hospital_id isolation).

## 14. 알림 · 봇 (alerts 2 + bot 2) — Phase 1 대기

- **F080** 개정 푸시/이메일, **F070/F071** 카카오 채널 봇 검색·broadcast — 전부 fail (외부 인프라 대기).

## 15. 설정 · 프라이버시 · 컴플라이언스

- **F100–F102** 언어 토글 · 다크/라이트 · Dynamic Type.
- **F110/F111** PIPA 데이터 export + 계정 탈퇴. 앱 잠금 (`lock.tsx`) · 보안 설정.
- **F120** 전 임상 화면 DisclaimerFooter 강제 / **F121** Privacy·Terms 접근.
- **F350** build-time linter 4종 (액션 동사 / 면책 / 인용 / 인용 길이) — CI 게이트.
- **DS02** 디자인 시스템 atom 8종 + molecules/organisms (Eyebrow, PillTabBar, TierLegendStrip 등). ErrorBoundary + persist migration (E2, PR #149).

---

## 안전 가드 3축 (모든 기능에 횡단 적용)

| 축 | 메커니즘 |
|---|---|
| 저작권 | **라이선스 3티어 정책** — Tier 1(공공누리/CC/미국 연방저작물)만 본문 저장·인앱 표시, Tier 2(협상 대상)·Tier 3(링크 전용)은 메타 + deep link. 앱 게이트 = `canDisplayFullText()` (PUBLIC_NURI·CC_BY 만 통과). F350 인용 린터 |
| SaMD (의료기기) | F250 `recommendationKo: never` 컴파일 거부 · 액션 동사 ban-word 141 tests · 계산기 = 점수만 · 캐디/도구 레일 = 내비게이션만 |
| PHI/PIPA | 환자 alias-only (aliasGuard) · 커뮤니티 댓글 PHI 가드 · 차트 스캔도 alias 강제 · 로그북/콜 기록 PHI 0 |

---

## 관련 문서

- 병동/회진 컨텍스트에서의 가이드라인 노출 개선 계획 → [ROADMAP_GUIDELINE_SURFACING.md](./ROADMAP_GUIDELINE_SURFACING.md)
- 기계용 SoT → [features.json](../features.json) · 최신 세션 인계 → [HANDOFF.md](./HANDOFF.md)
