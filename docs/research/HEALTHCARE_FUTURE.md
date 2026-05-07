# HEALTHCARE_FUTURE.md — 임상 소프트웨어 2026-2030 (GuideOne 로드맵용)

> **Scope**: 2026-04-28 시점 (디지털의료제품법 시행 ~3개월), 의료법 비대면진료 영구화 시행 D-19개월 (2026-12-24).
> **For**: GuideOne (= INGO Clinical) — 한국 임상진료지침 deep-link + 저작권-안전 임상 도구 앱.
> **Goal**: 의대생 ~ 전문의용 reference/decision-support 의 2026-2030 트렌드 분석 → Top 15 features.
> **Method**: 7개 영역 web research, 한국 시장 fit + small-team 실행 가능성 + user value 기준 가중평가.

본 문서는 **로드맵 가이드**이지 commitment 가 아님. features.json 갱신은 product-manager 가 별도 PR 로 진행.

---

## 0. Executive Summary

| 영역 | 2026 상태 | GuideOne 시사점 |
|---|---|---|
| AI clinical reference | OpenEvidence $12B valuation, 40% US 의사 도달. 인용 출처 (peer-reviewed link) 가 디폴트. | **citation-grounded 답변** + 한국 가이드라인 deep-link 결합 → moat 가능. |
| Voice/ambient | Microsoft DAX 33%, Abridge 30%, Suki 10% 시장. 미국 Epic 의 62.6% hospital 도입. | 한국에서 *진료 기록* 은 의료법·개인정보 위험. 대신 **학습용 voice** (case prep) 가 안전. |
| EMR integration | SMART on FHIR 미국 표준, Epic Showroom 진입장벽 높음. 한국은 KR Core (FHIR) v1.1 (2025), EMR 인증 2기 (2025). | 1차 GuideOne 은 EMR 외부 (link-out) 유지. 2027+ KR Core read-only API 만 검토. |
| Wearables | Apple Watch AFib 자동 감지 sens 69%, 의사 판독 시 94%. 환자 사용 self-data 가져오는 trend. | 환자가 "내 워치 데이터 의사에게 보여주려" 가져오는 use case → **데이터 해석 보조** (non-SaMD). |
| Telemedicine 한국 | 2026-12-24 영구화. 재진+의원 중심 원칙. 닥터나우 168만건/년 (2025). | GuideOne 자체는 비대면 X. 그러나 **재진 follow-up checklist** 등 보조 도구는 fit. |
| Genomics | CPIC 34 genes, 164 drugs. 한국 NGS lung cancer 보험 적용. CYP2C19-clopidogrel 가장 활발. | **약물 처방 시 PGx flag** (CYP2C19, CYP2D6) — high value, low effort (rule-based). |
| Korea 2026-2030 | 의대 정원 2025: 4,567 → 2026: 3,058, 2027-31: +3,342 비수도권. KR Core FHIR 강화. | 사용자 base 5년 1.3-1.5x 증가 예상. 비수도권 GP 수가 비대칭 증가 → **외래 GP 친화 UX** 우선. |

**Top conviction**: AI summary (citation-grounded) + PGx flag + 재진 follow-up + voice case-prep 학습 모드 + 한국 deep-link 검색의 5종이 2026-2027 차별화 핵심.

---

## 1. AI in Clinical Reference — beyond "AI summary"

### 1.1 State of the Art (2026-04 기준)

**OpenEvidence** 가 사실상 카테고리 정의자. 2025 Series A ($75M, $1B valuation) → 2025-07 $210M (GV/Kleiner Perkins, $3.5B) → Series D ($12B) → 2026 누적 약 $700M (Sequoia, NVIDIA, Mayo Clinic, Blackstone). 2025-07 기준 미국 의사의 약 40% (430k 등록) + 8.5M 진료/월 사용. JAMA Network + Cochrane 의 공식 AI 파트너 — 즉 **답변에 figures/tables/full-text 까지 인용 가능한 라이선스를 보유**한 것이 핵심 moat. Doximity 는 2025-08 Pathway Medical 을 $63M 에 인수, DoxGPT 에 통합 → "PeerCheck" 라는 *physician-verified* layer 를 제공 (10,000+ physician reviewers). 영국 iatroX, 캐나다/미국 Glass Health 는 ambient scribing 까지 결합한 CDS 로 포지셔닝. Glass 는 38M+ peer-reviewed articles + 154,000+ FDA drug compound 인덱스.

