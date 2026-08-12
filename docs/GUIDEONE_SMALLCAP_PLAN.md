# GuideOne-SmallCap 개발 계획서 (최종판)

> **프로젝트명**: GuideOne-SmallCap  
> **작성일**: 2026-08-12  
> **버전**: 2.0 (완전판)  
> **담당**: Darren (Product Owner)  
> **상태**: 검토 대기 — 구현 착수 전 PO 승인 필요  
> **관계**: GuideOne(INGO Clinical)의 경량·집중형 파생 제품. 동일 모노레포 또는 별도 앱 ID로 분기 가능.

---

## 0. 한 줄 요약

**의대생·전공의·전문의·교수**를 위한 **PDF 중심 임상 레퍼런스 앱**. 병원/역할별 **멀티 프로필**, **학회 일정**, **PubMed**, **점수 계산기(27+)** 를 하나의 Expo 앱에서 제공한다. 인프라는 **Supabase + AWS S3 + Cloudflare Pages**, 인증은 **이메일/비밀번호만**.

---

## 1. 제품 포지셔닝

### 1.1 GuideOne 본편 vs SmallCap

| 구분 | GuideOne (본편) | GuideOne-SmallCap |
|---|---|---|
| 핵심 가치 | 가이드라인 링크 인덱스 + ClinRef + 보험 + Rounds | **개인/공용 PDF 라이브러리** + 학회 일정 + PubMed |
| 콘텐츠 전략 | 메타데이터 + deep link (본문 0 byte) | 사용자·관리자 **PDF 업로드** + 텍스트 추출 검색 |
| 인증 | 이메일 + 카카오 + Apple SSO | **이메일/비밀번호만** |
| 대상 | 학생·인턴·전공의·연구자 (넓은 IA) | **임상 종사자** (PDF·일정·논문 워크플로우) |
| 관리 | 앱 내 + 백엔드 API | **별도 웹 대시보드** + **앱 내 관리자 모드** |

### 1.2 SmallCap이 "Small"인 이유

- 소셜 로그인·카톡 봇·보험 layer·Rounds·ClinRef 4-module 등 **Phase 0 대형 기능 제외**
- 단일 JTBD 클러스터: **"내 PDF + 내 일정 + 내 논문 + 내 계산기"**
- 인프라 단순화: 로컬 SQLite(개발) → Supabase(프로덕션), 파일은 S3

---

## 2. 타겟 사용자

| 페르소나 | 니즈 | SmallCap 핵심 기능 |
|---|---|---|
| 의대생 | 실습·시험용 PDF, 학회 일정 | 개인 라이브러리, 분과별 계산기, 학회 D-day |
| 전공의 (PGY-1~4) | 병원별 프로토콜 PDF, 당직 중 빠른 참조 | 멀티 프로필, 오프라인 즐겨찾기 PDF, 점수 계산기 |
| 전문의·교수 | 논문·가이드라인 추적, 학회 참석 | PubMed + IF/인용, 학회 일정 알림, 관리자 공용 PDF |
| (공통) | 병원/역할 전환 | 홈 상단 + 설정 프로필 스위처 |

**Rule B 준수**: user-facing 기능마다 `content/personas/library.json` 기준 ≥5 페르소나 daily-life impact 검증 (`docs/persona-verification.md`).

---

## 3. 확정 의사결정 로그 (Q13–Q34)

아래는 Kiro 인터뷰 [13]–[34] 및 PO 최종 답변의 **단일 진실 공급원(SoT)**.

