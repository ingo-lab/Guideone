# GuideOne-SmallCap 앱 개발 계획서

> 프로젝트명: **GuideOne-SmallCap**  
> 버전: **2.0 완전판**  
> Product Owner: **Darren**  
> 원안 메타데이터: **2024년**  
> 현행 아키텍처·법무 기준 반영일: **2026-08-12**  
> 상태: **계획서 검토용 — 개발·스캐폴딩 미착수**

---

## 0. 문서 목적과 결론

GuideOne-SmallCap은 의대생, 전공의, 전문의, 교수가 병원·역할별 프로필을 전환하며 다음 업무를 한곳에서 처리하는 한국 의료인용 학술 워크스페이스다.

1. 권리가 확인된 공용 문서와 개인 PDF를 분리해 관리한다.
2. 국내 학회와 주요 국제 학회 일정을 역할·분과에 맞춰 제공한다.
3. PubMed 검색, 공개 인용 지표, 저장, 메모를 연결한다.
4. 검증된 임상 점수·공식 계산기를 분과별로 제공한다.
5. Expo 단일 코드베이스로 iOS, Android, Web을 지원한다.

제품의 첫 훅은 “모든 의료 콘텐츠를 모은 앱”이 아니라 **현재 병원·역할에 필요한 문서, 일정, 논문, 계산기만 바로 보이는 개인 워크스페이스**다.

SmallCap은 별도 무관 제품이 아니라 **기존 GuideOne의 검증된 기반을 선별해 재구성하는 후속 제품 트랙**이다. 기존 계정·콘텐츠의 자동 이관은 전제하지 않으며, 계산기·디자인 시스템·아키텍처 패턴만 감사 후 재사용한다.

개발 착수 전 필수 산출물은 다음 두 가지다.

- 핵심 화면 Figma 목업과 5개 페르소나 사용성 검토
- PDF 업로드·한글 추출·OCR·권한 격리를 검증하는 기술 POC

---

## 1. 확정 요구사항

### 1.1 사용자·프로필

- 대상: 의대생, 전공의, 전문의, 교수
- 인증: 이메일 + 비밀번호만 사용하며 소셜 로그인은 제공하지 않는다.
- 한 계정에서 병원, 분과, 역할별 프로필을 여러 개 만들 수 있다.
- 홈 상단에서 빠르게 전환하고 설정에서 생성·수정·삭제한다.
- 프로필별 홈 구성, 즐겨찾기 계산기, 학회 관심 분야, 알림, 최근 기록을 분리한다.
- 계정 공유 기능이 아니라 **한 사용자의 업무 컨텍스트 전환**으로 정의한다.

### 1.2 PDF 라이브러리

- 관리자 공용 라이브러리와 개인 라이브러리를 분리한다.
- 원본은 비공개 AWS S3에 저장하고, 메타데이터·권한·처리 상태는 Supabase Postgres에 저장한다.
- 개인 PDF는 소유자만 접근하며 SmallCap 단계에서는 공유 링크를 제공하지 않는다.
- 공용 PDF는 관리자 등록만으로 공개되지 않는다. 라이선스와 배포 권리가 확인되고 검수된 문서만 공개할 수 있다.
- “무제한”은 저장 비용과 남용을 무제한 보장하는 문구로 사용하지 않는다. 제품 정책은 **공정 사용 정책이 적용되는 넉넉한 개인 문서 보관**으로 표현한다.
- 이는 Q16의 “용량 제한 없음” 결정을 운영 안전상 수정하는 제안이며 Product Owner의 명시적 재승인이 필요하다.
- 내부적으로 파일별 안전 상한, 사용자별 soft quota, rate limit, 휴지통 보존기간, 유료 증설 정책을 둔다. 초기 상한은 PDF POC와 비용 모델 검증 후 확정한다.
- 즐겨찾기 PDF는 명시적 동의를 받아 오프라인 저장한다. 공용 문서는 라이선스가 허용한 범위에서만 캐시한다.

### 1.3 학회 일정

- 데이터베이스에는 대한의학회 회원학회와 검증된 국내 주요 전문학회 일정을 최대한 포괄한다.
- 국제 일정은 분과별 Tier-1 주요 학회부터 제공한다.
- 사용자가 관심 학회·분과를 선택하면 홈과 알림을 맞춤 구성한다.
- 자동 크롤링을 약속하지 않는다. 관리자가 공식 출처를 확인해 수동 등록·갱신하는 큐레이션 운영을 먼저 구축한다.
- 행사 상태는 `예정`, `공식 확인`, `변경`, `취소`, `종료`로 관리하고 마지막 확인일과 공식 URL을 표시한다.

### 1.4 PubMed

- 제목, 저자, 저널, 발행일, 초록, MeSH, DOI, PMID, 원문 링크를 검색·표시한다.
- 논문 저장, 컬렉션, 개인 메모, 저장 검색식을 제공한다.
- 논문별 인용 수는 NIH iCite를 1순위로 사용하고 “NIH iCite 기준”과 조회일을 표시한다.
- 보완 지표가 필요하면 OpenAlex 또는 Crossref를 출처별로 구분해 표시하며 서로 합산하지 않는다.
- PubMed는 공식 Impact Factor를 제공하지 않는다.
- Clarivate와 재배포 라이선스를 체결하기 전에는 공식 JIF를 제공하지 않는다. 대신 OpenAlex의 공개 저널 지표를 정확한 명칭과 산식으로 표시한다.
- 정렬은 관련도, 최신순, 인기순을 제공한다. 인기순은 현재 검색 결과 페이지에 iCite/OpenAlex 값을 보강한 뒤 수행하는 **페이지 내 정렬**이며 전체 PubMed 결과의 전역 인기도 순위를 의미하지 않는다.
- 기존 `mobile/src/lib/journal-if.ts`의 근사 IF 스냅샷은 출처·재배포 권한이 불충분하므로 프로덕션 데이터로 승계하지 않는다.
- 초록과 원문은 각각의 저작권을 따른다. 원문은 PMC Open Access 또는 출판사·DOI deep link를 우선한다.
- 초록은 기본적으로 요청 시 조회하고 장기 본문 인덱스에 넣지 않는다. 캐시가 필요하면 출처·보존기간·이용조건을 법무 검토한 뒤 별도 활성화한다.
- NCBI E-utilities는 `tool`, 담당 `email`, API key를 설정하고 key 없이 초당 3회, key 사용 시 초당 10회 제한을 준수한다.

