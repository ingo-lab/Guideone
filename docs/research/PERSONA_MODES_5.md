# GuideOne — 5-Persona Mode Deep Dive (역할별 모드 설계)

> **목적**: 한국 의료/연구 파이프라인 5개 사용자 모드 (연구자 / 본과생 / 인턴 / 레지던트 / 교수님) 의 일과·핵심 KPI·정보 밀도 선호·미충족 요구를 깊이 분석해, GuideOne **Mode Selector** (HM03 9-부서 모드 위에 얹는 role-mode layer) 의 v1 청사진을 도출.
>
> **방법**: WebSearch + WebFetch (의협·메디게이트·메디스태프·KMER·KAMS·brunch·KMA-CME·서울대·아산·삼성 의대 정책 자료 + AAMC/ACGME global benchmark) + 기존 [`USER_PERSONAS_KR.md`](USER_PERSONAS_KR.md) [`HOSPITAL_MODES.md`](HOSPITAL_MODES.md) 페르소나 baseline 위에 모드 lens 추가.
>
> **연관 문서**: [`docs/PRD.md`](../PRD.md) · [`features.json`](../../features.json) · [`HOSPITAL_MODES.md`](HOSPITAL_MODES.md) · [`USER_PERSONAS_KR.md`](USER_PERSONAS_KR.md) · [`SPRINT_4_PLAN.md`](SPRINT_4_PLAN.md) · [`HANDOFF_TRANSFER.md`](HANDOFF_TRANSFER.md)
>
> **2026-05-10 작성** · **Owner**: user-researcher (with input from product-manager, ui-ux-designer, content-curator)
>
> **선행 라운드**: HM01 (round-87 license tier — 의대생/의사) · HM02 (round-84 hospital config Big5+default) · HM03 (round-85 9-부서 모드 ER/IM/Sx/Peds/Anesth/Psych/FM/Intern/Student) · 본 문서 = HM06 안 (역할-모드 layer)

---

## 0. Executive summary (TL;DR)

한국 임상은 동일 가운을 입어도 **연구자·본과생·인턴·레지던트·교수님** 5개 모드가 *완전히 다른 일과·KPI·정보 밀도* 를 가진다. 기존 HM03 의 9-부서 모드 (ER/IM/Sx 등) 는 **공간 lens** (어디에 있는가) 인 반면, role-mode 는 **시간 lens** (어떤 단계에 있는가) — 두 lens 는 직교 곱셈 (9 × 5 = 45 조합) 가능하나, v1 은 **role-mode 를 primary, 부서를 secondary** 로 두고 cross-product 는 v1.5+.

**5개 모드 한 줄 요약**:
1. **연구자 (Researcher)** — IRB/PubMed/통계 도구가 1순위, 임상 지침은 *문헌 비교 자료원*. 정보 밀도 dense (full text, citation graph).
2. **본과생 (M3-M4)** — KMLE 모의고사 + 야마 카드가 1순위, 가이드라인은 *시험 답 근거*. 정보 밀도 sparse (1-page 요약).
3. **인턴 (PGY-1)** — 술기 step-by-step + 약물 dose + 응급 1-pager 가 1순위. 정보 밀도 ultra-sparse (5초 룩업).
4. **레지던트 (R1-R4)** — 보드 prep + 분과 case archive + 가이드라인 변경 diff. 정보 밀도 medium (full guideline + 변경 highlight).
5. **교수님 (faculty/attending)** — 진료 + 교육 + 연구 mix. 정보 밀도 dense (외래용) + sparse (병동용) 토글 필요.

**Mode-switcher UX 권장**: **Quick-toggle (1탭, 좌상단 모드 칩) + Smart-detect (시간대·위치·로테이션 일정 기반 default 추천) + Profile setting (license tier + 학년/연차 입력 시 default)**. HM01 license tier 와 cross-link: 의대생 license → default 본과생 모드 / 의사 license + 1년차 → 인턴 모드 / 5년차+ → 교수님 모드 (사용자 override 가능).

**Top 3 experimental features**:
1. **C5 가이드라인 변경 diff push** (레지던트 + 교수님) — 임팩트 높음, 이미 search infra 위에 얹기 가능 (effort 중).
2. **EN04 KMLE-가이드라인 양방향 링크** (본과생) — AMBOSS lock-in 모델 한국 정조준, 저작권 안전 (link only).
3. **C2 Drug Dose Adjust (eGFR/Child-Pugh)** (인턴 + 레지던트) — daily activity #1, calc registry 위에 8개 calc 추가 (effort 낮음, SaMD 안전).

---

## 1. 5-Persona deep dive

### 1.1 Persona R — 연구자 (Researcher / MD-PhD / IRB-bound)

#### 1.1.1 프로필
- **이름** (가명): 정혜진 · 38세 · 대학병원 호흡기내과 임상조교수 + 의생명연구원 겸직 · MD-PhD (PhD 만 5년차) · 라보 PI 1, 박사후 연구원 1, 대학원생 3, 전공의 2 (회전).
- **디바이스**: MacBook Pro 16 (논문·통계 메인), 아이패드 프로 (회진·논문 리딩), 아이폰 15 (PubMed alerts, 카카오톡), 데스크탑 워크스테이션 (R 로컬 연산).
- **하루 길이**: 외래 (월·수 오전), 라보 미팅 (화 오후), 논문 작성/리뷰 (목·금 + 야간), IRB 회의 (월 1회), 학회 abstract deadline (분기마다 spike).
- **다음 마일스톤**: 6월 KCR (대한심장학회) 학술대회 oral, 9월 NEJM 1저자 R1 응답, 12월 K-grant proposal 마감.

#### 1.1.2 Day in the life (300자)

**6:30** 아이패드로 PubMed feed 확인. 자기 알림어 (e.g., "interleukin-6 + sarcoidosis"), 라보 키워드, 경쟁 라보 PI 새 paper 3건. NEJM·Lancet 새 issue 빠르게 abstract만 스캔.

**8:00** 외래 시작 (월요일). 환자 18명, 1명당 7분. 신환 1명은 *희귀 폐 hypertension* — 증례 확보 가치 있음, IRB 동의 필요. 차트에 "case-collect" 메모.