| # | 주제 | 결정 | 비고 |
|---|---|---|---|
| 13 | 점수 계산기 확장 | **c** 커뮤니티 제안 → 관리자 승인 | 기존 27개 그대로 사용 가능, **사용자별 선택(즐겨찾기)** |
| 14 | 백업·복구 | **a** Supabase 자동 백업 (7일) | S3 DB 덤프·읽기 복제본은 Phase 2+ |
| 15 | 학회 일정 범위 | **c** 사용자 맞춤 | **국내 전 학회는 DB에 전량 시드**, 국제 주요(ACC/ESC/AHA 등) 포함 |
| 16 | PDF 용량 | **a** 제한 없음 (Phase 1) | 비용 모니터링 후 등급제 검토 |
| 17 | 오프라인 | **c** 즐겨찾기 PDF 자동 다운로드 | 별도 "오프라인 저장" 버튼 없음 |
| 18 | PubMed 표시 | **b** 메타 정보 | IF, 인용 수, 관련 논문 추천 (full-text 링크는 Phase 2) |
| 19 | 피드백 | **a + b** | support 이메일 + 인앱 의견(스크린샷) |
| 20 | 다국어 | **b** KO + EN 동시 | Phase 1부터 i18n 구조 (`mobile/src/i18n/` 패턴 재사용) |
| 21 | 분석 | **b** Mixpanel + Sentry | GA 단독 아님 |
| 22 | 법무 | **a + b** | 기존 GuideOne 문서 수정 + 변호사 검토(PDF 저작권 조항) |
| 23 | PDF 한글 추출 | **b + c** | pdfplumber 1차 + Tesseract 한글 OCR 폴백 |
| 24 | 학회 크롤러 | **a** 수동 실행 | 관리자 대시보드에서 트리거 |
| 25 | 계산기 UI | **b** 분과별 그룹핑 | 심장/신경/응급 등 (`SCORE_REGISTRY` specialty 필드) |
| 26 | 프로필 전환 | **c** 홈 상단 + 설정 | 토스 스타일 드롭다운 + 프로필 탭 편집 |
| 27 | 관리자 | **b + c** | 별도 웹 대시보드 + 앱 내 관리자 모드 |
| 28 | 검색 정렬 | **c** 사용자 선택 | 관련도 / 최신순 / 인기순 |
| 29 | 푸시 (Phase 1) | **b** | 학회 D-7/D-1 + **새 가이드라인(PDF) 업로드** 알림 |
| 30 | 환경 | **b** | 로컬 SQLite + 프로덕션 Supabase (Dev/Staging/Prod 3분리는 Phase 2) |
| 31 | 코드 재사용 | **a + b + c** | UI 컴포넌트 + 계산기 로직 + 아키텍처 패턴 |
| 32 | 시작 우선순위 | **b + c** | **Figma 목업** → **PDF POC** → 본개발 |
| 33 | 계획서 활용 | **a + b + c** | 문서 보관 + Task 분해 + 외주/팀 공유 |
| 34 | 다음 단계 | **b** | **본 문서 검토 후** scaffolding·구현 착수 |

---

## 4. 기능 명세

### 4.1 인증 (F-SC-AUTH)

- **이메일 + 비밀번호** 회원가입·로그인·비밀번호 재설정
- 소셜 로그인 **없음** (카카오/Apple/Google 제외)
- Supabase Auth + RLS (`auth.uid()` 기반 row owner)
- 가입 시: segment(의대생/인턴/전공의/전문의/교수), 면책·Privacy·Terms 동의 (기존 `policies/` 재활용)
- 14세 미만 생년월일 차단 (PIPA)

**GuideOne 재사용**: `mobile/app/auth/` 화면 패턴, `F250` ESLint 룰, `DisclaimerFooter` atom.

### 4.2 멀티 프로필 (F-SC-PROFILE)

**개념**: 한 계정에 **병원 × 역할** 조합 프로필 N개. 예: "서울대병원 · 내과 R2", "개인 연구 · 교수".

| 항목 | 스펙 |
|---|---|
| 프로필 필드 | `display_name`, `hospital_name`, `role` (student/intern/resident/attending/professor), `specialty`, `is_default` |
| 빠른 전환 | **홈 상단** 프로필 칩/드롭다운 (토스 잔액 스타일) |
| 편집 | **설정 > 프로필 관리** — 추가·수정·삭제·기본값 설정 |
| 데이터 스코프 | 북마크·PDF 메모·PubMed 저장·계산기 즐겨찾기·학회 관심 목록 = `profile_id` FK |
| 전환 UX | 전환 시 홈 위젯·일정·즐겨찾기 즉시 리프레시 (<200ms, 로컬 캐시 우선) |

