# GuideOne Roadmap (post-pivot)

> **작성일**: 2026-05-01
> **계기**: 사용자 결정 — 본 앱은 외부 유포 X (개인/소규모 의국 사용). 따라서 저작권/SaMD 강제 가드는 완화 가능. 이 문서는 그 새로운 제약 모델 위에서 v1.0 → v2.0 까지의 설계와 워크플로우를 정리한다.
> **소유**: Darren (사용자) + orchestrator agent

---

## 0. 제약 모델의 변경 (most important)

| 항목 | 이전 (외부 유포 가정) | 이후 (개인 사용) |
|---|---|---|
| 가이드라인 본문 | spec §1.1 link-only — DB·코드·시드 저장 X | **inline 표시 가능**. 라이선스 token 만 metadata 로 추적 |
| 권고 단어 ("권고/시행/처방") | 컴파일 거부 (`recommendationKo: never`) | **표시 가능**. 단 "교육·참고용" footer 는 유지 |
| 의료기기 회피 (SaMD) | 자연어 케이스 입력 X / 키워드 매칭만 | **자연어 입력 + LLM 답변 가능** (개인 사용 한정) |
| 환자 PHI | 자동 마스킹 + 안내 | **여전히 PHI 입력 비권장**. 마스킹 유지. |
| 면책 footer (F120) | sticky bottom 모든 화면 | **유지**. 의료 정보 앱의 기본 자세 |
| 학회 공식 페이지 link | 우선 진입점 | **fallback** 으로 격하. 본문이 우선. |

### 무엇이 풀리는가
- **inline 본문**: 가이드라인 풀 텍스트, 권고 등급, 약물 용량, 알고리즘 다이어그램 모두 카드에 직접 박을 수 있음.
- **실제 권고 표현**: "Aspirin 162-325 mg 권고", "PCI 90분 이내 시행", "처방 고려" 등 임상 표현 그대로.
- **자연어 case input**: 홈 검색바를 정말 "61세 여자, 30분 흉통, EKG ST 상승" 같은 자유 텍스트 입력으로 받고 LLM 이 가이드라인 + 점수 + 약물을 통합 답변.
- **AI 보조 카드 생성**: Claude/Anthropic SDK 로 가이드라인 PDF → 구조화 카드 자동 변환. content-curator 의 reviewer 사인오프만 거치면 됨.

### 무엇은 유지하는가 (개인 사용이지만 의료 안전상)
- 면책 footer / 검수일 표시 / publisher attribution
- 환자 PHI 자동 마스킹 (UI 단계) — 캡처/공유 가능성 대비
- 가이드라인 출처/연도/검수일 명시 (오래된 정보 사용 방지)
- 동의 onboarding (의료 정보 사용 자세에 대한 자가 환기)

---

## 1. 현재 상태 (Round 17 시점)

코드 / 데이터 / 검증 현황은 `claude-progress.txt` 참고.

핵심 한 줄: **앱 골격 + 메타데이터 카탈로그 + 보조 도구 (계산기/점수/flashcards/알림) 는 모두 작동. 진짜 임상 가치를 만드는 본문/카드 콘텐츠가 비어 있다.**

---

## 2. 비교 앱 조사 (목적: 우리가 무엇을 해야 하는가)

> 사용자가 "각종 앱들 구성과 함께 필요한 기능들 편할 것 같은 기능들" 을 조사하라고 했음. 한국·해외 임상 도구 카테고리별 정리 + GuideOne 적용점.

### A. 해외 — 임상 결정 지원 (Clinical Decision Support)

