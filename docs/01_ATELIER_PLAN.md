# GuideOne — Atelier+ 활성화 plan & 비판적 리뷰

> 본 문서는 Darren의 GuideOne 기획안 (v 2026.04.26)을 받아 Atelier+ 28명 메가팀이 어떻게 활성화될지, 어디를 강화·축소·재배치하면 좋은지를 정리한다.
> 원본 기획안은 그대로 source of truth. 이 문서는 그 위에 Atelier+ 가 얹히는 layer.

---

## 0. 기획안 강점 — 왜 이게 진짜 좋은 자리인가

원안에서 특히 강한 부분 5개 (수정 없이 가져갈 부분):

1. **"Substrate + view" 인사이트** — 의학 활동 전 영역의 공통 기준점이 가이드라인이라는 건 정확. 학생→임상의→연구자 시계열로 동일 사용자가 따라옴 → LTV 매우 김
2. **차별화 3축 (자동 업데이트 + 임상 노하우 + 연구 갭)** — 셋 다 글로벌 경쟁자가 한국 시장에서 절대 못 하는 영역. 진짜 해자
3. **한국 시장 우선 → 글로벌 trickle-out** — UpToDate가 한국 임상 못 따라옴. 일본·대만 vertical 진출 가능
4. **학생 무료·trickle-up 가격 모델** — 학생이 4-6년 후 의사가 되면서 자연스러운 conversion. AMBOSS·Anki가 검증한 모델
5. **CNU 의국 시드 + UGC 노하우 레이어** — 콘텐츠 cost 가장 큰 항목을 자원·평판으로 우회. 단, 모더레이션 정책이 핵심 (아래 우려 항목 참고)

---

## 1. 솔직한 우려 — Atelier+ 가 가장 신경 써야 할 3가지

### 우려 1. **8개 기능 × 12개월은 빡빡함, 특히 Phase 3 (M7-9)**

원안 Phase 3 = 노하우 레이어 + 연구 갭 엔진 + (CNU 의국 2-3개 베타). **이 둘은 각자 3개월 짜리 프로덕트.**

- 노하우 레이어: 댓글·평판·모더레이션·익명성·의국별 분리 → Reddit-Stack Overflow 수준의 product 결정 필요
- 연구 갭 엔진: 가이드라인 약권고 자동 식별 + PubMed 5년 검색 + 갭 시각화 → 정확도 검증 + UI/UX 둘 다 고난도

**제안**:
- Phase 3 = 노하우 레이어만 집중
- 연구 갭 엔진 = Phase 4 (M10-12) 로 이동 또는 v2
- 또는 연구 갭 엔진을 read-only 약권고 list 만 v1.0에 (시각화 없이) — 단순 뷰로 시작

### 우려 2. **자연어 케이스 입력 (5.3) 은 SaMD 분류 위험 가장 큼**

원안: "자연어 케이스 입력 → 관련 가이드라인 추천. 진단 도구 아닌 참조 추천 도구로 포지셔닝"

식약처 의료기기 분류 기준상 — 입력이 환자 specific (나이·증상·검사 결과) + 출력이 임상 의사결정에 영향 = **SaMD class IIa 가능성 있음**.
- IBM Watson Health Korea 시절 식약처 가이드 참고
- SaMD 인허가 = 6-12개월 + 수억 비용 + 임상시험 필요

**제안**:
- v1.0 5.3 = "케이스" 가 아니라 "키워드/증상" 검색만. "65세 남성 ST elevation" 입력은 v2 이후 + SaMD 자문 후
- 또는 "케이스 → 가이드라인" 검색을 "주제어 → 가이드라인" + "관련 임상 시나리오 (정적 큐레이션)" 두 단계로 분리 — SaMD 회피 + UX는 비슷
- legal-counsel + compliance-officer 가 1순위로 식약처 의료기기 인허가 사전상담 진행 (식약처는 사전상담 무료 + 비공식 답 빠름)

### 우려 3. **자동 업데이트 모니터링 (5.2) 은 보이는 것보다 brittle**

원안: 학회 사이트 RSS/크롤링 → PDF → Claude로 메타 추출 → diff → 알림.