**GuideOne 재사용**: `backend/docs/MULTI_TENANT.md` RLS 패턴, `HospitalScopedMixin` 개념을 `profile_id` 스코프로 단순화.

### 4.3 PDF 관리 (F-SC-PDF) — 핵심

#### 4.3.1 라이브러리 구조

| 유형 | 소유 | 업로드 | 검색 | 오프라인 |
|---|---|---|---|---|
| **공용 (관리자)** | `organization` | 웹 대시보드 / 앱 관리자 모드 | 전 사용자 읽기 | 즐겨찾기 시 자동 DL |
| **개인** | `user_id` + `profile_id` | 앱·웹 | 본인만 | 즐겨찾기 시 자동 DL |

- **용량**: Phase 1 **무제한** (S3 비용·Mixpanel 업로드 지표 모니터링)
- **파일 저장**: AWS S3 (`s3://guideone-smallcap-{env}/pdfs/{user_id}/{uuid}.pdf`)
- **메타데이터**: Supabase `pdfs` 테이블 (제목, 태그, specialty, page_count, extraction_status, s3_key, checksum)
- **본문 검색**: 추출 텍스트는 **pgvector + tsvector** (청크 단위). 가이드라인 **원본 PDF 바이트는 검색 인덱스에만** — 앱 번들에 본문 텍스트 시드 금지 (Rule C 변형: 사용자 업로드물은 사용자 소유, 관리자 공용물은 라이선스 메타 필수)

#### 4.3.2 텍스트 추출 파이프라인

```
PDF 업로드 (S3)
    │
    ├─ 1차: pdfplumber (한글 폰트·ToUnicode 맵)
    │       korean_ratio ≥ 0.70 → index
    │
    └─ 2차 (폴백): Tesseract OCR (kor+eng)
            SPEC_OCR_FALLBACK.md 결정 트리 재사용
            _extraction_method: 'pdfplumber' | 'ocr-tesseract'
```

- **뷰어**: `docs/SPEC_PDF_VIEWER.md` — 인앱 PDF (react-native-pdf), 텍스트 뷰 토글, 섹션 TOC
- **저작권 UX**: 업로드 시 "본인이 권리를 보유하거나 허용된 문서만" 체크박스 + `policies/` PDF 조항

#### 4.3.3 오프라인 (결정 17-c)

- **즐겨찾기(별표) PDF** → 백그라운드 다운로드 → `expo-file-system` 로컬 캐시
- 캐시 키: `profile_id` + `pdf_id` + `content_version`
- 용량 관리: 설정 > 저장공간 에서 프로필별 캐시 목록·삭제 (자동 LRU는 Phase 2)

### 4.4 학회 일정 (F-SC-CONF)

#### 4.4.1 데이터

- **국내**: `docs/research/societies-kr.md` + 기존 학회 카탈로그 **전량 DB 시드** (메타만: 학회명, 약칭, specialty, 홈페이지, 일정 페이지 URL)
- **국제 주요**: ACC, ESC, AHA, ESMO, EULAR 등 (`docs/research/societies-us.md`, `societies-eu.md` 참고) — `region` 필드로 구분
- **이벤트 테이블**: `conference_events` (society_id, title_ko, title_en, start_date, end_date, city, country, registration_url, abstract_deadline, source_url, last_crawled_at)

#### 4.4.2 크롤링 (결정 24-a)

- **수동 실행**: 관리자 웹 대시보드 "지금 크롤링" 버튼
- 크롤러: Python (BeautifulSoup/Playwright) — 학회별 adapter 패턴
- 결과: diff 리포트 (신규/변경/삭제) → 관리자 승인 후 반영
- 자동 일일 크롤링은 Phase 2 (비용·파서 유지보수 후)

