# 한국 의사 가이드라인 불편 점 + 개선 요구 — 2026.05 리서치

> **목적**: GuideOne 의 feature roadmap 우선순위 결정용. 학회·논문·언론·의대생 커뮤니티(나무위키, 오르비, dcinside 의갤, KMLE 게시판, brunch) 출처에서 한국 의료진의 명확한 pain 만 capture.
> **방법**: WebSearch 15+ 쿼리 (한국어 우선) → 인용 가능한 1차 출처만 채택 → severity × persona × GuideOne solvable 3축 평가.
> **데이터 기준일**: 2026-05.

---

## 요약 (Top 5 pain points)

1. **시간 부족 + 환자량 압도 (severity: critical)** — 한국 외래의는 일평균 **52.2명** 진료, 연간 **2,302.6시간** 근무 (일반 근로자 1,872시간 대비 23% 더). 71.6%가 주 6일 이상 근무. → 가이드라인을 "처음부터 다 읽어볼" 물리적 시간 0.
2. **학회별 가이드라인 파편화 (severity: high)** — 신장학회, 내과의사회, 영상의학회, 중환자의학회, 호흡기학회 등 **개별 학회 사이트에 분산**. 임상진료지침정보센터(guideline.or.kr)가 존재하지만 학회별 PDF 링크 허브 수준, 통합 검색·딥링크 UX 부재.
3. **한국형 가이드라인 부재 + KDIGO/AHA/ESC 의존 (severity: high)** — "현재 국내 가이드라인이 없기에, KDIGO 가이드라인에 맞춰서 치료가 이뤄지고 있습니다" (신장 전문의). 영문 원문 → 한국 임상 적용 시 번역·맥락화 부담을 의사 개인이 짊어짐.
4. **모든 질환에 가이드라인이 있는 것이 아님 + 자주 바뀜 (severity: high)** — "모든 질환에 대해 가이드라인이 있는 것이 아니라 가장 중요한 몇 가지 질환에 대해서만"이고 "고혈압 정의·목표혈압이 JNC7·8·ESH/ESC·ACC/AHA 거치며 빈번하게 변해왔다" (KMLE 게시판). → 어느 게 최신인지 의사가 매번 직접 추적.
5. **의대생·인턴의 빠른 케이스 발표 / 회진 참고 어려움 (severity: high)** — 본과 1학년 필수교재만 쌓아도 143cm, 학기당 ~30회 시험. 회진/케이스 발표 시 "교수가 어떤 의도로 이 케이스를 선정했는지" 빠르게 파악할 압축된 임상 reference 부재. PGY-1 인턴은 ED 의사결정 자신감 낮음 (다국가 공통).

---

## 발견된 pain points (전체)

### Category A: 검색·접근성