실무에서:
- 한국 학회 사이트는 RSS 거의 없음. 직접 크롤러 필요
- 사이트 구조 자주 바뀜 (개편) → 크롤러 매번 깨짐 → 알림 실패 → 신뢰도 손상
- PDF 파서가 OCR + table + 그림 + footnote 모두 처리해야 함 (사용자가 이미 AI_Study_Assistant 에서 경험한 어려움)
- diff 엔진은 텍스트 diff 가 아니라 **권고 등급 diff** (Class I → IIa) — 의학적 의미 추출 필요

**제안**:
- v1.0 = 자동 감지 X, **수동 큐레이션 알림** 으로 시작 (학회 가이드라인 개정 발표를 사람이 등록 → 알림)
- v1.5 = RSS 있는 학회만 자동
- v2.0 = 전체 자동 + 인간 검수 hybrid
- 사용자에게 처음부터 "자동 업데이트" 마케팅하면 1번 놓쳤을 때 신뢰 손상 큼. "큐레이션된 업데이트" 라고 명명하는 것이 더 안전

---

## 2. Add-up 아이디어 — 추가 검토할 5개

### 2.1 **메신저(카톡) 봇을 Phase 3 → Phase 1 로 격상** (우선순위 ↑↑)

원안 5.8 = Phase 3. **하지만 한국 의대생/전공의의 모든 의학 질문은 카톡 단톡방에서 일어남.** 거기에 봇이 들어가면 distribution 비용 0. 앱 자체는 깊이용, 카톡은 폭 + 진입.

- 카톡 봇 = 가이드라인 검색 결과를 단톡에 던짐
- "가이드라인 봇 한국 학회 STEMI" → 핵심 카드 + 앱 deep link
- 카톡 채널 (1:N) → 학회 가이드라인 개정 알림 broadcast
- v1.0 에 슬림하게 (검색만) 넣고, 의국용 비공개는 v2.0

### 2.2 **"Compare to Guideline" 기능 — 가이드라인 vs 본인 진료 비교**

전공의가 자신이 한 진료 (익명화된 케이스) 를 입력 → 가이드라인 권고와 일치 여부 표시 → 학습 + 자기 점검.

- SaMD 회피 핵심: "권고 적합도" 판단 X, 단순 옆에 나란히 표시만
- 사용 빈도 높은 retention loop — 매번 진료 후 "오늘 한 게 가이드라인이랑 맞는지" 5초 확인
- UGC 노하우 레이어와 자연스럽게 연결 (불일치 → 노하우 코멘트로 설명)

### 2.3 **PROM (Patient-Reported Outcome) 외부 통합 가능성**

학회와 협력하면, 환자가 보고한 outcome 을 가이드라인 권고와 매칭하는 v2.5+ 기능. 의학회·학회의 정식 데이터 협력 동기 강함 (학회도 PROM 인프라 부족).

- 단기 (v1) X
- 중기 (v2) 검토 — 학회 정식 협력 단계에서 leverage 카드

### 2.4 **"Guideline Reading Group" — 의국별 가이드라인 스터디 도구**

원안 5.8 (의국 비공개 채널) 의 변형. **의국에서 매주 가이드라인 1개 함께 읽는 문화** 가 한국 의국에 흔함. 그 구조 자체를 product로.

- 의국 단위 가이드라인 큐 + 토론 노트 + 출석 + 자료 공유
- 윗년차가 자연스럽게 노하우 레이어 contribution
- 의국 단위 paid (월 인당 7,000원) 의 자연스러운 entry feature

### 2.5 **"Junior Buddy AI" — 가이드라인을 윗년차가 설명하듯 자연어**

가이드라인 본문은 정형. 그 옆에 "이 가이드라인을 윗년차가 후배에게 설명한다면?" tone 의 AI 풀어쓰기.
- 사용자: 본과 4학년·인턴
- AI 출력 = 임상 노하우 시드 콘텐츠가 됨 (CNU 의국 협력으로 검수)
- AMBOSS 의 Friendly explanation feature 와 같은 발상

### 2.6 **보험·급여 layer ★★ — UpToDate가 절대 못 따라오는 한국 시장 해자**

가이드라인 권고 옆에 한국 건강보험 적용 정보가 자동으로 붙음. 의대생부터 임상의까지 모두가 어려워하는 영역 — 가이드라인은 "what to do"를, 보험 layer는 "어떻게 처리되는지"를 동시에.