#### 4.4.3 사용자 맞춤 (결정 15-c)

- 온보딩·설정에서 **관심 학회** 다중 선택 (국내 전체 목록 + 국제 필터)
- 홈 위젯: 다가오는 일정 (D-30 이내), 프로필 specialty 기본 추천
- 캘린더 뷰 + 리스트 뷰
- **알림** (결정 29-b): D-7, D-1 푸시 (expo-notifications + Supabase Edge Function 스케줄)

### 4.5 PubMed (F-SC-PUBMED)

| 기능 | Phase 1 | Phase 2 |
|---|---|---|
| 키워드 검색 (E-utilities) | ✅ | |
| 제목·저자·초록 | ✅ | |
| Impact Factor | ✅ (외부 저널 DB 캐시) | |
| 인용 수 (Semantic Scholar 또는 OpenAlex API) | ✅ | |
| 관련 논문 추천 | ✅ (co-citation / keyword) | |
| 저장 + 프로필별 메모 | ✅ | |
| Full-text / DOI 링크 | | ✅ |
| 가이드라인 PDF와 상호 링크 | | ✅ |

- **정렬** (결정 28-c): 관련도 / 발행일 / 인기(인용 수) — 사용자 토글
- **SaMD 회피**: "참고 문헌" 표현만, 진단·치료 권고 문구 금지 (F250)

### 4.6 점수 계산기 (F-SC-CALC)

#### 4.6.1 기존 27개 (GuideOne `SCORE_REGISTRY`)

심혈관(10) · 호흡·중환자(7) · 신경(1) · 간(4) · 외상(5) · 임신(3) = **27종**.

재사용 경로:
- `mobile/src/features/score/*` — 순수 계산 로직 + `ScoreDef` 타입
- `mobile/app/scores/` — 화면 라우팅
- `F250` ban-word 테스트, `DisclaimerFooter`, 점수만 출력 (권고 X)

#### 4.6.2 UI (결정 25-b)

- **분과별 그룹**: 심혈관 / 호흡·중환자 / 신경 / 간 / 외상 / 임신
- **사용자별 선택**: 그룹 내 즐겨찾기 → 홈 퀵 타일·검색 상단 노출
- 계산 이력: 프로필별 `score_history` (기존 `stores/scoreHistory` 패턴)

#### 4.6.3 확장 (결정 13-c)

```
사용자 "계산기 요청" (인앱 폼)
    → admin_queue (pending)
    → 관리자 웹에서 검토·공식 등록 (JSON Schema 또는 Admin UI)
    → 승인 시 SCORE_REGISTRY 동적 로드 (Supabase `calculator_defs` + 앱 번들 fallback)
```

- Phase 1: 요청 큐 + 관리자 수동 JSON 등록
- Phase 2: 웹 UI 공식 빌더 (변수·가중치·구간 매핑)

### 4.7 검색 (통합)

- 스코프: PDF 추출 텍스트 · PubMed 저장본 · 계산기 이름 · 학회 이벤트
- **정렬** (28-c): 관련도 / 최신순 / 인기순
- GuideOne `useUnifiedSearch` 패턴 참고, SmallCap 전용 인덱스로 단순화

### 4.8 알림 (F-SC-PUSH)

| 트리거 | 시점 | 채널 |
|---|---|---|
| 관심 학회 일정 | D-7, D-1 | Push + 인앱 배지 |
| 관리자 새 공용 PDF | 업로드 직후 | Push (관심 specialty 매칭 시) |
| 계산기 요청 처리 | 승인/거절 | 인앱만 |

### 4.9 피드백 (F-SC-FEEDBACK)

- **이메일**: `support@` (기존 운영 주소)
- **인앱**: 설정 > 의견 보내기 — 텍스트 + **스크린샷 첨부** (expo-screen-capture) + 자동 앱 버전·기기·profile_id (PII 제외)