| 앱 | 핵심 기능 | GuideOne 에 적용할 것 | 안 할 것 |
|---|---|---|---|
| **UpToDate** | 토픽별 longform 본문 + 권고 등급 + 그래프 + drug interactions | 본문 inline + 권고 등급 + 출처 reference 의 깔끔한 시각화 | 영어/유료/한국 보험 무관 |
| **DynaMed** | EBM 등급 + 자동 업데이트 알림 | **개정 알림 ✅ Round 17 이미 구현**. 이후 push wiring | 구독 모델 |
| **Epocrates** | 약물 검색 + interaction checker + ICD-10 lookup | **Drug interaction checker** (추가 권장), ICD-10 빠른 lookup | 광고 |
| **Medscape** | News + drug + procedure videos | 동영상 임베드 (학회 공식 channel 만) | 광고 / news clutter |
| **MDCalc** | 점수/계산기 큐레이션 — 우리 `/scores`, `/calc` 가 정확히 이 영역 | UI 패턴 (input fields + 즉시 결과 + interpretation) | 영어 |
| **VisualDx** | 사진 → 감별진단 | (장기) 사진 업로드 → AI 분류 — Phase 3+ | 영상 분석 모델 학습 부담 |

### B. 해외 — AI / Chat 기반 의료 어시스턴트

| 앱 | 핵심 기능 | GuideOne 적용 |
|---|---|---|
| **OpenEvidence** | RAG 검색 답변 + 인용 표시 | **자연어 case input → 가이드라인 RAG 답변** — 저작권 풀렸으니 가능. v1.5 핵심 기능 후보 |
| **Glass Health** | 자연어 케이스 → DDx/Plan + 학습 모드 | DDx generation 은 SaMD 위험 — 개인용에선 OK 해도 신중 |
| **Doximity GPT** | 공문/노트 작성 보조 | (장기) clinical note 작성 보조 — Phase 3 |

### C. 한국 — 의료 도구

| 앱 | 핵심 기능 | GuideOne 적용 |
|---|---|---|
| **HIRA 검색** | 보험 등재 / 자기부담률 / 심사기준 | **보험 카탈로그 확장** — 현재 5장만. EDI/KDC 50장 + 자기부담률 자동 계산 |
| **약학정보원** | 약품 식별 + 복약지도 | 약물 검색 + 식별 (장기) |
| **메디게이트** | 의사 커뮤니티 + 의학 뉴스 | (보류) 커뮤니티는 우리 영역 X |
| **닥터스다이어리** | 환자 일지 / 처방 메모 | (보류) PHI 영역 |
| **메디포뉴스 / 청년의사** | 의학 뉴스 | 가이드라인 개정 알림과 통합 가능 |

### D. 학습 도구

| 앱 | 핵심 기능 | GuideOne 적용 |
|---|---|---|
| **Anki** | Spaced repetition flashcard + import/export | **Anki TSV export** (`/learn` 다음 라운드), SRS 알고리즘 |
| **Osmosis / Sketchy** | 시각화 학습 | 카드 일러스트 (장기) |
| **AMBOSS** | 통합 임상 + 학습 | 학생 segment 의 Learn 탭이 이쪽 방향 — 시험 대비 |
| **KMLE 모의고사 앱** | 한국 의사 국시 | KMLE 출제빈도 메타 (Phase 1) |

### E. 우리만 할 수 있는 / 한국 특화

- **한국 임상 + 보험 + 학회** 셋의 통합 — UpToDate 가 못하는 영역
- 윗년차 노하우 layer (Phase 3) — 특정 의국의 unwritten rules 디지털화
- 한국 의학 동의어 사전 (MI = 심근경색 = STEMI 일부 etc)
- KMLE / 전문의 시험 대비 + 임상 도구 통합

---

## 3. 기능 매트릭스 (현재 / 다음 / 장기)