**왜 이게 추가 차별화 축이 되는가**
- 한국 의대생·전공의 공통 페인: "이 약 급여인지 비급여인지", "이 검사 보험 되는지"를 매번 모름
- 의국 윗년차에게 카톡으로 묻거나, 심평원 사이트 헤매거나, 약사·간호사에게 미루는 게 흔함
- UpToDate·AMBOSS 둘 다 한국 보험 정보 X — 글로벌 도구는 이 영역 영원히 못 들어옴
- 학회 가이드라인 + 보험 layer 통합은 **세계 어디에도 없음** (한국 뿐 아니라 일본·대만 진출 시 동일 패턴 가능)

**v1.0 안전 범위**
- **참조 정보만 표시 (자동 판정 X)**: 약·검사·시술의 EDI 코드 + 일반 적응증 + 자기부담률 + 마지막 갱신일
- **환자 specific 자동 판정 X**: "이 환자에게 X 검사 급여 됨" 같은 결정 출력 X (SaMD 회피 + 면책)
- **출처 + 마지막 검수일 모든 카드 하단**: HIRA 고시 X, KDA 가이드라인 Y 같은 식

**v2.0 확장 가능성**
- 실손보험 청구 보조 (환자 대상으로 사용자 segment 확장) — 영수증 사진 → 청구 자동화
- 의국·병원 단위 처방 패턴 vs 가이드라인+보험 비교 (audit 도구로)

이 feature 는 **신규 agent 1명** 이 단독 owning 함 — 다음 섹션에서 추가.

---

## 3. Atelier+ → GuideOne 팀 활성화 — 신규 agent 5명 + 매핑

원안 + Atelier+ 28명 으로도 거의 다 커버되지만, **GuideOne 특수 영역에 5명 추가** 가 필요.

### 신규 agent 5명

| Agent | Model | Owns | 왜 필요한가 |
|---|---|---|---|
| `guideline-pipeline-engineer` | Sonnet | 학회 사이트 크롤러 · PDF 파서 · 버전 diff 엔진 | 5.2 자동 업데이트 시스템의 단독 owner. 우려 3 직접 대응 |
| `vector-search-engineer` | Sonnet | ChromaDB/pgvector 인덱스 · 한국어↔영어 cross-lingual embedding · hybrid 검색 튜닝 | 5.1 검색 정확도가 product 핵심. database-engineer 와 분리해서 검색 인프라 특화 |
| `partnership-coordinator` | Sonnet | 학회·CNU 의국·국시원 협력 outreach · MOU 초안 · 학회 endorsement | 콘텐츠 cost 의 핵심 자물쇠. legal-counsel 과 듀오 |
| `legal-counsel` | Opus | SaMD 분류 · 의료법 · 저작권 · IRB · 의사면허 검증 | 우려 2 직접 대응. compliance-officer 의 medical 특화 deep version |
| `community-moderator` | Sonnet | 임상 노하우 레이어 모더레이션 정책 · 평판 시스템 · 익명성 · 의국별 분리 | Phase 3 의 product 본질. Reddit·SO 에서 검증된 패턴 한국 의료에 적용 |
| `insurance-data-curator` | Sonnet | 보험·급여 layer (HIRA 데이터 + EDI 코드 + 학회 가이드라인 매핑) · 분기별 고시 갱신 추적 | Add-up 2.6 의 단독 owner. 세계 어디에도 없는 차별화 축 |
| `app-store-publisher` | Sonnet | App Store + Play Store 메타데이터 · Privacy Manifest · ATT prompt · 의료 카테고리 심사 대응 · ASO | Publish 단계 owner — 의료 앱 심사는 일반 앱보다 까다로워 별도 specialist |

→ **Atelier+ 35명 메가팀** (Atelier 16 + Ideation 5 + Validation 5 + Content 2 + GuideOne 신규 7)

### 28+5명을 GuideOne Phase 별로 활성화