### 1.5 계산기

- 기존 GuideOne 계산기 로직과 UI 패턴을 재사용한다.
- 분과별 그룹, 검색, 즐겨찾기, 최근 사용을 제공한다.
- 사용자는 프로필마다 사용할 계산기를 선택할 수 있다.
- 사용자는 새 계산기를 요청할 수 있고, 관리자는 라이선스·임상식·참고문헌·테스트 케이스·검수자를 확인한 뒤 코드 릴리스로 추가한다.
- 관리자가 웹에서 임의 수식을 작성해 즉시 배포하는 범용 formula builder는 SmallCap 범위에서 제외한다. 잘못된 수식이 전체 사용자에게 배포되는 위험이 크기 때문이다.
- 기존 “27개”는 제품의 초기 선택 세트로 해석한다. 현재 저장소에는 별도 score registry 30개와 formula calculator registry 71개가 있어 숫자가 일치하지 않는다.
- 출시 목록은 라이선스 감사를 통과한 항목만 확정한다. `docs/LEGAL.md` §1.1 #4의 금지 목록 전체를 registry, 역할별 pin, mock case, textbook index 등 모든 노출 표면에서 검사한다.
- 특히 `APACHE II`는 현재 score와 formula registry에 중복 포함되어 있으므로 출시 전 제거·비노출 또는 정식 라이선스 확인이 필수다.
- 동일 계산기가 score와 formula registry에 중복 구현된 경우 하나의 canonical definition과 하나의 golden test set만 유지한다.
- 기존 약물 용량 계산기 8종은 환자별 입력에 따라 “감량”, “사용 보류” 등 행동 의미를 출력할 수 있으므로 SmallCap 기본 이관 대상에서 제외한다. SaMD·의약품 정보·라이선스 검토 후 수치형 참고 도구로 재설계할지 별도 승인한다.
- 결과는 점수·수치·단위·출처만 표시한다. 처방, 투여, 시행, 입원 등의 후속 행동을 권고하지 않는다.

### 1.6 관리자·알림·분석·피드백

- 별도 관리자 웹 대시보드와 앱 내 경량 관리자 모드를 제공한다.
- 관리자 웹: PDF·학회 일정·가이드라인 메타데이터·사용자 역할·알림·감사 로그 관리
- 앱 내 관리자 모드: 큐 확인과 경량 승인·반려
- 대량 삭제, 권한 부여, 데이터 export, 전역 발행은 관리자 웹에서만 허용한다.
- 알림: 학회 일정 D-7·D-1, 일정 변경·취소, 새 가이드라인 메타데이터 등록, 개인 PDF 추출 완료·실패
- 분석: Mixpanel
- 오류 추적: Sentry
- Mixpanel과 Sentry에는 PDF 제목·본문·파일명, 환자정보, 이메일, 병원, 면허번호, 자유 메모, 원문 검색어를 전송하지 않는다.
- 피드백: 지원 이메일 + 인앱 의견 보내기 + 선택적 스크린샷
- 스크린샷은 전송 전 미리보기·제외 선택을 제공하고 서버와 분석 도구에서 PHI로 취급한다.
- 다국어: 한국어와 영어를 동시에 지원하는 i18n 구조를 적용한다.

---

## 2. 비목표

SmallCap 첫 릴리스에서 다음은 하지 않는다.

- 자연어 환자 케이스 입력을 통한 진단 후보·치료 방향 제시
- 계산 결과에 따른 임상 행동 권고
- 권리 확인이 안 된 학회 PDF의 공용 저장·본문 검색
- 개인 PDF의 사용자 간 공유·공개 링크
- Clarivate 계약 없는 공식 Impact Factor 재배포
- 완전 자동 학회 크롤링 또는 “국내 전체 일정 누락 없음” 보장
- 사용자가 작성한 임의 계산식을 즉시 전체 사용자에게 배포
- 소셜 로그인
- 14세 미만 가입 또는 연령 확인 없는 우회 가입
- 커뮤니티 게시판
- 실시간 DB 복제

---

## 3. 제품 정보 구조

### 3.1 앱 내비게이션

| 영역       | 핵심 화면                                                                            |
| ---------- | ------------------------------------------------------------------------------------ |
| 홈         | 활성 프로필, 오늘·다가오는 학회, 최근 PDF, 저장 논문, 즐겨찾기 계산기, 새 가이드라인 |
| 라이브러리 | 공용 / 개인 탭, 검색, 필터, 오프라인 저장, PDF 상세·메모                             |
| 일정       | 월·목록 보기, 국내 / 국제, 분과·학회 필터, 관심 학회                                 |
| 논문       | PubMed 검색, 상세, 공개 지표, 저장, 컬렉션, 메모                                     |
| 도구       | 분과별 계산기, 검색, 즐겨찾기, 최근 사용                                             |
| 내 정보    | 프로필 관리, 언어, 알림, 저장공간, 피드백, 법적 문서, 관리자 모드                    |

### 3.2 멀티 프로필 UX

프로필에는 다음을 저장한다.

- 이름과 아이콘
- 병원·학교
- 역할
- 분과
- 기본 언어
- 즐겨찾기 계산기
- 관심 학회·키워드
- 홈 위젯 순서
- 알림 설정

홈 상단의 프로필 전환기는 현재 컨텍스트를 항상 표시한다. 전환 후에는 저장 대상·메모·알림 필터가 달라졌음을 짧게 알린다. 개인 PDF 소유권은 계정 단위로 유지하되 프로필별 컬렉션에 분류할 수 있다. 프로필을 삭제해도 원본 PDF를 자동 삭제하지 않는다.

