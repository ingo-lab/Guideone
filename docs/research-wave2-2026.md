# R196 Research Wave 2 — Underserved segments + 2026 latest

> **목적**: R195 ([`docs/research-doctor-pain-points-2026.md`](./research-doctor-pain-points-2026.md))가 다룬 일반 의사 pain 외, **5개 underserved segment** 가 가진 고유 pain 을 캡처. GuideOne feature backlog 보강용.
> **방법**: WebSearch 14 쿼리 (한국어 우선) → R195 와 중복되지 않는 1차 출처만 채택 → segment × severity × GuideOne solvable 3축.
> **데이터 기준일**: 2026-05.
> **R195 와 중복 X**: A1(학회 분산) / A2(UpToDate) / C1(외래시간 부족) / D3(가이드라인 자주 바뀜) 등은 이미 다룸 — Wave 2 는 **새 segment / 새 신호** 만.

---

## 요약 (Top 8 new pain points — R195 미커버)

1. **NICU/신생아 R1-R2 → 한국 nomogram 부재, 미국 NICU manual 의존 (severity: high, segment: NICU)** — NICU 인력난 + 진료지원 가이드 한국형 부족. KSN 의 2025 신생아 소생술 업데이트는 있지만 **빌리루빈 nomogram·TPN 계산 표 한국어 mobile** 없음. 인턴/R1 미국 PDF (UCD 등) 참고 중.
2. **2026 한국 CPR 가이드라인 5년만 전면 개정 (severity: high, segment: latest)** — 2026-01-29 발표. 영아 가슴압박법 바뀜, 신생아 소생술 종료 시점 20분 연장, 목표 체온 33-37.5℃ 등. **R195 시점(05) 이후 모든 의사 재학습 필요** — GuideOne "최근 변경 6mo" 배지 우선 적용 대상.
3. **다과병합 노인 환자 — 5분 진료에 가이드라인 3개 동시 참고 불가능 (severity: critical, segment: multi-condition)** — 한국 65세+ 다약제 5+ 약물 **260만명**, 10+ 약물 **81.5만명**. "3분 진료 의사는 자기 분과만 본다 → 다른 분과 약 인지 X → 중복 처방" → 단일 환자 cross-guideline view 가 critical.
4. **임상연구자 통계 부담 — SPSS 라이선스 비용 + R/Python 진입장벽 (severity: high, segment: 연구자)** — "의학통계 전공자 없이는 논문 작성 거의 불가능". 의대 통계분석지원 (AMC 의학통계부 등) 대기열 길고 비공개. PubMed alert·citation manager 한국 의사 미숙.
5. **본과 PK 케이스 발표 — "교수 의도" 파악 + 시간 분배 friction (severity: medium, segment: 학생)** — "15분 발표면 13분에 끝내도록 예행연습", "교수가 어떤 의도로 케이스를 선정했는지 파악". 가이드라인 1-line cite 카드 부재로 학생이 직접 PDF 통째 읽음.
6. **메디게이트 130,755명 가입했으나 가이드라인 검색 부재 (severity: high, segment: latest/multi)** — 메디게이트 = 커뮤니티/커리어/연봉/웹심포 위주. KMLE = 사전. **No.1 의사 앱이 검색 기반 임상 reference 부재** → GuideOne white space 확인.
7. **2026 SaMD 규제 강화 — XAI / 설명 가능성 의무화 (severity: medium, segment: latest)** — 식약처·FDA "AI 는 보조도구, 최종 의사결정은 의사" 명문화. GuideOne 의 "점수만 출력, 권고 X" 전략 더 정당화. **반대로 ChatGPT 임상 사용 회색지대 의사 사이 확산** = pain & opportunity.
8. **2025 한국 신생아 소생술 가이드라인 — 양손 감싼 두 엄지 압박법 (영아) (severity: medium, segment: NICU/latest)** — 구조자 수 무관 통일. 인턴/R1 회진 카드에 즉시 반영 필요.

---

## 학생 모드 — 본과3/4 PK