| Phase | 활성 agents (병렬 가능) | 핵심 deliverable |
|---|---|---|
| **M0 (사전)** | product-strategist · domain-expert-medical · legal-counsel · partnership-coordinator · user-researcher | 1. 시장·경쟁 매트릭스 (Open Evidence·DynaMed 포함). 2. SaMD 식약처 사전상담 결과. 3. CNU·학회 비공식 의향 5건. 4. 5인 인터뷰 protocol |
| **M1 PRD** | product-manager · domain-expert-medical · compliance-officer · content-curator · medical-content-reviewer | PRD.md · features.json (8 기능 → 50+ 검증 가능 항목). STEMI 1개 가이드라인 수동 디지털화 sample (전체 파이프라인 시뮬). |
| **M2 설계** | solution-architect · ui-ux-designer · accessibility-auditor · vector-search-engineer · guideline-pipeline-engineer | ARCHITECTURE.md · DESIGN.md · 검색 인프라 PoC · 학회 5개 크롤러 PoC |
| **M3 MVP build** | mobile-dev · backend-dev · database-engineer · vector-search-engineer · test-engineer · content-curator | MVP: 5개 학회 가이드라인 디지털화 + 한/영 검색 + 학습 카드 + 인증. CNU 5명 내부 테스트 |
| **M4-6 자동화·임상** | guideline-pipeline-engineer · backend-dev · mobile-dev · domain-expert-medical · legal-counsel · qa-verifier | 큐레이션 알림 시스템 (자동 X 우선) → 일부 자동. 케이스 매칭은 키워드 → 시나리오 추천 형태 (SaMD 회피). CNU 50명 베타 |
| **M7-9 노하우** | community-moderator · ui-ux-designer · backend-dev · mobile-dev · clinical-validator · usability-researcher | 댓글·주석·평판·익명·의국 모더레이션. **연구 갭 엔진은 read-only 약권고 list 까지만** |
| **M10-12 협업·확장** | mobile-dev · backend-dev · partnership-coordinator · devops-engineer · localization-qa · security-auditor | 카톡 봇 (Phase 1 로 격상한다면 더 일찍) · 의국 비공개 채널 · 의사면허 검증 · 정식 출시 · 영어 i18n |

### 항상 가동되는 agents (cross-phase)

- `progress-keeper` — 매 sprint 종료마다 claude-progress.txt 업데이트
- `code-reviewer` · `security-auditor` — 모든 빌드 sprint 마지막 gate
- `data-analyst` — 매월 retention·검색 성공률 측정
- `localization-qa` — 콘텐츠 추가될 때마다 한/영 일관성 체크

---

## 4. Phase 0 — Atelier+ 가 즉시 실행 가능한 7일 액션

> 원안 14항 (즉시 다음 단계) 을 Atelier+ agent 단위로 분해.

| 일 | 액션 | 주관 agent | 산출물 |
|---|---|---|---|
| Day 1 | 시장·경쟁 깊이 분석 (Open Evidence·DynaMed·메디게이트 포함) | product-strategist · data-analyst | competitive-matrix.md |
| Day 1 | SaMD 식약처 사전상담 신청서 초안 | legal-counsel · compliance-officer | samd-consultation-draft.md |
| Day 2 | CNU 본과/실습/전공의 30명 인터뷰 protocol | user-researcher | interview-script.md (한국어) |
| Day 2 | 대한심장학회 STEMI 가이드라인 1개 수동 디지털화 sample | content-curator · medical-content-reviewer | stemi-card-v0.json + figma mockup |
| Day 3 | 학회 5곳 + CNU 의국 2곳 비공식 의향 타진 메일 초안 | partnership-coordinator | 5개 outreach 메일 |
| Day 3 | 의대생/전공의 친한 분 1명에게 sample card 5초 테스트 | usability-researcher | 5인 first impression |
| Day 4 | PRD v0 (8 기능 → 50개 acceptance criteria) | product-manager | PRD.md |
| Day 5 | 아키텍처 sketch (Expo + FastAPI + ChromaDB + Supabase) | solution-architect | ARCHITECTURE.md v0 |
| Day 5 | 디자인 시스템 토큰 + 8개 핵심 화면 wireframe | ui-ux-designer | DESIGN.md v0 + Figma |
| Day 6 | 한국어 의학 embedding 후보 검토 (KoBERT·KMBERT·multilingual) PoC | vector-search-engineer | embedding-bench.md |
| Day 7 | 1주 회고 + Phase 1 plan 확정 | progress-keeper · orchestrator | claude-progress.txt 첫 milestone |

---

## 5. 기술 스택 — 원안 + Atelier+ 권장 보정

원안 그대로 + 작은 보정 4개:

| 영역 | 원안 | Atelier+ 권장 (with rationale) |
|---|---|---|
| Frontend mobile | React Native (Expo) | ✅ Expo SDK 52+ + expo-router + NativeWind. 그대로 |
| Frontend web | Next.js | ⚠️ v1.0 에서 Next.js 동시는 LOC 늘리는 cost 큼. **모바일 100%, 웹은 단순 marketing site (Astro 또는 Next 1page) 만**. 본격 web 대시보드는 v2 |
| Backend | FastAPI | ✅ 그대로. 의학 도메인 + ML 활용 가능성 + 사용자가 AI_Study_Assistant 에서 익숙 |
| DB | PostgreSQL | ✅ Supabase Postgres (Auth+Storage+RLS 동시) |
| Vector | ChromaDB | ⚠️ ChromaDB 운영은 별도 컨테이너. **pgvector 로 시작 → 검색 부하 증가 시 ChromaDB**. ops 비용 절감 |
| Cache | Redis | ✅ Upstash Redis (서버리스, 무료 tier) |
| AI | Claude API | ✅ Claude Sonnet (요약·매칭) + Claude Haiku (저비용 검색 rerank) |
| Embedding | (미정) | 🔵 한국어 의학 embedding: **multilingual-e5-large** (cross-lingual 강함) 또는 OpenAI text-embedding-3-large. 의학 도메인 fine-tune 은 v2 |
| 봇 | Phase 3 카톡/슬랙 | ⚠️ **카톡 봇 Phase 1 로 이동 권장** (Add-up 2.1) |
| Auth | Supabase + 의사면허 검증 | ✅. 의사면허 검증은 의협 API 가능 여부 partnership-coordinator 가 확인 |

---

## 6. 콘텐츠 전략 — 한 가지 추가 권장

원안 8.1 "전문 복제 금지 → 요약 + 원문 링크" 그대로. 다만 한 가지:

### **"Endorsed by 학회" 인증 마크 협상을 디지털화 단계에서**

대한심장학회 STEMI 1개 디지털화할 때, 학회에 "이 카드 검토받고 학회 로고 게재" 협의. 정식 endorsement 1건 받으면 다른 학회 협상 leverage 큼. 학회도 자기 가이드라인이 학생·전공의에게 더 닿는 채널이 생기는 거라 motivation 있음.

partnership-coordinator + medical-content-reviewer 가 듀오로 진행.

---

## 7. 수익 모델 — 원안 그대로, 작은 추가

원안 표 그대로 유지 + 추가 검토:

- **학회 후원 협의** (원안에 있음) → 한 학회만이라도 정식 후원받으면 **인증·신뢰도·마케팅** 셋 다 leverage. 진행 우선순위 높음
- **의국 plan 인당 7,000원** → 의국별 협상이 아니라 **한 병원 수련부 단위** 로 sale 협상하면 deal 사이클 짧음. 1개 수련병원 deal = 인턴+전공의 80~150명 일괄
- **의약품/의료기기 광고 X** (원안) ✅. 단, **학술대회 후원·연자 모집 카드** 는 학회와 가치 일치라 OK
- **국시원·의사협회 협력** — 학생 무료 plan 의 인증을 의협/국시원과 연계하면 conversion 자연스러워짐 (장기적)

---

## 8. 리스크 매트릭스 — 원안 + 보정

| 리스크 | 원안 대응 | Atelier+ 보정 |
|---|---|---|
| 학회 협력 거부 | 공개 가이드라인 + 링크로 시작 | + 한 학회만이라도 정식 endorsement → 도미노 |
| 식약처 SaMD 지정 | 교육 도구 포지셔닝 + 법무 자문 | + **즉시 식약처 사전상담 (무료, 답 빠름) → 5.3 케이스 매칭은 안전한 형태로 재설계 (Add-up 2.2)** |
| 가이드라인 오인용 의료사고 | disclaimer + 보험 | + 모든 가이드라인 카드 하단 "마지막 검수일 + 검수자 자격" 표시 → 신뢰 + 책임 분산 |
| UpToDate 충성도 | 학생부터 trickle-up | + **카톡 봇 Phase 1** (Add-up 2.1) 로 distribution 비용 0 |
| 콘텐츠 채우는 비용 | CNU 자원봉사 + UGC | + medical-content-reviewer 의 reviewer 평판 시스템 — 검수 1건당 평판 + 학회 추천서 → **review 동기 부여** |
| 자동 업데이트 누락 | 이중 체크 | + **v1 = 큐레이션 알림 (수동 시드) → v2 자동 hybrid** (우려 3) |
| 노하우 정확성 | 의사 인증 + 평판 + 의국 모더 | + 의국 단위 pre-launch 1곳 (CNU 의국 1개) 에 6주 운영 후 정책 확정 (Add-up 2.4) |
| 12개월 일정 | (원안) | ⚠️ Phase 3 노하우+연구갭 동시는 무리 → **연구갭 엔진 → Phase 4 또는 v2** (우려 1) |