**디스클레이머/UX 패턴**: 일반화된 패턴은 "(1) 답변 머리에 *for licensed clinicians* 면책, (2) 모든 문장에 hyperlink 형태 인용, (3) `Generate as: physician | patient handout | nurse summary` 톤 토글, (4) 답변 하단에 *Did this help? thumbs up/down + reason* 피드백, (5) **'recommend/prescribe/perform' 같은 액션 동사 자동 회피** (Glass Health 정책)". OpenEvidence 는 답변에 *"OpenEvidence does not provide medical advice"* 를 모든 페이지에 노출. **Citation provenance 핵심**: 2026-01 GPTZero 분석 결과 NeurIPS 2025 accepted 논문 4,841 편 중 53편에 100+ hallucinated citation 발견 — 의료 LLM 도 niche/recent 토픽에서 35-55% hallucination rate (Communications Medicine 2025). **해법: RAG + verbatim quote + DOI/PMID round-trip 검증** (GUIDE-RAG framework, 2025).

### 1.2 GuideOne 적용 아이디어 (low-medium-high)

- **L (low ambition)** — *Citation-pinned answer chip*: 가이드라인 카드 검색 시, 답변 위에 "이 답변의 출처: KSC 2024 STEMI §3.2 (학회 link)" 칩만 노출. 본문 인용은 1줄 미만. AI 가 만든 답변이 아니라 **카드 메타데이터 displayed**. SaMD 회피 가장 안전.
- **M (medium)** — *Ask-the-guideline (RAG over deep-link metadata)*: 사용자가 자연어 질문 → GuideOne 이 학회 사이트 PDF 의 *목차/섹션 헤더* 만 색인 (본문 X) → "이 질문은 KSC 2024 §5.4 와 KAIM 2023 §2.1 에 답이 있습니다. 학회 페이지 열기" 식 라우팅. 본문 reproduce 0%, 저작권 안전.
- **H (high)** — *PeerCheck Korea*: 답변 카드마다 한국 전문의 reviewer 의 사인오프 (이름 + 전공 + 사인 일자). Doximity DoxGPT 의 PeerCheck 패턴을 한국화. content-curator + 학회 partnership 로 분기마다 갱신. **moat 강함, 운영 부담 큼**.

### 1.3 한국-특수 리스크/법적 고려

- **디지털의료제품법 (2025-01 시행)**: AI 가 "특정 환자에 대한 진단/치료 권고" 를 출력하면 SaMD. 따라서 GuideOne 의 AI 답변은 **"특정 환자" prompt 거부 + "일반 정보" 모드 강제** 필요. ScoreTier.recommendationKo: never 패턴 확장.
- **개인정보보호법**: 사용자 입력 prompt 에 환자명/주민번호/PHI 마스킹 자동 — onboarding 부터 안내.
- **저작권**: 학회 가이드라인 본문 verbatim quote 는 15단어 미만, 인용 부호 + 출처 명시 필수. AI 가 자동 생성한 paraphrase 가 30+단어 displacive summary 가 되지 않도록 *output linter*.

---

## 2. Voice + Ambient Computing

### 2.1 State of the Art

**시장**: Microsoft/Nuance DAX 33%, Abridge 30%, Suki 10% 시장점유 (2025-2026 KLAS). Abridge 는 2025-06 Series E $300M ($5.3B valuation), 2026-04 추가 $316M Series E extension (총 $773M+). 고객: Kaiser Permanente (24,600 의사, 40 hospital, 600 clinic), Mayo Clinic (2,000+ 의사), Johns Hopkins, Duke, UPMC, Yale. Augmedix 는 2024-10 Commure 에 $139M 인수, 2025 Vizient 계약. Suki 는 누적 $168M. **임상 효과**: ambient scribe 사용 시 EHR 시간 20% 감소, 퇴근 후 작업 30% 감소 (UPenn 2025). Emory 30일 burnout 51.9% → 38.8%. 미국 Epic-운영 병원 62.6% 가 ambient AI 도입 (2025).

**Reference 영역에서 voice 의 위치**: ambient *transcription* 은 진료실에서 의사-환자 대화를 받는 것이 주력. **Reference 앱 (UpToDate, OpenEvidence) 안에서 voice** 는 아직 mainstream X. 가능한 fit: (1) **case prep**: 전공의가 morning report 발표 전에 환자 요약 음성 → AI 가 SOAP 골격 생성, (2) **hands-free 검색**: 수술실/시술실에서 손 못 쓸 때 "Hey GuideOne, STEMI 30분 cutoff 알려줘", (3) **녹음 학습 모드**: 의대생이 강의 녹음 → AI 가 키워드 추출 → 관련 가이드라인 chip. 실제 SOAP note 자동화는 SOAPNoteAI, MD Voice 등 99%+ 정확도 도달 (s10.ai, simbie.ai 2025).

### 2.2 GuideOne 적용 아이디어