---

## 4. 권리·저작권 모델

기존 “가이드라인 본문 0 byte 저장” 원칙은 라이선스 tier 문서와 정합화한 뒤 적용한다. SmallCap 개인 라이브러리와 충돌하지 않도록 자료의 권리 출처와 공개 범위를 분리한다. 기계 검사는 `rights_source`와 `visibility`를 함께 검사해, 권리 없는 공용·병원 문서 본문은 금지하고 owner-only 개인 문서는 허용하도록 바꾼다.

| 자료 유형                |   본문 저장 | 접근 범위        | 검색 범위        | 공개 조건                          |
| ------------------------ | ----------: | ---------------- | ---------------- | ---------------------------------- |
| 일반 학회 가이드라인     |        금지 | 전체             | 메타데이터만     | 공식 URL 표시                      |
| 공공누리·CC 등 검증 문서 | 조건부 허용 | 전체             | 라이선스 범위 내 | 유형·상업이용·개작권·표시조건 검수 |
| 개인 업로드 PDF          |        허용 | 소유자만         | 소유자 전용      | 공유 기능 없음                     |
| 병원 자체 문서           |   허용 가능 | 승인된 병원·분과 | 동일 테넌트      | 기관 배포 권리 확인                |
| GuideOne 자체 제작물     |        허용 | 정책에 따름      | 정책에 따름      | 내부 검수                          |

필수 가드:

1. `rights_source`, `license_type`, `visibility`, `owner_user_id`를 독립 필드로 저장한다. 공공누리 유형, 상업 이용 허용, 개작 허용, 출처 표시 의무도 별도 필드로 관리한다.
2. 원본, 추출 텍스트, OCR 이미지, 검색 chunk, 메모는 같은 접근 제어를 상속한다.
3. 개인 PDF는 전역 검색 인덱스에 절대 합류시키지 않는다.
4. 업로드 전에 적법 보유 문서 확인과 환자 식별정보 업로드 금지 동의를 받는다.
5. 저작권·PHI 신고, 즉시 숨김, 삭제, 감사 로그 절차를 둔다.
6. `CC BY-ND`와 개작 금지 공공누리 문서의 OCR·chunk·재조판이 허용되는지 별도 판단한다.
7. `docs/LEGAL.md`와 `docs/GUIDELINE_LICENSE_TIERS.md`의 본문 저장·24시간 캐시 표현 차이는 변호사 검토를 받아 단일 정책으로 정리한다.

---

## 5. 기술 아키텍처

### 5.1 확정 스택

| 영역             | 선택                                                  |
| ---------------- | ----------------------------------------------------- |
| 앱               | Expo + React Native + TypeScript strict + expo-router |
| 플랫폼           | iOS / Android / Web 동시                              |
| UI               | NativeWind + 기존 GuideOne 디자인 토큰·컴포넌트       |
| 상태·서버 캐시   | Zustand + TanStack Query                              |
| 네이티브 로컬 DB | expo-sqlite + Drizzle                                 |
| Web 로컬 저장    | IndexedDB 어댑터                                      |
| 인증·DB          | Supabase Auth + Postgres + RLS                        |
| PDF 원본         | AWS S3 private bucket, Seoul region                   |
| API              | FastAPI on AWS ECS Fargate, Seoul region              |
| 비동기 작업      | SQS + 별도 ECS Fargate OCR worker                     |
| PDF 추출         | pdfplumber 우선, Tesseract OCR `kor+eng` fallback     |
| Web 배포         | Cloudflare Pages                                      |
| Mobile 배포      | EAS Build / EAS Submit                                |
| 분석·오류        | Mixpanel + Sentry                                     |

### 5.2 시스템 경계

```text
Expo iOS / Android / Web
  ├─ Supabase Auth: 이메일·비밀번호, 세션
  ├─ FastAPI: 데이터 접근, 권한, PubMed, 일정, 알림, 관리자 API
  └─ S3: 서버가 발급한 짧은 presigned URL로 PDF 직접 업로드·다운로드

FastAPI API
  ├─ Supabase Postgres: RLS, 메타데이터, 프로필, 일정, 논문, 메모
  ├─ PDF Worker: pdfplumber → 품질 판정 → Tesseract OCR
  ├─ NCBI E-utilities / iCite / OpenAlex
  ├─ Expo Push
  └─ Sentry

Cloudflare Pages
  ├─ Expo Web
  ├─ 관리자 Web
  └─ 법적 문서·마케팅 페이지
```

Cloudflare Pages는 PDF 저장소로 사용하지 않는다. PDF 바이너리는 S3에만 둔다.

S3는 대용량 multipart upload, IAM, lifecycle, 격리·검사 workflow 때문에 선택한다. API와 OCR worker도 같은 AWS Seoul region에 배치해 S3↔처리 서버 간 egress와 지연을 줄인다. Cloudflare Pages와 Supabase 외에 서버 compute가 필수라는 점을 인프라 범위에 포함한다.

### 5.3 SQLite와 Supabase의 관계

“로컬 SQLite + 프로덕션 Supabase”는 같은 DB 엔진의 환경 전환이 아니다.

- 백엔드 로컬 SQLite: 순수 비즈니스 로직과 빠른 개발용
- 모바일 expo-sqlite: 오프라인 읽기 캐시와 outbox
- Web IndexedDB: 브라우저 캐시와 outbox
- Supabase Postgres: 프로덕션 진실원천, RLS, 멀티테넌시

SQLite는 Postgres RLS, JSONB, trigger, extension을 검증할 수 없다. 따라서 로컬 Supabase 또는 CI Postgres 통합 테스트를 필수 게이트로 둔다. 오프라인 동기화는 서버 권위 단방향 pull + 멱등 outbox push를 기본으로 한다.