---

## 9. 결정사항 (2026-04-26 Darren 답 반영)

### 확정 (개발 시작에 필요)
1. ✅ **앱 이름**: GuideOne 가칭 (나중에 변경 가능 — partnership-coordinator 가 도메인·트레이드마크 가용성 백그라운드로 점검)
2. ✅ **카톡 봇 Phase 1 격상** — distribution 비용 0 leverage
3. ✅ **연구 갭 엔진 v2 이동** — Phase 3 노하우 레이어 quality 확보
4. ✅ **5.3 케이스 매칭 → 키워드/시나리오 매칭** — SaMD 회피
5. ✅ MVP Phase 1 = 한국 학회 5개 + 검색 + 학습 (M1-3)
6. ✅ Phase 2 = 자동화 + 키워드 매칭 (M4-6)
7. ✅ Phase 3 = 노하우 레이어 (M7-9)
8. ✅ Phase 4 = 협업 + 확장 + Publish (M10-12)
9. ✅ 학생 무료 / 의사 9,900 / 의국 7,000
10. ✅ macOS 보유 — iOS 로컬 시뮬레이터 사용 가능
11. ✅ **Apple Developer / Google Play 등록은 시험 후 Darren 직접** — Phase 0-2 빌드는 시뮬레이터·에뮬레이터로 충분히 진행 가능

### 시험 끝나고 결정 (deferred)
12. CNU 30명 인터뷰 일정 — 시험 후. v0 PRD 는 brief 만으로 가설형 작성 → 인터뷰로 검증·수정
13. 학회 outreach 본격 — partnership-coordinator 가 sample card 1개 완성 후 비공식 의향 타진 (시험 후)
14. SaMD 식약처 사전상담 신청서 — 변호사 자문 + Darren 명의로 신청 (시험 후)
15. Anthropic API key — 시험 후 ($50/월 기준 발급)
16. Supabase 프로젝트 — 한국 region 시험 후 생성
17. CNU 의국 1곳 6주 노하우 pre-launch — Phase 3 진입 시점에 결정
18. 공동 창업자 (개발·의학팀) 채용 — 시험 후 별건

### 자동 진행 (Atelier+ 가 user input 없이 가능)
- PRD v0 (가설형, brief 기반)
- ARCHITECTURE v0 (스택 확정 → 상세 다이어그램)
- DESIGN v0 (screen 인벤토리 + 토큰 + 텍스트 wireframe)
- features.json v0 (50+ 검증 항목)
- STEMI sample card 구조 + 1개 채워진 example
- Privacy Policy 한/영 v0 초안
- Terms of Service 한/영 v0 초안
- 의료 면책 표준 문구 한/영
- Repo scaffold script (시험 후 실행)
- 카톡 봇 PoC 설계 (kakao i Open Builder vs 카카오톡 챗봇 API 비교)
- pgvector 검색 PoC plan
- 보험 데이터 layer schema (HIRA OpenAPI 가용 endpoint 조사)
- App Store · Play Store 의료 카테고리 체크리스트

---

## 10. 보험·급여 layer 상세 (Add-up 2.6 expansion)

### 10.1 무엇을 보여주는가

가이드라인 카드의 권고 옆에 5가지 정보 자동 표시:

| 정보 | 출처 | 예시 (STEMI · primary PCI) |
|---|---|---|
| EDI 행위 코드 | HIRA EDI 마스터 | M6571 |
| 급여 분류 | HIRA 고시 | 급여 |
| 자기부담률 | HIRA / 환자 type | 외래 30% / 입원 20% / 산정특례 5% |
| 적응증 (보험) | HIRA 인정기준 고시 | "발병 12시간 이내 STEMI" |
| 마지막 갱신일 | 고시 일자 | 2024-12 고시 제2024-XXX호 |

약·검사도 동일 구조 (KDC 코드, 의약품 급여 적용 기준).

### 10.2 데이터 소스