### 4.10 관리자 (F-SC-ADMIN)

#### 4.10.1 웹 대시보드 (결정 27-b)

- 호스팅: **Cloudflare Pages** (React/Vite 또는 Next.js static)
- 기능: 공용 PDF 업로드·메타 편집, 학회 크롤러 실행, 사용자 목록(읽기), 계산기 요청 큐, Mixpanel 임베드, 크롤 diff 승인

#### 4.10.2 앱 내 관리자 모드 (결정 27-c)

- Supabase `user_roles.role = 'admin'` 일 때 설정에 "관리" 섹션 노출
- 모바일에서 긴급 PDF 업로드·일정 수동 추가 (웹과 동일 API)

---

## 5. 기술 아키텍처

### 5.1 스택 요약

| 레이어 | 선택 | 비고 |
|---|---|---|
| **클라이언트** | Expo SDK 52+ · React Native · TypeScript strict · expo-router | iOS / Android / Web 동시 |
| **UI** | NativeWind · 기존 design tokens (`brand-*`, `accent-*`, `fg-*`) | Rule: 직접 utility hex 금지 |
| **로컬 DB** | expo-sqlite + Drizzle | **개발 환경** + 오프라인 캐시 |
| **프로덕션 DB** | Supabase Postgres 16 (Seoul) + pgvector | Auth + RLS + Realtime |
| **파일** | AWS S3 | PDF 원본·썸네일 |
| **CDN** | Cloudflare (Pages + R2 optional) | 웹 대시보드·정적 자산 |
| **백엔드 API** | FastAPI (기존 `backend/`) 또는 Supabase Edge Functions | PDF 추출·크롤·PubMed 프록시 |
| **PDF 추출** | pdfplumber + Tesseract (kor) | `scripts/ocr-fallback.py` POC 기반 |
| **푸시** | expo-notifications + FCM/APNs | |
| **분석** | Mixpanel (행동) + Sentry (오류) | |
| **i18n** | 기존 `mobile/src/i18n/` 구조 | KO + EN 동시 |

### 5.2 환경 전략 (결정 30-b)

```
개발 (local)     →  SQLite (Drizzle) + 로컬 S3 mock (MinIO optional)
프로덕션         →  Supabase + S3 prod bucket
```

- Staging Supabase 프로젝트는 **첫 베타 전** 분리 (Phase 1 후반)
- Secret: Doppler / 1Password (`.env` commit 금지)

### 5.3 시스템 다이어그램

```mermaid
flowchart TB
  subgraph clients [Clients]
    App[Expo App iOS/Android/Web]
    AdminWeb[Admin Dashboard CF Pages]
  end

  subgraph api [API Layer]
    FastAPI[FastAPI / Edge Functions]
  end

  subgraph data [Data]
    Supa[(Supabase Postgres + Auth)]
    S3[(AWS S3 PDFs)]
  end

  subgraph external [External]
    PubMed[PubMed E-utilities]
    IFDB[Journal IF Cache]
    Societies[Society Websites Crawler]
  end

  App --> FastAPI
  AdminWeb --> FastAPI
  FastAPI --> Supa
  FastAPI --> S3
  FastAPI --> PubMed
  FastAPI --> IFDB
  FastAPI --> Societies
  App -.->|offline cache| SQLite[(Local SQLite)]
```

### 5.4 핵심 데이터 모델 (초안)

```sql
-- 프로필
profiles (id, user_id, display_name, hospital_name, role, specialty, is_default)

-- PDF
pdfs (id, owner_type ['user'|'org'], owner_id, profile_id nullable,
      title, tags[], specialty, s3_key, page_count,
      extraction_status, extraction_method, created_at)
pdf_chunks (id, pdf_id, page_no, chunk_text, embedding vector(1536))

-- 학회
societies (id, code, name_ko, name_en, region, specialty, schedule_url)
conference_events (id, society_id, title_ko, title_en, start_date, end_date, ...)
user_society_subscriptions (user_id, profile_id, society_id)

-- PubMed
saved_articles (id, user_id, profile_id, pmid, notes, tags[], saved_at)

-- 계산기
calculator_requests (id, user_id, title, description, status)
calculator_defs (id, code, json_schema, approved_at)  -- Phase 2 dynamic

-- 즐겨찾기·오프라인
favorites (user_id, profile_id, entity_type, entity_id)
```