### 5.4 환경

| 환경       | 데이터                          | PDF                    | 분석               |
| ---------- | ------------------------------- | ---------------------- | ------------------ |
| local      | SQLite + 필요 시 local Supabase | MinIO 또는 test bucket | 비활성             |
| staging    | 별도 Supabase 프로젝트          | 별도 S3 bucket         | test project       |
| production | Supabase Seoul                  | S3 Seoul               | production project |

개발과 프로덕션 자격증명·버킷·분석 프로젝트를 섞지 않는다. 환경 변수는 저장소에 커밋하지 않는다.

---

## 6. 핵심 데이터 모델

### 6.1 계정·프로필·권한

- `users`: Supabase user와 연결되는 계정 기본 정보
- `work_profiles`: 병원·학교, 역할, 분과, 언어, 활성 여부
- `profile_preferences`: 홈 위젯, 관심 학회, 계산기, 알림
- `hospitals`
- `hospital_memberships`
- `platform_roles`: `user`, `reviewer`, `admin`
- `audit_logs`

권한은 플랫폼 역할과 병원 역할을 분리한다. 클라이언트가 보낸 활성 병원 코드는 반드시 서버에서 멤버십을 다시 검증한다.

### 6.2 PDF

- `documents`
- `document_permissions`
- `upload_sessions`
- `extraction_jobs`
- `document_pages`
- `document_sections`
- `document_chunks`
- `document_notes`
- `offline_downloads`
- `copyright_claims`

`documents`에는 권리 출처, 라이선스, 공개 범위, 소유자, 병원, S3 key, hash, 크기, 페이지 수, 처리 상태, PHI flag, 검수 상태를 저장한다.

### 6.3 학회·일정

- `societies`
- `conferences`
- `conference_deadlines`
- `conference_source_checks`
- `profile_society_interests`
- `calendar_subscriptions`

최소 필드:

- 행사명 한국어·영어
- 주최 학회
- 국내·국제
- 시작·종료일과 timezone
- 장소·온라인 여부
- 초록·사전등록 마감
- 공식 URL
- 상태
- 마지막 공식 확인일
- 등록자와 검수자

### 6.4 PubMed

- `saved_papers`
- `paper_collections`
- `paper_notes`
- `saved_queries`
- `paper_metric_snapshots`

PubMed 메타데이터 캐시는 갱신 시점을 저장한다. 인용 수와 저널 지표는 공급원, 값, 조회일, iCite snapshot release를 함께 스냅샷으로 보관한다.

### 6.5 계산기

- 계산 공식과 reference는 검토 가능한 TypeScript 코드로 유지한다.
- DB에는 사용자별 즐겨찾기, 최근 사용, 요청, 승인 상태만 저장한다.
- `calculator_requests`
- `profile_calculator_preferences`
- `calculator_usage_events`
- `calculator_review_records`

---

## 7. PDF 처리 POC

### 7.1 검증 질문

1. 텍스트 PDF와 스캔 PDF를 자동 구분할 수 있는가?
2. pdfplumber로 한글 본문과 페이지 순서를 충분히 추출할 수 있는가?
3. 실패 페이지에만 Tesseract `kor+eng`를 적용할 수 있는가?
4. 2단 PDF, 표, 각주, 회전 페이지에서 검색 가능한 결과가 나오는가?
5. 업로드 사용자 외에는 원본·추출물·메모를 읽을 수 없는가?
6. 중단된 업로드와 실패한 OCR을 안전하게 재시도할 수 있는가?
7. 한글 문서 처리량, 메모리, 비용이 운영 상한 안에 들어오는가?

### 7.2 POC 표본

- born-digital 한국어 PDF
- born-digital 영어 PDF
- 한·영 혼합 PDF
- 스캔 품질이 좋은 한국어 PDF
- 저해상도·기울어진 스캔 PDF
- 2단 레이아웃
- 표와 각주가 많은 문서
- 암호화·손상·매직바이트 불일치 파일
- PHI 패턴을 포함한 안전한 합성 fixture

실제 환자 문서와 권리 불명 학회 본문은 POC fixture로 사용하지 않는다.

### 7.3 처리 흐름

```text
업로드 초기화
→ 서버가 권한·용량·MIME 검증
→ presigned URL 발급
→ S3 직접 업로드
→ 서버가 실제 크기·hash·magic byte 재검증
→ 격리·악성 파일 검사
→ pdfplumber 페이지별 추출
→ 한글 비율·깨짐·빈 페이지 품질 판정
→ 실패 페이지만 이미지 렌더링
→ Tesseract OCR kor+eng
→ 페이지·섹션·검색 chunk 저장
→ 사용자 알림
```

### 7.4 POC 종료 기준

- 권한 교차 접근 테스트 0건 허용
- 지원 표본의 업로드·재시도·삭제 성공
- 텍스트 PDF는 불필요한 OCR을 실행하지 않음
- 스캔 PDF는 검색 가능한 한글 텍스트 생성
- 페이지 순서와 원문 위치 이동이 일치
- 실패 원인과 재처리 상태를 관리자 화면에서 확인 가능
- 원본 삭제 시 파생 텍스트·OCR 캐시·메모도 정책에 맞게 삭제
- 기준 정답이 있는 born-digital·양질 스캔 한국어 표본에서 OCR 문자 정확도 95% 이상
- 열화·기울어진 스캔은 정확도와 실패 원인을 별도 보고하고 최소 지원선은 POC 결과로 결정
- 지원 표본 처리 성공률 95% 이상
- 페이지당 처리시간 p50·p95, 문서당 CPU·메모리, GB당 저장·처리·전송 비용을 실측
- Product Owner가 승인한 월 사용자당 비용 상한 안에서 파일·사용자 상한 결정

---

## 8. Figma 선행 설계

### 8.1 필수 목업

1. 이메일 가입·로그인·비밀번호 재설정
   - 생년 확인과 14세 미만 가입 차단 포함