| 출처 | 데이터 | 접근 |
|---|---|---|
| **HIRA OpenAPI** (심평원) | 의료급여 마스터 일부, 의약품 정보 | 일부 무료, 일부 라이선스 |
| **건강보험심사평가원 고시 PDF** | 분기별 고시 변경사항 | 공개, 크롤링 가능 |
| **DUR (drugutilizationreview)** | 약물 상호작용·연령·임신·신기능 금기 | 공개 API |
| **식약처 의약품안전나라** | 약 정보, 인허가 사항 | 공개 API |
| **건강보험공단** | 급여 통계, 100/100 항목 | 일부 공개 |
| **학회 보험 가이드** | 일부 학회는 보험 적용 가이드 발간 | 학회 협력 |

### 10.3 위험과 회피

| 위험 | 회피 |
|---|---|
| HIRA 데이터 라이선스 | 공개 OpenAPI + 고시 인용 (사실 정보) 만 v1.0. licensed 데이터 X |
| 분기별 고시 갱신 누락 → 잘못된 정보 | `insurance-data-curator` 매 분기 manual 검수 + "마지막 갱신일" 모든 카드 표시 |
| SaMD 위험 (환자 케이스 자동 판정) | "이 환자에게 X 보험됨" 출력 X. 정적 reference 만 |
| 환자 specific (장애·산정특례·보훈) 케이스 복잡 | 일반 케이스만 v1. 특수 케이스는 "환자 type 별 자기부담률 표" 별도 페이지 |
| 의료수가는 자주 바뀜 | "참고용, 정확한 처리는 원무과/심평원 확인" disclaimer 모든 화면 |

### 10.4 v1.0 콘텐츠 범위

Phase 1 콘텐츠 = 학회 5개 가이드라인 + **각 가이드라인의 핵심 약·검사·시술 보험 카드** (약 200개 정도).

`insurance-data-curator` 가 `content-curator` 와 듀오로 같은 sprint 에 작업 — 가이드라인 1개 디지털화 = 본문 카드 + 보험 카드 동시 출시.

---

## 11. Publish 전략 — App Store + Google Play 의료 앱 출시

### 11.1 의료 카테고리 심사가 일반 앱보다 까다로운 이유

- Apple Medical 가이드라인: "must clearly identify the source of medical information" + 자격 있는 의료진 검수 + 진단·치료 권고 X
- Google Play 의료 앱 정책: 의약품 광고 금지, 의료 면책 명시, 사용자 데이터 보호
- **의료 카테고리 reject 율이 일반 앱보다 ~3배 높음** — 출시 4주 전부터 준비

### 11.2 Publish 전 체크리스트 (Phase 4 = M10-12)

**필수 정책 문서 (한/영 모두)**
- [ ] Privacy Policy — PIPA + Apple ATT + Google Play Data Safety 동시 만족
- [ ] Terms of Service — 의료 면책 + 책임 한계 + 분쟁 해결
- [ ] 의료 면책 — 모든 화면 footer + onboarding flow
- [ ] 14세 미만 차단 (PIPA) — 가입 시 생년월일 검증
- [ ] PIPA 책임자 연락처 + 처리방침 공시

**App Store (iOS)**
- [ ] Apple Developer Program 가입 (시험 후 Darren)
- [ ] App Store Connect 새 앱 생성
- [ ] 카테고리 = Medical (Primary) + Education (Secondary)
- [ ] Privacy Manifest (PrivacyInfo.xcprivacy) — SDK 별 데이터 수집 명시
- [ ] App Tracking Transparency prompt (트래킹 안 하면 NSUserTrackingUsageDescription 생략 가능)
- [ ] 메타데이터: 제목 30자, 부제목 30자, 설명 4000자, 키워드 100자, 스크린샷 6.7"+5.5"+iPad 12.9"
- [ ] Localizations: 한국어 + 영어 모두
- [ ] 의료 면책 description 에 명시
- [ ] App Review Notes 에 의료 자격 정보 + reviewer 신분 + 면책 위치 안내
- [ ] TestFlight 외부 테스트 (50명 → 100명 → 1000명 단계적)