### 현재 (Phase 0 — 완료)
- [x] 5탭 IA + 발견 탭 (6탭) + 학생 학습 탭
- [x] 271 가이드라인 메타 + region/specialty 필터 + detail
- [x] 카드 5장 + 즐겨찾기 + 카드 detail
- [x] 보험 5장 + nested-stack
- [x] 13 임상 계산기 + 3 점수
- [x] 통합 검색 + 동의어 expand + 최근 검색
- [x] 10장 flashcard 학습 모드 (학생 segment)
- [x] 가이드라인 reader (Tier 1 body / Tier 2/3 iframe / fallback)
- [x] 개정 알림 feed + 홈 bell badge + 가이드라인 detail 토글
- [x] Onboarding 3-step (disclaimer / segment / welcome)
- [x] Profile + segment 변경 + 데이터 export
- [x] 면책/Privacy/Terms 화면 + sticky footer

### 다음 (Phase 1 — v1.0 베타, 시험 후 ~6주)

#### 콘텐츠
- [ ] **가이드라인 본문 ingest** — 저작권 제약 완화 활용. KAMS/KMA/국립암센터 우선 10개. 자동 PDF 파서 (Claude Vision 또는 Unstructured.io) + content-curator review.
- [ ] **카드 50장으로 확장** — 분과별 5-10장. 감염/내분비/호흡기/소화기/응급.
- [ ] **보험 카드 50장** — HIRA 인정기준 포함, 자기부담률 자동 계산.
- [ ] **점수 5개 추가** — CHA2DS2-VASc, HAS-BLED, GRACE, TIMI, ABCD2.
- [ ] **계산기 5개 추가** — Maintenance fluid, opioid equiv, alvarado, NIHSS, MMSE.

#### 핵심 기능
- [ ] **자연어 case input** — 홈 검색바 LLM 호출 → 가이드라인 + 점수 + 약물 통합 답변. Anthropic Claude Sonnet 4.6 + RAG.
- [ ] **약물 interaction checker** — Epocrates 패턴.
- [ ] **ICD-10 빠른 lookup** — 검색에 통합.
- [ ] **Anki TSV export** — `/learn` 결과 화면 download.
- [ ] **Spaced Repetition (SM-2)** — flashcard 자가평가에 SR 알고리즘.

#### 인프라
- [ ] **Supabase 연결** — 사용자 / 북마크 / 알림 구독 / 활동 로그 sync. row-level security.
- [ ] **Push 알림 wiring** — Expo notifications. 학회 RSS / changelog 수집 파이프라인.
- [ ] **Backend 시드 확장** — 모든 콘텐츠 DB 화. PostgreSQL + pgvector.
- [ ] **카카오 SSO + Apple SSO** — 현재 mock auth 만.

#### UX 정리
- [ ] UQ-4 보험 탭 내 검색
- [ ] UQ-6 fg-tertiary 대비비 AA 통과 (접근성)
- [ ] PHI 자동 마스킹 동작 (`auto-redact` lib)

### 장기 (Phase 2-3 — v1.5 / v2.0)

- [ ] **윗년차 노하우 layer** — 카드 본문 옆 "우리 의국은" 코멘트. 인증 의사만 작성, 익명 표시.
- [ ] **Glass Health 류 DDx generation** — case → 감별진단 list + 검사 순서. (의료 안전 가드 연구 필요)
- [ ] **카카오 채널 봇** — 단톡에서 @봇 키워드 검색.
- [ ] **사진 진단 보조** — VisualDx 패턴, AI 분류기. (장기)
- [ ] **clinical note 작성 보조** — Doximity GPT 패턴. (장기)
- [ ] **연구 갭 시각화** (researcher segment) — 가이드라인 - PubMed gap 분석.

---

## 4. 워크플로우 (개정판)

### 4.1 라운드 운영 패턴 (현재 잘 작동 중)

```
사용자 의도 → orchestrator 가 라운드 정의 → 병렬 실행
  ├─ 디자이너 (ui-ux-designer agent) — DESIGN.md 갱신, 6 미결 UQ 트래킹
  └─ 빌더 (Claude Code 직접 또는 mobile-dev agent)
     ├─ 코드 작성
     ├─ npm run build:web
     └─ preview MCP 로 검증 (snapshot + screenshot + console_logs)
↓
git commit (round-N 명명 규칙)
↓
claude-progress.txt 갱신 (이번 라운드 요약 + 미결)
```

