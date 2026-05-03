# Competitive Analysis — Clinical Reference Apps

> **목적**: 글로벌·국내 임상 reference 앱의 구조·기능·UX 패턴을 추출해 GuideOne 에 add-up.
> **작성일**: 2026-05-02 · **작성자**: product-manager · **검색 기반**: 2025-2026 공식 자료·App Store·publisher blog.
> **연계**: `ROADMAP_ADDUP.md`, `IA_PROPOSAL_V2.md`, `QUICK_WINS.md`.

---

## 0. Scope

12개 앱을 8개 dimension 으로 비교한다. 한국 사용자 (의대생·전공의) 관점, 한국어 콘텐츠·보험·DUR·KCD-8 연결성 우선.

다룬 앱:
1. UpToDate (Wolters Kluwer)
2. AMBOSS (Knowledge + Qbank)
3. Medscape (WebMD)
4. Epocrates (athenahealth)
5. Calculate by QxMD
6. Read by QxMD
7. DynaMed / DynaMedex (EBSCO)
8. Doximity
9. Figure 1
10. 메디게이트 (MediGate)
11. 약학정보원 KPIC 의약품검색
12. 닥터나우 (비대면 진료, 보조 reference)

---

## 1. UpToDate (Wolters Kluwer)

**Target**: 임상 의사 (특히 미국 hospitalist, attending). 글로벌 hospital institutional license.

**Pricing**: 개인 $579/yr (2026), 학생 50% 할인 (society 가입 시), institutional 무제한 site-wide.

**Key features (2025-2026)**:
- **UpToDate Expert AI** — 대화형 generative AI. Topic 본문 grounding, citation 보존.
- 200+ clinical calculators (계산기 inline, topic 안에 embed).
- 9,200+ drug monograph + interaction analyzer.
- **Key Points Panel** — topic 첫 화면 액션 가능 bullet (avoid common errors).
- Patient education leaflet 19 개국어.
- Free CME/CE/CPD credit tracking — UpToDate 사용 자체가 CME.
- Bookmark + history + 검색 자동완성.
- Email topic to patient/colleague.

**Unique structural choices**:
- **Search-first IA**: 첫 화면 = 검색창 only. Browse 는 secondary. 의사가 질문 가지고 옴 가정.
- **Topic = atomic unit** — 한 페이지에 background → epidemiology → diagnosis → management → 참고문헌 모두. Long-scroll 신중한 anchor TOC.
- **What's New** 섹션 — 최근 업데이트 topic 만 모아 보여줌 (의사 update 추적 도구).
- Citation 가 inline numbered link, click → reference panel slide-in.

**가져올 만한 것**:
- Search-first 기본 화면 (홈은 검색창 + 최근 10개).
- Key Points Panel (가이드라인 카드 첫 줄 = 액션 키 포인트 3개).
- "What's New" 가이드라인 개정 피드.
- Topic-internal 계산기 embed (가이드라인 → CHA2DS2-VASc 한 화면 안에서).

**가져오면 안 되는 것**:
- Hard paywall — 첫 화면부터 "Sign in"; 한국 대학 license 없는 학생 차단.
- 영어 일변도 — patient leaflet 19개국어지만 본문은 영어.
- Long-scroll topic — 모바일 fatigue 큼.