**Google Play (Android)**
- [ ] Google Play Console $25 (시험 후 Darren)
- [ ] 새 앱 생성 + Internal Testing
- [ ] 카테고리 = Medical
- [ ] Data Safety form — 수집·공유 데이터 모두 명시
- [ ] 콘텐츠 등급 IARC — Medical/Reference 선택
- [ ] Target API level (최신 -1)
- [ ] Privacy Policy URL
- [ ] 메타데이터 한/영
- [ ] Internal Testing → Closed Testing → Open Testing (옵션) → Production
- [ ] 의약품 광고 X 보증

**기술 출시 준비**
- [ ] EAS Build 프로덕션 빌드 (signing keys + provisioning profiles)
- [ ] 자동 업데이트 (OTA) 정책 — Expo Updates 사용, 의료 콘텐츠는 native 업데이트만
- [ ] Sentry 프로덕션 설정 + 한국 사용자 PII 마스킹
- [ ] 한국 region 데이터 거주성 (Supabase Seoul region 또는 KT/Naver Cloud)
- [ ] CDN — CloudFront vs Naver/KT (한국 사용자 latency 우선)
- [ ] Backup + restore drill 1회 완료
- [ ] 모니터링 알림 — Slack 또는 Discord 채널

**ASO (App Store Optimization)**
- [ ] 한국어 키워드: "의대생", "전공의", "가이드라인", "임상", "당직", "의국", "심평원"
- [ ] 영어 키워드: "Korean medical guidelines", "clinical reference Korea"
- [ ] 스크린샷: STEMI 카드 + 검색 결과 + 학습 카드 + 보험 layer + 카톡 봇 한 화면씩
- [ ] 첫 1주 review 30개 목표 — CNU 베타 사용자에게 review 요청

### 11.3 Post-launch 운영 (출시 후 90일)

| 시점 | 작업 | 누가 |
|---|---|---|
| Day 1 | 24/7 crash 모니터링 (Sentry alert) | devops-engineer |
| Day 1-7 | 사용자 review·피드백 수집·답변 | progress-keeper · app-store-publisher |
| Week 2 | 첫 patch (P0 버그 + 가장 많이 report 된 UX 이슈) | mobile-dev · backend-dev |
| Week 4 | retention·검색 성공률·top 검색어 분석 | data-analyst |
| Week 8 | SaMD 분류 재검토 (식약처 변경사항 추적) + 학회 endorsement 추가 신청 | legal-counsel · partnership-coordinator |
| Day 90 | v1.1 release — Phase 5 기획 | orchestrator + 전체 팀 |

### 11.4 의료 앱 심사 reject 단골 이슈 + 대비

| 이슈 | 대비 |
|---|---|
| "Provides medical advice without proper qualification" | App Review Notes 에 의료진 reviewer 명단·자격 + 모든 권고가 학회 가이드라인 인용임을 명시 |
| "Could be used for diagnosis" | 면책 + UI 자체에 "진단·치료 결정 도구 X" 명시 |
| "Privacy Manifest incomplete" | 출시 전 fastlane 또는 Xcode 검증 도구로 자동 점검 |
| "Data Safety form incomplete (Play)" | 모든 SDK 의 데이터 수집 사전 audit |
| "Misleading metadata" | 메타데이터 검수 (특히 "의사 추천", "보장" 같은 문구 금지) |

---

## 12. 한 줄 결론

원안의 **substrate + view 인사이트**, **차별화 3축**, **trickle-up 가격**, **CNU 시드** 는 다 정확. 거기에 추가된 **보험·급여 layer (10)** 는 글로벌 경쟁자 절대 못 따라오는 한국 시장 해자 한 축 더. Atelier+ 35명이 풀가동되면 Phase 1-2 (M1-6) 는 안전하게 도달.

**Phase 3 빨간 깃발 해결됨** (연구 갭 v2 이동, 노하우 단독 집중) → 12개월 일정 신뢰 가능.

**Publish 단계 (M10-12)** 는 의료 카테고리라 일반 앱 + 4주 추가. `app-store-publisher` 가 Phase 2 후반부터 평행 준비 시작 — 정책 문서 한/영, Privacy Manifest, Data Safety form, App Review Notes 의료진 reviewer 명단까지.

**가장 큰 leverage 3개**: 카톡 봇 Phase 1 격상 + 학회 1곳 정식 endorsement + 보험 layer 데이터 협력. 이 셋 다 distribution·신뢰·차별화 무료로 푼다.

→ Phase 0 개발 즉시 시작. user input 없이 가능한 deliverable 일괄 생산 완료 후 시험 끝나면 review.