### 4.2 트라이아지 — TS error 처리 정책

ExternalLink 사건 교훈:

| TS error 카테고리 | 처리 |
|---|---|
| `Cannot find name` (TS2552, TS2304) | **차단**. 100% 런타임 ReferenceError. |
| `Type X is not assignable to Y` 라우트 typed-routes 경고 | 일괄 fix 라운드 따로 — ship 가능 |
| `Property X` index signature 충돌 | 해당 파일만 fix |
| `Duplicate property` | 차단 — 의도와 다름 |

`scripts/typecheck-strict.sh` 만들어 위 카테고리만 잡는 lint job 추가 권장.

### 4.3 콘텐츠 ingestion 파이프라인 (신규, 저작권 완화 효과)

```
학회 PDF / web → guideline-pipeline-engineer (시험 후 활성)
  ├─ Claude Vision 으로 페이지 OCR
  ├─ section heading + paragraph 구조화 (GuidelineBodyDoc schema)
  ├─ 권고 등급 / class / level of evidence 파싱
  ├─ 키워드 + ICD-10 코드 추출
  ↓
content/bodies/{id}.json 저장
  ├─ _status: "draft" 로 시작
  ├─ content-curator review → "review-pending"
  ├─ clinical-validator 사인오프 → "published"
  ↓
backend seed 또는 Supabase migrate
↓
앱에서 /guidelines/[id] reader Tier 1 path 활성
```

**현재 갭**: 파이프라인 미구현. content/bodies/ 에 PoC stub 1개. 다음 콘텐츠 라운드에서 5-10개 ingest 가 v1.0 베타의 가장 큰 가치.

### 4.4 LLM 통합 (자연어 case → 통합 답변)

```
사용자 입력 ("61세 여자, 30분 흉통, EKG ST 상승")
  ↓ 홈 검색바 또는 음성
prompt builder
  ├─ 시스템: "한국 임상의용 답변. 출처 가이드라인 인용 필수. 권고 등급 명시."
  ├─ context: PHI 자동 마스킹 + retrieval (가이드라인 RAG + 보험 RAG + 점수 등록)
  └─ user: 원문
  ↓
Anthropic Claude Sonnet 4.6
  ├─ extended thinking (의료 답변)
  ├─ tool calls: getGuideline / getInsuranceCoverage / runScore
  └─ citations API 로 출처 자동 inline
  ↓
구조화 답변 카드
  ├─ 1차 평가: ECG within 10 min (ESC 2023 Class I)
  ├─ 약물: Aspirin 162-325 mg + P2Y12 (보험 EDI M0001 등)
  ├─ 점수: TIMI / GRACE 자동 계산 — 결과 inline
  └─ 다음 단계: PCI capable 병원 transfer (시간 기준 90분)
```

**제약 (개인 사용이라도 유지)**: 답변 끝에 항상 면책. 출처 인용 없으면 답변 거절.

### 4.5 진행 기록 자동화

`claude-progress.txt` 매 라운드 끝 manual 업데이트 → progress-keeper agent 호출 자동화 후보. 현재는 사용자/Claude 가 직접 갱신.

---

## 5. v1.0 베타 마일스톤 — 시험 후 6주