- **L** — *Voice search ("Hey GuideOne")*: 키워드 음성 검색만. STT 는 ChatGPT/Whisper 로컬, 결과는 카드 chip. 진료실 환경 X (학습실/이동 중).
- **M** — *Case prep mode*: 학생/전공의가 마이크 켜고 환자 케이스 요약 (음성) → AI 가 OPQRST/SOAP 골격 + 관련 가이드라인 카드 자동 첨부. **출력은 study card 로만 저장, 실제 EMR 으로 export X** (의료법 회피).
- **H** — *Ambient 강의 녹음 → 가이드라인 매핑*: 강의실/conference 에서 녹음 → realtime transcription → 키워드별 카드 chip + 시험 대비 quiz 자동 생성. 의대생/전공의 차별화 강력.

### 2.3 한국-특수 리스크

- **개인정보보호법**: 환자 정보 음성 녹음은 *환자 동의서* 필수. GuideOne 은 *환자 정보 입력 금지* 가 원칙이므로, voice mode 에서도 PHI 자동 마스킹 + onboarding 경고.
- **의료법**: 음성→EMR export 은 EMR 사 인증 + SaMD 위험. 따라서 **voice → study card 만 허용**, EMR push 0.
- **모국어 STT 정확도**: 한국 의학 용어 (라틴/한자 혼합) STT 정확도 불충분 — Whisper-large 한국어 의학 코퍼스 fine-tune 또는 Naver Clova 의학 모델 검토.

---

## 3. EMR Integration Trends

### 3.1 State of the Art

**미국**: SMART on FHIR 가 표준. ONC 가 certified EHR 에 FHIR v4 의무화. Epic Showroom (구 App Orchard) 이 사실상 third-party 마켓 — 그러나 multi-stage review + tier별 요건 (Gold/Bronze) 가 까다롭다. CMS 는 2026-01 부터 prior authorization 에 FHIR API 의무. Cerner (Oracle Health) 은 Open API 공개되어 있으나 Epic 대비 진입장벽 더 낮음. **2026 한국 현황**: 한국보건의료정보원 (KHIS) 이 KR Core (Korean FHIR profile) 개발 중. EMR 인증 2기 (2025-01 시행, 2025 v1.1 개정). 보건복지부+KHIS 가 reference FHIR server 제공, EMR 사들에게 연동 기술지원. 그러나 의원급 EMR (의사랑, e-차트, 비트, 위메디스 등) 의 FHIR 자체 구현은 *2026-2027 단계적*. 대형 병원 (서울대/세브란스/삼성/아산/현대아산/한림) 은 2025 부분 도입, 2027-2028 전면 전환 예상.

**시사점**: GuideOne v1 (2026 Q3-Q4) 시점에 한국 EMR 들이 SMART on FHIR launch 를 *공식 지원*할 가능성은 낮음. 대다수 EMR 은 폐쇄형. 그러나 환자가 자기 데이터를 *Apple Health/Samsung Health* 로 export 하는 경로 (PHR) 는 점차 열림 — 보건복지부 "마이 헬스웨이 (My Healthway)" (2025 시범) 가 EMR/심평원 데이터를 환자에게 통합 PDF/JSON 으로 제공. 이게 2027+ 전국 확산되면 GuideOne 이 사용자에게 *"내 처방 임포트 → 약물 상호작용 체크"* 를 할 수 있음.

### 3.2 GuideOne 적용 아이디어

- **L** — *Epocrates-style copy-paste*: EMR 통합 X. 사용자가 EMR 화면에서 복사한 약 list 를 GuideOne 에 붙여넣기 → 상호작용/PGx flag 출력. 2026-2027 안전한 default.
- **M** — *마이 헬스웨이 import*: 사용자가 본인 PHR (My Healthway) JSON/PDF 를 업로드 → 처방 history 에 대한 약물 상호작용/PGx flag. **로컬에만 저장** (서버 X). 2027+ 시점.
- **H** — *KR Core FHIR launcher*: 대형 병원 (서울대, 세브란스 등) 의 SMART on FHIR launch 지원 → EMR 안에서 "GuideOne 열기" 버튼. 2028+ 가능. partnership-coordinator + database-engineer 8주 작업.

### 3.3 한국-특수 리스크

- **EMR 사 lock-in**: 의원급 EMR 은 의사랑/비트/e-차트 점유, API 공개 무. 영업 비용 ROI 낮음.
- **데이터 거주성**: My Healthway 데이터는 사용자 디바이스에만 저장 권장. 서버 저장 시 개보법 + 의료법 동시 적용.
- **보안**: SMART launch token 처리는 의료기기 사이버보안 가이드라인 (2025-01 식약처) 준수 필요.

---

## 4. Wearables + RPM (Remote Patient Monitoring)

### 4.1 State of the Art