#### A1. 학회별 가이드라인 사이트 흩어짐 (severity: high)
- **출처**: [임상진료지침정보센터](https://www.guideline.or.kr/), [대한신장학회 진료지침](https://ksn.or.kr/bbs/?code=guideline_k), [대한결핵및호흡기학회 진료지침](https://www.lungkorea.org/bbs/?code=guide), [대한중환자의학회 임상진료지침](https://www.ksccm.org/html/?pmode=BBBS0006700004)
- **인용**: "학회별로 분산되어 있는 가이드라인을 효과적으로 검색하고 접근하는 것이 의료진들의 과제로 남아있다" (검색 요약)
- **Persona**: 전 카테고리 — 특히 R1-R2 (분과 진입 시 학회 사이트 파악 부담)
- **GuideOne solvable**: **YES** — 이미 핵심 가치 proposition (메타데이터 + 학회 deep link). 강화 방향: 학회별 사이트 구조 변경 자동 감지 + URL 모니터링.

#### A2. UpToDate 의존 + 비용·언어 한계 (severity: medium)
- **출처**: [UpToDate 솔루션 페이지 — Wolters Kluwer](https://www.wolterskluwer.com/en/solutions/uptodate), [DGIST Curation — 의료학의 구글, UpToDate](https://curation.dgist.ac.kr/curation/m/1260)
- **인용**: "현재 UpToDate는 한국 내 130개+ 병원에서 사용 중" / "Korean language training sessions have not yet been conducted"
- **Persona**: 모든 임상의 — 특히 R3-R4 + 펠로우 (개인 구독 부담), 인턴(병원 라이선스 의존도 높음)
- **GuideOne solvable**: **PARTIAL** — UpToDate 자체 콘텐츠 복제 X (저작권). 한국 가이드라인 인덱스 + 한국어 UX 로 보완 가능.

#### A3. 임상진료지침정보센터 UX 한계 (severity: medium)
- **출처**: [임상진료지침정보센터](https://www.guideline.or.kr/), [진료지침 개발의 길잡이 PDF](https://www.guideline.or.kr/evaluation/file/development.pdf)
- **인용**: 사이트 자체는 학회 PDF 링크 허브 — 통합 검색·태깅·태스크별 정렬 부재 (관찰)
- **Persona**: 본과4·인턴·R1 (가이드라인 입문 시 navigation 비용 큼)
- **GuideOne solvable**: **YES** — GuideOne 의 "검색 + 분과·시나리오 태그 + 딥링크" 가 정확히 이 갭을 메움.

#### A4. KMLE 검색엔진은 사전·약품 위주, 임상 reference 약함 (severity: medium)
- **출처**: [KMLE 의학 검색 엔진](https://www.kmle.co.kr/), [KMLE — 위키백과](https://ko.wikipedia.org/wiki/KMLE)
- **인용**: KMLE 는 "의학사전·의학용어·의학약어·의학논문·약품/의약품 검색"이 주력 — 가이드라인 인덱스 아님
- **Persona**: 의대생·인턴 — KMLE 익숙하지만 임상 결정용 reference 가 아니라 사전 도구
- **GuideOne solvable**: **YES** — KMLE 와 보완재 포지셔닝.

---

### Category B: 약물 / 용량 / 계산

#### B1. 신장기능 기반 dose adjustment 도구 산재 (severity: high)
- **출처**: [drug_dose_calculator GitHub (간호사용)](https://github.com/SeoYounSeok/drug_dose_calculator), [약학정보원](https://health.kr/), [약제 사용량 계산기](https://pharmcle.com/sub/pop_ph.php), [Anticancer Dose Adjustment for Renal/Hepatic Dysfunction — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5388145/)
- **인용**: "용량 감량이 필요합니다. 그래서 얼마나요?" (약사공론 — 개인별 적정 약물요법 기사 헤드라인)
- **Persona**: R1-R2 내과 (CKD 환자 빈번), 응급의학 R2-R3, 종양내과
- **GuideOne solvable**: **YES** — Score calculator 기조에 dose calculator 모듈 추가 (KDIGO eGFR + drug-specific cutoffs). 점수만 출력 → SaMD 회피.

#### B2. 약물 상호작용 / DUR 도구는 환자 본인용 (severity: medium)
- **출처**: [킴스온라인](https://www.kimsonline.co.kr/), [약학정보원 상호작용](https://www.health.kr/searchDrug/result_interaction.asp?drug_cd=2015110200032), [DUR 국민 체험관 — 심평원](https://www.hira.or.kr/ra/medi/form.do?pgmid=HIRAA030029000000), [의약품안전나라 — 식약처](https://nedrug.mfds.go.kr/searchDrug)
- **인용**: DUR 은 "처방·조제 시 실시간 의약품 안전정보를 제공" — EMR 통합 위주, 임상의의 portable mobile workflow 부재
- **Persona**: 외래 진료의, R3-R4 (다약물 환자)
- **GuideOne solvable**: **PARTIAL** — DUR raw 데이터 직접 호출 X (저작권·API 비공개). 가이드라인 인덱싱과 cross-link 으로 보완 가능.

---

### Category C: 회진 / 임상 결정 흐름

#### C1. 외래·회진 시간 극도 부족 — 가이드라인 "딥리드" 불가능 (severity: critical)
- **출처**: [데일리팜 — 국내 의사, 일 평균 외래환자 52명](https://www.dailypharm.com/user/news/338100), [데일리메디 — 한국 의사 진찰건수 OECD 최다, 진료시간은 1/4](https://www.dailymedi.com/news/news_view.php?wr_id=897755), [Korea Daily — 韓 의사 72%, 주 6일 이상 근무](https://www.koreadaily.com/article/20260430193733604), [Consultation time observational study — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12398989/)
- **인용**: "외래의는 일평균 환자 52.2명 진료" / "2023년 한국 의사 연간 근로시간 2,302.6시간 (일반 근로자 1,872시간)" / "71.6%가 주 6일 이상 근무"
- **Persona**: 외래 진료의 (모든 분과), 농촌 의사 (일 59.2명, 더 심각), 펠로우·교수
- **GuideOne solvable**: **YES** — 핵심 UX 원칙. 가이드라인 "본문 통째" X → 1-탭 점수·진단기준·deep link. <30초 답을 얻을 수 있는 latency 가 차별화.

#### C2. PGY-1 인턴 / R1 — 자신감 부족 + 위기 의사결정 (severity: high)
- **출처**: [Improving the Pediatric ED Learning Experience — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7331952/), [응급실 인턴 업무 피로 스트레스 우울 — KCI](https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART001800779), [Assessing Rapid Response Team Training — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12136531/)
- **인용**: "interns felt no more than moderately confident in their independent decision-making in the ED" (PMC, 영문 — 비교용)
- **Persona**: 인턴 (PGY-1) 전체, R1 응급/외과
- **GuideOne solvable**: **YES** — 시나리오·증상 입력 → 관련 진단기준·점수 빠른 호출 (= 결정 보조, 권고 X).

#### C3. 회진·케이스 발표 — 압축된 reference 필요 (severity: medium)
- **출처**: [케이스 발표 잘하는 법 — sondoctor.co.kr](https://sondoctor.co.kr/843), [전공의 — 나무위키](https://namu.wiki/w/%EC%A0%84%EA%B3%B5%EC%9D%98)
- **인용**: "케이스를 선정할 때 교수님이나 상급자 전공의가 어떤 의도를 가지고 이 케이스를 선정했는지 파악해야 한다"
- **Persona**: 본과4 PK, 인턴, R1-R2
- **GuideOne solvable**: **PARTIAL** — Mock cases (현재 27×9 specialty) + 가이드라인 인용 카드 결합으로 부분 해결.

#### C4. 교수 회진 짧음 → 전공의가 알아서 (severity: medium)
- **출처**: [의협신문 — 교수 회진 잠시 돌고 떠나면 전공의가 알아서? 한국식 문제](https://www.doctorsnews.co.kr/news/articleView.html?idxno=156006)
- **인용**: 기사 헤드라인 자체 — 외래 위주 수련의 구조적 문제 지적
- **Persona**: R1-R3 전 분과
- **GuideOne solvable**: **PARTIAL** — 회진 직전 5-10초 가이드라인 cite + 점수 출력으로 self-coverage.

---

### Category D: 학습 / 교육

#### D1. 본과 시험 부담 + 족보 의존 (severity: high)
- **출처**: [의대생 — 나무위키](https://namu.wiki/w/%EC%9D%98%EB%8C%80%EC%83%9D), [의과대학 본과1학년의 무게 — brunch](https://brunch.co.kr/@yossup1/12), [네이트뉴스 — 정부·대학, 의대 시험 족보 문화 손본다](https://m.news.nate.com/view/20250610n37440?cpcd=&list=recent&mid=m03), [족보(시험) — 나무위키](https://namu.wiki/w/%EC%A1%B1%EB%B3%B4(%EC%8B%9C%ED%97%98))
- **인용**: "본과 1학년 필수교재(족보)만 쌓아놔도 143cm" / "족보 없이 매주 1000쪽 넘는 학업량을 감당하기 어렵다" / "정부, 의대 시험 족보 문화 손본다 — 문제은행 운영"
- **Persona**: 본과2-본과4 전원
- **GuideOne solvable**: **PARTIAL** — KMLE 시험 대비 모듈 직접 X (저작권). 임상 reference + 가이드라인 인덱스가 학습 자료로 부수적 효과.

#### D2. 해리슨 (한글판) 업데이트 지연 + 가격 (severity: medium)
- **출처**: [해리슨 20판 한글 언제 — dcinside 의갤](https://m.dcinside.com/board/medicalscience/372433), [해리슨 19판 한글번역본 (3권) — 대한의학서적](https://www.mbikorea.co.kr/shop/item.php?it_id=TIJHXH5419054), [신년특집 의심만만 — 청년의사](http://www.docdocdoc.co.kr/news/articleView.html?idxno=80955)
- **인용**: "비싸다, 보면 괴롭다, 두껍다" / "책을 구입해서 반쯤 읽으면 신판이 나온다" / "19판에 C형 간염 업데이트 안 되어 있다"
- **Persona**: 본과1-본과4, 인턴, R1-R2 (특히 내과)
- **GuideOne solvable**: **PARTIAL** — 교과서 본문 복제 X (저작권). 가이드라인 + 학회 인덱스로 "최신성" 문제 부분 해결.

#### D3. 가이드라인 자체가 자주 바뀜 — 추적 부담 (severity: high)
- **출처**: [의학 교과서 추천 (임상의학편) — KMLE 게시판](http://www.kmle.co.kr/nboard/290126)
- **인용**: "모든 질환에 대해 가이드라인이 있는 것이 아니라 가장 중요한 몇 가지 질환에 대해서만" / "고혈압의 정의나 목표 혈압은 JNC7판, 8판, ESH/ESC, ACC/AHA 등을 거치며 빈번하게 변해왔다"
- **Persona**: 전 카테고리 — 특히 R2-R4, 펠로우, 교수
- **GuideOne solvable**: **YES** — 가이드라인 메타데이터에 published_date / superseded_by 필드 + 알림 → 차별화 strong point.

---

### Category E: 학회 / 가이드라인 자체 한계

#### E1. KDIGO 등 국제 가이드라인 그대로 적용 — 한국 맥락 결손 (severity: high)
- **출처**: [메디칼타임즈 — 신장학회, 국제진료지침 선도기관 KDIGO와 합동 심포지엄](https://www.medicaltimes.com/Mobile/News/NewsView.html?ID=1143047), [메디칼타임즈 — 독단이냐 협력이냐, 신장학회 신규 진료 지침 잡음 무성](https://www.medicaltimes.com/Mobile/News/NewsView.html?ID=1153419), [메디칼업저버 — KDIGO 칼슘계 인결합제 사용 제한](http://www.monews.co.kr/news/articleView.html?idxno=101647), [대한내과학회지 신장 진료지침 PDF](https://www.ekjm.org/upload/kjm-2023-98-6-270.pdf)
- **인용**: "현재 국내 가이드라인이 없기에, KDIGO 가이드라인에 맞춰서 치료가 이뤄지고 있습니다" / "국제 가이드라인과 국내 현황을 비교함으로써 그 차이점을 해소"
- **Persona**: R2-R4 신장·내분비·심혈관·종양, 펠로우, 교수
- **GuideOne solvable**: **PARTIAL** — 한국 가이드라인 ↔ 국제 가이드라인 cross-reference 카드 (예: KDIGO 2024 vs 신장학회 2024) 가 unique value.

#### E2. 학회 신규 지침에 학회 내 잡음 — 신뢰성 흔들림 (severity: medium)
- **출처**: [메디칼타임즈 — 독단이냐 협력이냐, 신장학회 신규 진료 지침 잡음 무성](https://www.medicaltimes.com/Mobile/News/NewsView.html?ID=1153419)
- **인용**: 기사 헤드라인 — 학회 정치/협업 갈등이 진료지침 합의 과정에 영향
- **Persona**: R3-R4, 펠로우, 교수
- **GuideOne solvable**: **NO** (직접) / **PARTIAL** (간접) — 출처 명시 + 학회 정정 알림으로 투명성 제공.

#### E3. 진료지침 영문/한글 번역 양방향 부재 (severity: medium)
- **출처**: 검색 결과 직접 출처 없음 — KDIGO 본문 영문, 한국 학회 PDF 일부 영문/한글 혼재 (관찰)
- **인용**: (관찰 기반)
- **Persona**: 외국인 의사, 다국가 협진, 학회 활동 교수
- **GuideOne solvable**: **PARTIAL** — i18n 인프라 (현재 228 keys) 활용해 핵심 점수·기준은 양언어 라벨.

#### E4. 학회 진료지침 PDF — 모바일 가독성 낮음 (severity: medium)
- **출처**: 위 학회 PDF 링크 다수 (`lungkorea.org`, `ksn.or.kr`, `ksccm.org`, `ekjm.org`) — 모두 PDF 직링크
- **인용**: (관찰) — 모바일에서 100-200 페이지 PDF 스크롤·검색 불편
- **Persona**: 모바일 사용 비율 높은 R1-R3, 인턴
- **GuideOne solvable**: **YES** — PDF 메타데이터 인덱싱 + 페이지 anchor 딥링크로 모바일 친화화.

---

## GuideOne 적용 매핑

| Pain point | 빈도 (의사군) | 심각도 | 기존 GuideOne 기능 | 새 기능 제안 |
|---|---|---|---|---|
| A1 학회 흩어짐 | 전 카테고리 | high | Guideline index + deep link | 학회별 URL 모니터·broken link 알림 |
| A3 guideline.or.kr UX | 본과4·인턴·R1 | medium | 통합 검색 | 시나리오·증상 태그·분과 필터 강화 |
| B1 dose adjustment | 내과·응급 R1-R2 | high | Score calc · KDIGO eGFR | renal dose calculator 모듈 (점수만 출력) |
| C1 시간 부족 (52명/일) | 외래의 전 분과 | critical | 1-tap score · deep link | <30초 답 latency 목표 + 회진용 1-line summary 카드 |
| C2 PGY-1 자신감 부족 | 인턴·R1 응급 | high | Mock cases (27×9) | 증상→감별진단·점수 빠른 호출 + ED protocol bundle |
| C3 회진 발표 reference | 본과4 PK·인턴 | medium | Education module | 케이스별 인용 카드 (가이드라인 1줄+출처) |
| D1 본과 시험 족보 | 본과2-4 | high | (없음) | KMLE 시험 자체 X. 임상 reference 인덱스 부수 효과 |
| D3 가이드라인 자주 바뀜 | 전 카테고리 | high | (메타데이터) | published_date · superseded_by · "changed in last 6mo" 배지 |
| E1 KDIGO ↔ 한국 격차 | R2-R4 신장·심혈관 | high | (없음) | 국제 ↔ 한국 cross-reference 카드 |
| E4 PDF 모바일 가독성 | R1-R3·인턴 | medium | Deep link | PDF page anchor + section index |

---

## Recommendation (Top 7 신규 / 강화 기능)

1. **<30초 응답 목표 (Latency-as-Feature)** — pain C1 (52명/일·2,302시간/년 직격탄) 해소
   - 기술: 가이드라인 메타 prefetch + offline cache (현재 3-level fallback 활용) + 첫 화면 1-탭 score
   - Persona impact: **외래 진료의 전 분과** (특히 농촌의 59.2명/일), **펠로우** = 가장 큰 win

2. **국제↔한국 가이드라인 Cross-Reference 카드** — pain E1 직격
   - 기술: 가이드라인 메타에 `parent_international` + `adaptations[]` 필드. 카드 UI 에 "KDIGO 2024 → 신장학회 2024 채택, 차이점: ..." 노출
   - Persona impact: **R2-R4 신장·심혈관·내분비·종양**, **교수** (학회 활동 시), **펠로우**

3. **"Recently changed" 배지 + 추적 알림** — pain D3 (자주 바뀜) 해소
   - 기술: `published_date`, `superseded_by`, `changed_recently_6mo` 필드. 사용자가 follow 한 분과는 push 알림
   - Persona impact: **R3-R4 전 분과**, **펠로우·교수** (강의 자료 업데이트), **본과4 PK** (시험·실습 동시 부담)

4. **Renal Dose Adjustment Calculator (점수만 출력)** — pain B1 해소
   - 기술: eGFR 입력 → 약물별 적정 용량 범위·표 출력. "권고/처방" 단어 X (F250 통과), "참고 조정값" 표현
   - Persona impact: **R1-R2 내과 (CKD 환자)**, **응급 R2-R3**, **종양내과 R2-R4**

5. **PDF Page Anchor + Section Index Deep Link** — pain E4 + A1 강화
   - 기술: 학회 PDF crawler 가 목차·페이지 추출 → `https://학회.or.kr/guideline.pdf#page=42` 직딥링크 + 우리 앱 내 section TOC 미러
   - Persona impact: **R1-R3 모바일 헤비유저**, **인턴**, **본과4 PK** (실습 중 회진)

6. **회진용 1-line Summary 카드** — pain C3 + C4 해소
   - 기술: 각 가이드라인 entry 에 "≤80자 1-line cite" 필드. 길게 누르기 → preview (R129 의 `CardLongPressPreview` 활용 가능)
   - Persona impact: **본과4 PK**, **인턴**, **R1 모든 분과** (회진 발표 직전)

7. **분과·시나리오 태그 강화 검색** — pain A3 (guideline.or.kr UX 한계) 해소
   - 기술: 가이드라인 entry 에 `scenario_tags[]` (예: "급성신부전 응급실", "수술 전 항응고제 관리"). 자유어 검색 → 시나리오 매칭
   - Persona impact: **인턴·R1 분과 진입자**, **본과4 PK** ("CC: chest pain" → 관련 가이드라인 + 점수)

---

## 인용 출처 (전체 URL 목록)

### 한국 의료 데이터 / 효율 / 시간
- [데일리팜 — 국내 의사 일 평균 외래환자 52명](https://www.dailypharm.com/user/news/338100)
- [데일리메디 — 한국 의사 진찰건수 OECD 최다, 진료시간 1/4](https://www.dailymedi.com/news/news_view.php?wr_id=897755)
- [Korea Daily — 한국 의사 72%, 주 6일 이상 근무](https://www.koreadaily.com/article/20260430193733604)
- [Consultation time and communication patterns in outpatient care: an observational study in South Korea — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12398989/)

### 가이드라인 인프라 / 학회
- [임상진료지침정보센터 (대한의학회)](https://www.guideline.or.kr/)
- [임상진료지침정보센터 — 진료지침 신규개발](https://www.guideline.or.kr/evaluation/index.php?sub=2)
- [임상진료지침정보센터 — 진료지침 수용개발](https://www.guideline.or.kr/evaluation/sub2.php)
- [대한의학회 — 진료지침 개발의 길잡이 PDF](https://www.guideline.or.kr/evaluation/file/development.pdf)
- [대한의학회 (KAMS)](http://www.kams.or.kr/business/judge/sub3.php)
- [임상진료지침 핸드북 — NECA](https://www.neca.re.kr/lay1/bbs/S1T11C102/F/39/view.do?article_seq=5347)
- [대한신장학회 진료지침](https://ksn.or.kr/bbs/?code=guideline_k)
- [대한신장학회 (m) 진료지침](https://m.ksn.or.kr/bbs/?code=g_guideline)
- [대한신장학회 — 2025 지속신대체요법 진료지침 PDF](https://ksn.or.kr/bbs/skin/publication/download.php?code=guideline_k&number=2305)
- [대한내과의사회](https://physician.or.kr/4.0/main/index.php)
- [대한중환자의학회 — 임상진료지침](https://www.ksccm.org/html/?pmode=BBBS0006700004)
- [대한결핵및호흡기학회 — 진료지침](https://www.lungkorea.org/bbs/?code=guide)
- [대한결핵및호흡기학회 — 결핵 진료지침 초안 PDF](https://www.lungkorea.org/image/mail/file_110217.pdf)
- [대한내과학회지 신장 진료지침 PDF](https://www.ekjm.org/upload/kjm-2023-98-6-270.pdf)
- [대한내과학회지 PDF (2015)](https://www.ekjm.org/upload/kjm-88-4-357.pdf)
- [대한의사협회지 Focused Issue PDF (KoreaMed Synapse)](https://synapse.koreamed.org/upload/synapsedata/pdfdata/0119jkma/jkma-58-284.pdf)

### KDIGO / 신장 / 학회 정치
- [메디칼타임즈 — 신장학회, 국제진료지침 선도기관 KDIGO와 합동 심포지엄](https://www.medicaltimes.com/Mobile/News/NewsView.html?ID=1143047)
- [메디칼타임즈 — 독단이냐 협력이냐, 신장학회 신규 진료 지침 잡음 무성](https://www.medicaltimes.com/Mobile/News/NewsView.html?ID=1153419)
- [메디칼업저버 — KDIGO 칼슘계 인결합제 사용 제한](http://www.monews.co.kr/news/articleView.html?idxno=101647)
- [서울아산병원 — KDIGO 만성 신장질환 환자 지질관리 가이드라인 업데이트](http://amc.seoul.kr/asan/depts/D071/K/bbsDetail.do?menuId=1540&contentId=215334)

### UpToDate / CDSS
- [UpToDate — Wolters Kluwer 솔루션](https://www.wolterskluwer.com/en/solutions/uptodate)
- [DGIST Curation — 의료학의 구글, UpToDate](https://curation.dgist.ac.kr/curation/m/1260)
- [Answers to Questions Posed During Daily Patient Care — UpToDate vs PubMed — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2629368/)
- [Integrating UpToDate with case-based learning — critical care training — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12855098/)
- [임상의사결정지원시스템(CDSS) 기술동향 — Korea Science](https://www.koreascience.kr/article/JAKO201652057195696.page?lang=ko)
- [데일리팜 — CDSS, 약물 처방검토에 AI 활용 임박](https://m.dailypharm.com/News/306996)
- [임상의사결정지원시스템(CDSS) 기술동향 — ETRI Trends](https://ettrends.etri.re.kr/ettrends/160/0905002146/)

### 약물 / 용량 / DUR
- [약학정보원 (health.kr)](https://health.kr/)
- [약학정보원 — 약물상호작용 검색](https://www.health.kr/searchDrug/result_interaction.asp?drug_cd=2015110200032)
- [킴스온라인 (KIMS Online)](https://www.kimsonline.co.kr/)
- [DUR 국민 체험관 — 심평원](https://www.hira.or.kr/ra/medi/form.do?pgmid=HIRAA030029000000)
- [의약품안전나라 — 식약처](https://nedrug.mfds.go.kr/searchDrug)
- [drug_dose_calculator — GitHub (간호사용)](https://github.com/SeoYounSeok/drug_dose_calculator)
- [약제 사용량 계산기 — pharmcle.com](https://pharmcle.com/sub/pop_ph.php)
- [Anticancer Dose Adjustment for Renal/Hepatic Dysfunction — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5388145/)
- [약사공론 — 용량 감량이 필요합니다, 그래서 얼마나요?](https://www.kpanews.co.kr/news/articleView.html?idxno=532199)

### 의대생 / 인턴 / 수련
- [의대생 — 나무위키](https://namu.wiki/w/%EC%9D%98%EB%8C%80%EC%83%9D)
- [의과대학 — 나무위키](https://namu.wiki/w/%EC%9D%98%EA%B3%BC%EB%8C%80%ED%95%99)
- [전공의 — 나무위키](https://namu.wiki/w/%EC%A0%84%EA%B3%B5%EC%9D%98)
- [수련의 — 나무위키](https://namu.wiki/w/%EC%88%98%EB%A0%A8%EC%9D%98)
- [의과대학 본과1학년의 무게 — brunch](https://brunch.co.kr/@yossup1/12)
- [의대생활 본과 준비 팁 — 오르비](https://orbi.kr/00023716941)
- [의대생활 예과 평점·시험 방식 — 오르비](https://orbi.kr/00023696452)
- [심심한 본과생이 쓰는 뻘글 — 오르비](https://orbi.kr/00038818736)
- [족보(시험) — 나무위키](https://namu.wiki/w/%EC%A1%B1%EB%B3%B4(%EC%8B%9C%ED%97%98))
- [네이트뉴스 — 정부·대학, 의대 시험 족보 문화 손본다](https://m.news.nate.com/view/20250610n37440?cpcd=&list=recent&mid=m03)
- [의협신문 — 교수 회진 잠시 돌고 떠나면 전공의가 알아서? 한국식 문제](https://www.doctorsnews.co.kr/news/articleView.html?idxno=156006)
- [Daum — 인턴 기간 줄여달라는 의대생](https://v.daum.net/v/20250727173204515)
- [응급실 인턴 업무 피로 스트레스 우울 — KCI](https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART001800779)
- [한국의과대학·의학전문대학원협회 (KAMC)](https://www.kamc.kr/main/index.php?m_cd=52)
- [메디포뉴스 — 필수의료 인력 확보, 전공의 수련환경 개선이 핵심](https://www.medifonews.com/news/article.html?no=210056)
- [The new placement of 2,000 entrants at Korean medical schools in 2025 — PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC12093662/)

### 교과서 / 학습 자료
- [KMLE 의학 검색 엔진](https://www.kmle.co.kr/)
- [KMLE — 위키백과](https://ko.wikipedia.org/wiki/KMLE)
- [의학교과서 추천 (임상의학편) — KMLE 게시판](http://www.kmle.co.kr/nboard/290126)
- [의대에서 교과서 구입이 꺼려지는 이유 — KMLE 게시판](http://m.kmle.co.kr/nboard/357736)
- [해리슨 20판 한글로 언제 — dcinside 의갤](https://m.dcinside.com/board/medicalscience/372433)
- [해리슨 pdf 한글판 의대생들 — dcinside 의갤](https://m.dcinside.com/board/medicalscience/358702)
- [해리슨 19판 한글번역본 — 대한의학서적](https://www.mbikorea.co.kr/shop/item.php?it_id=TIJHXH5419054)
- [청년의사 신년특집 — 의사에게 해리슨이란](http://www.docdocdoc.co.kr/news/articleView.html?idxno=80955)
- [KoreaMed (KAMJE) — Google Play](https://play.google.com/store/apps/details?id=com.m2comm.koreamed&hl=en)
- [국내 의학 데이터베이스의 활용 — KCI](https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART001690745)

### 회진 / 케이스 발표
- [케이스 발표 잘하는 법 — sondoctor.co.kr](https://sondoctor.co.kr/843)

### 의사 커뮤니티 / 모바일 앱 비교
- [메디포뉴스 — 3大 의사커뮤니티 비교](https://www.medifonews.com/news/article.html?no=19002)
- [메디포뉴스 — 닥플, 메디게이트 제치고 1위](https://www.medifonews.com/news/article.html?no=29844)
- [메디칼타임즈 — 메디게이트 사이트 전면 개편](https://www.medicaltimes.com/Mobile/News/NewsView.html?ID=104735)
- [닥플 — Google Play](https://play.google.com/store/apps/details?id=com.blueant.docple&hl=en_US)
- [메디게이트 비전](https://www.medigate.net/help/aboutmg/vision.jsp)

### EMR / 전자의무기록
- [전자의무기록 — 위키백과](https://ko.wikipedia.org/wiki/%EC%A0%84%EC%9E%90%EC%9D%98%EB%AC%B4%EA%B8%B0%EB%A1%9D)
- [EMR — 나무위키](https://namu.wiki/w/EMR)
- [EMR 인증제 — 한국보건의료정보원](https://k-his.or.kr/menu.es?mid=a10201010100)
- [EMR 전자의무기록시스템인증 — 보건복지부](https://emrcert.mohw.go.kr/)

### 비교 / 영문 참고 (1-2개만)
- [Mobile app use by medical students and residents — exploratory study — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9359684/)
- [Hospital Use of a Web-Based Clinical Knowledge Support System — Japan — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11154652/)
- [Improving the Pediatric ED Learning Experience — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7331952/)
- [Assessing Rapid Response Team Training — PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12136531/)

---

## 메모: 회의 시 다음 step

1. **R130 트랙 후보**: Recommendation #1 (latency) + #3 (recently changed 배지) 우선 — 코드 변경 < 100 LOC, infra 부담 X.
2. **콘텐츠 트랙**: Recommendation #2 (KDIGO↔한국 cross-ref) 는 메타데이터 schema 변경 + 학회 인덱스 보강. content-curator + database-engineer 동시 dispatch.
3. **저작권 가드**: D2 (해리슨), D1 (시험 족보), B2 (DUR raw) 는 GuideOne 핵심 가치와 별개 — 메타·인덱스로만 우회.
4. **Persona Verification (Rule B)**: 위 Recommendation 7개를 `docs/persona-verification.md` 다음 batch 에 5+ 페르소나 daily-life impact 로 평가.
