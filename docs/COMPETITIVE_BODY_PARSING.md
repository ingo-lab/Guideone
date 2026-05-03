# Competitive Analysis: Body Parsing & Guideline Viewer Strategies
**Date**: 2026-05-03
**Author**: qa-verifier (Round 51)
**Scope**: 한국어 의학 PDF의 ToUnicode CMap 깨짐, 목차 부재, 한자/영문 혼합 검색 문제를 경쟁 앱이 어떻게 해결하는지 분석. GuideOne 적용 5개 권고안 포함.

---

## 1. 배경: 한국 의학 PDF의 구조적 문제

한국 학회 PDF에는 다음 세 가지 고유 장애가 존재한다.

### 1.1 ToUnicode CMap 부재 / 오매핑
- **현상**: pypdf·pdfminer 등 텍스트 추출기가 글자를 읽지 못하거나 전혀 다른 문자(Punjabi·Gujarati 스크립트, Private Use Area 코드포인트)로 변환.
- **원인**: 오래된 한글 폰트(HY, Adobe Korea1)는 CIDFont 기반이며 ToUnicode 테이블이 없거나 불완전함. 특히 인디자인으로 제작한 2010년대 이전 학회지.
- **GuideOne 현황**: 99개 ingested-pdf 중 26개(26.3%)에서 PUA(U+E000–U+F8FF) 또는 제어문자 검출. C01(고혈압), C05(심부전), INT_E10(KDIGO AKI) 포함.

### 1.2 구조적 목차(TOC/bookmark) 부재
- **현상**: PDF의 outline(북마크) 트리가 없어 챕터 분리 불가. 헤딩 스타일로 역추적 시 본문체와 헤딩체 폰트 사이즈 차이가 미미.
- **원인**: 학회 편집부가 인쇄 품질에만 집중, PDF bookmark 생성 워크플로우 없음.
- **GuideOne 현황**: 섹션 < 3개 파일 32개. 헤딩이 "본문", "CHAPTER" 같은 의미 없는 값으로 추출.

### 1.3 한자·영문·한글 혼재 검색
- **현상**: "허혈성 심질환"(한글) = "ischemic heart disease"(영문) = "虛血性心疾患"(한자) 세 가지가 같은 개념이나 형태소 분석기가 한자를 무시.
- **원인**: 한국 의학 용어의 역사적 혼용. 2000년대 이후 한글화 진행 중이나 오래된 PDFs는 한자 섞임.

---

## 2. 경쟁 앱 body 처리 전략 비교표

| 앱 | Source Data | Body 추출 전략 | 한국어/한자 처리 | TOC/Navigation | 라이선스 모델 |
|---|---|---|---|---|---|
| **UpToDate** | 자체 저작 HTML | In-house 에디터 작성 (PDF X) | 영어 전용 본문; patient leaflet 19개국어 | Anchor TOC 수동 큐레이션; 긴 스크롤 + section jump | 유료 구독 ($579/yr 개인) |
| **AMBOSS** | 자체 저작 HTML | 100+ 의사 직접 작성; 기존 가이드라인 "수용개작" | 독일어/영어; 한국 버전 없음 | 좌측 chapter tree (desktop); collapsible (mobile) | 유료 구독 ($15-30/mo 학생) |
| **DynaMed** | 자체 저작 HTML | 7단계 literature surveillance; 매일 업데이트 | 영어 전용 | Bullet-first + evidence level 색표시; Algorithm flowchart | 기관 구독 위주 |
| **Medscape** | eMedicine 병합 자체 저작 | HTML 편집 팀; drug는 FDA prescribing info 자동 파싱 | 영어 전용; drug 정보 일부 다국어 | Disease/drug 분리; Drug tab 방식 | 완전 무료 (광고) |
| **Epocrates** | FDA prescribing info (XML/HL7) + 자체 편집 | XML 구조화 데이터 파이프라인; drug monograph 자동 생성 | 영어 전용 | Drug 단일 entry → tab 분기 | Freemium; Plus $174.99/yr |
| **Calculate QxMD** | 계산기 공식 자체 구현 | PDF X; 의사 volunteer 로직 구현 | 영어 + SI/conventional 단위 toggle | Specialty 그리드 → 계산기 wizard | 완전 무료 |
| **DynaMedex** | 자체 + Micromedex drug | HTML + 구조화 JSON | 영어 전용; Micromedex 다국어 일부 | Evidence-based bullet; Population filter (Adult/Ped/All) | 기관 구독 |
| **메디게이트** | 외부 링크 + 기사 | 가이드라인 본문 없음 (링크만); 뉴스 기사 크롤링 | 한국어 전용 | 게시판 방식 | 무료 (광고) |
| **약학정보원 KPIC** | 식약처 공공 API (nedrug.mfds.go.kr) | 구조화 XML 자동 파싱 | 한국어 전용; 성분명·상품명 토글 | Drug monograph → 탭 방식 | 무료 (정부 운영) |
| **ResearchGate** | Publisher DOI link + preprint | PDF proxy; 전체 텍스트 없음 (제목·abstract 만) | 다국어 abstract (기고자 언어 그대로) | Paper 뷰어: 페이지 섬네일 + 전문 링크 | 무료 (광고 + 구독) |