**Apple Watch ECG**: 2025 systematic review (JACC Advances 2024-2025) — Apple Watch single-lead ECG 자동 AFib 감지 sensitivity 69.1%, 20.1% unclassified. **의사 판독 시 94%+ sensitivity**. 즉 *raw waveform 을 의사에게 보여주는 흐름이 핵심*, 자동 판독은 신뢰도 부족. CART Ring (sensitivity 84.6%, 1.9% unclassified) 등 경쟁. Non-AF 부정맥 감지는 두 디바이스 모두 약함. **CGM**: 한국에서 1형 당뇨 보험 적용에도 사용률 10.7% (2025 e-DMJ). 한국 자체 CGM (Caresens Air, Barozen Fit) 15-day sensor MARD 10.42% 출시. 비당뇨 사용은 evidence 부족 (2026 systematic review, BMC). **Oura/Garmin/Whoop**: 수면/HRV/스트레스 — 의료적 판단 보조 수준 (FDA-cleared 가 아닌 wellness).

**Resident/의사가 *본인* 워치 데이터를 임상에서 쓰는가?** 현재 mainstream X. 그러나 **환자가 자기 데이터를 의사에게 가져오는 use case** 는 빠르게 증가 — Apple Watch ECG screenshot, Samsung Health 혈압 그래프 등. 의사는 "이게 진짜 AFib 인가?" 를 빠르게 판단해야 함 — *판독 보조 reference* 의 새 시장.

### 4.2 GuideOne 적용 아이디어

- **L** — *Wearable ECG 판독 cheat sheet*: Apple Watch / KardiaMobile / CART Ring screenshot 의 해석 가이드 카드. "P wave 안 보이면 AFib 의심, but..." 등 educational. raw 데이터 처리 X.
- **M** — *환자 가져온 ECG 사진 → 가이드라인 매핑*: 의사가 환자가 가져온 워치 ECG 사진을 GuideOne 에 업로드 → "AFib suspected → KSC 2024 항응고 시작 기준 §4.2 으로 이동" deep-link. 사진 자체는 의사 디바이스에만, AI 판독 X (SaMD 회피).
- **H** — *PHR + wearable 통합 review*: 환자가 GuideOne 환자 모드 (B2C 분리 앱) 에 워치/CGM 데이터 임포트 → 의사와 공유하는 PDF 생성. 의사용 GuideOne 에서 review. **regulatory complex**, 2028+ 검토.

### 4.3 한국-특수 리스크

- **Apple Watch ECG 한국 출시**: 2020 출시, 2026-04 기준 정상 작동. Samsung Galaxy Watch ECG/혈압 가능 (식약처 의료기기 승인 2020).
- **CGM**: 의사 처방 시 보험 적용 (1형). 비당뇨 wellness 용은 자비.
- **DTC 데이터의 임상 인용 한계**: 식약처 wellness 인증과 의료기기 인증 차이 — *의사가 wearable 데이터를 임상 결정에 쓸 때* legal grey zone. GuideOne 은 "참고 자료, 임상 판단 책임은 의사" 를 명시.

---

## 5. Telemedicine 한국 (비대면 진료)

### 5.1 State of the Art

**법적 status**: 2025-12-02 의료법 개정안 국회 본회의 통과, 2026-12-24 시행 예정. 15년 만의 영구화. 핵심 원칙: (a) 대면진료 보완적 수단, (b) 동일 증상 일정 기간 내 대면 기록 환자 (= 재진), (c) 비대면 전담기관 금지, (d) 지역 제한, (e) 처방전 전자화. **시장**: 닥터나우 1위 (2024-02 OpenSurvey), 2025 연간 168만건 돌파. Olive Young 닥터스, 굿닥, 나만의닥터 등 경쟁. 만성질환 (HTN/DM) 환자 약 adherence 와 입원율 개선 (JMIR Public Health 2024), COPD/정신건강 효과 제한적.

**Reference 앱 fit**: GuideOne 자체는 비대면 진료 X. 그러나 **의사 (user) 가 비대면 진료 중 짧은 시간에 reference 를 빠르게 찾는 needs** 는 강함. 또한 **재진+의원 중심** 원칙이므로 1차 의원 GP 가 가장 큰 사용자 — GuideOne 의 핵심 페르소나와 정확히 일치.

### 5.2 GuideOne 적용 아이디어

- **L** — *Telemedicine quick-card*: 비대면 진료 5분 안에 자주 쓰는 가이드라인 (HTN follow-up, DM A1C target, 감기 항생제 prescribing) bookmark + 1-tap 접근.
- **M** — *재진 follow-up checklist*: 환자 재진 시 의사가 "이번 방문에서 체크해야 할 것" (BP target, lab 추적, 약 adherence 확인 등) 자동 카드. 학회 가이드라인의 follow-up 섹션 deep-link.
- **H** — *비대면 진료 체크리스트 통합*: 닥터나우/굿닥과 partnership → 진료 화면 옆 GuideOne mini-panel (iframe 또는 launcher). 의사가 진료 흐름 안에서 reference 사용. 닥터나우의 의사 retention/품질 확보 가치 — 같이 윈윈.