2. 첫 프로필 생성
3. 홈 상단 프로필 전환
4. 설정의 프로필 관리
5. 역할별 홈 4종
6. 공용·개인 PDF 라이브러리
7. PDF 업로드와 처리 상태
8. PDF 뷰어·검색·메모·오프라인 저장
9. 학회 일정 목록·월 보기·상세
10. 관심 학회와 알림 설정
11. PubMed 검색·필터·상세
12. 논문 저장·컬렉션·메모
13. 분과별 계산기·즐겨찾기·결과
14. 피드백·스크린샷 검토
15. 앱 내 관리자 모드
16. 관리자 Web: dashboard, PDF queue, 일정 편집, 사용자·권한, 감사 로그

### 8.2 Figma 검토 기준

- 프로필 전환 후 현재 컨텍스트가 항상 보인다.
- 인턴은 홈에서 즐겨찾기 계산기를 빠르게 실행할 수 있다.
- 교수·연구자는 저장 논문과 학회 마감을 우선 볼 수 있다.
- 공용 문서와 개인 문서의 범위가 색상만이 아니라 라벨·아이콘·설명으로 구분된다.
- 계산 결과와 임상 권고가 시각적으로 혼동되지 않는다.
- 한국어와 영어에서 레이아웃이 깨지지 않는다.
- Web, phone, tablet의 정보 밀도 차이를 정의한다.
- WCAG 2.2 AA, Dynamic Type, 스크린리더, 키보드 탐색을 반영한다.

---

## 9. 기능 단계와 게이트

달력 기간이 아니라 검증 가능한 게이트로 진행한다.

### Phase 0 — 설계·POC

- 본 계획서 승인
- 정보 구조와 디자인 토큰 확정
- Figma 필수 목업 완성
- 5개 이상 페르소나 사용성 검토
- PDF POC 통과
- PDF 비용·쿼터 정책 확정
- 권리 분류와 법적 문서 개정 초안
- 기존 계산기 라이선스·정확성 감사
- `features.json`에 SmallCap acceptance ID와 POC 통과 상태 등록
- `docs/persona-verification.md`에 실제 5명 검증 기록

종료 게이트: Figma, PDF POC, 법무 차단 항목, 계산기 출시 목록이 모두 승인됨.

### Phase 1 — 계정·프로필·기반

- 이메일·비밀번호 인증
- 멀티 프로필 생성·전환
- i18n 기반
- Expo iOS·Android·Web shell
- Supabase schema·RLS
- 병원·학교 membership 승인과 tenant 분리
- SQLite·IndexedDB cache adapter
- 관리자 권한과 audit log
- Mixpanel·Sentry privacy-safe 연동

종료 게이트: 계정·프로필 격리와 RLS 통합 테스트 통과.

### Phase 2 — PDF 라이브러리

- 개인 업로드·추출·검색·메모
- 공용 문서 발행 workflow
- 병원 자체 문서의 권리 확인·멤버십 배포 workflow
- 오프라인 저장
- 삭제·export·보존정책
- 관리자 PDF queue

종료 게이트: 원본부터 파생 데이터까지 소유권·삭제·복구 테스트 통과.

### Phase 3 — 학회 일정·알림

- 학회 source registry
- 기존 가이드라인 카탈로그의 metadata+official link 이관과 신규 등록
- 수동 등록·검수·변경 이력
- 관심 학회 맞춤
- D-7·D-1, 변경·취소 알림
- 캘린더 내보내기

종료 게이트: 공식 출처·확인일이 없는 일정은 발행할 수 없음.

### Phase 4 — PubMed 워크스페이스

- E-utilities 검색·상세
- iCite 인용 지표
- OpenAlex 대체 저널 지표
- 저장·컬렉션·메모·저장 검색식
- 철회·정정 상태 갱신

종료 게이트: 모든 지표에 출처·조회일·정확한 명칭 표시.

### Phase 5 — 계산기·피드백·운영

- 승인된 계산기 이관
- 분과 그룹·검색·즐겨찾기
- 사용자 요청 workflow
- 인앱 피드백·스크린샷
- 관리자 운영 지표
- 알림 품질·분석 대시보드

종료 게이트: golden test, 임상 검수, F250, 면책, 참고문헌 검증 통과.

### Phase 6 — 출시 준비

- App Store·Play Internal 배포
- Cloudflare Pages production 배포
- 개인정보처리방침·이용약관·PDF 저작권 조항 변호사 검토
- PIPA export·삭제·백업 복구 훈련
- Sentry PII scrub·Mixpanel 이벤트 감사
- 운영 runbook과 incident 대응

종료 게이트: 보안·법무·QA 승인과 복구 훈련 성공.

---

## 10. 기존 GuideOne 재사용 계획

### 10.1 그대로 재사용

- 계산 엔진·타입·registry 패턴
- TypeScript strict 기반
- 디자인 토큰과 다수 atom
- `DisclaimerFooter`
- F250 `recommendationKo: never` 컴파일 가드
- PubMed E-utilities client와 query builder
- 역할·분과 taxonomy
- i18n 함수·언어 설정
- Cloudflare Pages용 Expo Web static output 기반

### 10.2 어댑트 후 재사용

- 계산기·프로필 화면의 Web 반응형 레이아웃
- bottom sheet를 Web modal·dialog로 변환
- PDF Viewer의 native 경로
- Web secure storage
- expo-sqlite 의존 기능의 IndexedDB 경로
- 알림 local store를 서버 진실원천 구조로 변경
- 홈을 멀티 프로필 컨텍스트 기반으로 재구성
- F350 ESLint 4개 규칙 중 action verb 목록을 `입원`, `감량`, `보류` 등 SmallCap 금지 의미까지 확장

### 10.3 새로 구축

- 배포 가능한 관리자 Web
- S3 presigned upload·다운로드
- pdfplumber·Tesseract 비동기 worker
- PDF 권리·접근 제어 모델
- 학회 일정 source registry와 검수 UI
- iCite·OpenAlex metric adapter
- Expo Push 등록·발송
- 인앱 스크린샷 피드백
- 기존 가이드라인 카탈로그의 metadata+official link 이관과 신규 등록 workflow