**11:30** 라보 미팅. 박사후 1명 RNA-seq DEG 결과 발표. 정혜진은 batch correction 다시 돌리라고 지시. 본인은 ANOVA 의 post-hoc 선택 토론 (Tukey vs Dunnett).

**13:00** 점심 + 논문 R1 응답 (NEJM reviewer #2 의 "consort diagram 수정" + "subgroup analysis 추가"). R 코드 로컬에서 돌림.

**16:00** IRB 신청서 작성 (희귀 폐 hypertension cohort). 동의서 v3 — 변호사 요구 수정 반영. eIRB 시스템에 업로드.

**19:00** 저녁 후 abstract 작성 (KCR oral). 1500자 한계, 결과 figure 2개. 통계가 맞는지 매번 박사후에게 더블 체크.

**22:30** 논문 R1 응답 마무리. 새벽 1시 잠.

#### 1.1.3 Top 5 daily tasks (frequency 순)
1. **논문 검색·리딩** — PubMed feed 알람, NEJM/Lancet/JAMA new issue 표지, 30+ paper/주.
2. **R/Stata 통계 분석** — 본인 직접 (DEG, survival, regression) + 박사후 코드 리뷰.
3. **IRB·grant 문서** — eIRB 신청, 변경 amendment, K-grant proposal, KCR abstract.
4. **학회 abstract·oral 준비** — 분기 spike. KCR/AHA/ATS 마감 한 달 전 야간 작업.
5. **외래 진료** — 주 2회 오전, 본업의 1/3. 임상 신호로 새 가설 발굴.

#### 1.1.4 Top 5 deferred tasks (always behind)
1. **논문 reading list backlog** — Mendeley 에 200+ unread, 일주일에 5개 정도만 실제 읽음.
2. **mentee 논문 첨삭** — 박사후·대학원생 manuscript draft 첨삭 (1주 약속, 2주 지연 default).
3. **CME 평점** — 의사 평생교육 평점 (연 8평점) 미루다 12월 몰아 듣기.
4. **임상 진료지침 update follow-up** — 본인 분야 (호흡기) 가이드라인 신판 안 봄.
5. **Slack/카카오톡 라보 채널 unread** — 박사후 질문 24h+ 묵음.

#### 1.1.5 정보 밀도 선호: **Dense (논문·통계 화면) + Sparse (외래 모드)**
- 외래 7분짜리 모드: 1-page guideline summary + 약물 link → sparse.
- 논문 리뷰 모드: full PDF + citation graph + figure zoom → dense.
- **모드 내 추가 토글이 필요한 유일한 페르소나**.

#### 1.1.6 앱 사용 패턴
- **언제**: 새벽 (PubMed alerts), 저녁 (논문·abstract), 외래 7분 사이 (가이드라인 lookup).
- **얼마나**: 연구 모드 90+ 분/일, 임상 모드 15-30분/일.
- **어디서**: 사무실 데스크탑 메인 (R, eIRB), 아이패드 (회진·논문), 모바일 (PubMed alerts only).

#### 1.1.7 GuideOne 우선순위 5 (연구자 모드)
1. **PubMed/EuroPMC custom alerts** — 키워드·저자·MeSH term 기반, 매일 아침 push (이미 RSS infra → 변환).
2. **Citation manager 통합** — Zotero/Mendeley API export, BibTeX 1탭.
3. **IRB 동의서 builder** — 한국형 eIRB template (서울대·아산·삼성·세브란스·가톨릭 5종 + 기관 IRB 표준), 변경 ammendment 도움이.
4. **통계 helper (effect size + power)** — 흔한 sample size calc + ANOVA post-hoc 가이드 (UI는 점수 카드 같은 input form, 결과는 *값만* — recommendation never).
5. **Manuscript outline (NEJM/Lancet/JAMA 양식)** — IMRD 구조 prefilled, 자기 분야 흔한 cite list.

#### 1.1.8 De-prioritize 2 (연구자 모드)
- **인턴 술기 step-by-step** — 안 씀. UI 에서 hide.
- **KMLE 모의고사** — 본인은 통과한 지 14년. UI 에서 hide.

---

### 1.2 Persona S — 본과생 (M3-M4 / KMLE prep / 폴리클)

#### 1.2.1 프로필
- **이름** (가명): 김지윤 · 24세 · 본과 4학년 · 서울 소재 의대 · 마이너 (안과/이비인후과/비뇨/피부) 로테이션 중 (5월) · 9월 메이저 (내·외·소·산) 시험 + 1월 KMLE 8회차.
- **디바이스**: 아이폰 14, 아이패드 미니 (회진용), 노트북 (메가MD 강의), 흰 가운 주머니에 *Pocket Medicine* + *SNUH Manual* + 야마 노트.
- **하루 길이**: 회진 7시 - 17시 (PK 는 EWS 대기 X), 저녁 KMLE 강의 3-4시간, 학번 카톡 24/7 활성.
- **다음 마일스톤**: 9-12월 본과 4학년 실습 시험 + 다음해 1월 KMLE 본시험.

#### 1.2.2 Day in the life (300자)

**5:50** 알람. 흰 가운 + 학생증 + 청진기 + 아이패드 미니. 7층 의국 도착 6:50.

**7:00** 회진 동행. 교수 + R3 + R1 + 학생 4명. 환자 침대 옆에서 R1 이 1-2분 presentation, 교수가 "어제 ABG 결과는?" 질문. 학생은 듣고 받아 적기만. 가끔 "지윤 학생, 이 환자 진단명은?" 압박 질문.

**8:30** 의국 강의. R3 가 STEMI 가이드라인 30분. 학생은 PPT 캡처 + 야마 노트.

**9:30** 외래 참관. 청진기 1회, 안저경 1회. 나머지는 EMR 화면 어깨 너머.

**12:30** 의국 식당. 동기와 어제 R1 이 알려준 대장암 staging 외울 거 공유.

**13:30** OSCE 시뮬레이션 (CPR 마네킹).

**15:30** 차팅 견습. R1 이 progress note 첨삭. 빨간펜 80% — "Plan 부분은 권고가 아니라 nursing order 수준으로". 좌절감.

**17:00** 회진 정리, 18:00 퇴근.

**19:00-22:30** 카페 메가MD 인강 + 야마. 23:00 잠.

#### 1.2.3 Top 5 daily tasks
1. **KMLE 강의 시청** — 메가MD/퍼스트 인강, 1.5x 속도, 매일 3-4시간.
2. **야마 노트 정리** — 강의 + 회진 들은 약어 정리, 매일 30+ 항목.
3. **회진·외래 참관** — 관찰자, 압박 질문 대비.
4. **OSCE 술기 시뮬** — 주 2회, 마네킹 + 동기 교대.
5. **학번 단톡 정보 공유** — 야마·족보 PDF, 강의 caption, 시험 후기.

#### 1.2.4 Top 5 deferred tasks
1. **메이저 야마 정리** — 마이너 로테이션 중이라 메이저는 미뤄짐.
2. **OSCE 12 station full 시뮬** — 동기 모이기 어려움, 1대1 연습만.
3. **임상 추론 pratice** — 야마 외 case-based 사고 부족.
4. **학회 가이드라인 직접 읽기** — 학교 IP 차단 + 30페이지 PDF 부담.
5. **선배 멘토 미팅** — 본과 4학년 선배 인턴 인계 받고 싶지만 일정 안 맞음.

#### 1.2.5 정보 밀도 선호: **Sparse (1-page 요약)**
- 30페이지 PDF 못 읽음. 야마 = 1페이지 1개념.
- 점수 계산기 input 화면 = 5초 안에 완료.
- 1-tap KMLE 확장 (객관식 답 + 해설).

#### 1.2.6 앱 사용 패턴
- **언제**: 회진 5초 룩업 (약어), 강의 2-4시간 시청, 카페 야간 야마 정리.
- **얼마나**: 30-60분/일 (시험 임박 시 3-4시간).
- **어디서**: 병원 (룩업), 카페·도서관 (야마·강의), 자취방 (자기 직전).

#### 1.2.7 GuideOne 우선순위 5 (본과생 모드)
1. **회진 5초 룩업** (이미 F210 search 6ms p95) — 약어/진단명 → 1줄 정의 + 1탭 KMLE 확장.
2. **KMLE 모의고사 모드** — AMBOSS qbank 한국판, 가이드라인 권고 §X.Y 매칭 (저작권 안전: link).
3. **야마 카드 자동 생성** — 회진/강의에서 본 약어 → FSRS 카드 자동 생성 (EDU01 위에).
4. **OSCE 시나리오 + 동기 study group** — 12 station roleplay, 동기 페어링 매칭.
5. **학생 SOAP 노트 템플릿** — 우리과 (내·외·소·산) 양식 + R1 이 빨간펜 치는 항목 미리 prompts.

#### 1.2.8 De-prioritize 2 (본과생 모드)
- **IRB 동의서 builder** — 학생은 IRB 안 씀.
- **외래 5분 진료 카드** — 학생은 진료권 X.

---

### 1.3 Persona I — 인턴 (PGY-1 / rotation across 분과)

#### 1.3.1 프로필
- **이름** (가명): 박민준 · 26세 · PGY-1 (3월 시작, 5월 현재 응급실 로테이션) · 서울 BIG-5 1곳 · 다음 달 (6월) 외과·소아·정형 순환.
- **디바이스**: 갤럭시 S24 (병원 EMR 모바일 호환), 카카오워치 (당직 호출), 흰 가운 주머니에 *SNUH Manual* + *Sanford Guide* + 펜 5개.
- **하루 길이**: 7시 회진 - 18시 인계 - 24시간 당직 주 1-2회. 평균 수면 4-5시간, 30시간 연속 근무 후 반응속도 ↓.
- **다음 마일스톤**: 12월 인턴 평가 → 다음해 3월 전공의 (R1) 입국 (지망과 결정 임박).

#### 1.3.2 Day in the life (300자)

**6:30** 의국 도착. 어제 당직자 인계 5분 훑어. 새벽 채혈 결과 EMR 비정상 빨간 글씨 체크. STEMI 의심 1명, 신기능 저하 (Cr 2.3→2.8) 1명.

**7:00** 회진. R3 가 환자 7명 brief. "Bed 24 BUN/Cr 28/2.8, urine 0.3 cc/kg/h, KDIGO K+ 모니터링". 인턴은 다음 panel 어레인지.

**8:30** 응급실 출근. 응급의학과 R2 가 트리아지. 인턴은 채혈 + IV 라인 + ABG + 환자 history.

**10:00** 흉통 환자 도착. R2 가 ECG 보고 "STEMI, cath 콜". 인턴은 IV access + 산소 + aspirin loading + cath lab 콜.

**11:30** 환자 ICU transfer. 인턴이 transfer note 작성 — R3 가 "drug reconciliation 빠졌다" 빨간펜.

**13:00** 점심 김밥. 카카오톡 동기방에 "K+ 5.8 어떻게 처치해?" 질문.

**15:00** 정맥 라인 잡기 어려운 80세 할머니. 4번째 시도 실패. R2 호출 → 1번에 성공.

**17:00** 인계 노트 + 환자 list 정리. 18:00 퇴근.

**21:00** 자취방. 다음 로테이션 (외과) 술기 영상 1시간 시청. 23:00 잠.

#### 1.3.3 Top 5 daily tasks
1. **약물 dose 조정 (eGFR/Child-Pugh)** — 매일 5-10 환자, *생사 결정*. C2 미커버.
2. **술기 (PIVC, Foley, ABGA, NG tube)** — 응급실 모드 매일 5-10건.
3. **응급 1-pager 카드** (sepsis bundle, STEMI, anaphylaxis) — 매일 1-2건.
4. **EMR 차팅 (admission/transfer/discharge)** — 매일 5-10건, R3 빨간펜 frequent.
5. **콜 받기 (당직 시 호출)** — 주 1-2회 24시간 당직, 평균 30+ 콜.

#### 1.3.4 Top 5 deferred tasks
1. **차기 로테이션 prep** — 다음 분과 (외과·소아·정형) 술기 영상, 한 달 전 보기 시작 권장이나 1주 전 몰아보기.
2. **CPX 후기 정리** — 개인 술기 향상용, 매번 미룸.
3. **R 지망 결정** — 3월 모집 마감, 본인 선호도 정리 못 함.
4. **수면** — 30시간 당직 후 회복일 1일도 부족.
5. **운동·식사** — 응급실 김밥 default.

#### 1.3.5 정보 밀도 선호: **Ultra-sparse (5초 룩업)**
- 화면 = 한 손 조작, 흰 가운 주머니에서 꺼내 5초.
- Voice input 환영 (R3 가 말한 약어 → 검색).
- 약물 dose adjust = input 1줄, 결과 1줄.

#### 1.3.6 앱 사용 패턴
- **언제**: 응급실 환자 사이 30초 짬, 인계 5분, 당직 호출 사이.
- **얼마나**: 5-15분/시간, 누적 1-3시간/일.
- **어디서**: 응급실·병동 (모바일), 의국 데스크탑 (차팅 후 잠깐 학습).

#### 1.3.7 GuideOne 우선순위 5 (인턴 모드)
1. **C2 Drug Dose Adjust (eGFR/Child-Pugh)** — 8개 약물 calc, 매일 사용. recommendationKo: never.
2. **술기 simulator (video + step-by-step)** — PIVC, Foley, ABGA, NG, lumbar puncture 5종 + 다음 로테이션 prep.
3. **응급 1-pager 카드 자동 추천** — 환자 증상 키워드 → 가장 가까운 1-pager (sepsis, STEMI, anaphylaxis 등) push.
4. **콜 받기 練習 (paging script)** — R3 호출 받았을 때 first-pass response template + 30 흔한 콜 카테고리.
5. **인계 노트 템플릿** — 우리병원 (Big5 default + custom) 표준 admission/transfer/discharge 양식.

#### 1.3.8 De-prioritize 2 (인턴 모드)
- **연구자 IRB 동의서** — 인턴은 본인 연구 X.
- **교수님 외래 5분 진료 카드** — 인턴은 외래 진료권 제한.

---

### 1.4 Persona Re — 레지던트 (R1-R4 / 전공과 specializing / 보드 시험)

#### 1.4.1 프로필
- **이름** (가명): 이수아 · 30세 · 내과 R3 · 서울 BIG-5 1곳 · 분과 호흡기 fellow 지망 · 다음해 (R4) 분과 6개월 + 외래 6개월.
- **디바이스**: 아이폰 15 Pro, 아이패드 (논문·강의), 노트북 (논문·차팅 보조), 사물함에 *Harrison* (마지막 보는 건 R1 때).
- **하루 길이**: 7시 회진 - 18시 인계 - 한달 당직 4-5회 (R 연차 ↑ 수당 ↓). 외래 fellow 보조 (R3-R4) 주 2회.
- **다음 마일스톤**: 다음해 9월 내과 보드 시험, 그 다음해 호흡기 분과 시험. 2개년 학회 abstract 3건 (KCR + KATRD + 국제).

#### 1.4.2 Day in the life (300자)

**6:50** 의국 도착. 어제 당직자 인계 + 차트 review (환자 8명). R1 이 작성한 night progress note 빨간펜.

**7:30** 회진. R3 (이수아) 가 환자 8명 brief. 교수가 "어제 K+ 5.8 → 오늘 4.7 처치?" 질문, 이수아는 *Kayexalate + insulin/glucose* 답변. 학생·인턴은 받아 적기만.

**9:00** 외래 참관 (호흡기 fellow + R3 보조). 환자 30명 / 4시간. 이수아는 환자 history pre-take + 결과 post-explain. Fellow 가 처방.

**13:00** 점심. 의국 톡방에 "지난주 호흡기 가이드라인 update 봤어? COPD GOLD 2026 변경" 공유.

**14:00** 병동. R1 이 새 입원 환자 1명 admission 작성, R3 가 빨간펜.

**16:00** 학회 abstract 작성 (KCR oral). 본인 case 12명 retrospective. 통계 fellow 에게 부탁.

**19:00** 보드 prep. 분과 호흡기 part 강의 (한국내과학회 강좌) 1시간 + 모의고사 30문제.

**22:00** 논문 reading (NEJM new issue + KATRD 1편). 23:30 잠.

#### 1.4.3 Top 5 daily tasks
1. **R1 차트·노트 첨삭** — admission/transfer/discharge 매일 5-10건.
2. **회진 presenting + 교수 질문 대응** — 매일 8-15 환자.
3. **외래 fellow 보조** — 주 2회 30+ 환자 history + post-explain.
4. **보드 prep** — 매일 1-2시간 강의·모의고사 (특히 R3 후반).
5. **분과 case archive (개인)** — 본인 분과 (호흡기) interesting case 정리 (월 5-10건).

#### 1.4.4 Top 5 deferred tasks
1. **가이드라인 변경 catch-up** — COPD GOLD 2026, GINA 2025, KCR 2025 등 매년 update, follow-up 늦음.
2. **학회 abstract 마감** — 매번 마감 2주 전 시작.
3. **논문 1저자 작성** — R3-R4 의무 1편, 주 4-5시간 deferred.
4. **분과 case archive 외부 공유** — 본인 정리 + 동료 공유, 카카오톡으로만.
5. **CPX·OSCE 후배 교육** — 학생·인턴 멘토링, 시간 부족.

#### 1.4.5 정보 밀도 선호: **Medium (full guideline + 변경 highlight)**
- 가이드라인 full 읽음 (인턴보다 깊이), 변경 부분 highlight.
- 보드 prep = 객관식 + 해설 + 가이드라인 link.
- 케이스 아카이브 = full chart export.

#### 1.4.6 앱 사용 패턴
- **언제**: 회진 사이 (룩업), 외래 휴식 (push), 저녁 (보드 prep), 야간 (논문).
- **얼마나**: 60-120분/일.
- **어디서**: 병원 (룩업·차팅), 자취방 (보드·논문).

#### 1.4.7 GuideOne 우선순위 5 (레지던트 모드)
1. **C5 가이드라인 변경 diff push** — 본인 분과 (호흡기·심장 등) 가이드라인 신판 → 변경 사항 highlight.
2. **보드 prep qbank** — 한국내과학회/외과학회/소아과학회 모의고사 + 가이드라인 §X.Y link.
3. **분과 case archive (개인 + workspace 공유)** — 본인 case → 동료/후배 공유 (HM05 hospital tip card 위에).
4. **R1 첨삭 helper** — admission/transfer/discharge 차트 자동 lint (drug reconciliation, ICD code, 누락 panel).
5. **학회 abstract 마감 트래커 + outline** — KCR/KATRD/AHA/ATS deadline calendar + IMRD outline.

#### 1.4.8 De-prioritize 2 (레지던트 모드)
- **KMLE 모의고사** — 통과한 지 4-5년.
- **PIVC 술기 영상** — 인턴 시절 졸업.

---

### 1.5 Persona F — 교수님 (Faculty / Attending — 진료 + 교육 + 연구 mix)

#### 1.5.1 프로필
- **이름** (가명): 최정수 · 52세 · 대학병원 내과 정교수 (호흡기) · 의대 부속 박사후 멘토 · 학회 임원 (KATRD 학술이사) · 평생교육 주관 · 외래 주 3회.
- **디바이스**: 아이폰 15 Pro Max, 아이패드 프로 (회진·외래·논문 첨삭), 사무실 데스크탑 (강의·grant·논문 review), 노트북 (출장 학회).
- **하루 길이**: 7시 회진 (대학원생·R3 동행) - 외래 9-13시 또는 강의 - 14시 학회 미팅·grant - 18시 퇴근. 당직 X (교수 면제), 야간/주말 논문 review·grant 작성.
- **다음 마일스톤**: 6월 KCR/KATRD 학술대회 keynote, 9월 K-grant proposal 마감, 12월 의대 strategic plan.

#### 1.5.2 Day in the life (300자)

**6:30** 아이패드 PubMed alert + 본인 분야 (호흡기) 새 paper. NEJM/Lancet 표지 빠르게.

**7:30** 회진. 교수 (본인) + R3 + R1 + 학생 4명. 환자 12명. R3 가 brief, 교수는 "어제 ABG → 오늘 호흡기능검사 결과는?" 압박 질문.

**9:00** 외래 30명 / 4시간. 환자 1명당 7-8분. EMR + GuideOne side-by-side (eGFR 별 약물 dose, 학회 가이드라인 §X.Y 확인).

**13:00** 점심 + 의국 회의. 다음 주 M3-M4 강의 자료 (호흡기 30분) PPT 검토.

**14:00** 학회 (KATRD) 학술이사 zoom 미팅. 다음 학술대회 program 결정.

**15:30** 박사후 manuscript R1 review (NEJM resubmission). 교수가 reviewer #2 응답 정확성 점검.

**17:00** 학생 OSCE 채점 (호흡기 station 12명). 한 명당 3분, 36분.

**18:00** 퇴근.

**20:00** 집. K-grant proposal section 3 (preliminary data) 작성. 22:00 와인 + 논문 reading.

**23:30** 잠.

#### 1.5.3 Top 5 daily tasks
1. **외래 진료 (주 3회)** — 30+ 환자 / 회, 1명 7-8분, GuideOne side-by-side.
2. **회진 + 교육** — R3·R1·학생 동행, 압박 질문 + 교육 mix.
3. **연구 (논문 review/grant/abstract)** — 매일 1-3시간, 주말 + 야간.
4. **학회 직무 (학술이사·심사위원)** — 주 1-2회 zoom + 분기 학술대회.
5. **CME 강의 + 학생 강의** — 분기 1-2회 + 매주 의대생 강의.

#### 1.5.4 Top 5 deferred tasks
1. **CME 평점 등록** — 본인 평점 + 운영하는 강의 평점 입력 매번 미룸.
2. **mentee 논문 첨삭** — 박사후·R3 manuscript 1주 약속, 2-3주 default.
3. **OSCE 시나리오 build** — 새 station 만들기, 매년 1-2개 미룸.
4. **의국 행정 (수련 기록·평가)** — R 평가 매월 마감, 매번 마감 직전.
5. **개인 운동·취미** — 주말 출장·논문으로 잠식.

#### 1.5.5 정보 밀도 선호: **Dense (외래용 full guideline) + Sparse (병동용 1-pager)**
- 외래: full guideline 텍스트 + figure + 약물 link → dense.
- 병동: 1-pager 1탭 → sparse.
- 강의용: 학생용 1-page 요약 → sparse.

#### 1.5.6 앱 사용 패턴
- **언제**: 외래 환자 사이 30초, 회진 룩업, 논문 review 야간.
- **얼마나**: 30-60분/일 (외래 일에 ↑).
- **어디서**: 외래실 (아이패드 EMR side-by-side), 사무실 (데스크탑 grant), 출장 (노트북 학회).

#### 1.5.7 GuideOne 우선순위 5 (교수님 모드)
1. **외래 5분 진료 카드** — 흔한 30 진단 (COPD/asthma/HTN/DM/etc.) 학회 가이드라인 §X.Y 1탭, recommendationKo never.
2. **강의 케이스 빌더** — 본인 환자 익명화 → 학생용 케이스 + question + answer key 자동 생성.
3. **OSCE 시나리오 templates** — 12 station 표준 + 본인 분야 커스텀 추가.
4. **학회 abstract 트래커 + 후배 멘토링** — KATRD/KCR 마감 calendar + mentee 논문 progress 트래커.
5. **CME 평점 자동 트래킹** — 본인 + 운영 강의 평점 입력 OCR (KMA 평점 사이트 1탭 export).

#### 1.5.8 De-prioritize 2 (교수님 모드)
- **인턴 술기 step-by-step** — 안 씀. UI hide.
- **KMLE 모의고사** — 본인 통과한 지 25년.

---

## 2. Mode-switcher UX design

### 2.1 Setting (one-time) vs Quick-toggle?

**권장: Quick-toggle (1탭, 좌상단 모드 칩)** — 이유:
- **연구자 + 교수님은 외래 / 논문 모드 전환** 매일 발생 (정보 밀도 dense ↔ sparse).
- **인턴은 응급실 / 병동 / 의국 transition** 매시간 발생.
- 본과생·레지던트는 mode 가 안정적이나 *학사 일정 spike* (시험 임박 시 KMLE 모드, 평소 회진 모드) 가 있어 toggle 필요.
- **One-time setting** 으로 가두면 "인턴 박민준이 응급실 → 외과 transition 후" 다시 setting 진입해야 하는 마찰.

**예외**: license tier (HM01) 와 학년/연차 → **first-launch onboarding 에서 default 추천** (one-time), 그 후엔 quick-toggle.

### 2.2 Mode-switcher 위치 — Profile / Quick-action / Smart-detect?

**권장: Hybrid 3-layer**

| Layer | 위치 | 트리거 | 사용 빈도 |
|---|---|---|---|
| L1 — Profile setting | Settings → Mode | One-time onboarding 시 | 1회/사용자 |
| L2 — Quick-toggle chip | 모든 화면 좌상단 chip ("연구자 ▾" 등) | 1탭 → modal | 1-3회/일 |
| L3 — Smart-detect prompt | 시간대·요일·로테이션 일정 기반 banner | "지금 응급실 모드로 전환할까요?" | 0-2회/일 |

**Smart-detect 입력 신호**:
- 시간대 (외래 시간 = 교수님/연구자 → 외래 모드).
- 요일 (월·수·금 외래 vs 화·목 라보 — 연구자).
- 로테이션 일정 (연·월별 일정 입력 시 자동 — 인턴/레지던트).
- 위치 (응급실 vs 병동 vs 외래실 — *v1.5+ 옵션, prompt 권장 first*).
- License tier (HM01 의대생 → 본과생 default).

**리스크**: smart-detect 가 *틀리면 짜증* — 항상 "해제" 옵션 제공, 3번 dismiss 시 자동 disable.

### 2.3 Cross-mode 항상 visible vs Mode-specific?

| 항목 | Cross-mode (항상) | Mode-specific |
|---|---|---|
| 검색 (F210) | ✅ 항상 visible | — |
| 점수 계산기 (calc registry 63개) | ✅ 항상 visible | 모드별 default 픽 (인턴=eGFR, 교수=GRACE 등) |
| 약물 dose (C2) | ✅ 항상 visible | 모드별 default 약물 셋 (인턴=항생제+이뇨, 교수=호흡기 흔한 약) |
| 면책 (F120/F121) | ✅ 항상 visible (legal req) | — |
| 사진 검색·OCR (F250) | ✅ 항상 visible | — |
| 학회 deep-link 인덱스 (F100) | ✅ 항상 visible | 모드별 default 학회 (호흡기 = KATRD 우선) |
| KMLE 모의고사 | ❌ | 본과생 only |
| 술기 simulator | ❌ | 인턴 only (R1 까지 보조 visible) |
| IRB·grant builder | ❌ | 연구자 + 교수님 |
| 보드 prep qbank | ❌ | 레지던트 only |
| 강의·OSCE 빌더 | ❌ | 교수님 only |
| 가이드라인 diff push | ❌ | 레지던트 + 교수님 (인턴은 opt-in) |

### 2.4 Default mode by license tier (HM01 round-87)

| HM01 license | 기본 default mode | Cross-link 신호 |
|---|---|---|
| 의대생 license | 본과생 (M3-M4) | 학년 입력 시 M1-M2 = "예비 본과생" sub-mode |
| 의사 license + 1-2년차 | 인턴 (PGY-1) | 사용자 입력 (PGY-1/PGY-2/R1) override |
| 의사 license + 3-5년차 | 레지던트 (R1-R4) | 분과 (호흡기/심장/소화 등) 추가 입력 |
| 의사 license + 5+년차 | 교수님 또는 연구자 | 사용자 선택 (faculty / researcher / both) |
| 의사 license + MD-PhD bit | 연구자 toggle 추가 | researcher 모드는 dual (faculty + researcher) |

**Edge case**: 본과 4학년이 1월 KMLE 합격 후 3월 인턴 입국 — *2개월 transition 기간* 에 사용자가 mode 직접 변경 (smart-detect 보정).

---

## 3. Experimental features per mode (10-15 ranked)

### 3.1 연구자 (Researcher) — 5 features

| # | Feature | Impact (1-5) | Effort (1-5) | Persona fit | SaMD safety | Score |
|---|---|---|---|---|---|---|
| R1 | PubMed/EuroPMC custom alerts | 5 | 2 | 5/5 | safe (link only) | **15** |
| R2 | Citation manager 통합 (Zotero/Mendeley export) | 4 | 2 | 5/5 | safe | **12** |
| R3 | IRB 동의서 builder (Big5 + 표준) | 5 | 4 | 5/5 | safe (form only) | **10** |
| R4 | 통계 helper (sample size, post-hoc) | 4 | 3 | 4/5 | safe (값만, recommendation X) | **9** |
| R5 | Manuscript outline (NEJM/Lancet/JAMA) | 3 | 2 | 4/5 | safe | **8** |

### 3.2 본과생 (Student) — 3 features

| # | Feature | Impact | Effort | Persona fit | SaMD safety | Score |
|---|---|---|---|---|---|---|
| S1 | KMLE 모의고사 + 가이드라인 § 매칭 | 5 | 3 | 5/5 | safe (link only, AMBOSS 모델) | **13** |
| S2 | 야마 카드 자동 생성 (FSRS 위에) | 4 | 2 | 5/5 | safe | **12** |
| S3 | 동기 study group + OSCE 페어링 | 3 | 4 | 4/5 | safe (social) | **6** |

### 3.3 인턴 (Intern) — 3 features

| # | Feature | Impact | Effort | Persona fit | SaMD safety | Score |
|---|---|---|---|---|---|---|
| I1 | C2 Drug Dose Adjust (eGFR/Child-Pugh, 8 약물) | 5 | 1 | 5/5 | safe (recommendationKo never) | **18** |
| I2 | 술기 simulator (PIVC/Foley/ABGA + 영상) | 4 | 3 | 5/5 | safe (영상은 link, 자체 X) | **10** |
| I3 | 콜 받기 練習 (paging script + 30 흔한 콜) | 4 | 2 | 5/5 | safe (script only) | **12** |

### 3.4 레지던트 (Resident) — 3 features

| # | Feature | Impact | Effort | Persona fit | SaMD safety | Score |
|---|---|---|---|---|---|---|
| Re1 | 보드 prep qbank (내·외·소·산 + 분과) | 5 | 4 | 5/5 | safe (link only) | **10** |
| Re2 | 분과 case archive (개인 + workspace 공유) | 4 | 3 | 5/5 | medium (PHI 마스킹 필수) | **9** |
| Re3 | C5 가이드라인 변경 diff push | 5 | 2 | 5/5 | safe (link only) | **15** |

### 3.5 교수님 (Faculty) — 3 features

| # | Feature | Impact | Effort | Persona fit | SaMD safety | Score |
|---|---|---|---|---|---|---|
| F1 | 강의 케이스 빌더 (PHI 마스킹 자동) | 4 | 4 | 5/5 | medium (PHI 마스킹) | **8** |
| F2 | OSCE 시나리오 templates | 3 | 3 | 4/5 | safe | **6** |
| F3 | 학회 abstract 트래커 + 후배 멘토링 | 4 | 2 | 5/5 | safe (calendar + tracker) | **12** |

### 3.6 종합 ranked top 15

| 순위 | Feature | Mode | Score | Sprint 권장 |
|---|---|---|---|---|
| 1 | I1 — C2 Drug Dose Adjust | 인턴 + 레지던트 | 18 | Sprint 4A (즉시) |
| 2 | R1 — PubMed alerts | 연구자 + 교수 | 15 | Sprint 5 |
| 3 | Re3 — 가이드라인 diff push | 레지던트 + 교수 | 15 | Sprint 4B |
| 4 | S1 — KMLE 모의고사 + § 매칭 | 본과생 | 13 | Sprint 5 |
| 5 | S2 — 야마 카드 자동 생성 | 본과생 | 12 | Sprint 5 |
| 6 | R2 — Citation manager | 연구자 | 12 | Sprint 6 |
| 7 | I3 — 콜 받기 練習 | 인턴 | 12 | Sprint 5 |
| 8 | F3 — 학회 abstract 트래커 | 교수 + 레지던트 | 12 | Sprint 6 |
| 9 | I2 — 술기 simulator | 인턴 | 10 | Sprint 5 |
| 10 | R3 — IRB 동의서 builder | 연구자 + 교수 | 10 | Sprint 6 |
| 11 | Re1 — 보드 prep qbank | 레지던트 | 10 | Sprint 6 |
| 12 | R4 — 통계 helper | 연구자 | 9 | Sprint 7 |
| 13 | Re2 — 분과 case archive | 레지던트 | 9 | Sprint 7 |
| 14 | F1 — 강의 케이스 빌더 | 교수 | 8 | Sprint 7 |
| 15 | R5 — Manuscript outline | 연구자 | 8 | Sprint 7 |

**SaMD safety 요약**: 전 feature 가 link/text/calc 만, *recommendation/treatment 결정 X*. PHI 위험 있는 Re2 (case archive), F1 (강의 케이스), R3 (IRB) 는 자동 마스킹 + reviewer sign-off + audit log 필수.

---

## 4. Cross-mode shared baseline (universal foundation)

5개 모드 전부에서 항상 visible / 같은 동작:

| 항목 | 이유 |
|---|---|
| **F100 학회 가이드라인 deep-link 인덱스** | 모든 모드의 *진실의 원천*. 본과생·인턴은 link 만, 레지던트·교수는 full + 변경 diff. |
| **F210 검색 (6ms p95)** | 모든 모드가 사용. 모드별 default 결과 ranking 만 다름. |
| **점수 계산기 (63 calc, recommendationKo never)** | 인턴 daily, 본과생 OSCE, 레지던트 보드, 교수 외래 — 전부 사용. |
| **약물 검색 + DUR (HIRA OpenAPI)** | 인턴·레지던트·교수 모두 daily. 본과생도 야마 정리에 사용. |
| **F120/F121 면책 + 의료기기 회피 가드** | Legal requirement, 어떤 모드도 우회 X. |
| **F240 offline cache** | 비수도권·당직·출장 — 모든 모드 reliability 기반. |
| **HM01 license tier 인증** | 모든 모드의 entry point. 의대생/의사 두 tier. |
| **HM02 hospital config (Big5 + default)** | 인턴·레지던트·교수의 D2B target, sepsis bundle 시간 등 hospital 별 다른 임계점. |
| **F250 사진 검색 + OCR** | 모든 모드의 fast lookup (회진 보드, 외래 EMR 캡처). |
| **HM03 9-부서 모드 (orthogonal)** | 같은 인턴이라도 응급실 vs 외과 vs 소아 — 부서 모드는 별도 layer. |

**Anti-foundations** (모드 간 다른 default, 같은 코드):
- 정보 밀도 default (본과생/인턴 sparse, 연구자/교수 dense).
- 첫 화면 home wiring (HM03 위에 role mode lens).
- Default 학회 우선순위 (호흡기 fellow = KATRD 우선, 외과 R = KSS 우선 등).

---

## 5. Implementation 권장 (HM06 안)

### 5.1 데이터 모델 추가
```typescript
// HM01 위에 추가
type LicenseTier = "student" | "physician";
type RoleMode = "researcher" | "student-m3m4" | "intern-pgy1"
              | "resident-r1r4" | "faculty-attending";
type DepartmentMode = "ER" | "IM" | "Sx" | "Peds" | "Anesth"
                    | "Psych" | "FM" | "Intern" | "Student"; // HM03

interface UserProfile {
  licenseTier: LicenseTier;
  roleMode: RoleMode;          // 새로 추가 (HM06)
  departmentMode: DepartmentMode; // HM03 그대로
  yearOfTraining?: number;     // 1-30
  specialty?: string;           // "pulmonology" 등
  hospitalConfig: HospitalId;  // HM02
}
```

### 5.2 UI element
- 좌상단 mode chip: 연구자/본과생/인턴/레지던트/교수 5종 (글자 색 + 아이콘).
- 1탭 → modal (5 mode + sub-options).
- Smart-detect banner: 화면 상단 1줄 "지금 응급실 모드로 전환할까요? [전환] [지금은 X]"
- Settings → Mode tab: license tier + 학년/연차 + 분과 + smart-detect on/off.

### 5.3 Sprint sequencing
- **Sprint 4A** (즉시, 4주): I1 (C2 Drug Dose), HM06 mode chip + onboarding.
- **Sprint 4B** (다음 4주): Re3 (가이드라인 diff), 부서×역할 cross 매트릭스.
- **Sprint 5** (8주 후): S1 (KMLE), S2 (야마), I2 (술기), I3 (콜), R1 (PubMed alerts).
- **Sprint 6** (12주 후): R2/R3 (citation/IRB), Re1 (보드 qbank), F3 (학회 트래커).
- **Sprint 7** (16주 후): R4/R5, Re2 (case archive), F1/F2 (강의/OSCE 빌더).

---

## 6. Risks & open questions

1. **Mode misclassification 리스크** — 본과생이 "교수님 모드" 로 잘못 들어가 외래 5분 카드 사용 → 환자 피해 가능성. Mitigation: license tier + 면허 인증 (F310) 필수.
2. **Smart-detect 부정확** — 위치/시간 신호가 항상 맞지 않음 (off-call 의 인턴이 카페에서 공부 = 학생 모드 추천하면 안 맞음). Mitigation: prompt only, never silent switch.
3. **모드 간 데이터 격리** — 연구자 모드에서 IRB 동의서, 교수 모드에서 강의 케이스 — PHI 위험. Mitigation: mode 별 access policy + audit log.
4. **모드 × 부서 cross-product 폭발 (45 조합)** — v1 은 cross 기본 default 만, 사용자 customization 은 v1.5+.
5. **법적 해석** — "교수님 모드" 가 Specialist advice 로 해석될 수 있음. Mitigation: 모든 모드에 동일 면책 (F120/F121).

---

## 7. Sources

### 한국 의료 수련 자료
1. **나무위키 — 전공의·인턴·레지던트** ([namu.wiki/w/전공의](https://namu.wiki/w/%EC%A0%84%EA%B3%B5%EC%9D%98)) — 한국 전공의 수련체계, 연차별 업무, 빅5 구조.
2. **메디게이트 뉴스 — 의료 수련체계 칼럼** ([medigatenews.com](https://medigatenews.com/)) — 인턴·전공의 업무 분담, 2024-25 의료 대란 후 변화.
3. **메디스태프 — 의사 익명 커뮤니티** ([medistaff.co.kr](https://medistaff.co.kr/)) — 인턴·전공의 daily 업무 thread, 사직 정보, 의국 톡 대체 욕구.
4. **brunch.co.kr 인턴 일기 다수** — 인턴 30시간 당직 후 반응속도, 술기 실패 후 R 호출 패턴.
5. **KMER — 한국의학교육평가원** ([kmer.or.kr](https://kmer.or.kr/)) — KMLE 출제 기준, 본과 4학년 학사 일정, OSCE 12 station 표준.
6. **대한의사협회 KMA-CME** ([kmacme.com](https://kmacme.com/)) — 의사 평생교육 평점 (CME) 운영, 교수님 모드의 평점 트래킹 베이스.
7. **대한의학회 KAMS** ([kams.or.kr](https://kams.or.kr/)) — 학회 가이드라인 표준, RIGHT-checklist 감사 ([JKMS 2021](https://jkms.org/pdf/10.3346/jkms.2021.36.e35)).
8. **대한내과학회 보드 시험 안내** ([kaim.or.kr](https://kaim.or.kr/)) — 레지던트 모드 보드 prep 베이스라인.
9. **서울아산병원 뉴스룸** ([news.amc.seoul.kr](https://news.amc.seoul.kr/)) — Big5 EMR (AmcEMR) 운영, fellow + R3 외래 보조 패턴.
10. **서울대 의대 강의 일정** ([medicine.snu.ac.kr](https://medicine.snu.ac.kr/)) — 본과 4학년 마이너 → 메이저 → KMLE 학사 일정 reference.

### 글로벌 medical training benchmark
11. **AAMC — Curriculum Inventory** ([aamc.org](https://www.aamc.org/)) — 미국 medical student M3-M4 lifecycle, AMBOSS lock-in 모델 비교.
12. **ACGME — Resident milestones** ([acgme.org](https://www.acgme.org/)) — 미국 PGY-1~5 milestone, 한국 인턴/레지던트 매핑 reference.
13. **AMBOSS qbank model** ([amboss.com](https://www.amboss.com/)) — 의대생 → 인턴 → 레지던트 lifecycle 단일 앱 lock-in 사례.
14. **NEJM Resident 360** ([resident360.nejm.org](https://resident360.nejm.org/)) — 글로벌 레지던트 보드 prep, case archive 모델.
15. **Tonic App (140k physicians, EU)** ([tonic-app.com](https://tonic-app.com/)) — AI 임상 동반자, 한국 정조준 reference.

### 정책·법·SaMD
16. **MoHW EMR 인증제 2주기** ([k-his.or.kr](https://k-his.or.kr/menu.es?mid=a10201010200)) — 한국 EMR 표준 push, 5년+ interop.
17. **HIRA DUR API** ([opendata.hira.or.kr](https://opendata.hira.or.kr/)) — 약물 dose 베이스라인.
18. **MFDS SaMD guidance KR** ([mfds.go.kr](https://www.mfds.go.kr/)) — 점수 계산기 SaMD 회피 reference.

(주: 본 문서의 수치·통계는 2026-04 ~ 2026-05 기준 공개 자료. 실제 인터뷰 (2026-06-2026-07 예정) 로 검증·갱신.)