### 5.3 한국-특수 리스크

- **재진 정의**: 의료법 상 재진 정의가 EMR 기록 기반 — 다른 기관 방문은 인정 X. GuideOne 의 follow-up 카드는 *교육적* 으로만 표시.
- **처방전 전자화**: 2026-12 개정 사항. e-처방전 검증 로직이 다른 시스템 (HIRA + EMR) 에 종속. GuideOne 은 처방 자체 X.
- **닥터나우 partnership 의 정치적 민감도**: "비대면 전담기관" 우려로 의협 반대 강함. partnership 시점 신중.

---

## 6. Personalized Medicine + Genomics in Primary Care

### 6.1 State of the Art

**CPIC** (Clinical Pharmacogenetics Implementation Consortium): 28 active guidelines, 34 genes, 164 drugs 커버. 10,000+ citations, 1.4M+ views, 128 healthcare institutions + 40 commercial labs 사용. CPIC API monthly 80,000+ queries. Epic 의 foundational genomics module 에 통합. **PharmGKB**: 가장 큰 publicly available PGx 리소스. ClinGen-CPIC-PharmGKB 3자 파트너십. **한국**: NGS gene panel 2017 부터 50% 본인부담으로 보험 적용 — 약 700,000원/test (보험 적용 lung cancer 등 한정). 2024 Korean Society for Laboratory Medicine PGx 가이드라인 업데이트. 2025 e-CRT 보고: 한국 종양전문의 90%+ 가 NGS 를 "essential" 로 인식, 그러나 전체 보험 적용은 cancer subtype 한정. 1차의료 PGx 는 한국에서 거의 미도입 상태 — *high opportunity*.

**가장 빈도 높은 PGx flag**: CYP2C19-clopidogrel (PCI 후 항혈소판), CYP2D6-codeine/tramadol, CYP2C9-warfarin, HLA-B*15:02-carbamazepine (Stevens-Johnson 증후군 한국인 risk 높음 — 식약처 권고), TPMT-azathioprine. **rule-based 구현**이 가능한 영역 — AI 필요 없음.

### 6.2 GuideOne 적용 아이디어

- **L** — *PGx flag in drug calculator*: 약물 계산기에 PGx-relevant 약 (clopidogrel, warfarin, codeine, carbamazepine 등) 선택 시 "이 약은 PGx 검사 권고 약물입니다 — CYP2C19 검사 시 권고 dose 변경 가능" educational 배지. 점수만, 권고 X.
- **M** — *환자 PGx report 임포트*: 사용자가 환자 PGx 검사 PDF 업로드 → GuideOne 이 CPIC 가이드라인 deep-link + 약물 추천 카드 (점수만). 로컬 저장.
- **H** — *Korean-specific PGx alert*: HLA-B*15:02 (carbamazepine), HLA-B*58:01 (allopurinol) 등 한국인 빈도 높은 alleles. 식약처 권고 한글 deep-link + 한국인 빈도 통계 카드.

### 6.3 한국-특수 리스크

- **검사 접근성**: 1차의료에서 PGx 검사 보험 적용 불충분. GuideOne 의 PGx 카드는 *"검사 권고"* 까지만, *"이 환자에게 검사 시키세요"* 는 SaMD 위험.
- **법적 면책**: 약물 추천이 "권고" 로 읽히면 SaMD. educational 톤 strict — *"according to CPIC, CYP2C19 IM 환자는 dose adjustment 권장 알려져 있습니다"* 식 *간접화법*.
- **유전자 데이터 보호**: 개보법 + 생명윤리법. PHR 임포트 시 user device 만, 서버 X.

---

## 7. Korea-specific 2026-2030 Trends

### 7.1 의대 정원 + 의사 공급

**현황**: 2024-2025 의료대란 — 80%+ 전공의 사직, 70%+ 의대생 휴학. 2025년 정원 5,058 → 4,567 → 2026 3,058 으로 조정. 2027-2031: 비수도권 +3,342 추가. 2037 까지 의사 4,724명 부족 추산 (정부) vs 의협은 과잉공급 우려. **결과**: 2025-2031 사이 신규 의사 ~30-40% 증가 (compound). GuideOne 의 *user pool* — 의대생 + 전공의 + 신규 GP — 5년에 1.3-1.5x.