### 10.4 재사용 전 차단 감사

- 현재 score registry와 formula registry의 중복·숫자 불일치 정리
- `docs/LEGAL.md` §1.1 #4 전 항목을 registry·pin·mock·textbook index에서 제거·비노출
- 약물 용량 계산기 8종의 SaMD·출력 문구·근거 전수 감사
- 중복 score/formula 정의를 하나의 canonical registry로 통합
- 공식 JIF로 오인될 수 있는 근사값 제거
- 기존 가이드라인 본문 fixture와 라이선스 tier 상태 재검토
- Web SPA fallback, secure storage, SQLite web adapter 검증

---

## 11. 관리자 운영

### 11.1 PDF 발행 workflow

`업로드 → 악성 파일 검사 → 추출 → 권리 검토 → 임상 검토 → draft → published`

- 업로드한 관리자가 곧바로 발행할 수 없도록 reviewer 분리를 지원한다.
- 라이선스가 `UNKNOWN`이면 link-only 외에는 발행할 수 없다.
- 발행 후에도 원본, 추출 파이프라인 버전, 검수자, 검수일, 변경 이력을 보존한다.

### 11.2 학회 일정 workflow

`source 후보 → 공식 URL 확인 → 일정 입력 → 2차 검수 → 발행 → 마감 전 재확인 → 종료`

- “국내 전체” 커버리지는 학회 수, 최신 확인률, 누락 신고 처리율로 측정한다.
- 크롤러는 관리자 보조 도구로만 사용하고 자동 발행하지 않는다.
- 크롤러 실행 전 공식 API·RSS 우선, `robots.txt`, 사이트 이용약관, 수집 빈도, 데이터베이스 권리를 검토한다.

### 11.3 계산기 요청 workflow

`사용자 요청 → 중복 확인 → 라이선스 확인 → 공식·참고문헌 확인 → 구현 → golden test → 임상 검수 → 릴리스`

- 수식은 관리자 DB 입력이 아니라 review 가능한 코드 변경으로 배포한다.
- 기존 계산기는 사용자가 프로필별로 켜고 끌 수 있다.

### 11.4 저작권 신고·중단 workflow

`권리자 신고 → 접수 확인 → 대상 비공개·전송 중단 → 업로더 통지 → 이의 신청 → 법무 검토 → 삭제 또는 재게시`

- 저작권 신고 수신자와 접수 채널을 서비스에 공지한다.
- 반복 침해 계정 정책과 증거 보존기간을 약관에 둔다.
- 신고자·업로더·관리자 조치와 시각을 audit log에 남긴다.
- Phase 2 종료 전에 신고 접수부터 중단·이의·재게시까지 통합 테스트한다.

---

## 12. 보안·개인정보·백업

### 12.1 인증

- 이메일 인증 필수
- 유출 비밀번호 차단
- 로그인·재설정 rate limit과 bot 방어
- native token은 secure storage 사용
- 관리자 작업 전 재인증
- 관리자 계정은 이메일·비밀번호에 더해 TOTP 또는 WebAuthn MFA를 필수로 사용
- 관리자 Web 세션 단축, 위험 작업 추가 확인
- 소셜 로그인 없음
- 생년 확인과 14세 미만 가입 차단

### 12.2 PDF 보안

- S3 public access 전면 차단
- `quarantine`, `clean`, `backup` 버킷을 분리하고 검사 전 객체는 다운로드·추출 불가
- GuardDuty Malware Protection 또는 동등 스캐너 통과 후 서버만 `clean` 영역으로 승격
- 짧은 만료 presigned URL
- 실제 파일 크기·hash·magic byte 서버 재검증
- 파일명 신뢰 금지
- 악성 파일 격리·검사
- 사용자·조직별 prefix와 최소 권한 IAM
- 원본과 파생 데이터에 동일한 tenant 정책
- 접근·다운로드·발행·삭제 audit log

### 12.3 PIPA와 국외 이전

- Supabase와 S3는 Seoul region을 우선한다.
- Mixpanel·Sentry 위탁과 국외 이전 항목을 개인정보처리방침에 명시한다.
- 분석 이벤트에는 무작위 내부 ID만 사용한다.
- 계정 export와 삭제를 제공한다.
- 계정 삭제 시 PDF 원본, 버전, 추출물, 메모, 캐시를 정책에 맞게 삭제한다.
- 오프라인 PDF는 앱 sandbox에 암호화하고 계정 로그아웃·삭제·관리자 접근 철회 시 로컬 키와 사본을 폐기한다. 원격 폐기는 다음 앱 접속 시 강제한다.
- 백업에 남은 데이터는 명시된 보존주기 후 자동 소멸시킨다.
- 열람·정정·삭제·파기의 법정 처리기한은 변호사가 확정하고 정책·운영 SLA에 반영한다.

### 12.4 백업

- Supabase 자동 백업을 기본 정책으로 사용한다.
- 별도 수동 DB dump나 실시간 복제는 초기 범위에서 제외한다.
- 자동 백업의 실제 보존기간·PITR 가용성은 계약 플랜을 기준으로 출시 전에 확인한다.
- 백업이 존재하는지만 보지 않고 staging 복구 훈련을 정기적으로 수행한다.
- S3는 versioning과 lifecycle을 사용하되 삭제권·PIPA 파기 요구와 함께 설계한다.

---

## 13. 분석 이벤트 원칙

허용 예:

- `profile_switched` — 역할 category만
- `library_opened` — public/personal 구분만
- `pdf_processing_completed` — 페이지 구간·엔진·시간 bucket만
- `conference_saved` — 국내/국제·분과만
- `pubmed_search_completed` — 결과 수 bucket만
- `calculator_opened` — calculator code
- `feedback_submitted` — category와 screenshot 여부만