### S1. 케이스 발표 — "교수 의도" 파악 부담 + 시간 분배 (severity: medium)
- **출처**: [케이스 발표 잘하는 법 — sondoctor.co.kr](https://sondoctor.co.kr/843)
- **인용**: "교수님이나 상급자 전공의가 어떤 의도를 가지고 이 케이스를 선정했는지 파악"
- **인용**: "15분 발표면 예행연습으로 13분에 끝내도록"
- **Segment**: 학생 (본과3-4 PK)
- **Severity**: medium
- **GuideOne solvable**: **YES** — 가이드라인 entry 의 "≤80자 1-line cite" + 출처 → 케이스 슬라이드에 즉시 인용 가능 (R195 Recommendation #6 강화).

### S2. KMLE/QBOOK/메디톡/메디프리뷰 = 사전·문제풀이 위주, 임상 reference 결손 (severity: medium)
- **출처**: [QBOOK — KMLE 대비 온라인 학습](https://qbook.kr/home), [메디톡](https://www.meditalk.io/), [메디프리뷰](https://medipreview.com/)
- **인용**: 메디톡 "최신 교과서와 가이드라인 기반" 광고 — 실제로는 동영상 강의·문제풀이 중심. 임상 결정용 portable reference 아님
- **Segment**: 학생 (본과3-4, KMLE 응시 본과4)
- **Severity**: medium
- **GuideOne solvable**: **YES (보완재)** — KMLE 시험 콘텐츠 X. 실습장에서 회진/케이스 직전 5초에 점수·기준 호출 = unique 포지셔닝.

### S3. 사례기반 mobile 앱 — 시뮬레이션 효과 입증, 그러나 한국형 케이스 부재 (severity: medium)
- **출처**: [사례기반 간호 모바일 앱 시뮬레이션 실습 교육 효과 — KCI](https://www.kci.go.kr/kciportal/mobile/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART003284885)
- **인용**: "지식·자기효능감·비판적 사고성향·실습 몰입·수행 자신감 향상에 효과적"
- **Segment**: 학생 (본과4 PK), 간호대생까지 확장
- **Severity**: medium
- **GuideOne solvable**: **YES** — 현재 Mock cases (27×9 specialty) + 가이드라인 인용 cross-link 강화로 직접 매칭.

---

## 연구자

### R1. 의학통계 도구 — SPSS 라이선스 + R/Python 진입장벽 (severity: high)
- **출처**: [통계분석지원 — AMC 의학통계부](https://crc.amc.seoul.kr/ails/crc/ko/info/centeralign.do?codeId=1032), [의학논문 작성을 위한 통계분석 입문 — 군자출판사](https://www.koonja.co.kr/products/products_view.html?cd=CD0137&no=20829)
- **인용**: "임상 연구를 시작하는 전공의나 펠로우 선생님들이 특히 그러" / "의학통계 전공자 없이는 의학 논문 작성이 거의 불가능"
- **Segment**: 연구자 (전공의 R3-R4, 펠로우, 교수)
- **Severity**: high
- **GuideOne solvable**: **PARTIAL** — 통계 자체 X (저작권·SaMD 회피). **임상연구 표본 산정 cheat sheet + 통계 자문 routing 카드**는 가능 (스크린이 아닌 reference 카드로).

### R2. IRB 작성 — 표본 산정·통계 근거 의무, 의사 직접 작성 (severity: high)
- **출처**: [IRB 자료실 — SNUH](http://hrpp.snuh.org/irb/irbdown/_/notice/5515/view.do), [연구계획서 작성 — 인간대상연구자](https://www.irb.or.kr/UserMenu01/PlanWrite.aspx), [서울시립대 IRB 신청 가이드 PDF](https://research.uos.ac.kr/sites/default/files/2023-03/%5B%EB%B6%99%EC%9E%84%5D%20%EC%84%9C%EC%9A%B8%EC%8B%9C%EB%A6%BD%EB%8C%80%ED%95%99%EA%B5%90_%EC%97%B0%EA%B5%AC%EC%9E%90%EB%A5%BC_%EC%9C%84%ED%95%9C_IRB%EC%8B%AC%EC%9D%98%EC%8B%A0%EC%B2%AD_%EC%95%88%EB%82%B4%EB%AC%B8(ver.4.9.).pdf)
- **인용**: "연구대상자 수를 선행연구·통계학적 평가방법에 근거하여 제시"
- **Segment**: 연구자 (R3-R4, 펠로우, 교수, 학회 활동)
- **Severity**: high
- **GuideOne solvable**: **PARTIAL** — IRB 양식 직접 자동작성 X (PIPA/저작권 가드). 표본 산정 공식 인덱스 + IRB 양식 checklist + 학회별 IRB 링크 = 가능.

### R3. PubMed alert / citation manager — 한국 의사 도구 친숙도 낮음 (severity: medium)
- **출처**: [Reference Manager 프로그램의 선택 — Nous (한국)](https://nous.github.io/2015/07/20/Choosing-Reference-Manager.html), [Choosing the Right Citation Management Tool — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6013132/)
- **인용**: "직접 명령어와 함수를 구현해야 한다는 부분 때문에 R/파이썬에 손 안 대시는 분들도 많다"
- **Segment**: 연구자, 펠로우, R3-R4
- **Severity**: medium
- **GuideOne solvable**: **PARTIAL** — PubMed/Zotero 자체 X. 가이드라인 + 학회 발표·인용 entry 에 BibTeX/RIS export 추가 가능 = 작은 작업, 큰 win.

---

## NICU / 신생아

### N1. 한국 신생아 NICU 한국형 가이드라인 nomogram 부족 → 미국 manual 의존 (severity: high)
- **출처**: [NICU Survival Guide: Fluids, Electrolytes and Nutrition — Templaro (미국)](https://netscut.templaro.com/neonatology/neonatal_survival/nicu_FEN.html), [UCD NICU Nutrition Guidelines 2025 PDF (미국)](https://health.ucdavis.edu/media-resources/pediatrics/documents/pdfs/clinical-guidelines/NICU-Nutrition-Guideline-PCG-2025.pdf), [The Korean Neonatal Network (KNN) — Synapse KoreaMed](https://synapse.koreamed.org/articles/1022994)
- **인용**: "한국형 신생아 임상 가이드라인 개발" (KNN goal — 진행중)
- **인용**: NICU 인턴/R1 fluid 시작 — "D10W + Na 3 mEq/kg/day + K 2 + Ca 1, 12시간마다 BUN/glucose/Ca 체크"
- **Segment**: NICU (인턴, R1-R2 소아과 / 신생아과)
- **Severity**: high
- **GuideOne solvable**: **YES (점수만 출력 모드)** — NICU fluid calculator (eGFR 모듈 확장), TPN 시작 계산표, 빌리루빈 광선치료 cutoff 표. 권고어 X (F250).

### N2. 미숙아 황달 빌리루빈 광선치료 cutoff — nomogram 모바일 부재 (severity: high)
- **출처**: [신생아 황달 — 세브란스병원](https://sev.severance.healthcare/health/encyclopedia/disease/body_board.do?mode=view&articleNo=67086&title=%EC%8B%A0%EC%83%9D%EC%95%84+%ED%99%A9%EB%8B%AC+%5BNeonatal+jaundice%5D), [신생아 황달 — 서울아산병원](https://www.amc.seoul.kr/asan/healthinfo/disease/diseaseDetail.do?contentId=32022), [Optimizing nursing care in phototherapy — PMC 2026](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12753984/), [신생아 황달 — 질병관리청 국가건강정보포털](https://health.kdca.go.kr/healthinfo/biz/health/gnrlzHealthInfo/gnrlzHealthInfo/gnrlzHealthInfoView.do?cntnts_sn=5723)
- **인용**: "만삭아 빌리루빈 20mg/dL 이상 핵황달 가능. 미숙아는 더 낮은 농도에서도 발생"
- **인용**: "빌리루빈 농도 기준에 따라서 광선 치료의 적응증"
- **Segment**: NICU (R1-R2 소아과), 모유수유 외래 (가정의학)
- **Severity**: high
- **GuideOne solvable**: **YES** — 게스트 입력: 재태기간 + 출생후 시간 + 위험인자 → 빌리루빈 cutoff 표 출력 (점수만, "광선치료 권고" X → "참고 기준" 표현 = F250 통과).

### N3. 한국 NICU 인력 부족 — R1 부담 가중 (severity: high)
- **출처**: [청년의사 — NICU 지역센터 규정 강화, 신생아실 전공의 1명 이상 확보](http://www.docdocdoc.co.kr/news/articleView.html?idxno=3004927), [메디칼타임즈 — 만성 인력 부족 중소병원 NICU 존폐 위기](https://www.medicaltimes.com/Mobile/News/NewsView.html?ID=1118785), [데일리메디 — 중환자실 전담전문의 겸임근무 허용](https://www.dailymedi.com/news/news_view.php?wr_id=878932)
- **인용**: "2023년부터 신생아 집중치료 지역센터 선정 시 전공의 1명 이상 확보 의무"
- **인용**: "중소병원 ... NICU 존폐 위기"
- **Segment**: NICU (R1, 펠로우)
- **Severity**: high
- **GuideOne solvable**: **PARTIAL** — 인력 문제 자체 해소 X. **R1 혼자 야간 당직 시 빠른 reference + 점수 호출 = 핵심 가치** (R195 C2 PGY-1 자신감과 동일 mechanism, NICU specific).

### N4. 2025 한국형 신생아 소생술 가이드라인 — 영아 압박법 변경 (severity: medium, latest)
- **출처**: [2025년 한국형 신생아 소생술 가이드라인 업데이트 PDF — KACPR](https://www.kacpr.org/download/11th-Symposium/5-5.%202025%EB%85%84%20%ED%95%9C%EA%B5%AD%ED%98%95%20%EC%8B%A0%EC%83%9D%EC%95%84%20%EC%86%8C%EC%83%9D%EC%88%A0%20%EA%B0%80%EC%9D%B4%EB%93%9C%EB%9D%BC%EC%9D%B8%20%EC%97%85%EB%8D%B0%EC%9D%B4%ED%8A%B8%20-%20%EC%84%9C%EC%9A%B8%EC%9D%98%EB%8C%80%20%ED%97%88%EC%A3%BC%EC%84%A0.pdf), [2025년 한국 심폐소생술 가이드라인 주요 개정사항 — phwr](https://www.phwr.org/journal/view.html?doi=10.56786/PHWR.2026.19.6.2)
- **인용**: "영아 가슴압박은 구조자 수와 관계없이 양손 감싼 두 엄지 압박법 통일" / "신생아 심폐소생술 중단 여부 출생 후 최대 20분까지 고려"
- **Segment**: NICU + ER + 학생 (의대생 BLS), 모든 임상의 재인증 대상
- **Severity**: medium (high if older PDF cached)
- **GuideOne solvable**: **YES** — "Recently changed 6mo" 배지 + 변경 diff 카드 (R195 Recommendation #3 직접 실증).

---

## Multi-condition outpatient

### M1. 65세+ 다약제 5+ 약물 260만명, 10+ 약물 81.5만명 (severity: critical)
- **출처**: [한국병원약사회 — 고령화·만성질환 증가, 다약제 복용자 늘어](https://www.kshp.or.kr/board/n_viw.asp?nbidx=25632&BrdField=%EC%83%88%EC%86%8C%EC%8B%9D), [노인의 부적절한 다약제 사용 관리 기준 PDF — HIRA](https://repository.hira.or.kr/bitstream/2019.oak/3086/2/%EB%85%B8%EC%9D%B8%EC%9D%98%20%EB%B6%80%EC%A0%81%EC%A0%88%ED%95%9C%20%EB%8B%A4%EC%95%BD%EC%A0%9C%20%EC%82%AC%EC%9A%A9%20%EA%B4%80%EB%A6%AC%20%EA%B8%B0%EC%A4%80%20%EB%A7%88%EB%A0%A8%20%EC%97%B0%EA%B5%AC.pdf), [Patterns of patients with polypharmacy in adult population from Korea — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9613698/), [정신건강의학과 외래 노인 다중약물 — Synapse](https://synapse.koreamed.org/upload/synapsedata/pdfdata/0055jkna/jkna-51-312.pdf)
- **인용**: "65세+ 다약제 5+ 약물 260만명, 10+ 약물 81.5만명" / "3분 진료 의사는 자기 분과만 본다 → 다른 분과 약 인지 X → 중복 처방"
- **인용**: 정신과 외래 노인 환자 "57.1% 다중약물, 16.6% 10+ 약물, 2.8% 15+ 약물"
- **Segment**: multi-condition (가정의학, 노년내과, 정신과, 통합)
- **Severity**: critical
- **GuideOne solvable**: **YES** — **β10 multi-guideline view** (이미 design backlog 인 12 personas 잔존) 우선순위 격상. 환자 1명 → 3-4 가이드라인 cross-reference 카드 + 약물 상호작용 hint (raw DUR X, 가이드라인 cross-link 만).

### M2. 다중질환 한국 노인 — 가이드라인 자체가 단일 질환 가정 (severity: high)
- **출처**: [Incidence and predictors of multimorbidity in Korea — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9264523/), [Predictors of Multimorbidity Among Korean Older Adults — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8682408/), [Use of latent class analysis multimorbidity patterns — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6853322/), [Review J Korean Geriatr Soc 2014 PDF](https://www.e-agmr.org/upload/pdf/Kgs018-01-02.pdf)
- **인용**: "한국 multimorbidity 유병률 37.9-73.0%, 단일 질환 16.5-29.2%보다 높음" / "여성 가장 흔한 패턴: 고혈압+관절염, 남성: 고혈압+당뇨"
- **인용**: "Current guidelines do not address enough for older patients with multimorbidity"
- **Segment**: multi-condition (외래의 전 분과)
- **Severity**: high
- **GuideOne solvable**: **YES** — multi-guideline view + "이 환자에게 적용되는 가이드라인 N개" 표시. R195 Recommendation #2 (KDIGO↔한국 cross-ref) 와 시너지.

### M3. 고혈압+당뇨+CKD 동반 — 가이드라인 4개 동시 참고 필요 (severity: high)
- **출처**: [고혈압 진료지침 — 대한고혈압학회](https://www.koreanhypertension.org/reference/guide), [2024년 고혈압·당뇨병 적정성평가 PDF — HIRA](https://www.hira.or.kr/bbs/157/2024/01/BZ202401039472076.pdf), [Pharmacotherapy Today 2023 당뇨병 진료지침 PDF — 약학정보원](https://common.health.kr/shared/healthkr/pharmreview/%ED%8C%9C%EB%A6%AC%EB%B7%B0_240828%20Pharmacotherapy%20today%202023%20%EB%8B%B9%EB%87%A8%EB%B3%91%20%EC%A7%84%EB%A3%8C%EC%A7%80%EC%B9%A8%20%EC%B5%9C%EC%A2%85%EB%B3%B8.pdf), [만성 콩팥병 단계별 최적의 치료 전략 PDF — 대한내과학회지](https://www.ekjm.org/upload/42852586.pdf), [일차의료용 고혈압 QRG — 임상진료지침정보센터](https://www.guideline.or.kr/chronic/view.php?number=88)
- **인용**: "당뇨병 환자 알부민뇨/관상동맥질환 동반 시 ACE/ARB 우선, eGFR과 K 농도 주의"
- **인용**: "우리나라 만성 콩팥병 가장 흔한 원인: 당뇨·고혈압·사구체질환·다낭신"
- **Segment**: multi-condition (가정의학, 내과 모든 분과)
- **Severity**: high
- **GuideOne solvable**: **YES** — 진단명 3개 입력 → 적용 가이드라인 4-6개 list + "충돌 / 합의 / 추가 주의" 마크업. M1 의 sub-set, 가장 빈번한 콤보 → priority demo 케이스로 적합.

---

## 2026 latest (5월 최신)

### L1. 2025 한국 CPR 가이드라인 5년만 전면 개정 (2026-01-29 발표) (severity: high)
- **출처**: [2025년 한국 심폐소생술 가이드라인 PDF — KACPR](https://www.kacpr.org/download/2025%EB%85%84%20%ED%95%9C%EA%B5%AD%20%EC%8B%AC%ED%8F%90%EC%86%8C%EC%83%9D%EC%88%A0%20%EA%B0%80%EC%9D%B4%EB%93%9C%EB%9D%BC%EC%9D%B8.pdf), [2025년 한국 심폐소생술 가이드라인 주요 개정사항 — phwr](https://www.phwr.org/journal/view.html?doi=10.56786/PHWR.2026.19.6.2), [질병청 — '2025 한국 심폐소생술 가이드라인' 개정 발표 — whosaeng](http://www.whosaeng.com/167693), [심폐소생술 가이드라인 5년만 개정 — Medical Tribune](http://www.medical-tribune.co.kr/news/articleView.html?idxno=212745), [한국 심폐소생술 가이드라인 개정 안내 — 수원시의사회](https://www.suwonma.com/bbs/board.php?bo_table=hs0201&wr_id=2651)
- **인용**: "생존사슬 통합: 1) 인지·구조요청, 2) 목격자 CPR, 3) 제세동, 4) 전문소생술·소생 후 치료, 5) 재활·회복"
- **인용**: "여성 환자 브래지어 풀지 않고 AED 패드 가슴에 부착 권고"
- **인용**: "목표 체온 32-36℃ → 33-37.5℃ 조정"
- **인용**: "응급처치 분야 신설: 가슴통증·뇌졸중 의심·천식·아나필락시스·경련·쇼크·실신"
- **Segment**: latest (모든 임상의 / 학생 / 인턴 / R1 응급)
- **Severity**: high (universal — BLS/ACLS 재인증 대상)
- **GuideOne solvable**: **YES (즉시)** — "최근 변경 6mo" 배지 + diff 카드 (이전 vs 2025). R195 Recommendation #3 첫 시범 케이스. 본과·인턴·외래의 회진 직전 1초 호출용.

### L2. 2026 SaMD AI 규제 — XAI 설명 가능성 의무화 (severity: medium)
- **출처**: [의료현장 파고든 생성형 AI, 한국형 임상 평가기준 필요 — 메디파나뉴스](https://www.medipana.com/news/articleView.html?idxno=403885), [글로벌 의료 AI 정책 변화 2026 — 유유테이진](https://yuyuteijin.co.kr/blog/8b4540de-5dd3-4ad1-8d15-970425d2566c/), [2026 글로벌 의료 AI 트렌드 — 유유테이진](https://yuyuteijin.co.kr/blog/f32ba6e3-6e04-4760-a9d7-2f98b589ef40/)
- **인용**: "AI는 임상 의사결정 지원, 최종 진단·치료 결정은 의료진"
- **인용**: "Explainability(XAI)와 데이터 보안이 2026 핵심 이슈"
- **인용**: "FDA·식약처 더 정교한 승인 가이드라인 적용"
- **Segment**: latest (모든 임상의 + 개발자)
- **Severity**: medium
- **GuideOne solvable**: **PARTIAL (간접 강점)** — GuideOne 의 F250 "권고/시행/처방" 단어 금지 + 점수만 출력 = 이미 SaMD 회피 (Rule C 준수). 2026 규제에 자연스럽게 부합 = **마케팅 포지셔닝**.

### L3. 메디게이트 130,755명 (2026-03 기준) — 검색 기반 임상 reference 부재 (severity: high)
- **출처**: [메디게이트 App Store](https://apps.apple.com/kr/app/%EB%A9%94%EB%94%94%EA%B2%8C%EC%9D%B4%ED%8A%B8-no-1-%EC%9D%98%EC%82%AC-%EC%BB%A4%EB%AE%A4%EB%8B%88%ED%8B%B0-%EC%BB%A4%EB%A6%AC%EC%96%B4-%ED%94%8C%EB%9E%AB%ED%8F%BC/id892284960), [메디게이트 Google Play](https://play.google.com/store/apps/details?id=net.medigate&hl=en_US), [메디게이트 main](https://www.medigate.net/main)
- **인용**: "전문과별 커뮤니티 / 익명 소통 / 웹심포지움 / 연봉인덱스 / 메디캐스트"
- **인용**: "2026년 3월 기준 130,755명"
- **Segment**: latest (multi: 모든 의사 + GuideOne 경쟁분석)
- **Severity**: high (시장 백색공간 확인)
- **GuideOne solvable**: **YES (포지셔닝)** — 메디게이트 = 커뮤니티/커리어. GuideOne = 임상 reference. 시장 1위 앱이 임상 reference 부재 → GuideOne white space 확인. **Partnership 가능성 + 광고 채널**.

### L4. ChatGPT 임상 사용 회색지대 확산 (severity: medium)
- **출처**: [ChatGPT 2026 활용 가이드 — 겟인](https://getin.kr/blog/chatgpt-%BB%E7%BF%EB%B9%FD-2026-%BF%CF%BA%AE-%B0%A1%C0%CC%B5%E5/), [EU보다 빠른 국내 AI 기본법 시행 — Open Network](https://blog.open-network.co.kr/ai-regulation-guidelines)
- **인용**: "초기 호기심·실험적 사용에서 임상 지원·논문 작성·복잡한 임상 의사결정 지원까지 빠르게 확장"
- **Segment**: latest (R1-R4, 펠로우, 교수)
- **Severity**: medium
- **GuideOne solvable**: **PARTIAL** — ChatGPT 자체 X. **검증된 한국 가이드라인 출처 + cite 가 가능한 reference 앱** 으로 차별화. "ChatGPT 답 verify 용" 보완재 포지셔닝.

---

## R195 gap-map 보강

R195 의 매핑 표에 추가 (15 new rows):

| New pain | Severity | Segment | GuideOne solvable | Existing F# extends? | New feature? |
|---|---|---|---|---|---|
| N1 NICU fluid·TPN 한국 nomogram 부재 | high | NICU | YES | F300 계산기 모듈 | NICU calc 모듈 (F310 신규) |
| N2 미숙아 황달 빌리루빈 cutoff | high | NICU | YES | F300 계산기 | 빌리루빈 광선 cutoff 카드 (F311) |
| N3 NICU 인력 부족 R1 부담 | high | NICU | PARTIAL | F260 회진 카드 | 야간 빠른 호출 모드 |
| N4 2025 한국 신생아 소생술 영아 압박법 | medium | NICU/latest | YES | F250 가이드라인 + recently changed | "Recently changed 6mo" 배지 첫 실증 |
| M1 다약제 65+ 5+ 약물 260만명 | critical | multi-condition | YES | β10 multi-guideline view | β10 우선순위 격상 |
| M2 다중질환 multimorbidity 가이드 단일 가정 | high | multi-condition | YES | β10 | "환자에게 적용 가이드 N개" 표시 |
| M3 HTN+DM+CKD 콤보 | high | multi-condition | YES | β10 + cross-ref | 진단 3개 입력 → 4-6 가이드라인 list |
| R1 SPSS/R 통계 진입장벽 | high | 연구자 | PARTIAL | (없음) | 표본 산정 cheat sheet + 통계 routing 카드 |
| R2 IRB 표본 산정 의무 | high | 연구자 | PARTIAL | (없음) | IRB 양식 checklist + 학회별 IRB 링크 |
| R3 PubMed alert / citation manager | medium | 연구자 | PARTIAL | 가이드 entry export | BibTeX/RIS export 추가 |
| S1 본과 PK 케이스 발표 reference | medium | 학생 | YES | F260 1-line cite | 슬라이드용 cite-export 버튼 |
| S2 KMLE 사전·문제풀이 보완재 | medium | 학생 | YES (포지셔닝) | 전체 | "회진/실습 직전 5초" 마케팅 카피 |
| L1 2025 한국 CPR 5년만 개정 | high | latest | YES | F250 + recently-changed | "Recently changed 6mo" 배지 첫 실증 |
| L2 2026 SaMD XAI 규제 | medium | latest | PARTIAL (포지셔닝) | F250 액션동사 금지 | 점수만 출력 마케팅 강조 |
| L3 메디게이트 가이드 검색 부재 | high | latest/multi | YES (포지셔닝) | 전체 | 메디게이트 광고/제휴 가능성 |
| L4 ChatGPT 임상 회색지대 | medium | latest | PARTIAL | F250 + cite | "ChatGPT verify" 보완재 포지셔닝 |

---

## 신규 feature 추천 (top 5)

### Top 1: **NICU Calculator 모듈 (Bili-Light + TPN + Fluid)** — N1+N2+N3+N4 통합
- **근거**: NICU 인력난 + 한국형 nomogram 부재 + 2025 신생아 소생술 변경 + R1 야간 부담
- **기술**: 게스트 입력 (재태기간·체중·시간·위험인자) → 표 출력. F250 ban-word 통과 ("권고" X, "참고 cutoff" O). KSN 학회 deep link.
- **Persona impact**: **NICU R1-R2 소아과** (모든 분과 R1 NICU 로테이션 포함), **소아과 펠로우·교수**, **본과4 PK 소아과 실습**, **응급 R2-R3** (NRP 인증)
- **Estimated effort**: 모듈 1개 4-7일 (기존 F300 score calc 패턴 확장)
- **저작권 가드**: KSN 가이드라인 메타 + 학회 PDF 페이지 anchor 만. cutoff 값 자체는 가이드라인 인용 (legal-counsel 사인오프 필요).

### Top 2: **Multi-Guideline View (β10 격상)** — M1+M2+M3 통합
- **근거**: 한국 65세+ 다약제 5+ 260만명, multimorbidity 37.9-73.0%, 5분 진료 cross-check 불가능
- **기술**: 환자 진단 N개 입력 → 적용 가이드라인 list + cross-reference 카드. 약물 상호작용 hint (raw DUR X, 가이드라인 cross-link 만).
- **Persona impact**: **외래의 전 분과** (가정의학·내과·정신과·노년내과·신장·심혈관 R2-R4·펠로우·교수), **노인 환자 진료 전 의사**
- **Estimated effort**: 데이터 schema 변경 + UI 1주, cross-ref 카드 콘텐츠 큐레이션은 별도
- **Persona library 활용**: Rule B 페르소나 ≥5명 (가정의학 R2 / 노년내과 펠로우 / 신장 R3 / 정신과 R2 / 가정의학 교수) 의 daily-life impact 검증 권장

### Top 3: **"Recently Changed 6mo" 배지 + Diff 카드** — L1 (CPR 2025) 첫 실증
- **근거**: 2026-01-29 한국 CPR 5년만 개정 — 모든 임상의 재학습 필요. R195 Recommendation #3 이미 명시.
- **기술**: 가이드라인 메타에 `published_date` + `superseded_by` + `change_summary` (≤80자). Push 알림은 다음 단계.
- **Persona impact**: **모든 임상의** (BLS/ACLS 재인증), **본과4 + 인턴** (시험), **R1 응급/마취**
- **Estimated effort**: 메타 schema 1줄 + UI 배지 컴포넌트 1주
- **즉시 가능한 콘텐츠**: 2025 CPR + 2025 신생아 소생술 = 첫 batch entry

### Top 4: **IRB / 연구 표본 산정 Cheat Sheet 카드** — R1+R2 통합
- **근거**: 임상연구자 통계 진입장벽 + IRB 표본 산정 의무 + AMC/SMC 의학통계부 대기 길음
- **기술**: 연구 design 입력 (RCT / cohort / case-control / cross-sectional) → 표본 산정 공식 + 가정·예시 + 통계 routing 링크 (학회/병원 통계 자문센터)
- **Persona impact**: **R3-R4 임상연구자 전 분과**, **펠로우 (학회 발표 준비)**, **교수 (대학원생 지도)**
- **Estimated effort**: 5-7 design 케이스 콘텐츠 + UI 1.5주
- **저작권 가드**: 공식 공개 표본 산정 공식만 (PASS/G*Power 알고리즘 복제 X)

### Top 5: **Slide-Export 버튼 (1-line cite + 출처)** — S1+S2 통합
- **근거**: 본과 PK 케이스 발표 + 인턴 회진 발표 + 펠로우 학회 발표
- **기술**: 가이드라인 entry → 클립보드 / 카카오 / Notion / PowerPoint 호환 cite (≤80자 + URL). 한국어 + 영어 동시.
- **Persona impact**: **본과4 PK + 본과3**, **인턴 (PGY-1)**, **R1-R2 전 분과 회진**, **펠로우 (학회 발표)**
- **Estimated effort**: 버튼 + format util 3-5일
- **포지셔닝**: "케이스 발표 5초 cite" = 학생/인턴 viral 가능성

---

## 인용 출처 (URL 목록)

### NICU / 신생아 (Wave 2)
- [NICU Survival Guide: Fluids, Electrolytes and Nutrition — Templaro](https://netscut.templaro.com/neonatology/neonatal_survival/nicu_FEN.html)
- [UCD NICU Nutrition Guidelines 2025 PDF](https://health.ucdavis.edu/media-resources/pediatrics/documents/pdfs/clinical-guidelines/NICU-Nutrition-Guideline-PCG-2025.pdf)
- [Enhancing team success in the NICU — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10662301/)
- [The Korean Neonatal Network — Synapse KoreaMed](https://synapse.koreamed.org/articles/1022994)
- [The Korean Neonatal Network — PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4641061/)
- [10th Anniversary of the Korean Neonatal Network](https://www.neo-med.org/journal/view.php?number=1073)
- [신생아 황달 — 세브란스병원](https://sev.severance.healthcare/health/encyclopedia/disease/body_board.do?mode=view&articleNo=67086&title=%EC%8B%A0%EC%83%9D%EC%95%84+%ED%99%A9%EB%8B%AC+%5BNeonatal+jaundice%5D)
- [신생아 황달 — 서울아산병원](https://www.amc.seoul.kr/asan/healthinfo/disease/diseaseDetail.do?contentId=32022)
- [신생아 황달 — 질병관리청 국가건강정보포털](https://health.kdca.go.kr/healthinfo/biz/health/gnrlzHealthInfo/gnrlzHealthInfo/gnrlzHealthInfoView.do?cntnts_sn=5723)
- [신생아 황달 — Metamedic](https://metamedic.co.kr/content/64e2c4c497bae94ea52b6a54)
- [Optimizing nursing care in phototherapy — PMC 2026](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12753984/)
- [치료과정 — 서울아산병원 신생아과](https://neo.amc.seoul.kr/asan/depts/neo/K/content.do?menuId=1742)
- [청년의사 — NICU 지역센터 규정 강화](http://www.docdocdoc.co.kr/news/articleView.html?idxno=3004927)
- [메디칼타임즈 — 중소병원 NICU 존폐 위기](https://www.medicaltimes.com/Mobile/News/NewsView.html?ID=1118785)
- [데일리메디 — 중환자실 전담전문의 겸임근무 허용](https://www.dailymedi.com/news/news_view.php?wr_id=878932)

### Multi-condition outpatient (Wave 2)
- [한국병원약사회 — 다약제 복용자 증가](https://www.kshp.or.kr/board/n_viw.asp?nbidx=25632&BrdField=%EC%83%88%EC%86%8C%EC%8B%9D)
- [노인의 부적절한 다약제 사용 관리 기준 PDF — HIRA](https://repository.hira.or.kr/bitstream/2019.oak/3086/2/%EB%85%B8%EC%9D%B8%EC%9D%98%20%EB%B6%80%EC%A0%81%EC%A0%88%ED%95%9C%20%EB%8B%A4%EC%95%BD%EC%A0%9C%20%EC%82%AC%EC%9A%A9%20%EA%B4%80%EB%A6%AC%20%EA%B8%B0%EC%A4%80%20%EB%A7%88%EB%A0%A8%20%EC%97%B0%EA%B5%AC.pdf)
- [Patterns of patients with polypharmacy in Korean adult — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9613698/)
- [정신과 외래 노인 다중약물 PDF — Synapse](https://synapse.koreamed.org/upload/synapsedata/pdfdata/0055jkna/jkna-51-312.pdf)
- [Reviews on Polypharmacy in South Korea — Korean J Clin Pharm](https://www.ekjcp.org/journal/view.html?doi=10.24304%2Fkjcp.2018.28.1.1)
- [Multimorbidity 10-year cohort study Korea — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9264523/)
- [Multimorbidity Korean Older Adults — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8682408/)
- [Latent class multimorbidity Korean adults 50+ — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6853322/)
- [J Korean Geriatr Soc 2014 multimorbidity review PDF](https://www.e-agmr.org/upload/pdf/Kgs018-01-02.pdf)
- [Medication Regimen Complexity Korean Pharmacies — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12921983/)
- [3분 진료 의사 문제? — brunch simsimhae](https://brunch.co.kr/@simsimhae/23)
- [고혈압 진료지침 — 대한고혈압학회](https://www.koreanhypertension.org/reference/guide)
- [2024 고혈압·당뇨병 적정성평가 PDF — HIRA](https://www.hira.or.kr/bbs/157/2024/01/BZ202401039472076.pdf)
- [Pharmacotherapy Today 2023 당뇨병 진료지침 PDF — 약학정보원](https://common.health.kr/shared/healthkr/pharmreview/%ED%8C%9C%EB%A6%AC%EB%B7%B0_240828%20Pharmacotherapy%20today%202023%20%EB%8B%B9%EB%87%A8%EB%B3%91%20%EC%A7%84%EB%A3%8C%EC%A7%80%EC%B9%A8%20%EC%B5%9C%EC%A2%85%EB%B3%B8.pdf)
- [만성 콩팥병 치료 전략 PDF — 대한내과학회지](https://www.ekjm.org/upload/42852586.pdf)
- [일차의료용 고혈압 QRG — 임상진료지침정보센터](https://www.guideline.or.kr/chronic/view.php?number=88)
- [만성 콩팥병 — 서울대학교병원](https://www.snuh.org/health/nMedInfo/nView.do?category=DIS&medid=AA000367)
- [약물 상호작용 — MSD 매뉴얼](https://www.msdmanuals.com/ko/home/%EC%95%BD%EB%AC%BC/%EC%95%BD%EB%AC%BC-%EB%B0%98%EC%9D%91%EC%97%90-%EC%98%81%ED%96%A5%EC%9D%84-%EB%AF%B8%EC%B9%98%EB%8A%94-%EC%9A%94%EC%9D%B8/%EC%95%BD%EB%AC%BC-%EC%83%81%ED%98%B8%EC%9E%91%EC%9A%A9)
- [노화 및 약물 — MSD 매뉴얼](https://www.msdmanuals.com/ko/home/%EB%85%B8%EC%9D%B8%EC%9D%98-%EA%B1%B4%EA%B0%95-%EB%AC%B8%EC%A0%9C/%EB%85%B8%ED%99%94-%EB%B0%8F-%EC%95%BD%EB%AC%BC/%EB%85%B8%ED%99%94-%EB%B0%8F-%EC%95%BD%EB%AC%BC)

### 연구자 (Wave 2)
- [통계분석지원 — AMC 의학통계부](https://crc.amc.seoul.kr/ails/crc/ko/info/centeralign.do?codeId=1032)
- [공지사항 — AMC 빅데이터연구센터](https://www.amc.seoul.kr/asan/depts/bigdata/K/bbs.do?menuId=4319)
- [임상시험센터 — 서울아산병원](https://ctc.amc.seoul.kr/ails/ctc/ko/main/main.do)
- [Reference Manager 프로그램의 선택 — Nous](https://nous.github.io/2015/07/20/Choosing-Reference-Manager.html)
- [Choosing the Right Citation Management Tool — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6013132/)
- [의학논문 작성을 위한 통계분석 입문 — 군자출판사](https://www.koonja.co.kr/products/products_view.html?cd=CD0137&no=20829)
- [R로 하는 통계 분석 — korl webzine 건양대학교병원](https://www.korl.or.kr/webzine/127/sub1.html)
- [제50차 공개강좌 Python R SPSS — 서울대 통계연구소](https://statsri.snu.ac.kr/k-%EC%9D%BC%EB%B0%98-%EA%B2%8C%EC%8B%9C%ED%8C%90/document/47/)
- [IRB 자료실 — SNUH](http://hrpp.snuh.org/irb/irbdown/_/notice/5515/view.do)
- [연구자 IRB 심의 및 보고 — 상계백병원](https://www.shhosp.co.kr/irb/conts/intro/03/02.do)
- [연구계획서 작성 — 인간대상연구자 IRB](https://www.irb.or.kr/UserMenu01/PlanWrite.aspx)
- [IRB 의학연구윤리심의위원회 — SNUH](http://hrpp.snuh.org/irb/introirb/_/singlecont/view.do)
- [서울시립대 IRB 신청 가이드 PDF](https://research.uos.ac.kr/sites/default/files/2023-03/%5B%EB%B6%99%EC%9E%84%5D%20%EC%84%9C%EC%9A%B8%EC%8B%9C%EB%A6%BD%EB%8C%80%ED%95%99%EA%B5%90_%EC%97%B0%EA%B5%AC%EC%9E%90%EB%A5%BC_%EC%9C%84%ED%95%9C_IRB%EC%8B%AC%EC%9D%98%EC%8B%A0%EC%B2%AD_%EC%95%88%EB%82%B4%EB%AC%B8(ver.4.9.).pdf)
- [생명윤리위원회 — 연세대](https://yure.yonsei.ac.kr/life/lifeBioCommitee.do)

### 학생 (Wave 2)
- [케이스 발표 잘하는 법 — sondoctor.co.kr](https://sondoctor.co.kr/843)
- [사례기반 간호 모바일 앱 시뮬레이션 효과 — KCI](https://www.kci.go.kr/kciportal/mobile/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART003284885)
- [QBOOK — KMLE 대비 온라인 학습 플랫폼](https://qbook.kr/home)
- [메디톡 — 의사 국시 KMLE 동영상 강의](https://www.meditalk.io/)
- [메디프리뷰 — 의대교육연구소](https://medipreview.com/)
- [MD라이브러리](https://mdlibrary.co.kr/mall/main.asp)
- [미래일기 — 본과 3,4학년 스케줄](http://medr.co.kr/board_zLBI68/1772)

### 2026 latest
- [2025년 한국 심폐소생술 가이드라인 PDF — KACPR](https://www.kacpr.org/download/2025%EB%85%84%20%ED%95%9C%EA%B5%AD%20%EC%8B%AC%ED%8F%90%EC%86%8C%EC%83%9D%EC%88%A0%20%EA%B0%80%EC%9D%B4%EB%93%9C%EB%9D%BC%EC%9D%B8.pdf)
- [대한심폐소생협회 KACPR](https://www.kacpr.org/)
- [2025 한국 CPR 가이드라인 주요 개정사항 — phwr](https://www.phwr.org/journal/view.html?doi=10.56786/PHWR.2026.19.6.2)
- [2025년 한국형 신생아 소생술 업데이트 PDF — KACPR](https://www.kacpr.org/download/11th-Symposium/5-5.%202025%EB%85%84%20%ED%95%9C%EA%B5%AD%ED%98%95%20%EC%8B%A0%EC%83%9D%EC%95%84%20%EC%86%8C%EC%83%9D%EC%88%A0%20%EA%B0%80%EC%9D%B4%EB%93%9C%EB%9D%BC%EC%9D%B8%20%EC%97%85%EB%8D%B0%EC%9D%B4%ED%8A%B8%20-%20%EC%84%9C%EC%9A%B8%EC%9D%98%EB%8C%80%20%ED%97%88%EC%A3%BC%EC%84%A0.pdf)
- [심폐소생술 가이드라인 2025 영아 — 하이뉴스](https://www.hinews.co.kr/view.php?ud=2026012910493832936aa9cc43d0_48)
- [질병청 2025 CPR 가이드라인 발표 — whosaeng](http://www.whosaeng.com/167693)
- [심폐소생술 가이드라인 5년만 개정 — Medical Tribune](http://www.medical-tribune.co.kr/news/articleView.html?idxno=212745)
- [한국 CPR 가이드라인 개정 안내 — 수원시의사회](https://www.suwonma.com/bbs/board.php?bo_table=hs0201&wr_id=2651)
- [한국 CPR 가이드라인 개정 — 세종시](https://www.sejong.go.kr/bbs/R0136/view.do?nttId=B000000148007Jg0jA9s&mno=sub02_01&cmsNoStr=&kind=&pageIndex=1)
- [2025 한국 CPR 가이드라인 — 서울 평생학습](https://sll.seoul.go.kr/lms/requestCourse/doDownloadFile.do?attach_no=1259)
- [메디게이트 App Store](https://apps.apple.com/kr/app/%EB%A9%94%EB%94%94%EA%B2%8C%EC%9D%B4%ED%8A%B8-no-1-%EC%9D%98%EC%82%AC-%EC%BB%A4%EB%AE%A4%EB%8B%88%ED%8B%B0-%EC%BB%A4%EB%A6%AC%EC%96%B4-%ED%94%8C%EB%9E%AB%ED%8F%BC/id892284960)
- [메디게이트 Google Play](https://play.google.com/store/apps/details?id=net.medigate&hl=en_US)
- [메디게이트 main 130,755명](https://www.medigate.net/main)
- [메디씨앤씨 (메디게이트 운영사)](https://www.medicnc.co.kr/kr/medigate.html)
- [생성형 AI 한국형 임상 평가기준 — 메디파나뉴스](https://www.medipana.com/news/articleView.html?idxno=403885)
- [글로벌 의료 AI 정책 변화 2026 — 유유테이진](https://yuyuteijin.co.kr/blog/8b4540de-5dd3-4ad1-8d15-970425d2566c/)
- [2026 글로벌 의료 AI 트렌드 — 유유테이진](https://yuyuteijin.co.kr/blog/f32ba6e3-6e04-4760-a9d7-2f98b589ef40/)
- [ChatGPT 2026 활용 가이드 — 겟인](https://getin.kr/blog/chatgpt-%BB%E7%BF%EB%B9%FD-2026-%BF%CF%BA%AE-%B0%A1%C0%CC%B5%E5/)
- [EU보다 빠른 국내 AI 기본법 — Open Network](https://blog.open-network.co.kr/ai-regulation-guidelines)
- [의료메타버스학회](https://www.medmetaverse.org/html/)
- [2026 정기총회 및 춘계학술발표대회 — 화학공학회 conf.aik](https://conf.aik.or.kr/)
- [2026년 4월 국내 학술일정 — 메디칼허브](http://www.healthmedia.co.kr/news/articleView.html?idxno=104995)
- [The Korean Society of Neonatology — Korea Science](https://koreascience.kr/publisher/ksn.view)

---

## 메모: 회의 시 다음 step

1. **R197 트랙 후보 (즉시)**: Top 3 ("Recently Changed 6mo" 배지 + 2025 CPR / 신생아 소생술 entry) 우선 — 메타 schema 1줄, 콘텐츠 batch 1, UI 컴포넌트 1. R195 Recommendation #3 의 첫 실증. **L1 + N4 합산 ROI 가장 큼.**
2. **R197/198 콘텐츠 트랙**: Top 2 (Multi-Guideline View — HTN+DM+CKD 콤보) — β10 격상. content-curator + database-engineer + mobile-dev 병렬 dispatch. Persona library 의 가정의학 / 노년내과 / 신장 R3 의 검증 필수.
3. **R199 NICU 트랙**: Top 1 (NICU Calculator 모듈) — 별도 라운드 권장. KSN 학회 사인오프 + legal-counsel + insurance-data-curator (광선치료 보험 layer 잠재) 필요.
4. **R200 연구자 트랙**: Top 4 (IRB / 표본 산정 cheat sheet) — 학회 IRB 링크 + 공식 공개 공식만. content-curator 단독 dispatch.
5. **마케팅 / 포지셔닝**: L2 (SaMD XAI) + L3 (메디게이트 백색공간) + L4 (ChatGPT verify) = store listing + 학회 outreach 카피로 활용. F250 ban-word 통과 자체가 brand 차별화 강점.
6. **Persona Verification (Rule B)**: 위 Top 5 신규 feature 각각 페르소나 ≥5명 daily-life impact → `docs/persona-verification.md` 다음 batch.
7. **R195 와 시너지**: Recommendation #3 (recently changed 배지) = R196 L1 + N4 직접 일치 → 한 PR 에 합쳐 ship 가능.