RLS: 모든 테이블 `auth.uid()` + `profile_id` 소유권 검증.

### 5.5 백업 (결정 14-a)

- Supabase Pro 자동 일일 백업 (7일 보관)
- S3 버전 관리 (Phase 1 optional)
- 재해 복구 RUNBOOK: `docs/DEPLOY_DATABASE.md` SmallCap 섹션 추가 예정

---

## 6. GuideOne 코드 재사용 전략 (결정 31)

### 6.1 직접 복사·이식 (a + b)

| 자산 | 경로 | SmallCap 용도 |
|---|---|---|
| 점수 계산기 | `mobile/src/features/score/` | 27개 전량 |
| UI atoms/molecules | `mobile/src/ui/` | Button, Card, Eyebrow, DisclaimerFooter, PillTabBar |
| i18n | `mobile/src/i18n/` | KO/EN 키 구조 |
| F250 ESLint | `mobile/eslint-rules/` | SaMD 액션 동사 차단 |
| 디자인 토큰 | `tailwind.config.ts` | 색·타이포 |
| OCR 스크립트 | `scripts/ocr-fallback.py` | PDF POC |

### 6.2 패턴만 참고 (c)

| 패턴 | 참고 파일 | SmallCap 적용 |
|---|---|---|
| Zustand + persist | `mobile/src/stores/` | profile, favorites, offline |
| TanStack Query | `mobile/src/lib/queries/` | PDF list, PubMed |
| expo-router 탭 | `mobile/app/(tabs)/` | 홈·PDF·일정·계산기·설정 (5탭) |
| RLS multi-tenant | `backend/docs/MULTI_TENANT.md` | profile_id 스코프 |
| 3-level fallback | guidelines cache | PDF 메타: network → sqlite → bundled seed |

### 6.3 의도적 제외 (SmallCap에 넣지 않음)

- 카카오/Apple SSO, 카톡 봇, 보험 EDI, Rounds mode, ClinRef tutor/MCQ, EMR-Vision, 커뮤니티 게시판

---

## 7. 법무·컴플라이언스 (결정 22)

### 7.1 문서

| 문서 | 조치 |
|---|---|
| `policies/privacy-policy-ko.md` | PDF 업로드·S3 보관·프로필 데이터 조항 추가 |
| `policies/terms-of-service-ko.md` | 사용자 업로드물 책임·저작권 침해 신고 |
| `policies/medical-disclaimer-ko.md` | SmallCap 브랜드명 반영 |
| `docs/LEGAL.md` §5 체크리스트 | 매 PR 적용 |

### 7.2 PDF 저작권

- 업로드 전 **권리 확인** 체크박스 (UI 강제)
- 관리자 공용 PDF: `license_type`, `source_url`, `attribution` 메타 필수
- DMCA/침해 신고 이메일 워크플로
- **변호사 검토**: PDF 조항 + 개인정보(S3·해외 리전) — 출시 전 sign-off

### 7.3 SaMD·F250

- 계산기 = 점수·분류 **정보 제공**만 ("권고/처방/시행" 금지)
- PubMed = 참고 문헌, 진단 보조 아님
- 모든 임상 화면 `DisclaimerFooter` (F120)

---

## 8. 다국어 (결정 20-b)

- Phase 1부터 `t('key')` — **한국어 기본 + 영어 fallback**
- 영문 우선 영역: PubMed UI, 국제 학회명, 설정
- 번역 파일: `mobile/src/i18n/locales/ko.json`, `en.json`
- GuideOne 228+ 키 중 SmallCap 스코프만 선별 이식