---

## 3. 한국어 의학 도메인 특수 문제 심층 분석

### 3.1 CID 매핑 (Character ID → Unicode) 실패 패턴

pypdf/pdfminer는 ToUnicode CMaps가 없는 CIDFont 에 대해 두 가지 중 하나를 한다.

- **A형 실패**: 글리프를 그냥 건너뜀 → 텍스트 공백
- **B형 실패**: CID 번호를 임의 Unicode 포인트로 매핑 → PUA 코드(U+E000+) 또는 Indic 스크립트 문자

B형이 GuideOne에서 관찰된 패턴이다. INT_E10에서 U+FB01(fi ligature), INT_E11에서 471개 PUA 코드 검출. 이 문자들은 화면에 "□" 또는 깨진 기호로 표시된다.

**해결책**:
- pdfplumber의 `chars` API로 글자별 bbox + fontname 추출 후 fontname이 "Identity-H" 계열이면 OCR fallback 트리거
- Tesseract `kor+eng` 모드로 페이지 이미지 OCR
- 결과를 원본 추출과 alignment 하는 "OCR correction layer" 적용

### 3.2 한자 연관 검색

2000년 이전 발행 한국 의학 문서와 일부 학회지에는 한자가 병기된다(예: "虛血性心疾患(허혈성 심질환)"). 형태소 분석기(mecab-ko, kiwi)는 한자를 어절로 인식하지 않아 검색 누락.

**해결책**:
- 인덱싱 시 한자→한글 변환 사전 (CC-BY 공개 자료: ko-char2hangul) 적용
- 역방향(한글→한자) 동의어 expansion도 search 쿼리에 적용

### 3.3 표(Table) 셀 파싱

한국 진료지침의 핵심 정보(권고등급 요약표, 약제 비교표)는 PDF 표 안에 있다. pypdf는 표 구조를 무시하고 행별 텍스트를 flatten 한다.

**현상**: C05(심부전)에서 "Class I IIa IIb III Level A B C" 같은 의미 없는 문자열 추출.

**해결책**:
- pdfplumber의 `extract_tables()` API 사용 → 셀 단위 JSON 변환
- camelot-py (lattice mode) — 선으로 그려진 한국 학회 표에 효과적
- 추출된 표를 Markdown 또는 JSON 구조로 sections에 포함

### 3.4 영문 제목 + 한글 본문 혼재

INT_H02처럼 학회지에서 임상의용 본문 대신 환자용 리플렛이 추출된 케이스가 있다. source PDF가 잘못 지정된 것이 직접 원인이지만, 품질 게이트가 없어 발견이 늦었다.

**해결책**:
- ingest 후 품질 체크: 섹션 수 < 5이면 자동 알림
- 첫 번째 문단에 "환자용" 또는 "patient version" 포함 시 `patient_leaflet_warning: true` 플래그

---

## 4. UpToDate의 가이드라인 본문 정규화 전략 (심층)

UpToDate는 PDF를 전혀 쓰지 않는다. 에디터-의사(500명+ 이상)가 원출처 가이드라인을 읽고 UpToDate 형식으로 재저작한다. 이 구조적 선택이 다음 이점을 만든다.

1. **검색 100% 정확**: 자체 HTML이므로 CMap 문제 없음.
2. **TOC 100% 정확**: 에디터가 수동으로 anchor 배치.
3. **권고 등급 통일**: 다양한 학회의 Class I/II/III, 1A/1B/2C 표기를 UpToDate 자체 색체계로 통일.
4. **업데이트 주기**: 매일 surveillance. 학회 업데이트 → 에디터에게 alert → 48시간 이내 반영.

**단점**:
- 저작권 회피 불가 — Wolters Kluwer가 원저작자. 타 앱이 복사 불가.
- 비용: 에디터 500명 고용비 연간 추정 $20M+.
- 한국어 없음.

**GuideOne 적용 포인트**: 전면 재저작은 불가하나, 상위 50개 가이드라인은 "수동 섹션 anchor 작성"만으로 TOC 정확도를 UpToDate 수준으로 높일 수 있다.