**시사점**: (a) 의대생/전공의 onboarding UX 우선 — 첫 사용자 경험이 lifetime retention 결정, (b) 비수도권 GP 친화 — 모바일 우선, 오프라인 캐시, 저속 네트워크 fit, (c) 신규 GP 의 만성질환 1차의료 학습 needs — KOSCO/KSCI/KSN/KAIM 가이드라인 1차의료 섹션 우선 디지털화.

### 7.2 한국형 EMR + FHIR 표준화

**KR Core**: KHIS (한국보건의료정보원) 가 한국형 FHIR profile 개발. 2025 기본 spec 공개, 2026-2027 EMR 사 적용 단계. EMR 인증 2기 (2025-01 v1.0, 2025 v1.1 개정) 에 표준화 항목 포함. 의원급 EMR (의사랑/e-차트/비트) 의 FHIR 도입은 2027-2028 예상. 마이 헬스웨이 (환자 데이터 통합 API) 는 2025 시범, 2026-2027 전국 확산 가능.

**시사점**: GuideOne v1.0 (2026 Q3-Q4) 은 EMR 통합 *없이* 출시 가능. v2.0 (2027 Q3+) 시점에 마이 헬스웨이 PHR import + 일부 대형병원 SMART launch 검토.

### 7.3 비대면 진료 영구화

2026-12-24 시행. **GuideOne 출시 timeline 과 정확히 겹침** — v1.0 launch 후 6-12개월 안에 비대면 진료 시장이 구조화. 닥터나우/굿닥/올리브영 등의 의사용 reference 통합 niche 가 열림.

### 7.4 디지털의료제품법 + AI SaMD 규제

**식약처 2025-01 시행** — 세계 최초 *생성형 AI 의료기기* 허가/심사 가이드라인 발표. 디지털의료기기 분류/등급 가이드, 독립형 디지털의료기기 SW 사용적합성 가이드, 사이버보안 가이드 동시 개정. **시사점**: GuideOne 이 *특정 환자* 추천을 출력하면 SaMD 등급 판정 받음. 따라서 *일반 정보* + *교육* 톤 strict.

### 7.5 한국 reference app 경쟁

메디게이트 (의사 130k, community + recruit + lecture), 닥터빌, M2 etc — 그러나 **임상 reference 점에서는 한국 native 앱 약함**. 의대생/전공의는 UpToDate (영문) + KMLE 시험 책 + 학회 PDF + Google 검색을 짜집기 사용. **GuideOne 의 빈 자리 = "학회 가이드라인 deep-link + 한국어 검색 + 점수 계산기 + offline" 통합**.

---

## 8. Synthesis — Top 15 Features for 2026-2028

기준 (가중치):
- **Korea fit (40%)**: 한국 의료 환경/법규/언어 적합도
- **Feasibility (30%)**: 현재 small team (orchestrator + 5 active agents) 으로 6-12개월 내 출시 가능성
- **User value (30%)**: 의대생/전공의/GP 의 daily use 빈도 × pain reduction

각 항목: F-ID 후보, 영역, 점수 (1-10), 근거 1줄.

| Rank | F-ID | Feature | Korea fit | Feas | UV | Score | Why |
|---|---|---|---|---|---|---|---|
| 1 | F210 | **Citation-pinned guideline search** (한국어) | 10 | 9 | 10 | **9.7** | 본문 X, 메타데이터 + deep-link 만. 저작권 안전. UpToDate-격차 직격. |
| 2 | F220 | **PGx flag in drug calculator** (CYP2C19/HLA-B*15:02 등) | 9 | 9 | 8 | **8.8** | rule-based, 한국인 alleles 커버. 1차의료 빈 자리. 식약처 권고 align. |
| 3 | F230 | **재진 follow-up checklist** (만성질환 1차의료) | 10 | 9 | 8 | **9.1** | 비대면 영구화 fit. GP 페르소나. 학회 가이드라인 follow-up §. |
| 4 | F240 | **Offline-first cache** (전 카드 1MB) | 10 | 8 | 9 | **9.0** | 비수도권 GP, 응급실, 시술 중. KR 모바일 환경. |
| 5 | F250 | **Score calculator with `recommendationKo: never`** | 10 | 10 | 8 | **9.4** | 이미 channel 정책. SaMD 회피 핵심. CHA2DS2-VASc, GRACE, CURB-65 등. |
| 6 | F260 | **AI Q&A grounded in deep-link metadata** | 9 | 7 | 9 | **8.4** | RAG over 학회 §-headers. 본문 X 보장. claude-sonnet + RAG. |
| 7 | F270 | **Voice search ("Hey GuideOne")** — STT 만 | 7 | 7 | 7 | **7.0** | 학습실/이동 중 use. PHI 없음. Whisper-large 한국어. |
| 8 | F280 | **Case-prep mode** (전공의/의대생 SOAP 골격) | 8 | 6 | 9 | **7.5** | morning report 전. study card 만, EMR push X. high retention. |
| 9 | F290 | **드러그 인터랙션 체크 (HIRA OpenAPI)** | 10 | 8 | 8 | **8.8** | 심평원 의약품사용정보 OpenAPI 활용. KIMS 라이선스 회피 가능. |
| 10 | F300 | **My Healthway PHR import** (사용자 본인) | 8 | 5 | 7 | **6.7** | 2027+ 사용자 유입. 약물 history → interaction. |
| 11 | F310 | **Wearable ECG screenshot 해석 cheat sheet** | 8 | 7 | 6 | **7.0** | Apple Watch / Samsung 환자 screenshot. educational. |
| 12 | F320 | **Korean-specific PGx alert** (HLA-B*15:02 등) | 10 | 8 | 7 | **8.4** | 식약처 권고 + 한국인 빈도. 차별화 강함. |
| 13 | F330 | **PeerCheck Korea** (전문의 reviewer 사인) | 10 | 4 | 9 | **7.4** | moat 강력. 운영 부담 큼. partnership-coordinator 필요. |
| 14 | F340 | **Bookmark + 진료실 5분 quick-card** | 10 | 10 | 7 | **9.0** | 비대면진료 + 외래 GP. 단순 UX, 즉효. |
| 15 | F350 | **Disclaimer/copyright build-time linter** | 10 | 9 | 6 | **8.4** | F120/F121 면책 보호. *모든* PR 자동 검증. SaMD 회피 핵심. |