---

## 9. 분석·모니터링 (결정 21-b)

| 도구 | 이벤트 예시 |
|---|---|
| **Mixpanel** | `profile_switched`, `pdf_uploaded`, `pdf_favorited`, `calc_completed`, `conference_subscribed`, `pubmed_saved` |
| **Sentry** | 추출 실패, S3 업로드 오류, 크롤러 예외, 앱 크래시 |

- PHI/PII 이벤트 프로퍼티 **금지** (profile_id 해시만)

---

## 10. IA · 화면 구조 (Figma 전제)

### 10.1 탭 (5)

1. **홈** — 프로필 스위처, 다가오는 학회, 즐겨찾기 PDF·계산기 퀵타일
2. **PDF** — 공용 / 내 라이브러리, 검색, 업로드 FAB
3. **일정** — 관심 학회 캘린더·리스트
4. **계산기** — 분과별 그룹 + 즐겨찾기
5. **설정** — 프로필 관리, PubMed 저장함, 알림, 언어, 피드백, (관리자)

### 10.2 Figma 산출물 (결정 32-b, 착수 전)

- [ ] 홈 + 프로필 스위처
- [ ] PDF 뷰어 (텍스트/PDF 토글)
- [ ] 학회 일정 캘린더
- [ ] 계산기 분과 리스트
- [ ] PubMed 검색·상세
- [ ] 관리자 웹 와이어프레임

---

## 11. 사전 POC (결정 32-c, 구현 전 필수)

### 11.1 PDF 기술 POC 체크리스트

| # | 검증 항목 | 합격 기준 |
|---|---|---|
| 1 | pdfplumber 한글 PDF 10종 | korean_ratio ≥ 0.85 |
| 2 | Tesseract 폴백 (스캔 PDF 5종) | pypdf 대비 korean_ratio +0.05 이상 |
| 3 | S3 업로드 → 추출 → pgvector 검색 E2E | p95 < 3s (10MB PDF) |
| 4 | Expo 인앱 PDF 뷰어 (iOS/Android/Web) | 50페이지 스크롤 60fps |
| 5 | 즐겨찾기 오프라인 DL | 비행기 모드에서 열람 가능 |

**참고**: `docs/SPEC_OCR_FALLBACK.md`, `docs/SPEC_PDF_VIEWER.md`

### 11.2 POC 실패 시 플랜 B

- 추출 품질 미달 → 검색은 메타(제목·태그)만, 본문은 PDF 뷰어 전용
- Web PDF 뷰어 이슈 → Web은 다운로드 링크만, native 우선 출시

---

## 12. 로드맵

### Phase 0 — 설계·검증 (현재)

| 산출물 | 상태 |
|---|---|
| 본 계획서 | ✅ |
| Figma 목업 | ⏳ PO 검토 후 |
| PDF POC | ⏳ |
| `features-smallcap.json` | ⏳ 본 문서 승인 후 |

### Phase 1 — MVP (M1–M3)

- Auth (이메일)
- 멀티 프로필 (홈 + 설정)
- PDF 개인·공용 업로드/뷰어/검색
- 학회 DB 시드 + 관심 선택 + 수동 크롤
- 계산기 27개 + 분과 그룹 + 즐겨찾기
- PubMed 검색·저장·메모 (IF/인용)
- 푸시 (학회 + 새 PDF)
- KO/EN i18n
- Mixpanel + Sentry
- 관리자 웹 v0 + 앱 관리자 모드

### Phase 2 — 확장

- 계산기 동적 등록 UI
- PubMed full-text 링크
- 학회 일일 자동 크롤
- Staging 환경 분리
- PDF 용량 등급제 (비용 기반)
- S3 수동 DB 덤프 (14-b 옵션)

### Phase 3 — (보류)

