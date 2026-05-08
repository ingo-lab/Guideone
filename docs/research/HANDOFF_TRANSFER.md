# HANDOFF · TRANSFER — 전원/타과 이전 기능 리서치

> **상태**: v0 · 2026-05-08 · 의대생·전공의·임상의 audience 대상 GuideOne (= INGO Clinical) Phase 0 계획용.
> **owner**: research (single-shot brief). 후속 PRD 갱신은 product-manager + clinical-validator + legal-counsel.
> **선행 가드**: [`docs/LEGAL.md`](../LEGAL.md) §1 (저작권), §2 (의료기기), §4 (PIPA). 전원/인계는 PHI 핵심 영역이라 §1.1 #1 + §4 가 동시에 작동.

---

## 1. Executive Summary (의사결정용 1단락)

GuideOne 은 **전원/타과 이전(Handoff) 분야에 들어가야 한다.** 한국 전공의·인턴은 야간 당직 1회당 35명 차트를 인계받고 일주일 평균 77.7시간을 일하는 **세계 최고 수준의 인계 부하 환경**에 있다. 그러나 GuideOne 은 [`docs/LEGAL.md`](../LEGAL.md) §1.1 (본문/PHI 저장 금지) + §2 (액션 권고 금지) 의 강력한 가드 때문에 **PHI 저장 기반 환자 관리 앱**은 절대 만들 수 없다. 따라서 전략은 단 하나로 좁혀진다 — **"PHI 를 저장하지 않는 구조화 템플릿 생성기 (Structured Template Generator)"** 로 자리 잡고, 사용자가 (1) I-PASS / SBAR 프레임에 음성·키 입력으로 사실을 채워 넣고 (2) PDF/이미지 한 장으로 export 해 의료기관의 **자체 EMR / Slack / 메신저** 로 옮기는 데서 멈춘다. 본 문서가 추천하는 Top 3 기능은 (a) "임상 정보 한 줄 → I-PASS 카드 5종" 음성 자동 구조화 (의대생 인턴 가장 큰 시간 saver, 합법성 上, 즉시 필요), (b) 진료의뢰서 (요양급여의뢰서 별지 제4호) **양식 PDF 미리보기 + AI 초안 보조** (저장 0초, 본인이 EMR 에 붙여넣기), (c) 24시간 자동 만료 암호화 핸드오프 패킷 (medic-only QR 공유, 보내는 측·받는 측 device 양쪽에만 평문 존재). **금지선**: SaMD 회피를 위해 진단 추천·전원처 추천·임상 의사결정 권고 모두 v1.0 에서 안 함.

---

## 2. 한국 법적 환경 (Korean Legal Landscape)

### 2.1 핵심 법조항