```
W1 — 인프라
  ├─ Apple Developer + Google Play 등록
  ├─ Supabase 프로젝트 + DB schema migrate
  ├─ Doppler 또는 1Password Secrets Automation
  └─ EAS Build / Submit 셋업

W2 — 콘텐츠 ingest
  ├─ 파이프라인 구축 (Claude Vision → GuidelineBodyDoc)
  ├─ KAMS 5개 + KMA 3개 + 국립암센터 2개 = 10개 본문 ingest
  └─ content-curator + clinical-validator 사인오프

W3 — 카드 / 보험 확장
  ├─ 분과별 카드 50장
  ├─ 보험 50장 + 자기부담률 자동 계산기

W4 — 자연어 input
  ├─ Anthropic Claude wiring + RAG (pgvector)
  ├─ tool calls (getGuideline / runScore / getInsurance)
  └─ Citations 표시

W5 — 알림 wiring + UX 정리
  ├─ Push token 등록 + 학회 RSS 수집
  ├─ UQ-4 (보험 검색) + UQ-6 (대비비)
  └─ 카카오 / Apple SSO

W6 — 베타 출시
  ├─ TestFlight + Internal Sharing
  ├─ 의국 1-2 곳 내부 베타
  └─ 사용자 피드백 → v1.1 백로그
```

---

## 6. "있으면 편할 / 필요할" 기능 백로그

### PubMed / 연구 통합 (Round 18 진행 — 2026-05-01)
- 발견 탭에 "임상 연구" 섹션 — 분과별 hot topics, IF 기준 정렬, 최근 5년 필터
- 전용 `/research` 화면 — 8 분과 카테고리 + 검색바 + IF/relevance/date 정렬
- easyPubMedicine 패턴: PubMed [dp] 필터 + IF 강조 + 한 줄 카드
- 향후: 즐겨찾기 논문 / Anki 카드 자동 변환 / RIS export

### 즉시 가치 (v1.0)
- 키보드 단축키 (web) — `/` 검색, `b` 즐겨찾기, `Esc` 닫기
- 다크 모드 (당직실 야간 가독성)
- 음성 입력 — 검색바에 expo-speech 통합
- 클립보드 paste — 환자 정보 paste 시 자동 PHI 마스킹 안내
- "이어보기" 카드 — 진짜 last-read tracking 으로 대체 (현재 hardcoded)

### 의국·팀 협업 (v1.5)
- 즐겨찾기 collection (과별 / 회진별 그룹화)
- 카드 공유 링크 — share sheet
- 의국 internal 카드 (private, segment 인증)
- 회진 슬라이드 — 즐겨찾기 → 자동 deck

### 학습 / 시험 대비 (v1.5)
- KMLE 출제빈도 표시
- 카드 → 자동 flashcard 변환
- Spaced Repetition + 약점 분석
- Anki / Brainscape export

### 임상 quality of life (v2.0)
- ICD-10 빠른 검색
- 약물 interaction checker
- 신기능 따른 dose 자동 조정 표
- 약물 별명 사전 (상품명 ↔ 일반명)
- Time-since alarm — "5일 이상 항생제 사용 시 알림" 류

### 데이터 / 통계 (v2.0)
- 개인 사용 통계 — 가장 많이 본 카드 / 검색어
- 분과별 가이드라인 개정 빈도 차트
- 보험 등재 변경 알림

---

## 7. 의사결정 큐 (사용자에게)

다음 라운드 시작 전 결정 필요:

1. **Tier 1 본문 inline 활성화** — 어느 가이드라인부터? KAMS 일차의료 HTN 1개 PoC 가 이미 있음. 다음 5개 후보 list 결정.
2. **자연어 case input 우선순위** — 홈 검색바 자연어 받기 vs 카드 콘텐츠 50장 확장. 둘 다 시간 큼. 어느 쪽이 먼저 가치?
3. **윗년차 노하우 layer** — 본인 의국 사용이라면 매우 가치 있음. v1.0 에 넣을지 v1.5 로 미룰지.
4. **Anki export** — Round 18 작은 일감. flashcard 결과 화면에 download 버튼.
5. **TS triage 라운드** — typed-routes 경고 일괄 fix. 보일러플레이트지만 한 라운드 잡으면 영원히 cleaner.

---

## 8. 변경 이력 (이 문서)

- 2026-05-01 — 초안. 저작권 완화 pivot 반영.