- 커뮤니티 게시판 피드백 (19-c 미채택)
- EMR 연동, 보험 layer

---

## 13. 리스크·완화

| 리스크 | 영향 | 완화 |
|---|---|---|
| PDF 저작권 분쟁 | 법적 | 업로드 동의 + 신고 워크플로 + 변호사 검토 |
| S3 무제한 비용 | 재무 | Mixpanel 업로드 알림, Phase 2 등급제 |
| 학회 사이트 구조 변경 | 데이터 | adapter 패턴, 수동 크롤, diff 승인 |
| 한글 OCR 품질 | UX | pdfplumber 1차 + OCR 폴백 + 품질 배지 |
| SaMD 오분류 | 규제 | F250 ESLint + 변호사 + 스토어 메타데이터 |
| GuideOne 코드 결합 | 유지보수 | `packages/score-core` 추출 검토 (Phase 1 후반) |

---

## 14. 성공 지표 (Phase 1 베타)

| 지표 | 목표 |
|---|---|
| WAU (베타 50명) | ≥40 |
| 프로필당 PDF 업로드 | ≥3 |
| 계산기 WAU 사용률 | ≥60% |
| 학회 알림 opt-in | ≥50% |
| PDF 추출 성공률 | ≥90% |
| 앱 크래시-free 세션 | ≥99.5% (Sentry) |

---

## 15. Task Breakdown (실행용 요약)

> 결정 33-b: 본 문서 승인 후 `features-smallcap.json` 및 이슈 트래커로 분해.

### Track A — 인프라
- Supabase 프로젝트 + 스키마 migration
- S3 bucket + IAM + presigned upload API
- Cloudflare Pages 관리자 스캐폴드

### Track B — 모바일 코어
- 5탭 shell + 프로필 스위처
- PDF 라이브러리·뷰어·오프라인
- 계산기 이식 (27개)

### Track C — 백엔드·데이터
- PDF 추출 워커 (pdfplumber + Tesseract)
- 학회 시드 + 크롤러 adapter v0
- PubMed·IF 프록시 API

### Track D — 횡단
- i18n KO/EN
- Mixpanel + Sentry
- 법무 문서 개정
- Figma → 구현 QA

---

## 16. 승인·다음 단계

| 단계 | 담당 | 산출물 |
|---|---|---|
| 1. PO 검토 | Darren | 본 문서 comment / approve |
| 2. Figma | Design | 목업 링크 |
| 3. PDF POC | Backend | POC 리포트 (`docs/SMALLCAP_PDF_POC.md`) |
| 4. features.json | PM | `features-smallcap.json` |
| 5. Scaffolding | Eng | repo 브랜치 `feat/smallcap-init` |

**현재 권고 (결정 34-b)**: 구현 착수 전 **§10 Figma + §11 POC** 완료 및 PO 서명.

---

## 부록 A — 참조 문서

| 문서 | 용도 |
|---|---|
| `docs/PRD.md` | GuideOne 본편 PRD |
| `docs/ARCHITECTURE.md` | 스택·패턴 |
| `docs/LEGAL.md` | 저작권·SaMD 가드 |
| `docs/SPEC_PDF_VIEWER.md` | PDF 뷰어 UX |
| `docs/SPEC_OCR_FALLBACK.md` | OCR 파이프라인 |
| `docs/research/societies-*.md` | 학회 시드 소스 |
| `backend/docs/MULTI_TENANT.md` | RLS 패턴 |
| `mobile/src/features/score/registry.ts` | 27 계산기 SoT |
| `policies/*.md` | 법무 문서 원본 |

## 부록 B — 브랜딩

- 앱 표시명: **GuideOne SmallCap** (스토어 등록명 확정 전)
- Bundle ID 후보: `com.ingolab.guideone.smallcap`
- 관리자 URL 후보: `admin.guideone.app` (Cloudflare Pages)

---

*문서 끝 — v2.0 완전판. 변경 시 `docs/CHANGELOG.md`에 기록.*