---

## 5. DynaMed의 Bullet-First + Evidence Level 패턴

DynaMed의 핵심 차별점은 "30초 스캔 가능성"이다.

- 모든 권고사항이 bullet 1줄
- 각 bullet 우측에 evidence level 색 배지 (A=녹/B=파/C=회)
- "Population filter" — 소아/성인/노인 필터가 검색 결과 레벨에서 작동

**GuideOne 현황**: QuickReferenceCard 컴포넌트와 RecommendationsSummary가 이미 구현되어 있으나, 99개 중 47개(47%)만 recommendations 필드가 있다. 나머지 52개는 빈 배열.

**적용 권고**: recommendations 필드가 없는 파일에 대해 섹션 본문에서 "Class I", "권고한다", "should be" 등의 표현을 정규식으로 추출하는 "recommendations auto-extract" 파이프라인 추가.

---

## 6. KPIC(약학정보원)의 공공 API 활용 패턴

약학정보원은 식약처 nedrug.mfds.go.kr API를 직접 파이프라인으로 연결한다. GuideOne에 시사하는 바:

- **구조화 데이터 first**: PDF 파싱 없이 XML API로 drug monograph 자동 생성 가능
- **성분명·상품명 toggle**: 한국 임상에서 필수. 전공의가 두 이름 모두 씀
- **갱신 자동화**: 식약처 데이터가 업데이트되면 앱 자동 반영

GuideOne의 보험 카드(F040, F041)에 동일 패턴 적용 권고.

---

## 7. 5개 Actionable Recommendations for GuideOne

### Rec-1: OCR Fallback (Tesseract Korean) for ToUnicode-Broken PDFs

**근거**: UpToDate (재저작), KPIC (API direct) 처럼 가장 강한 앱들은 PDF 파싱을 아예 회피한다. GuideOne은 PDF에 의존해야 하는 한국 학회 가이드라인이 많으므로 OCR fallback이 차선책.

**구현 방안**:
```
ingest pipeline:
  1. pypdf로 1차 추출
  2. PUA char count > 50 또는 ctrl char count > 20 → garbled_detected = True
  3. garbled_detected → pdf2image로 페이지 이미지 변환
  4. tesseract --lang=kor+eng+osd → 텍스트 추출
  5. OCR 결과를 sections에 병합 (heading 재인식 필요)
  6. body._ocr_applied = True 플래그
```

**우선 적용 파일**: C01, C05, INT_E10, INT_E11, INT_E15, INT_E19, KR_NM01, KR_ON01 (PUA >100개 또는 ctrl >20개인 파일 8개 우선)

**예상 효과**: Readability 점수 1→3 이상 개선 기대. 완전한 5는 불가(OCR 오탈자 존재).

**참고**: Tesseract 5.x + `--oem 1 --psm 6 --dpi 300` 설정, 한국어 traineddata 필수.

---

### Rec-2: Manually Curated TOC for Top-50 Entries (UpToDate 패턴)

**근거**: UpToDate의 핵심 경쟁력인 "TOC 정확도"는 결국 에디터의 수동 작업에서 나온다. GuideOne도 상위 50개는 수동 TOC를 유지해야 한다.

**현황**: `content/section-anchor-overrides.json` 파일이 이미 존재한다. 이를 활성화·확장하는 것이 핵심.

**구현 방안**:
- `section-anchor-overrides.json`에 각 가이드라인 ID별로 heading → anchor 매핑 수동 입력
- ingest pipeline이 이 파일을 먼저 확인, 있으면 자동 추출 override
- 작업 우선순위: C01, C05, KR_NS02, KR_NS03, INT_H02 (worst 5)

**예상 작업량**: 가이드라인 1개당 30–60분 (PDF TOC 확인 + JSON 입력). 50개 = 25–50시간.

**예상 효과**: 해당 파일의 TOC 점수 1–2 → 4–5로 즉시 개선.

---

### Rec-3: Abstract-First Display (DynaMed 패턴)

**근거**: DynaMed의 bullet-first + evidence level 구조. 의사가 30초 안에 "이 가이드라인이 내 환자에게 관련 있나"를 판단할 수 있어야 한다.

**GuideOne 현황**: QuickReferenceCard 컴포넌트 구현되어 있으나 quick_ref 데이터가 74개(75%)만 있다. 나머지 25개는 빈 상태.

**구현 방안**:
- quick_ref가 없는 ingested-pdf 파일에 대해 Claude API (Haiku)로 자동 생성:
  - 입력: 첫 3개 섹션 + PDF 제목
  - 출력: `quick_ref: { summary_ko, summary_en, key_points: string[] }`
  - 비용: ~$0.002/파일 × 25파일 = $0.05 (무시 가능)