금지 예:

- 검색어 원문
- PDF 제목·파일명·본문
- 메모
- 병원명·면허번호·이메일
- 사용자 입력 임상 값
- 스크린샷 픽셀 데이터의 분석 SDK 전송

---

## 14. 품질 게이트

### 공통

- TypeScript strict 0 errors
- touched test suite 통과
- iOS·Android·Web smoke
- 한국어·영어 i18n coverage
- 접근성 자동·수동 검토
- Sentry source map 검증
- Mixpanel event allowlist 검증

### 의료·법무

- 가이드라인 본문 저장 정책 검사
- calculator golden test
- 참고문헌·라이선스·검수자 확인
- F250 금지 동사 검사
- 임상 화면 `DisclaimerFooter`
- PHI fixture 기반 거부 테스트
- 공식 URL dead-link 확인

### 보안

- RLS tenant A→B 접근 거부
- 개인 PDF owner 외 접근 거부
- 관리자 mobile surface의 위험 endpoint 거부
- presigned URL 만료·scope 검증
- 삭제 cascade와 S3 object purge
- 스크린샷 feedback 동의·삭제

---

## 15. 페르소나 검증

실제 `content/personas/library.json`의 5개 페르소나를 사용했다.

- `stu-009` 의대생: 실습과 연구 프로필을 오가며 자료를 찾는다. 여러 앱을 대체할 수 있지만 프로필별 저장 위치가 모호하면 비공개 연구 PDF가 공용 영역에 놓일 위험이 있다.
- `intern-001` 인턴: 야간 근무 중 계산기와 저장 자료를 즉시 연다. 프로필 전환과 PDF 로딩이 길면 사용을 포기하며 오래된 자료·잘못된 계산기 선택을 경계해야 한다.
- `r3-im-001` 전공의: 회진, 시험, 컨퍼런스에 따라 계산기·논문·학회 일정을 함께 사용한다. 알림 과부하와 논문 결과를 임상 표준으로 오인하는 위험이 있다.
- `att-im-002` 전문의·교수: 외래 사이에 학회 일정과 최신 논문을 확인하고 연구 프로필에서 PDF와 메모를 연다. 중복 자료, 저작권, 미공개 메모 노출이 주요 위험이다.
- `researcher-001` 연구자: 프로토콜·IRB·원고 작성 때 논문, PDF, 메모, 학회 마감을 함께 관리한다. DOI 중복, 철회 논문, 공동연구 자료의 범위가 핵심 품질 기준이다.

설계 반영:

1. 현재 프로필을 항상 표시한다.
2. 공용과 개인 PDF를 명시적으로 구분한다.
3. 역할별 홈 우선순위를 다르게 한다.
4. 계산기는 출처·단위·갱신일과 수치만 표시한다.
5. 알림은 프로필별 빈도·조용한 시간·일괄 요약을 제공한다.

---

## 16. 성공 지표

### Activation

- 가입 후 첫 프로필 생성률
- 첫 세션 내 관심 학회 또는 즐겨찾기 계산기 선택률
- 첫 PDF 업로드 완료율
- 첫 PubMed 논문 저장률

### Utility

- 홈에서 목표 자료까지의 성공 클릭 수
- PDF 추출 성공률과 재시도율
- 학회 일정 공식 확인률
- PubMed 저장 후 재열람률
- 계산기 즐겨찾기 재사용률

### Trust

- 권리·PHI 신고 건수와 처리 상태
- 오래된 일정·broken link 비율
- calculator golden test 적용률과 실패 탐지 건수
- 철회·정정 논문 갱신 지연
- 데이터 접근·RLS 보안 사고 0건

### Retention

- 역할별 주간 활성률
- 프로필 전환 사용자 재방문율
- PDF·일정·논문·계산기 중 2개 이상 영역을 사용하는 사용자 비율

---

## 17. 주요 리스크와 대응

| 리스크                    | 영향                | 대응                                                       |
| ------------------------- | ------------------- | ---------------------------------------------------------- |
| “무제한” 저장 남용        | 비용 폭증·불법 배포 | 공정 사용, soft quota, rate limit, owner-only              |
| 권리 없는 공용 PDF        | 저작권 침해         | link-only 기본, 권리·임상 이중 검수                        |
| PDF 내 PHI                | 개인정보 유출       | 업로드 금지 고지, 탐지, 격리, 즉시 삭제                    |
| OCR 오인식                | 검색 신뢰도 저하    | 페이지 품질 점수, 원문 위치, 재처리, 사용자 신고           |
| 공식 JIF 무단 사용        | 라이선스 위반       | 계약 전 미제공, 공개 지표로 대체                           |
| 인용 수 불일치            | 사용자 오해         | 공급원과 조회일 명시, 합산 금지                            |
| 국내 “전체” 일정 누락     | 신뢰 하락           | source registry, 확인률 지표, 수동 검수                    |
| 이메일 계정 탈취          | 개인 PDF 노출       | 이메일 검증, 유출 비밀번호 차단, rate limit, 관리자 재인증 |
| SQLite 테스트 착시        | 운영 RLS 장애       | local Supabase·CI Postgres 통합 테스트                     |
| Expo Web 기능 차이        | 플랫폼 불일치       | IndexedDB·Web dialog·SPA fallback 별도 검증                |
| 분석 SDK 정보 유출        | PIPA 위반           | 이벤트 allowlist, 가명 ID, PII scrub                       |
| 계산기 라이선스·공식 오류 | 의료·저작권 위험    | 출시 전 전수 감사, golden test, 임상 검수                  |

---

## 18. 법적 문서 개정 범위

기존 GuideOne 문서를 기반으로 다음을 추가·수정하고 변호사 검토를 받는다.