**가중평균 계산식**: `Score = 0.4*Korea + 0.3*Feas + 0.3*UV` (rounded 0.1).

### 8.1 Top 15 Roadmap Buckets

**Sprint 0 (2026 Q2 - 시험 후 즉시)**: F210, F250, F340, F350 — 즉효, foundational.
**Sprint 1 (2026 Q3)**: F220, F230, F240 — 1차의료 GP 페르소나 완성.
**Sprint 2 (2026 Q4 v1.0 launch)**: F260, F290, F320 — 차별화.
**Sprint 3 (2027 Q1-Q2)**: F270, F280, F310 — 학습/wearable 경험.
**Sprint 4 (2027 Q3+ v2.0)**: F300, F330 — partnership / 데이터 통합.

---

## 9. Bonus — 3 Risky Bets That Could 10x the App

### 9.1 RB-1: 한국 학회 공식 파트너 카드 (Doximity-Pathway 모델 한국화)

**아이디어**: KSC (대한심장학회), KSN (대한신장학회), KAIM (대한내과학회), KOSCO (대한정형외과학회) 등 주요 학회와 *공식 파트너* — 가이드라인 deep-link + 학회 로고 부착 + 학회 reviewer 사인. 사용자에게 "공식 학회 검증" 라벨 노출. **잠재 10x 효과**: (a) trust = retention 2-3x, (b) 학회 이메일 리스트로 acquisition 무료, (c) 의료기기 면허 우려 시 학회가 방패. **Risk**: partnership-coordinator + legal 6-12개월. 학회 정치/변호사. 거절 시 plan B 없음.

**왜 10x 가능한가**: OpenEvidence 의 JAMA/Cochrane 파트너십이 그들의 핵심 moat. 한국에서는 학회가 더 구심점 — *"우리 학회 공식 앱"* 이 의대생 onboarding 단번에 해결.

### 9.2 RB-2: 비대면 진료 SDK (B2B2C)

**아이디어**: 닥터나우/굿닥/올리브영 등 비대면 진료 플랫폼에 GuideOne 의 reference engine 을 SDK 로 제공. 진료 화면 옆 mini-panel — "이 환자 증상 → 관련 가이드라인" auto-suggest. **잠재 10x**: (a) 의사 사용 = 플랫폼이 결제, B2C user acquisition 0, (b) 닥터나우 168만 진료/년 → 의사 distinct user ~10,000 도달 (B2C 로는 1-2년 걸릴 규모), (c) 데이터 (어떤 가이드라인이 어떤 진료 흐름에 쓰이는가) 가 다음 product 의 fuel.

**Risk**: 닥터나우 자체의 의료법 위험 (전담기관 금지) + 의협 반대 + 정치 리스크. partnership 평판 위험. Plan B: 굿닥 같은 덜 정치적인 player 와 시작.

**왜 10x 가능한가**: 2026-12 영구화 시점에 비대면 시장 폭발 예상. reference 통합 needs 는 모든 플랫폼이 동일. **first-mover** 가 잡으면 stickiness 큼.

### 9.3 RB-3: 의대생 시험 (KMLE/USMLE) 학습 통합 모드