**Sources**: [UpToDate App Store](https://apps.apple.com/us/app/uptodate/id334265345) · [Wolters Kluwer mobile apps](https://www.wolterskluwer.com/en/solutions/uptodate/about/mobile-apps/uptodate) · [UpToDate Wikipedia](https://en.wikipedia.org/wiki/UpToDate).

---

## 2. AMBOSS (Knowledge + Qbank)

**Target**: 의대생 USMLE/COMLEX/PANCE 준비, residency early years.

**Pricing**: 학생 ~$15-30/mo, residency tier 별도, institutional 옵션.

**Key features**:
- **Knowledge Library** — 2,000+ peer-reviewed clinical articles, 100명 의사 review.
- **Highlighting + High-Yield mode** — 시험 출제 빈도 표시.
- **Learning Radar** — Qbank 약점이 Knowledge 본문에 자동 highlight.
- **Diagnostic flowchart + acute management checklist** — 임상 의사용 view.
- Drug dosing, calculator, warning sign inline.
- **Cross-app jump**: Qbank ↔ Knowledge 양방향 deeplink.
- **Offline mode** — 병원 wifi 약함 대비.
- Daily structured study plan (USMLE Step 1/2, Shelf, ABIM, ABFM, ABP).
- Anki add-on — Anki deck 가 AMBOSS 본문 link.

**Unique structural choices**:
- **Left-rail TOC**: 데스크톱은 사이드바 chapter tree. 모바일은 collapsible.
- **Qbank ↔ Library 양방향 cross-link** — 학습-시험-임상 loop 가 한 ecosystem.
- **High-Yield 표시** — 글 안에 ★ 표시. 학생이 "어디부터 외울지" 즉시 판단.
- **Learning Radar** — 개인화의 끝판왕. 본인이 틀린 문제 → 본문 자동 highlight.

**가져올 만한 것**:
- High-Yield 별표 (한국 국시 출제 빈도, 윗년차 추천 마크).
- Anki integration — 한국 의대생 Anki 사용률 매우 높음.
- Daily study plan — "오늘의 가이드라인 1개" 푸시.
- Knowledge ↔ Calculator ↔ Insurance 삼각 deeplink.
- Offline mode (이미 GuideOne 도 부분 지원, 강화 필요).

**가져오면 안 되는 것**:
- 미국 시험 중심 — 한국 국시·전문의 시험 매핑 별도 필요.
- Subscription 유료 진입 — 학생 입문 장벽.

**Sources**: [AMBOSS Knowledge Library Google Play](https://play.google.com/store/apps/details?id=com.amboss.medical.knowledge) · [AMBOSS features](https://www.amboss.com/us/features) · [AMA on AMBOSS](https://www.ama-assn.org/medical-students/usmle-step-1-2/how-amboss-helps-medical-students-maximize-exam-performance).

---

## 3. Medscape (WebMD)

**Target**: 모든 임상 의사 + 의대생. **무료** point-of-care reference.

**Pricing**: 완전 무료. 광고 + 제약사 sponsored content + CME 활동으로 monetize.

**Key features**:
- 450+ medical calculator.
- **Drug Interaction Checker** — 30개 동시 비교, 9,200+ drug, severity 4단계 (Contraindicated / Serious / Monitor / Minor) + 기전 (CYP450 등) 명시.
- Pill Identifier (모양·각인 검색).
- Procedure step-by-step video.
- Disease/condition reference (eMedicine 합병).
- Medical news feed (specialty 별).
- CME/CE 활동 — 무료 점수.
- Salary report (annual physician compensation).

**Unique structural choices**:
- **하단 5-tab**: News / Reference / Drugs / CME / More.
- News-first first session — 출근길에 뉴스 보다가 자연스럽게 reference 진입.
- **Drug → interaction → alternative** chain 매끄러움.
- 광고 — 상단 banner + native sponsored news. 무료의 대가.

**가져올 만한 것**:
- Drug Interaction Checker matrix — 한국은 HIRA DUR API 로 동일 가능.
- Pill Identifier — 한국 KPIC 의약품검색 (사진/각인).
- Severity 4-tier + 기전 명시 — 단순 "interact" 가 아니라 임상 액션 가능.
- 무료 모델로 사용자 base 확보.

**가져오면 안 되는 것**:
- 광고 density — 의료 앱 신뢰 손상.
- Sponsored content 가 reference 와 섞이는 것 — 한국 의료법상 더 위험.
- News + reference 한 앱에 — 산만함.

**Sources**: [Medscape App Store](https://apps.apple.com/us/app/medscape/id321367289) · [Drug Interaction Checker](https://reference.medscape.com/drug-interactionchecker) · [Medscape mobile](https://www.medscape.com/public/medscapeapp).

---

## 4. Epocrates (athenahealth)

**Target**: 미국 처방의 (PCP, hospitalist). Drug-first reference.

**Pricing**: Free tier (drug, interaction, calculator, formulary, pill ID). Plus tier $174.99/yr (disease info, ICD-10, lab).

**Key features**:
- **Drug interaction (30개 동시)**, 활성 성분별 profile.
- **Formulary** — 6,600+ 미국 보험 plan, 주별. Prior authorization, step therapy 표시. **MMIT** data partner.
- 30 most-recently-used formularies in monograph.
- Pill ID, calculator, guideline summary.
- **athenaText** — secure messaging.
- Adult + pediatric dosing.

**Unique structural choices**:
- **Drug 단일 entry point** — 검색하면 무조건 drug monograph. 거기서 interaction / formulary / dosing / pediatric / alternative 다 도달.
- **Formulary 30 recent** — 의사가 자주 쓰는 plan 만 personalize.
- 화면 위쪽 = drug name + class, 아래 = tab (Adult / Peds / Adv Eff / Interactions / Pricing).

**가져올 만한 것**:
- Drug-first deep entry — 한국 보험 코드 (수가코드/약가코드) 도 같은 패턴.
- Formulary "내가 자주 쓰는 plan" personalize — GuideOne 은 "내 병원 처방집" 으로 변형.
- Brand ↔ generic toggle — 한국은 성분명·상품명 toggle 필수.

**가져오면 안 되는 것**:
- Plus tier 분리 — disease info 가 paid 면 학생 진입 X.
- 미국 plan 데이터 — 한국 NHIS·실손보험 다른 구조.

**Sources**: [Epocrates App Store](https://apps.apple.com/us/app/epocrates-drug-info-pill-id/id281935788) · [Epocrates features](https://www.epocrates.com/products/features) · [Epocrates discover](https://www.epocrates.com/discover).

---

## 5. Calculate by QxMD

**Target**: 임상 의사 + 학생. **계산기 specialist**.

**Pricing**: 완전 무료. QxMD 회사가 인수되어 (Stage Lifesciences) 광고 없이 운영.

**Key features**:
- 300+ unique calculator + decision tool.
- **"Question Flow" 기술** — 단순 입력 폼이 아니라 "다음 질문"이 이전 답에 따라 동적.
- PubMed link 각 계산기에 — Read by QxMD 로 one-tap.
- SI/conventional unit toggle.
- Specialty 분류: GP, IM, Cards, Surgery, OBGYN, Nephro, Heme, Ortho, Peds, GI, Neuro, NS, Resp.
- Favorite + recent.
- Web/iOS/Android/Windows cross-platform sync.

**Unique structural choices**:
- **Specialty-first IA** — 처음 들어오면 specialty 14개 grid. 본인 분야 tap → calculator list.
- **Question Flow** — 폼이 아닌 wizard. 의사 thinking 모방.
- **Result page = number + interpretation + reference + related calc**. 4단 균형.
- **Read 와 통합** — 계산기 reference click → Read 앱 open → full text.

**가져올 만한 것**:
- Question Flow — GuideOne 계산기도 wizard 화 가능 (현재 form-based).
- Specialty grid 첫 화면 옵션 (홈에 specialty quick filter).
- Calculator → reference (PubMed) → 본문 inline 이미 GuideOne 부분 구현, 강화.
- 무료 + 광고 없음 + 단순 IA — 의사들이 가장 사랑하는 패턴.

**가져오면 안 되는 것**:
- 너무 많은 계산기 (300+) — 한국 임상에서 안 쓰는 것 다수. Curate 필요.

**Sources**: [Calculate by QxMD](https://qxmd.com/calculate/) · [App Store](https://apps.apple.com/us/app/calculate-by-qxmd/id361811483) · [QxMD developers](https://www.qxmd.com/developers).

---

## 6. Read by QxMD

**Target**: PubMed 추적하는 의사·연구자.

**Pricing**: 무료. Institutional proxy 통해 full-text.

**Key features**:
- **Personalized journal feed** — 본인 specialty + favorite journal.
- "Top papers" 큐레이션 — Altmetric + journal 등급 기반.
- PubMed search 통합.
- Article share (email, Twitter).
- **Article collection** — Pinterest 스타일 폴더.
- Institutional access proxy — 학교 IP 인증으로 full-text.
- Reformat — PDF 가 아닌 가독성 좋은 mobile-friendly.

**Unique structural choices**:
- **Magazine-style scroll** — Flipboard 처럼 카드 큰 이미지 + abstract.
- Specialty + journal subscription onboarding.
- Article → calculator (Calculate by QxMD) deeplink.

**가져올 만한 것**:
- Magazine-style 가이드라인 update feed.
- Specialty + journal subscribe (가이드라인 발행 기관 = 학회 list).
- Personalized "오늘의 가이드라인 1개" — Read 의 daily digest.
- Collection / 폴더 — 사용자가 가이드라인 grouping.

**가져오면 안 되는 것**:
- PubMed 전체 reformat — 저작권 이슈 동일.
- Institutional proxy — 한국 의대 인증 ecosystem 미성숙.

**Sources**: [QxMD Suite NYMC](https://guides.library.nymc.edu/apps/qxmd) · [Calculate by QxMD page](https://qxmd.com/calculate/) (Read 통합 설명).

---

## 7. DynaMed / DynaMedex (EBSCO)

**Target**: Evidence-based 의사. UpToDate 경쟁.

**Pricing**: institutional 위주. 개인 ~$395-595/yr. AAFP 회원 무료.

**Key features**:
- **Bullet-first topic** — UpToDate 의 long-scroll 과 정반대. 한 줄 한 줄 bullet, evidence level (A/B/C) 명시.
- **7-step evidence-based methodology** — 매일 literature surveillance.
- **Dyna AI** — generative AI Q&A, citation 포함.
- MicroMedex drug content.
- **Health equity badge** — 인구별 차이 표시.
- Population filter (Adult / Pediatric / All).
- **Algorithm flowchart** — 시각화.
- Offline download — 세션 expire 후에도 downloaded content 사용.
- CME tracking.

**Unique structural choices**:
- **Bullet + Evidence Level** = scan 가능. 30초 의사결정.
- Population filter 가 검색 결과 단계에서 — 소아과의사가 adult-only 노이즈 제거.
- Health equity badge — 사회적 책임 + 검색 가능 신호.

**가져올 만한 것**:
- **Bullet-first card** — GuideOne 가이드라인 카드 = bullet + evidence level (이미 일부 구현, 강화).
- Population filter (소아 / 성인 / 임산부 / 노인).
- Algorithm flowchart visualization (현재 GuideOne 부족).
- Evidence level 색 + 마크 = 시각 신호.

**가져오면 안 되는 것**:
- AAFP 회원 무료 같은 partner-locked — 한국 학회 partner 시간 걸림.
- Offline download UX 가 무거움 — 한국 LTE 환경에선 streaming 충분.

**Sources**: [DynaMed about](https://about.ebsco.com/clinical-decisions/dynamed-solutions/dynamed) · [DynaMed App Store](https://apps.apple.com/us/app/dynamed/id986105980) · [DAIC mobile app news](https://www.dicardiology.com/product/dynamed-introduces-new-and-improved-mobile-app) · [DynaMed home](https://www.dynamed.com/) · [iatroX comparison](https://www.iatrox.com/blog/dynamed-vs-uptodate-bmj-best-practice-clinicalkey-ai-iatrox-2025).

---

## 8. Doximity

**Target**: 미국 의사 social + secure communication. 80% 미국 의사 등록.

**Pricing**: 무료. 채용 광고 + 제약 광고 + telehealth license.

**Key features**:
- **DoxGPT** — HIPAA-compliant LLM, citation 포함.
- **Dialer** — 의사 발신 번호를 병원 번호로 표시 (개인 전화 번호 보호).
- **Fax** — 무료 디지털 팩스 (미국 의료 서류 needs).
- **HIPAA secure messaging**.
- Epic Haiku, Amion 통합.
- AI medical scribe — 환자 면담 voice → note.
- Newsfeed — Doximity Op-Med (의사 글).
- Job board, salary report.
- Largest US clinician directory.

**Unique structural choices**:
- **Identity verification** 강력 — NPI + state license + 사진. 가짜 의사 차단.
- **Tool 중심** (Dialer, Fax, Scribe) — social 보다 utility 가 hook.
- News + tool + community + AI 가 한 앱에.

**가져올 만한 것**:
- 의사 인증 강력 (의사면허번호 + 의사협회 verify).
- AI scribe — 한국 회진/외래 면담 → SOAP note (단, SaMD 회피 위해 "draft only" 표기).
- Anonymous specialty community (이미 메디게이트 강점).
- Tool-first hook (utility) > content-first.

**가져오면 안 되는 것**:
- HIPAA messaging 전면 도입 — 한국은 PIPA + 의료법, 환자 정보 ban 강하게.
- Dialer / Fax — 한국 의사 안 씀.
- Doximity Op-Med 같은 의사 칼럼 — moderation cost.

**Sources**: [Doximity AI for Doctors](https://www.doximity.com/) · [About Doximity](https://www.doximity.com/about/company) · [Doximity Wikipedia](https://en.wikipedia.org/wiki/Doximity) · [App Review NIH PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6382630/).

---

## 9. Figure 1

**Target**: 의사·간호사·의대생 case sharing.

**Pricing**: 무료.

**Key features**:
- 환자 사진 + case 공유 (얼굴 자동 blur).
- Specialty feed.
- Comment + question.
- Verified clinician 만 post.
- Educational tag (디스크립션 포함).
- 환자 동의 워크플로우 가이드.

**Unique structural choices**:
- **Instagram-스타일 image-first feed**.
- Auto blur + PHI strip — 자동화된 안전망.
- Verified-only post.

**가져올 만한 것**:
- 케이스 사진 (피부, EKG, X-ray) 공유 (단, GuideOne 의 SaMD 회피 정책상 진단 도구 X, 학습용으로만).
- 자동 PHI strip / blur.

**가져오면 안 되는 것**:
- 환자 사진 sharing 자체 — 한국 의료법 + PIPA 매우 까다로움. v2 이후 검토만.
- Public feed — 동의 issue.

**Sources**: 검색 결과는 Doximity 와 묶여 있음 (위 Doximity Sources 참고).

---

## 10. 메디게이트 (MediGate)

**Target**: 한국 의사 130,000명. **NO.1 의사 커뮤니티**.

**Pricing**: 무료. 광고 + 제약사 + 채용 + 부동산.

**Key features**:
- Specialty 게시판 + anonymous board.
- 채용 (specialty + 지역 + 고용형태 filter).
- 부동산 매물 (개원 부지).
- Career management (H+LINK).
- 개원 정보 + 컨설팅 Q&A.
- Online symposium.
- 의학 뉴스, MediCast, 설문, salary index.
- 매일 처방 reference.

**Unique structural choices**:
- **커뮤니티 + 커리어** 두 축. Reference 는 secondary.
- Anonymous board 가 핵심 — 솔직한 토론.
- 의사 인증 강력 (의사면허번호).

**가져올 만한 것**:
- 의사 인증 시스템 (memo: 메디게이트와 partnership 가능?).
- Specialty anonymous board — GuideOne 커뮤니티 탭.
- 매일 useful content (MediCast 형) — daily push.

**가져오면 안 되는 것**:
- 채용·부동산·개원 — GuideOne 학생·전공의 target 과 mismatch.
- 광고 density.
- Reference 가 약함 — GuideOne 강점 살려야.

**Sources**: [메디게이트 App Store](https://apps.apple.com/kr/app/메디게이트-대한민국-no-1-의사-커뮤니티/id892284960) · [메디게이트 Google Play](https://play.google.com/store/apps/details?id=net.medigate) · [medigate.net](https://www.medigate.net).

---

## 11. 약학정보원 KPIC 의약품검색

**Target**: 한국 의사·약사·환자.

**Pricing**: 무료 (정부+학회 운영).

**Key features**:
- 의약품 명·성분·코드 검색.
- 식약처 허가사항.
- 정제 식별 (모양·각인·색).
- 성분 정보 + 상호작용.
- 보험 약가 일부.

**Unique structural choices**:
- **공식 데이터 source of truth** — 식약처 nedrug.mfds.go.kr 와 직결.
- Plain UI, 강력한 검색.

**가져올 만한 것**:
- KPIC API / 데이터 활용 (공공데이터).
- 정제 식별 — 모양·각인 검색 (Epocrates Pill ID 의 한국판).
- 성분명 ↔ 상품명 toggle.

**가져오면 안 되는 것**:
- UI 가 매우 dated, 모바일 native 아님.

**Sources**: [KPIC 약학정보원](https://health.kr/) · [식약처 nedrug](https://nedrug.mfds.go.kr/) · [KPIC app guide](https://www.health.kr/resource/app.asp).

---

## 12. 닥터나우 / 비대면 진료 앱군 (참고)

**Target**: 환자 대상. GuideOne target 과 다르지만 onboarding·검색 UX 참고.

**Key features**: 증상 검색 → 의사 매칭 → 처방 → 약국 picker → 배송.

**가져올 만한 것**: 증상 검색 자동완성 UX 가 한국 모바일 표준화. 검색창 placeholder rotation.

**Sources**: [닥터나우 Google Play](https://play.google.com/store/apps/details?id=com.baedalyakgook_user) · [나만의닥터](https://my-doctor.io/).

---

## 13. Comparison Matrix (12 apps × 15 dimensions)

| Dimension | UpToDate | AMBOSS | Medscape | Epocrates | Calc-QxMD | Read-QxMD | DynaMed | Doximity | Figure1 | MediGate | KPIC | 닥터나우 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Free tier | 학생할인 | 일부 | 전체무료 | 부분 | 전체무료 | 전체무료 | 학생일부 | 전체무료 | 전체무료 | 전체무료 | 전체무료 | 환자무료 |
| Search-first | ★★★ | ★★ | ★★ | ★★★ | ★ | ★ | ★★★ | ★ | ★ | ★ | ★★★ | ★★ |
| Calculator | ★★★ | ★★ | ★★★ | ★★ | ★★★ | - | ★★ | - | - | ★ | - | - |
| Drug interaction | ★★ | ★★ | ★★★ | ★★★ | - | - | ★★ | - | - | ★ | ★★ | ★ |
| Pill ID | - | - | ★★ | ★★ | - | - | - | - | - | - | ★★★ | ★ |
| Offline | ★★ | ★★★ | ★ | ★★ | ★★ | ★★ | ★★★ | ★ | - | ★ | - | - |
| AI Q&A | ★★★ Expert AI | ★ | ★ | - | - | - | ★★★ Dyna AI | ★★★ DoxGPT | - | ★ | - | ★★ symptom |
| Bullet/concise | ★ | ★★ | ★★ | ★★★ | ★★★ | ★★ | ★★★ | - | - | - | ★★ | ★★★ |
| Evidence level | ★★ | ★★ | ★ | ★ | ★★ | - | ★★★ | - | - | - | - | - |
| Community | - | - | ★ | - | - | ★ | - | ★★★ | ★★★ | ★★★ | - | ★ |
| Insurance/formulary | ★ | - | - | ★★★ | - | - | - | - | - | - | ★ | ★★ |
| CME tracking | ★★★ | ★★ | ★★★ | ★ | - | - | ★★ | ★ | - | ★★ | - | - |
| Korean content | ★ patient ed | - | - | - | - | - | - | - | - | ★★★ | ★★★ | ★★★ |
| Onboarding personalize | ★★ | ★★★ | ★★ | ★★ | ★★ | ★★★ | ★★ | ★★ | ★★ | ★★ | ★ | ★★ |
| Open API/integration | EHR | LMS | - | EHR | - | proxy | EHR | Epic | - | - | 식약처 | - |

---

## 14. "What we can steal" (앱당 한 줄)

- **UpToDate** → Search-first 홈 + Key Points Panel + What's New feed.
- **AMBOSS** → Knowledge ↔ Calculator ↔ Qbank cross-link + High-Yield ★ + Anki integration.
- **Medscape** → Drug Interaction matrix (severity 4-tier + 기전) + Pill ID.
- **Epocrates** → Drug-first deep entry + Recently-used formulary personalize + Brand/generic toggle.
- **Calculate by QxMD** → Question Flow wizard + Specialty grid + Calc → PubMed deeplink.
- **Read by QxMD** → Magazine-style update feed + Specialty/journal subscribe + Daily digest.
- **DynaMed** → Bullet-first card + Evidence Level color + Population filter + Algorithm flowchart.
- **Doximity** → 의사 인증 강력 + AI scribe (회진 메모 draft) + Tool-first hook.
- **Figure 1** → Auto PHI blur (안전망 inspiration) — case sharing 자체는 v2 이후.
- **MediGate** → Specialty anonymous board + 의사 인증 partnership 검토 + Daily MediCast.
- **KPIC** → 공공데이터 (식약처 nedrug API) 활용 + 정제 식별 + 성분명/상품명 toggle.
- **닥터나우** → 검색 placeholder rotation + 한국 모바일 표준 onboarding.

---

## 15. "What we should NOT copy" (anti-patterns)

- **Hard paywall first screen** (UpToDate) — 학생 즉시 이탈. GuideOne 은 무료 유지 권고.
- **Ad density** (Medscape, MediGate) — 의료 앱 신뢰 손상.
- **Sponsored content mixed with reference** (Medscape) — 한국 의료법 위반 위험.
- **300+ calculator dump** (Calculate-QxMD) — 한국 임상에 안 쓰는 것 다수. Curate.
- **Long-scroll topic** (UpToDate) — 모바일 fatigue.
- **Patient-facing diagnosis chain** (닥터나우) — GuideOne 정책상 SaMD 회피, 환자 진단 X.
- **Plus tier 분리** (Epocrates) — 핵심 disease info 가 paid 면 진입 X.
- **HIPAA-style heavy messaging** (Doximity) — 한국 PIPA + 의료법 더 엄격, ROI 낮음.
- **Public case photo feed** (Figure 1) — 한국 동의 ecosystem 미성숙.
- **News + Reference 한 앱 혼합** (Medscape) — 산만함, 핵심 흐림.

---

## 16. 요약 — GuideOne 의 차별점

12개 앱 모두 **하나의 angle 만 강함**:
- UpToDate / DynaMed = depth + AI, 비쌈, 영어.
- AMBOSS = 학습, 미국 시험.
- Medscape / Epocrates = drug.
- QxMD = calculator.
- Doximity / MediGate = community.

**GuideOne 의 독특한 stack** (글로벌 경쟁자가 못 따라옴):
1. **한국 학회 가이드라인 + 한국어 검색** (UpToDate 본문 X).
2. **한국 보험·DUR layer** (Epocrates 미국 plan X).
3. **임상 노하우 카드** (윗년차 코멘트, MediGate 안 함).
4. **학생-전공의 segment view** (UpToDate institutional X, AMBOSS 미국).
5. **무료 + 광고 없음** (Calculate-QxMD 패턴, 한국에 없음).

**가장 큰 갭 (현재 GuideOne 약점)**:
- AI Q&A — Expert AI / Dyna AI / DoxGPT 가 2026 표준화. GuideOne 미구현.
- Drug Interaction matrix — Medscape/Epocrates 강점, GuideOne 부족.
- Magazine-style update feed — Read by QxMD 패턴, GuideOne 부족.
- Anki / 학습 loop — AMBOSS 강점, 한국 의대생 needs 큼.
- Algorithm flowchart 시각화 — DynaMed 강점, GuideOne 정적 카드.

다음 단계는 `ROADMAP_ADDUP.md` 의 20개 add-up feature 리스트 참고.