- 개인정보처리방침: PDF, OCR, S3, Mixpanel, Sentry, 국외 이전, 삭제, 백업
- 이용약관: 업로드 권리 보증, 금지 자료, notice-and-takedown, 계정 정지, 공정 사용
- 의료 면책: 계산 결과는 참고 수치이며 진단·치료 결정 도구가 아님
- 저작권 정책: 공용, 개인, 병원 문서의 권리와 공개 범위
- 피드백 정책: 스크린샷의 민감정보 확인과 삭제
- 알림 동의: 운영 알림과 마케팅 알림 분리
- 14세 미만 가입 차단, 연령정보 최소수집·보존 기준
- 저작권 신고 수신자, 전송 중단, 이의·재게시, 반복 침해 계정 정책
- 정보주체 요청과 파기의 법정 처리기한

법무 승인 전 공용 PDF 본문 발행과 개인 PDF 공유는 활성화하지 않는다.

---

## 19. 사용자 결정 반영표

이 표는 이번 요청에서 제공된 Q13–Q34만 다룬다. Q1–Q12는 원 대화 원문이 없어 본 문서의 결정 근거 범위 밖이다.

| 질문 | 결정                                        | 계획 반영                                               |
| ---- | ------------------------------------------- | ------------------------------------------------------- |
| 13   | 커뮤니티 요청 + 기존 계산기 + 사용자별 선택 | 요청 workflow, profile별 즐겨찾기·선택                  |
| 14   | Supabase 자동 백업                          | 기본 채택, 복구 훈련 추가                               |
| 15   | 국내 포괄 + 국제 주요 + 사용자 맞춤         | source registry + 관심 학회                             |
| 16   | 용량 제한 없음                              | **결정 변경 제안:** 공정 사용 + POC 기반 내부 안전 상한 |
| 17   | 즐겨찾기 자동 다운로드                      | 명시적 opt-in 자동 오프라인 저장                        |
| 18   | 메타 정보 포함                              | iCite·OpenAlex, JIF 라이선스 가드                       |
| 19   | 이메일 + 인앱 피드백                        | 둘 다 포함, 스크린샷은 선택                             |
| 20   | 한국어 + 영어 동시                          | i18n 기본 구조                                          |
| 21   | Mixpanel + Sentry                           | PII 최소화 조건으로 포함                                |
| 22   | 기존 문서 수정 + 새 검토                    | 기존 문서 개정 후 변호사 검토                           |
| 23   | pdfplumber + OCR                            | 페이지 품질 기반 fallback                               |
| 24   | 수동 크롤링                                 | 관리자 큐레이션 우선                                    |
| 25   | 분과별 그룹                                 | 도구 IA 기본                                            |
| 26   | 홈 + 설정                                   | 빠른 전환 + 관리                                        |
| 27   | 별도 Web + 앱 내 관리자                     | 위험 권한은 Web 전용                                    |
| 28   | 사용자 정렬 선택                            | 관련도·최신순·페이지 내 인기순                          |
| 29   | 학회 + 새 가이드라인 알림                   | push + in-app, 선호 설정                                |
| 30   | 로컬 SQLite + production Supabase           | 역할 차이와 CI Postgres 게이트 명시                     |
| 31   | 컴포넌트 + 계산기 + 패턴 재사용             | 3단계 재사용 감사 반영                                  |
| 32   | Figma + PDF POC 우선                        | Phase 0 필수 게이트                                     |
| 33   | 문서·실행·외부 공유                         | 단독 전달 가능한 완전판 구조                            |
| 34   | 계획서만 먼저                               | 코드·scaffold 미착수                                    |

---

## 20. 다음 승인 항목

개발 전에 Product Owner가 다음을 검토·승인한다.

1. “무제한” 대신 공정 사용 정책과 POC 기반 상한을 사용하는가?
2. Clarivate 계약 전 공식 JIF를 제외하고 iCite·OpenAlex로 대체하는가?
3. 개인 PDF는 SmallCap에서 owner-only, 공유 불가로 제한하는가?
4. 공용 PDF는 권리 확인 전 link-only로 유지하는가?
5. 관리자 formula builder를 제외하고 코드·검수 기반 계산기 추가를 사용하는가?
6. 기존 27개라는 표현을 초기 선택 세트로 두고 실제 registry를 전수 감사하는가?
7. Expo Web 오프라인은 native와 동일 보장이 아니라 별도 adapter 범위로 정의하는가?
8. 관리자 계정에 이메일·비밀번호 외 step-up 보호를 허용하는가?
9. 기존 약물 용량 계산기 8종을 기본 제외하고 SaMD 검토 후 별도 결정하는가?
10. S3와 같은 AWS Seoul region의 ECS Fargate·SQS를 API/OCR compute로 사용하는가?

승인 후 다음 산출물은 **Figma 화면 명세**와 **PDF 기술 POC 명세·실험 결과서**다. 본 문서 승인 전에는 프로젝트 구조 변경이나 기능 구현을 시작하지 않는다.

외부 팀에 공유할 때는 저장소 내부 경로, 미해결 라이선스 항목, 보안 통제의 구체 식별자를 별도 배포본에서 제거하고 결정·acceptance만 유지한다.

---

## 참고 자료

- [NCBI E-utilities](https://www.ncbi.nlm.nih.gov/books/NBK25497/)
- [PubMed Help](https://pubmed.ncbi.nlm.nih.gov/help/)
- [NIH iCite API](https://icite.od.nih.gov/api)
- [OpenAlex API](https://developers.openalex.org/)
- [Crossref Cited-by](https://www.crossref.org/documentation/cited-by/)
- [Clarivate Journal Citation Reports](https://clarivate.com/academia-government/scientific-and-academic-research/research-funding-analytics/journal-citation-reports/)
- [AWS S3 Pricing](https://aws.amazon.com/s3/pricing/)
- [AWS S3 presigned URL](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html)
- [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/)
- [대한의학회 학술대회](https://kams.or.kr/bbs/?code=ws)
- `docs/LEGAL.md`
- `docs/GUIDELINE_LICENSE_TIERS.md`
- `docs/ARCHITECTURE.md`
- `docs/PRD.md`