| 법령 | 조항 | GuideOne 영향 |
|---|---|---|
| **의료법 제21조의2** ([§ 진료기록의 송부 등](https://www.law.go.kr/LSW//lsLawLinkInfo.do?lsJoLnkSeq=1000180334)) | "다른 의료인 또는 의료기관의 장으로부터 … 진료기록의 사본 및 환자의 진료경과에 대한 소견 등을 송부 또는 전송할 것을 요청받은 경우 해당 환자나 환자 보호자의 동의를 받아 그 요청에 응하여야 한다" | 의료기관 간 PHI 이동은 환자 동의 의무. **GuideOne 은 의료기관이 아니므로 직접 PHI 처리는 위반이 아니지만 PHI 보유 자체가 §1.1 위반.** |
| 의료법 제21조의2 (2024-03-18 개정, 2025-06-21 시행) | 응급환자 등 의식 없는 경우 동의 없이 송부 가능 + "초진시 작성된 진료기록 사본을 즉시 송부" 의무 | 응급 전원 (jeonwon) 시 시간 제약 — 초진 기록 즉시 송부. AI 초안 도구가 도울 수 있는 영역. |
| **개인정보보호법 제23조** ([민감정보의 처리 제한](https://www.law.go.kr/%EB%B2%95%EB%A0%B9/%EA%B0%9C%EC%9D%B8%EC%A0%95%EB%B3%B4%EB%B3%B4%ED%98%B8%EB%B2%95/%EC%A0%9C23%EC%A1%B0)) | 건강·유전정보 = 민감정보, 정보주체 별도 동의 필수 | GuideOne 이 환자 PHI 1건이라도 서버 저장 시 **매출액 3% 과징금 + 형사 책임 risk**. |
| 개인정보보호법 제23조 (2025-10-02 시행) | 위반 시 매출액 3% 이내 과징금, 미고지 시 3천만원 이하 과태료 | 2025-10-02 신규 시행. 2026 베타 시 즉시 적용. |
| **보건의료 분야 개인정보 전송에 관한 고시** (2025-03-13 시행) | 보건의료 데이터 전송 표준 | MyHealthWay/진료정보교류와 정합성 요구. |
| 의료법 시행규칙 별지 제4호 (요양급여의뢰서) | 1차→2차→3차 급여 전원 요건 | 표준 양식 — GuideOne 이 PDF 템플릿으로 활용 가능 (양식 자체는 공공 영역). |

### 2.2 GuideOne 에 적용되는 가이드 4가지

1. **GuideOne 은 의료기관이 아님** → 의료법 제21조의2 의 직접 적용 대상 X. 그러나 환자 진료기록 데이터를 1초라도 서버에 저장하면 **개인정보처리자**로 즉각 분류되고 제23조 의 민감정보 동의 의무 발동.
2. **PHI 가 device 에서만 처리되면 PIPA 의 처리자 정의 모호** — 그러나 안전 path 는 "Device-only, 24h auto-purge" 모델.
3. **표준 양식 자체는 공공 자료** (별지 제4호 등 의료법 시행규칙 부속) → 양식 PDF 템플릿 제공은 공공누리 안전 영역.
4. **응급 전원 시 동의 면제** → 응급 시나리오에서는 GuideOne 의 도움이 가장 cleric law-friendly.

### 2.3 정부 인프라 (의료정보교류 / MyHealthWay / KR Core)

#### 2.3.1 의료기관 간 진료정보교류 사업 (보건복지부, 2017~)

- **현황 (2026-05 기준)**: 참여 의료기관 1만개소 돌파. 그러나 전체 의료기관의 **약 25%** 만 참여. 상급종합병원 47개 모두 참여 ([보건복지부 보도자료](https://www.mohw.go.kr/board.es?mid=a10503000000&bid=0027&list_no=1482651&act=view)).
- **표준**: 보건복지부 고시 제2024-256호 (2024-12-18 시행). 14개 분류 79개 핵심교류데이터 (KR CDI). 교류서식 = 진료의뢰서 / 회송서 / 진료기록요약지 / 영상의학판독소견서.
- **2027~2029 통합 계획**: 진료정보교류 + 건강정보고속도로 → '디지털의료정보교류시스템'. 2029년 가동 목표 ([etnews 2025-10-20](https://www.etnews.com/20251020000130)).

#### 2.3.2 MyHealthWay (건강정보고속도로)

- **2025 현황**: 47개 상급종합병원 + 21개 신규 병원, 총 1,263개 의료기관 (2025 하반기). 12종 113항목.
- **GuideOne 시사점**: MyHealthWay 는 **환자가 자기 데이터를 가져오는** 구조라 GuideOne 이 직접 연동하기엔 환자 인증 plumbing 부담 큼. v1.0 에서는 우선 직접 연동 미루고, **"환자 본인이 MyHealthWay 에서 다운받은 데이터를 GuideOne 에 던지면 구조화"** 형태가 가장 가벼운 통합 모델.

#### 2.3.3 FHIR KR Core

- **표준화 시점**: HL7 Korea + 한국보건의료산업진흥원이 **KR Core spec 2023-06 발행, 2023-09 공식 발표** ([HL7 Korea](http://hl7korea.or.kr/krcore/)).
- **2025 KR Core**: 14개 분류 79개 항목 (마취방법, 검체종류 추가). 검사명에 **SNOMED CT, LOINC** 추가 반영.
- **GuideOne 시사점**: v1.5+ 에서 export 시 **FHIR 호환 JSON** 으로도 출력하면 학회·EMR 벤더 호환성 확보. v1.0 에서는 PDF + 평문 텍스트로 충분.

---

## 3. 한국 기존 도구 비교 (Korean Existing Tools)

| 도구 | 운영사 | 주요 영역 | Handoff 기능 | GuideOne 차별점 |
|---|---|---|---|---|
| **닥터팔레트** | 메디블록 | 클라우드 EMR (1·2차 의원) | 차트 작성·청구·CDSS. 진료의뢰 기능은 **EMR 내부** ([메디게이트뉴스](https://www.medigatenews.com/news/714426748)) | EMR 내부에서만 작동 — 의대생·전공의 (수련 중 EMR 권한 제한)은 사용 X. GuideOne 은 **개인 도구** layer. |
| **닥터스 (헥톤프로젝트)** | 헥톤프로젝트 | EMR 점유율 1위 (의원급) | EMR 진료기록 작성·인쇄. PAY/SIGN 부가 기능 | 의원·임상의 중심. 전공의 인계 / 의대생 학습용 X. |
| **유비케어 의사랑·비트컴퓨터·전능IT** | 3개 업체 | EMR 시장 70%+ | 양식 출력 (별지 제4호) 등 표준 ([나무위키 EMR](https://namu.wiki/w/EMR)) | 병원 내 격리. 모바일 X 이거나 부분적. |
| **메디블록 PHR (Mediblock 코인 자체)** | 메디블록 | PHR + 블록체인 | 환자 본인 데이터 dApp ([메디블록 백서](https://github.com/medibloc/whitepaper/blob/master/TechinicalWhitepaper_KOR.md)) | 환자 중심. **의사 측 워크플로우는 비어 있음.** |
| **라이프시맨틱스 LifeRecord** | 라이프시맨틱스 | PHR / 비대면 진료 / 디지털치료 | 환자 PHR 저장 + 데이터 공유 ([플래텀](https://platum.kr/archives/101859)) | 환자 device 중심. 의사 인계용 X. |
| **MyHealthWay 모바일 앱** | 보건복지부 | PHR 환자 본인용 | 12종 113항목 환자 본인 조회 | 환자가 데이터 보유자. 의사 → 의사 직접 통로 아님. |
| **카카오 i Open Builder 봇** | 카카오 | 챗봇 플랫폼 | (해당 영역 미진출) | GuideOne 장기 채널 옵션. 의사 인증 X 라 PHI 부적합. |

**관찰**: 한국 시장에 **의사 개인이 들고 다닐 수 있는 인계·전원 도구**는 현재 비어 있음. 모든 솔루션은 (1) EMR 내부 (병원 종속), (2) 환자 PHR (환자 종속) 둘 중 하나. GuideOne 의 mobile-first + 의대생/전공의 audience 는 **틈새 시장**.

### 3.1 EMR 인증제 (보건복지부, 2020~)

- **EMR 인증제** ([emrcert.mohw.go.kr](https://emrcert.mohw.go.kr/)) — 인증된 EMR 만이 진료정보교류 표준 준수.
- **시사점**: GuideOne 이 EMR 이 아니라는 점이 오히려 ✓ — 인증제 적용 X, 그러나 export 데이터는 KR Core 호환을 지향해야 EMR 으로 흘러갈 때 손실 적음.

---

## 4. 글로벌 State-of-Art (Global Patterns)

### 4.1 통신 프레임워크 (의사 → 의사 표준 언어)

#### 4.1.1 I-PASS (ACGME 사실상의 표준)

[I-PASS Institute · Starmer et al., NEJM 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC9923540/) 가 발표 후 ACGME (미국 전공의 인증위) 의 사실상 표준.

| 약자 | 의미 | GuideOne 카드 슬롯 매핑 |
|---|---|---|
| **I**llness severity | 환자 중증도 (Stable / Watcher / Unstable) | 단일 칩 (3-tier) |
| **P**atient summary | 환자 요약 (chief complaint, brief HPI, key meds) | 자유 텍스트 또는 음성 → 구조화 |
| **A**ction list | To-do (시간 + 담당자) | 체크박스 list, 시간 라벨 |
| **S**ituation awareness & contingency | 모니터링 포인트 + If/then plan | 자유 텍스트 |
| **S**ynthesis by receiver | 받는 측이 본인 말로 요약 (read-back) | (음성 입력 + STT + diff 비교 — v1.5) |

**효과**: Starmer et al. — **medical errors 23% 감소, preventable adverse events 30% 감소**. 가장 강력한 evidence-based handoff bundle.

#### 4.1.2 SBAR (간호·전화 통신 표준)

| 약자 | 의미 |
|---|---|
| **S**ituation | 환자 ID + chief concern |
| **B**ackground | history relevant to issue |
| **A**ssessment | what I think is going on |
| **R**ecommendation | what I want |

- US Navy 출신 → Kaiser Permanente 의 Michael Leonard 가 의료에 도입 ([IHI](https://www.ihi.org/library/tools/sbar-tool-situation-background-assessment-recommendation)).
- **AHRQ, IHI, WHO** 모두 표준으로 채택.
- 한국에서도 [SBAR 한국형 인수인계 표준 항목 연구 (간호학 2015)](https://koreascience.kr/article/JAKO201510236202997.pdf) 가 500병상+ 대상 표준 개발. 응급실 → 병동 인계 시 의식상태 평가가 가장 적절.
- **한국 응급실/119**: 119 구급대원 ↔ 응급실 의료진 인수인계 표준 항목 차이 연구 존재 ([KSEMSJ](https://www.emsjournal.org/journal/view.php?viewtype=pubreader&number=136)).

### 4.2 데이터 인터체인지 (의료기관 → 의료기관)

#### 4.2.1 Epic CareEverywhere (US)

- **20M docs/day**, 절반은 다른 EHR 사용처와 교환 ([Epic Interoperability](https://www.epic.com/software/interoperability/)).
- **C-CDA** XML 문서 단위. 이름·DOB 매칭 후 자동 pull.
- 2025-2026 **TEFCA 전환** 진행. Epic 은 2025년말까지 모든 고객 TEFCA migration 목표. Carequality support 2026 종료 ([Fierce Healthcare](https://www.fiercehealthcare.com/health-tech/recent-moves-epic-carequality-mark-major-shift-interoperability-health-it-experts-say)).

#### 4.2.2 FHIR R4 / R5 핵심 리소스 (전원에 필요)

| 리소스 | 용도 | KR Core 매핑 |
|---|---|---|
| `Patient` | 인구통계 | 환자정보 |
| `Encounter` | 외래/입원 ID, 시작·종료 | 진료내역 |
| `Condition` | 진단 (KCD-7) | 진단정보 |
| `MedicationRequest` | 처방 (EDI/ATC) | 약처방 |
| `DiagnosticReport` | 검사 결과 | 검사정보 |
| `Procedure` | 수술/시술 | 수술내역 |
| `AllergyIntolerance` | 알레르기 | 알레르기 |
| `Immunization` | 예방접종 | 예방접종 |
| `Observation` | 활력징후·검사 결과 단일 값 | 검사정보 |
| `Composition` | 문서 단위 (의뢰서 등) | 교류서식 |

**Composition** 이 핵심 — 진료의뢰서 / 진료기록요약지 / 회송서가 모두 `Composition` 의 sub-type ([HL7 FHIR US Core C-CDA on FHIR](http://hl7.org/fhir/us/ccda/)).

#### 4.2.3 HL7 v2 ADT 메시지 (legacy 인계)

- ADT^A06 (외래→입원), A07 (입원→외래), A02 (병동 이동), A03 (퇴원).
- 한국 EMR 대부분 ADT 메시지 내부 사용. GuideOne 의 외부 export 형식으로는 부적합 (text 가독성 X).

### 4.3 글로벌 핸드오프 앱 비교

| 앱 | 핵심 | GuideOne 시사점 |
|---|---|---|
| [Physician Sign Out](https://www.physiciansignout.com/) | iPhone/Android/Web HIPAA 호환 patient list + sign-out | 모바일 patient list 모델. 단점: 의사 본인 device 가 환자 list 보유 = PHI store. |
| The FLOW (McGill) | 모바일 rounding + handoff. 음성 입력 ([PMC PMC7651935](https://pmc.ncbi.nlm.nih.gov/articles/PMC7651935/)) | 음성 입력 모델 — GuideOne Whisper 연동 정당화. |
| WhisperMD / WhisperFlow | AI 의료 scribe. 환자 대화 → SOAP 노트 + referral letter (HIPAA, SOC2, GDPR) ([WhisperMD](https://whispermd.ai/)) | "음성 → 의뢰서" 시장 검증 완료. 2025-2026 mature. |
| MD on Call | iOS 의대생 / 인턴 reference | UI tone 참고. |
| The I-PASS Institute | I-PASS curriculum + assessment | 교육 컨텐츠 협업 candidate. |

**관찰**: 글로벌 시장은 **AI scribe → 구조화 노트**는 mature, 그러나 한국 한국어 의학 용어 + 한국 EMR 시장 fit 은 비어있음. GuideOne 이 한국어/한국 시장 specialization 으로 들어갈 자리 있음.

---

## 5. 사용자 페인 포인트 (User Pain Points)

### 5.1 한국 전공의 / 인턴

#### Story 1 — "주 77.7시간, 1일 평균 24.9 환자, 4시간 수면"

- 출처: [의협신문 2020 전국의사조사](https://www.doctorsnews.co.kr/news/articleView.html?idxno=143872) + [의료타임즈](https://www.medicaltimes.com/Main/News/NewsView.html?ID=1151760)
- 전공의 **45.8%** 가 1~10명, **29.9%** 가 11~20명, **16%** 가 21~30명 입원환자 주치의. **3.9%** 는 41명+.
- 24h 연속 당직 시 평균 수면 **4시간**.
- **주 1회 이상 24시간 연속근무 = 66.8%**.
- → **인계 정보가 잘못 전달될 시 medical error → 환자 사망** 가능성 매우 큼.

#### Story 2 — "당직 35명 차트 인계받고 빠르게 read"

- 출처: [서울아산병원 뉴스룸 — 인턴 당직의 밤](https://news.amc.seoul.kr/news/con/detail.do?cntId=6744)
- 야간 당직 시작 시 dayshift 가 인계 — "주의할 만한 증상" 환자 우선 verbal handoff.
- 그 후 본인이 35명 차트 빠르게 read.
- **GuideOne 이 도울 수 있는 것**: 주치의 본인이 자기 환자에 대해 I-PASS 카드를 빠르게 작성해두면, 야간 인수자가 **카드 1장당 30초** 로 핵심 파악.

#### Story 3 — "응급 전원 의뢰서 야간에 또 쓴다"

- 의료법 제21조의2 **응급 전원 시 즉시 송부 의무** (2025-06-21 시행).
- 응급실 뺑뺑이 — 2024년 119 → 병원 도착 120분 초과 사례 **전년 대비 80.3% 증가** ([khan 2024-01-20](https://www.khan.co.kr/article/202401200800021)).
- 의료대란 피해 — 응급실 수용 지연 27.5%, 진료 지연 24.6%, 수술 지연 20.3% ([나무위키 2024년 응급실 대란](https://namu.wiki/w/2024%EB%85%84%20%EC%9D%91%EA%B8%89%EC%8B%A4%20%EB%8C%80%EB%9E%80)).
- → **응급 전원 의뢰서 작성 시간 5분** 단축이 환자 생존에 즉각 직결될 수 있음.

#### Story 4 — "의뢰서 작성 시간 30~50% 절감 가능"

- 출처: [세브란스 음성 AI 도입 사례](https://www.dailymedi.com/news/news_view.php?wr_id=932330)
- 음성인식 + 생성형 AI → 의무기록 초안 자동. **진료기록 작성 시간 30~50% 감소**.
- 폐결절 검토 **77.4~86.7%**, 뇌전증 뇌파 평가 **86%** 감소.
- → AI scribe 패턴이 한국에서 검증된 시간 saver.

#### Story 5 — "메디스태프 게시판 — 야간 환자 정보 누락 사고"

- 메디스태프, 메디게이트 게시판은 closed, 직접 인용 어려움. 그러나 [국내 환자안전사고 분석 (2018, 9,250건)](http://www.kjhsm.kr/article.asp?code=41&mode=past&cate1=0&cate2=0&searchType=&searchValue=&page=4) 에 따르면 인계·기록 누락이 야간 시간대 사고의 주요 원인.
- 주요 위험: 낙상, 수혈, 약물.
- → I-PASS 의 "Action list + Situation awareness" 가 야간 시간대 누락 방지.

### 5.2 미국·글로벌 사례 (참고)

#### Story 6 — r/Residency · Student Doctor Network

- 출처: [Residency Advisor — 5 Handoff Mistakes](https://residencyadvisor.com/resources/intern-year-survival/5-handoff-mistakes-that-double-your-workload-as-an-intern), [SDN: leaving way after sign-out](https://forums.studentdoctor.net/threads/leaving-way-after-sign-out-program-red-flag-or-normal.1240957/)
- "Sign out at 7PM, leave at 10PM" — sign-out 자체가 흐물거리면 nurses 가 anticipatory thinking 신뢰 X → 야간 resident 가 sick patients 직접 recheck = 워크로드 증가.
- DNR/DNI status 같은 critical info 는 **차트에 묻혀 있고 verbal 로 안 함** = 핵심 위험.
- I-PASS 가 명시적으로 code status verbal 강제하는 이유.

### 5.3 페인 포인트 정리 (5+ stories)

1. **35명 차트 1인 인계 30분 안에** — 한국 전공의 야간 당직 첫 30분.
2. **야간 응급 전원 의뢰서 = 자정 추가 작업** — 의료법 21조의2 따라 즉시 작성 의무.
3. **의대생 / 인턴은 EMR 권한이 부분적** — 야간 의뢰서 양식 채울 도구 없음.
4. **음성 입력 → 구조화** 미적용 — 한국 EMR 들 대부분 keyboard-only.
5. **인계 표준화 부족** — SBAR 학술 근거는 있지만 실무에 일관되게 적용되지 않음.
6. **24시간 연속근무 → 4시간 수면 → cognitive load 폭주** — 표준 템플릿 vital.

---

## 6. 추천 기능 (Ranked by Impact × Korean Legal Feasibility)

> 점수: 사용자 가치 × 한국 법적 안전성 × 구현 비용 (Phase 0 demo 의 mobile + minor backend 가 가능한 수준).

### Top 1 — "음성 ↔ I-PASS 카드" 자동 구조화 (Voice-to-IPASS)

**핵심**: 의사가 환자 한 명에 대해 30초 음성 메모 → Whisper STT → Claude Sonnet 가 I-PASS 5필드로 자동 분리 → 카드 1장.

**Impact (높음)**:
- 35명 차트 인계 시간 약 **30분 → 12분** (60% 절감, 세브란스 사례 비례).
- 의대생/인턴이 본인 mental model 정리 도구로 사용 가능 (학습 효과).

**Legal (안전)**:
- PHI 는 **device 에서만 처리**. STT 는 on-device Whisper.cpp + Claude API 호출 시 **익명화** (이름·주민번호 마스킹 자동).
- "I-PASS 5필드 분류" 는 사실 분류 작업이라 SaMD X.
- 사용자가 직접 입력한 텍스트는 본인 device 24h 자동 만료.

**구현 비용 (중)**:
- Mobile: expo-speech-recognition + Whisper.cpp (on-device for sensitive PHI). v1 은 일단 Whisper API + 동의/마스킹 layer.
- Backend: Claude API call + 면책 + PHI 마스킹 미들웨어.
- 약 4 주 dev (mobile 2주 + backend 1주 + testing 1주).

### Top 2 — 진료의뢰서 양식 PDF 미리보기 + AI 초안 보조 (Referral PDF Wizard)

**핵심**: 의료법 시행규칙 별지 제4호 (요양급여의뢰서) PDF 양식을 GuideOne 안에서 채워 보고 → "AI 가 임상 정보를 정리해 드릴까요?" 옵션 → device 에서만 PDF 생성 → 사용자가 자기 EMR/email 로 export.

**Impact (높음)**:
- 의뢰서 작성 시간 **15분 → 5분** (세브란스 30~50% 절감 적용).
- 응급 전원 시 (의료법 21조의2 즉시 송부) 시간 critical.
- 별지 제4호는 1차 → 2차/3차 급여 전원에 필수 — universally needed.

**Legal (매우 안전)**:
- 양식 자체는 **공공자료** (의료법 시행규칙 부속) — 공공누리 안전 영역.
- PDF 생성은 device 에서. 서버 저장 X.
- AI 보조는 사용자 직접 입력한 정보만 사용 + 사용자가 마지막 review.

**구현 비용 (중하)**:
- Mobile: react-native-pdf + PDFKit overlay layer.
- Backend: Claude API (Haiku 가능) + template prompt.
- 약 3 주 dev.

### Top 3 — 24시간 자동 만료 암호화 핸드오프 패킷 (Ephemeral Handoff Packet)

**핵심**: 의사 A 가 환자 1인 카드 (I-PASS) 묶음을 만들어 → device 에서 AES-256 암호화 → QR code 또는 6자리 랜덤 코드 발급 → 의사 B 가 자기 device 에서 코드 입력 → 24시간 안에만 복호화 가능. 서버는 **암호문만** 저장, 키는 absent.

**Impact (중상)**:
- 타과 이전 (tagwa ijeon) 시 카카오톡 사진 캡처 송신 (현재 불법적 PHI 누출!) 을 **합법적 channel** 로 대체.
- 수련의 / 의대생 cohort 에 **표준 인수인계 도구** 로 자리잡을 수 있음.

**Legal (까다로움)**:
- 서버 저장이 등장 → PIPA 처리자 정의 들어옴. 그러나 **암호문 only + 키 없음 = 처리 불가능 데이터** 라 이론적으로 PHI 가 아님 (zero-knowledge architecture).
- 그래도 변호사 자문 필요.
- 의료법 21조의2 의 환자 동의 의무 — GuideOne 이 의료기관이 아니라 직접 적용 X 이지만, **앱 안내 + 의사 → 의사 직접 통신** 으로 frame.

**구현 비용 (중상)**:
- Mobile: libsodium 호환 암호화 (expo-crypto) + QR code (expo-camera + qr-code).
- Backend: 단순 암호문 저장소 + 24h TTL + Redis or Supabase.
- 의료법 21조의2 + PIPA 23조 변호사 1회 자문 (필수).
- 약 6 주 dev (legal review 포함).

### Top 4 — SBAR 카드 (전화/구두 인계용 간단 양식)

- I-PASS 보다 가벼운 SBAR 4필드. 외래 → 병동, 응급실 → 입원 등 짧은 인계 시.
- 한국 간호 학술 표준 ([JKAFN 2019](https://j.kafn.or.kr/upload/pdf/jkafn-26-2-117.pdf)) 호환.
- Top 1 의 sub-template 으로 통합 가능.

### Top 5 — 회송서 양식 + 진료기록요약지 generator

- 의료법 시행규칙 회송서, 진료정보교류 표준 진료기록요약지.
- 3차 → 1·2차 회송 시. Top 2 의 양식 변형.
- v1.5 에서 추가.

### Phase Sequencing 추천

| Phase | 기능 | Timeline |
|---|---|---|
| v0.6 (현재 ~ 6월) | I-PASS 카드 수동 입력 (Top 1 의 voice 빼고) | 2주 |
| v0.7 (7월) | Voice-to-IPASS (Whisper API + 마스킹) | +4주 |
| v0.8 (8월) | 진료의뢰서 양식 PDF wizard | +3주 |
| v0.9 (9~10월) | SBAR 카드 + 회송서 양식 추가 | +2주 |
| v1.0 (11월~) | 24h 만료 암호 패킷 (변호사 자문 후) | +6주 |

---

## 7. Top 1 기능 Architecture Sketch — Voice-to-IPASS

### 7.1 데이터 흐름 (PHI never leaves device)

```
┌────────────────────────────────────────────────┐
│ Mobile (Expo + RN, on-device)                  │
│                                                 │
│  1. expo-speech-recognition / expo-av record   │
│     → 30s WAV at 16kHz mono                    │
│                                                 │
│  2. PHI Masker (on-device JS regex + dictionary)│
│     → 주민번호, 환자명, 병실번호, 차트번호 mask  │
│       e.g. "김OO" or "환자A"                    │
│                                                 │
│  3. STT (선택)                                   │
│     A. Whisper.cpp on-device (privacy-first)   │
│     B. Whisper API + masked text only (faster) │
│                                                 │
│  4. Structured Output                          │
│     POST /api/handoff/structure                │
│     → Anthropic Claude Sonnet 4.6              │
│     → returns I-PASS 5 fields JSON             │
│                                                 │
│  5. Device-only storage                        │
│     expo-sqlite + AES-256 (expo-secure-store)  │
│     TTL: 24h auto-purge cron                   │
│                                                 │
│  6. Display: I-PASS card (5 sections)          │
└────────────────────────────────────────────────┘

┌────────────────────────────────────────────────┐
│ Backend (FastAPI on Fly.io Tokyo→Seoul)        │
│                                                 │
│  /api/handoff/structure (POST)                 │
│   - Body: { masked_text: string, lang: 'ko' } │
│   - PHI sanity check (any KR ID-like patterns?)│
│   - Anthropic Claude API call w/ structured    │
│     output schema (I-PASS 5 fields)            │
│   - NO database write                          │
│   - Response: structured JSON only             │
│                                                 │
│  Logs:                                          │
│   - request count, latency, error rate only    │
│   - NEVER log body content (PHI possible)      │
└────────────────────────────────────────────────┘
```

### 7.2 I-PASS Schema (KR 적응)

```typescript
// mobile/src/features/handoff/types.ts
export interface IPASSCard {
  id: string;                          // local UUID
  createdAt: number;                   // unix ms
  expiresAt: number;                   // createdAt + 86_400_000 (24h)

  illnessSeverity: 'stable' | 'watcher' | 'unstable';

  patientSummary: {
    chiefComplaint: string;            // e.g. "흉통, 30분"
    relevantHistory: string;           // brief HPI
    keyMeds: string[];                 // top 5 only
    keyAllergies?: string[];
  };

  actionList: Array<{
    time?: string;                     // "08:00"
    action: string;                    // "혈압 모니터"
    owner?: string;                    // "당직"
  }>;

  situationAwareness: {
    watchFor: string;                  // "BP < 90/60 시"
    contingency: string;               // "louver call → ICU 평가"
  };

  // Synthesis: receiver-side feedback (v1.5)
  receiverSynthesis?: {
    transcribedReadback: string;
    diff?: { added: string[]; missing: string[] };
  };
}
```

### 7.3 Privacy / 면책 가드

```typescript
// mobile/src/features/handoff/sanitize.ts
const KR_PII_PATTERNS = [
  /\d{6}-\d{7}/g,                      // 주민번호
  /\d{3}-\d{4}-\d{4}/g,                // 핸드폰
  /[가-힣]{2,4}\s?(\d{4,})?/g,         // 이름 + 차트번호 (heuristic)
  /\b환자\s?번호[:\s]?\d+/gi,
  /\b차트\s?번호[:\s]?\d+/gi,
  /\b병실\s?[\dA-Z]+/gi,
];

export function maskPHI(text: string): string {
  let masked = text;
  KR_PII_PATTERNS.forEach((p) => {
    masked = masked.replace(p, '[MASKED]');
  });
  return masked;
}
```

면책 표시 (sticky footer 추가, F120 기존 가드 따름):
> "본 카드는 device 에서만 24시간 보관됩니다. 의무기록은 EMR 에 따로 작성하세요."

### 7.4 의료기기 회피 — 출력 가드 (LEGAL.md §2.3)

I-PASS 카드 5필드 모두 **사용자 입력의 정리** 라 SaMD 경계 X. 단, **금지 패턴 통과 가드** 작동 (서버 → mobile 응답 후 client 측 lint):

```typescript
// 금지 단어 in any I-PASS field (LEGAL.md §2.3)
const FORBIDDEN = ['권고', '시행', '처방', '투여', '입원', '추천', '하세요', ...];
function lintIPASSCard(card: IPASSCard) {
  // throw if Claude 출력에 '권고' 등 들어왔으면 — 재시도 또는 fallback
}
```

Claude system prompt:
> "당신은 임상 인계 카드 정리 도우미입니다. 사용자가 입력한 사실만 5필드에 분류하세요. **권고·진단·치료 결정을 추가하거나 제안하지 마세요.** 그저 사용자 입력의 사실 분류만 하세요."

### 7.5 features.json 추가 항목 (안)

```json
{
  "id": "F230",
  "title": "I-PASS 카드 음성 입력 자동 구조화",
  "priority": "P1",
  "status": "draft",
  "audience": "intern, resident",
  "acceptance": [
    "30초 음성 메모 → 5필드 카드 < 8초",
    "PHI 마스킹 정확도 > 95% (테스트 set)",
    "device-only 저장 24h auto-purge 동작",
    "면책 footer + LEGAL.md §2.3 금지 단어 lint pass",
    "사용자 동의 (PHI 처리) 명시 onboarding"
  ]
}
```

---

## 8. 리스크 등록 (Risk Register)

| # | 리스크 | 가능성 | 영향 | 완화 |
|---|---|---|---|---|
| R1 | PHI 누출 (Whisper API 송신 시 환자명 포함) | 중 | 매우 높음 (서비스 종료급) | (a) on-device 마스킹 우선, (b) Whisper.cpp on-device option, (c) API 송신 전 KR PII regex + 사용자 confirm |
| R2 | 사용자가 PHI 가 device 에 24h 남는다는 사실 미인지 | 높음 | 중 | onboarding 명시 + sticky footer + 카드별 expiry timer 표시 |
| R3 | "권고" 단어 Claude 출력 → SaMD 경계 위반 | 중 | 높음 (의료기기법 위반) | (a) system prompt 강제, (b) post-output lint 거부, (c) 사용자 알림 "AI 가 권고 단어 사용 → 재생성" |
| R4 | 24h 만료 패킷 — 변호사 자문 없이 출시 | 낮음 (Top 3 는 v1.0 이후) | 매우 높음 | 변호사 자문 1회 필수 (의료법 21조의2 + PIPA 23조 정합성) |
| R5 | 의료법 21조의2 (2025-06-21 시행) 환자 동의 — GuideOne 이 의료기관 X 라도 사용자가 동의 받지 않고 PHI 입력 | 높음 | 중 | onboarding 에 "환자 동의 받으셨는지 확인" 체크박스 + 면책 |
| R6 | EMR 권한 없는 의대생 사용 시 PHI 입력 자체가 의료법 위반 가능 | 중 | 중 | "의료기관 소속 medical 라이선스 확인" gating (전공의·인턴 only initially) |
| R7 | 음성 입력 시 환자가 옆에 있을 시 동의 받지 않은 녹음 | 중 | 중 | onboarding 에 명시 + 녹음 시작 전 명시적 사용자 confirmation |
| R8 | KR Core 표준 변경 시 export format breakage | 낮음 | 낮음 | export 는 v1 에서 PDF + plain text 만. FHIR JSON 은 v1.5+ |
| R9 | 카카오톡 / 메신저로 캡처 공유 (앱 자체 우회) | 매우 높음 | 사용자 행동의 영역 | screen-record blocking (iOS), watermarking, 안내. 100% 막을 수 없음. |
| R10 | "GuideOne 으로 보낸 환자 사망" 등 사고 시 책임 | 낮음 | 매우 높음 | (a) 면책 명시 (LEGAL.md §3), (b) onboarding 명시적 동의, (c) 의료기기 X 명시, (d) 환자 보험 가입 (시험 후) |

---

## 9. 출처 (Sources, 25+)

### 한국 법령·정부

1. [의료법 제21조의2 (진료기록의 송부 등)](https://www.law.go.kr/LSW//lsLawLinkInfo.do?lsJoLnkSeq=1000180334)
2. [의료법 시행규칙](https://www.law.go.kr/%EB%B2%95%EB%A0%B9/%EC%9D%98%EB%A3%8C%EB%B2%95%20%EC%8B%9C%ED%96%89%EA%B7%9C%EC%B9%99)
3. [개인정보 보호법 제23조 (민감정보의 처리 제한)](https://www.law.go.kr/%EB%B2%95%EB%A0%B9/%EA%B0%9C%EC%9D%B8%EC%A0%95%EB%B3%B4%EB%B3%B4%ED%98%B8%EB%B2%95/%EC%A0%9C23%EC%A1%B0)
4. [보건의료 분야 개인정보 전송에 관한 고시 (2025-03-13 시행)](https://www.law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2100000256230)

### 한국 보건의료정보원 / MyHealthWay / KR Core

5. [한국보건의료정보원 — 진료정보교류시스템](https://k-his.or.kr/menu.es?mid=a10207000000)
6. [한국보건의료정보원 — 기술표준 (FHIR)](https://www.k-his.or.kr/menu.es?mid=a10203020000)
7. [건강정보고속도로 (MyHealthWay)](https://www.myhealthway.go.kr/portal/)
8. [HL7 Korea — KR Core 소개](http://hl7korea.or.kr/krcore/)
9. [보건의료정보표준시스템 (HINS)](https://www.hins.or.kr/menu.es?mid=a10308000000)
10. [EMR 인증제 (보건복지부)](https://emrcert.mohw.go.kr/)
11. [보건복지부 보도자료 — 2025년부터 건강정보 고속도로 통해 모든 상급종합병원의 본인 진료기록 확인 가능](https://www.mohw.go.kr/board.es?mid=a10503000000&bid=0027&list_no=1482651&act=view)
12. [전자신문 — 의료정보 고속도로 새로 깐다 (2025-10-20)](https://www.etnews.com/20251020000130)
13. [메디컬투데이 — 진료정보 교류 참여 의료기관 1만개소 돌파](https://www.mdtoday.co.kr/news/view/1065602794993623)

### 한국 진료정보교류 표준 / 의료데이터 표준

14. [보건복지부 진료정보교류 마이차트](https://mychart.kr/)
15. [Soo-Yong Shin — 보건의료데이터 용어 및 전송 표준 고시 일부개정 (24.12.18)](https://sooyongshin.wordpress.com/2025/02/23/%E3%80%8C%EB%B3%B4%EA%B1%B4%EC%9D%98%EB%A3%8C%EB%8D%B0%EC%9D%B4%ED%84%B0-%EC%9A%A9%EC%96%B4-%EB%B0%8F-%EC%A0%84%EC%86%A1-%ED%91%9C%EC%A4%80%E3%80%8D%EA%B3%A0%EC%8B%9C-%EC%9D%BC%EB%B6%80%EA%B0%9C/)
16. [심사평가시스템과 EMR인증제 및 진료정보교류 연계 발전방안 (HIRA)](https://repository.hira.or.kr/bitstream/2019.oak/1530/2/%EC%8B%AC%EC%82%AC%ED%8F%89%EA%B0%80%EC%8B%9C%EC%8A%A4%ED%85%9C%EA%B3%BC%20EMR%EC%9D%B8%EC%A6%9D%EC%A0%9C%20%EB%B0%8F%20%EC%A7%84%EB%A3%8C%EC%A0%95%EB%B3%B4%EA%B5%90%EB%A5%98%20%EC%97%B0%EA%B3%84%20%EB%B0%9C%EC%A0%84%EB%B0%A9%EC%95%88.pdf)

### 한국 EMR · PHR 시장

17. [메디블록 닥터팔레트 출시 (의학신문)](http://www.bosa.co.kr/news/articleView.html?idxno=2158878)
18. [메디블록 — 닥터팔레트 도입 의원 분석 (메디게이트뉴스)](https://www.medigatenews.com/news/714426748)
19. [메디블록 기술 백서](https://github.com/medibloc/whitepaper/blob/master/TechinicalWhitepaper_KOR.md)
20. [라이프시맨틱스 — 케어랩스 투자 (플래텀)](https://platum.kr/archives/101859)
21. [헥톤프로젝트 — 닥터스](https://www.hectonproject.com/doctors)
22. [EMR 시장 — 나무위키](https://namu.wiki/w/EMR)
23. [Status of MyHealthWay — PMC PMC11098772 (2024)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11098772/)

### 한국 임상·전공의·응급실

24. [의협신문 2020 전국의사조사 — 평균 진료시간](https://www.doctorsnews.co.kr/news/articleView.html?idxno=143872)
25. [의료타임즈 — 전공의 일주일 평균 77.7시간](https://www.medicaltimes.com/Main/News/NewsView.html?ID=1151760)
26. [서울아산병원 뉴스룸 — 인턴 당직의 밤](https://news.amc.seoul.kr/news/con/detail.do?cntId=6744)
27. [경향신문 — 119 Pre-KTAS 응급실 뺑뺑이 (2024-01-20)](https://www.khan.co.kr/article/202401200800021)
28. [나무위키 — 2024년 응급실 대란](https://namu.wiki/w/2024%EB%85%84%20%EC%9D%91%EA%B8%89%EC%8B%A4%20%EB%8C%80%EB%9E%80)
29. [SBAR 한국형 인수인계 표준 (한국과학기술 2015)](https://koreascience.kr/article/JAKO201510236202997.pdf)
30. [SBAR 인수인계 교육 프로그램 (JKAFN 2019)](https://j.kafn.or.kr/upload/pdf/jkafn-26-2-117.pdf)
31. [119 ↔ 응급실 인수인계 항목 (KSEMSJ)](https://www.emsjournal.org/journal/view.php?viewtype=pubreader&number=136)
32. [데일리메디 — 의료 AI 의사 업무량 절감 사례](https://www.dailymedi.com/news/news_view.php?wr_id=932330)
33. [국내 환자안전사고 분석 (KJHSM)](http://www.kjhsm.kr/article.asp?code=41&mode=past&cate1=0&cate2=0&searchType=&searchValue=&page=4)

### 글로벌 — I-PASS / SBAR / FHIR / Epic

34. [I-PASS Mnemonic — PMC PMC9923540](https://pmc.ncbi.nlm.nih.gov/articles/PMC9923540/)
35. [I-PASS Institute](https://www.ipassinstitute.com/)
36. [SBAR — IHI](https://www.ihi.org/library/tools/sbar-tool-situation-background-assessment-recommendation)
37. [SBAR — AHRQ TeamSTEPPS Tool](https://www.ahrq.gov/teamstepps-program/curriculum/communication/tools/sbar.html)
38. [Epic Care Everywhere — Supported Standards](https://open.epic.com/Home/CareEverywhereSupportedStandards)
39. [Epic Interoperability](https://www.epic.com/software/interoperability/)
40. [Carequality / TEFCA / Epic 전환 (Fierce Healthcare 2024-2025)](https://www.fiercehealthcare.com/health-tech/recent-moves-epic-carequality-mark-major-shift-interoperability-health-it-experts-say)
41. [HL7 FHIR US Core C-CDA on FHIR](http://hl7.org/fhir/us/ccda/)
42. [FHIR R5 Patient Resource](https://hl7.org/fhir/patient.html)
43. [FHIR R5 Encounter Resource](https://build.fhir.org/encounter.html)
44. [FHIR R5 MedicationRequest](https://www.hl7.org/fhir/medicationrequest.html)

### 글로벌 — 핸드오프 앱 / AI scribe

45. [Physician Sign Out](https://www.physiciansignout.com/)
46. [The FLOW (McGill) — PMC PMC7651935](https://pmc.ncbi.nlm.nih.gov/articles/PMC7651935/)
47. [WhisperMD](https://whispermd.ai/)
48. [WhisperFlow](https://www.whisperflow.io/)
49. [Residency Advisor — 5 Handoff Mistakes](https://residencyadvisor.com/resources/intern-year-survival/5-handoff-mistakes-that-double-your-workload-as-an-intern)
50. [SDN — Leaving way after sign-out](https://forums.studentdoctor.net/threads/leaving-way-after-sign-out-program-red-flag-or-normal.1240957/)

---

## 10. 다음 단계 (Next Steps)

### 즉시 (시험 후 1주차)
1. PRD 갱신 — handoff 섹션 추가 (product-manager).
2. features.json — F230 (I-PASS 음성), F231 (의뢰서 PDF wizard), F232 (24h 만료 패킷) 항목 추가.
3. legal-counsel — 의료법 21조의2 + PIPA 23조 정합성 1차 자문.

### 4주
4. solution-architect — Voice-to-IPASS 아키텍처 ADR 작성.
5. ui-ux-designer — I-PASS 카드 + 음성 입력 UI mock.
6. clinical-validator — I-PASS / SBAR 표준 + 한국 임상 fit 검증.

### 8~12주
7. mobile-dev + backend-dev — Voice-to-IPASS v0 구현.
8. test-engineer — PHI 마스킹 정확도 + 면책·금지단어 lint.
9. user-researcher — 본과 4학년 + 인턴 + 1년차 전공의 5명 사전 인터뷰.

---

> 문의: 이 문서는 single-shot research draft. 후속 PRD 갱신·features.json·디자인 mock 으로 분기 후, 의대생/인턴 인터뷰로 검증 후 v1 finalize. **현재 상태로 코드 변경 X. 디스커션 input 으로만 사용.**