**아이디어**: 가이드라인 deep-link 인덱스 + voice case-prep + spaced repetition quiz + 시험 (KMLE/USMLE STEP-1/2) 기출 매핑. 의대생이 *공부* 하면서 *임상 reference 사용 습관* 형성. 졸업 후 자동으로 GP 페르소나로 전환. **잠재 10x**: (a) 의대생 ~15,000명 (2026) → 5년에 22,000-23,000명, (b) 시험 학습은 daily 1-3시간 사용 → daily active ratio 매우 높음, (c) 졸업 후 retention — *학습 모드에서 임상 모드로 자연 전환* (Anki + UpToDate + KMLE 책 vs GuideOne 통합 1개).

**Risk**: 시험 콘텐츠 저작권 (KMLE 기출 등 — 보건의료인국가시험원). 학습 mode UI 가 임상 reference UI 와 통합되면 복잡도 폭발 — split app 검토. content-curator 부담 3-4x.

**왜 10x 가능한가**: 의대생은 retention 무한 — 6년 학생 + 4년 전공의 + 평생 GP. **lifetime value 가 일반 사용자의 5-10x**. 그리고 *학습 모드* 는 SaMD 위험 0 — 마음껏 AI 사용 가능.

---

## 10. Open Questions for Sprint Planning

- **OQ-A**: GuideOne 의 AI Q&A (F260) 가 "특정 환자 정보를 받지 않는다" 는 입력 필터링은 어떻게 robust 화? prompt injection / "이 환자는 70세 남자..." 우회. — solution-architect.
- **OQ-B**: 학회 가이드라인 §-header 인덱스의 자동 갱신 (학회가 v2025 → v2026 업데이트 시) — guideline-pipeline-engineer 자동화 필수. PDF parser + diff bot.
- **OQ-C**: PGx flag (F220, F320) 의 한국인 alleles 통계 source — 한국유전학회 + 식약처 + 논문. 한국 reviewer 사인 필요.
- **OQ-D**: My Healthway PHR (F300) format spec 공개 시점 — 2026-2027 KHIS 발표 추적.
- **OQ-E**: 닥터나우/굿닥 partnership (F330, RB-2) 의 의협 정치 리스크 mitigation — legal-counsel + partnership-coordinator.
- **OQ-F**: 비수도권 GP onboarding 채널 — 의협/의학회/대한가정의학회 + 의대 강의 통합.

---

## 11. Decision Log

- **2026-04-28**: 본 문서 v1 작성. 7개 영역 + Top 15 features + 3 risky bets.
- **검토 대상**: orchestrator, product-manager, solution-architect (technical fit), legal-counsel (SaMD 위험), content-curator (학회 partnership feasibility).
- **다음**: 시험 후 (2026-05) features.json 갱신, F210/F250/F340/F350 sprint 0 commit.

---

## Sources (key references)

- OpenEvidence funding/usage: PRNewswire 2025-07, OpenEvidence about page, BusinessWire 2026-01, Crunchbase.
- Glass Health: glass.health/features, PMC FDA regulation 2025.
- Pathway/DoxGPT: BusinessWire 2025-05, CNBC 2025-08, Doximity 2026 State of AI Medicine.
- Atropos Health: BusinessWire 2025-11, 2026-04, Fierce Healthcare Stanford.
- Ambient AI: Becker's Hospital Review market share, Abridge press, KLAS 2025, UPenn 2025 Emory study, Trytwofold 2026.
- FDA CDS: PMC 12264609, Arnold & Porter 2026-01, NAMSA, Akin Gump.
- Korea EMR/FHIR: K-HIS (한국보건의료정보원), MoHW emrcert.mohw.go.kr, Korea.kr 2026.
- Korea telemedicine: dailypharm.com, MoHW press 2025-12, 닥터나우 magazine 2025-12.
- Apple Watch ECG: PMC 11780081, JACC Advances 2024-2025, BASEL Wearable.
- CGM Korea: e-DMJ Korean T1DM cohort, Communications Medicine 2026, MobiHealthNews.
- CPIC/PharmGKB: ClinGen partnership, ASCPT 2025 Caudle, MDPI 2025.
- Korea med school quota: Korea Herald, Korea Times 2026-02, Wikipedia 2024-2025 medical crisis, BMC Public Health 2025.
- 식약처 SaMD: MFDS 2025-05 v1.1, Sooyong Shin blog, MEDI:GATE 2025.
- HIRA OpenAPI: opendata.hira.or.kr, data.go.kr.
- RAG/citation hallucination: GPTZero NeurIPS/ICLR analysis, GUIDE-RAG 2025, Communications Medicine 2025.
- MDCalc: ehr.mdcalc.com, PMC 6737202.

(전체 URL 은 research session 의 web search log 에 보존. 분기별 갱신 시 source diff.)