- 생성된 quick_ref에 `_ai_generated: true` 플래그 + 면책 표시

**예상 효과**: 권고 추출 점수 향상 + 사용자가 1분 안에 핵심 파악 가능.

---

### Rec-4: Drug-Interaction Matrix Overlay (Medscape 패턴)

**근거**: Medscape의 가장 사랑받는 기능은 Drug Interaction Checker다. 한국은 HIRA DUR API로 동일 기능 구현 가능.

**한국 현황**:
- HIRA DUR API: https://www.hira.or.kr/ra/dur/durApiList.do — 공개 API, 성분별 병용금기·주의 정보
- KPIC nedrug.mfds.go.kr: 식약처 허가사항 XML
- 두 API 모두 무료 (공공데이터)

**구현 방안**:
```
가이드라인 body의 약물명 추출 → entity linking (성분명 + KDC 코드)
→ 보험 카드(F040) 진입 시 DUR 경고 자동 표시
→ "다른 약과 상호작용 확인" CTA 버튼 → 복수 약물 matrix 화면
```

**주의**: DUR 정보 오표시는 의료사고 위험. 반드시 면책 footprint 강화 + "HIRA DUR 기준, 실제 처방은 의사 확인 필수" 문구.

**예상 효과**: 전공의의 처방 위험 확인 시간 단축. Medscape 무료 경쟁력과 대등.

---

### Rec-5: Structured JSON Ingest from Publisher API (UpToDate 패턴 변형)

**근거**: UpToDate는 재저작, KPIC는 API 직접 연결. GuideOne이 PDF 파싱 의존도를 낮추려면 학회 공식 HTML/API 소스를 직접 파이프라인에 연결해야 한다.

**실행 가능한 학회 소스**:

| 학회 | 공개 형태 | 활용 방안 |
|---|---|---|
| GOLD (COPD) | 연간 PDF + HTML Report | GOLD 웹사이트 HTML scraping (허용, public domain) |
| KDIGO | CC-BY 4.0 전 가이드라인 | PDF 재파싱 허용 + GitHub 공개 소스 |
| ACC/AHA | Open-access guideline PDFs | 허용 PDF 다운로드 + 구조화 파싱 |
| 대한심부전학회 | 진료지침 PDF (웹 공개) | 링크-온리 원칙 유지, 별도 ingest 라이선스 협의 |
| IDSA | Open-access PDFs | CC-BY license 다수 |
| WHO | CC-BY 3.0 | 모든 문서 재사용 가능 |

**구현 방안**:
- CC-BY / KOGL 가이드라인 우선 집중 ingest (Round 52+ roadmap)
- 나머지는 link-only 유지 (현재 정책 준수)
- 파이프라인에 `license_type` 게이트 추가: CC-BY → full ingest 허용, UNKNOWN → link-only

**예상 효과**: stub-auto 565개 중 CC-BY 확인된 것만 ingest해도 사용 가능 항목 2배+ 증가 예상.

---

## 8. 요약 비교표

| 전략 | UpToDate | DynaMed | Medscape | AMBOSS | GuideOne (현재) | GuideOne (권고) |
|---|---|---|---|---|---|---|
| Source | 재저작 HTML | 재저작 HTML | 재저작 HTML | 재저작 HTML | PDF 파싱 + link | PDF + OCR + link + API |
| CMap 문제 | 없음 (HTML) | 없음 (HTML) | 없음 (HTML) | 없음 (HTML) | **26/99 파일 손상** | OCR fallback 적용 후 해소 |
| TOC | 수동 큐레이션 | 수동 큐레이션 | 수동 큐레이션 | 수동 큐레이션 | 자동 추출 (불완전) | Top-50 수동 override |
| 권고 추출 | 에디터 요약 | Bullet+EBM | 에디터 요약 | 에디터 요약 | quick_ref 74% | AI auto-fill 나머지 25% |
| 한국어 | 없음 | 없음 | 없음 | 없음 | **핵심 강점** | 유지 |
| DUR/보험 연계 | 없음 | 없음 | 미국 formulary | 없음 | F040 구현중 | HIRA DUR 연결 완성 |
| 비용 모델 | 유료 ($579) | 유료 (기관) | 무료+광고 | 유료 ($15+) | 무료 (Phase 0) | 미정 |

---

*이 문서는 GuideOne Round 51 QA 결과와 경쟁 분석을 결합한 전략 문서입니다. 의학적 내용의 정확성 검증은 clinical-validator 에게 위임합니다.*
