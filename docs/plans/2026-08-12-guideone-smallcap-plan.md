# GuideOne-SmallCap — 개발 계획서 (최종판)

> **프로젝트명**: GuideOne-SmallCap  
> **버전**: 2.0 (완전판)  
> **작성일**: 2026-08-12  
> **담당**: Darren (Product Owner)  
> **상태**: 계획서 확정 대기 (검토 후 다음 단계)  
> **관련**: [`docs/LEGAL.md`](../LEGAL.md) · [`docs/ARCHITECTURE.md`](../ARCHITECTURE.md) · [`docs/MASTER_PLAN.md`](../MASTER_PLAN.md) · 기존 GuideOne 코드베이스

---

## 0. 한 줄 정의

**한국 의료 종사자**를 위한 Expo(iOS/Android/Web) 앱.  
**멀티 프로필**(병원·역할) + **공용/개인 PDF 라이브러리**(무제한) + **학회 일정**(국내 전체·국제 주요, 사용자 맞춤) + **PubMed**(IF·인용·저장·메모) + **점수 계산기**(기존 재사용 + 커뮤니티 요청 확장)를 제공한다.  
인프라: **Supabase + AWS S3 + Cloudflare Pages**. 개발은 **로컬 SQLite**, 프로덕션은 **Supabase**.

> GuideOne-SmallCap은 기존 GuideOne(= INGO Clinical)의 **축소·재구성 제품선**이다.  
> 계산기 로직·UI·아키텍처 패턴을 재사용하되, PDF 라이브러리·학회 캘린더·멀티 프로필이 **1차 차별점**이다.

---

## 1. 제품 목표 & 비목표

### 1.1 목표 (Phase 1)

| # | 목표 | 성공 신호 |
|---|---|---|
| G1 | 병원/역할별 프로필을 홈·설정에서 즉시 전환 | 프로필 전환 ≤ 2탭 |
| G2 | 관리자 공용 PDF + 개인 라이브러리 업로드·검색·오프라인 | 즐겨찾기 PDF 오프라인 열람 |
| G3 | 국내 학회 전체 DB + 국제 주요 학회, 관심 학회만 구독 | 관심 학회 일정·D-7/D-1 알림 |
| G4 | PubMed 검색 + Impact Factor/인용 + 저장·메모 | 논문 저장·메모 동기화 |
| G5 | 기존 계산기 전부 사용 + 분과 그룹 + 사용자 요청 확장 | 분과별 선택 UI + 요청 큐 |
| G6 | 이메일/비밀번호 인증만 (소셜 X) | Supabase Auth email |
| G7 | KO+EN i18n 구조 Phase 1부터 | `t(lang,key)` 커버리지 게이트 |

### 1.2 비목표 (Phase 1 제외)

- 소셜 로그인 (카카오/Apple/Google)
- 실시간 학회 사이트 변경 감지 크롤링
- Full-text PubMed PDF 자체 호스팅
- 커뮤니티 공개 투표 게시판
- Dev/Staging/Prod Supabase 3프로젝트 분리 (로컬+프로덕션만)
- 진단·처방·권고형 SaMD 기능 (기존 Rule C 유지)
- 가이드라인 **학회 본문**을 제품 DB에 저장 (LEGAL §1.1)

---

## 2. 타겟 사용자

| 세그먼트 | 예시 | SmallCap에서의 핵심 가치 |
|---|---|---|
| 의대생 (본과 3–4) | 시험·실습 | 계산기·PDF 개인 라이브러리·PubMed |
| 인턴 / 전공의 | ER·병동 당직 | 멀티 프로필(병원 로테이션)·학회 D-day·즐겨찾기 PDF 오프라인 |
| 전문의 / 교수 | 외래·연구 | 공용 가이드라인 PDF·PubMed IF·관리자 업로드 |
| 관리자 (의국·병원) | 콘텐츠 큐레이션 | 웹 대시보드 + 앱 내 관리자 모드 |

페르소나 검증(Rule B): 신규 user-facing feature마다 **≥5 페르소나** daily-life impact (`content/personas/library.json`).

---

## 3. 확정 결정 매트릭스 (Kiro Q&A)

### 3.1 요구사항 라운드 (13–22)

| # | 주제 | 선택 | 해석 |
|---|---|---|---|
| 13 | 계산기 확장 | **c** (+ 기존 유지·사용자별 선택) | 기존 계산기 전부 사용 가능 + 사용자별 선택 + 커뮤니티 요청 → 관리자 승인 후 추가 |
| 14 | 백업 | **a** | Supabase 자동 백업만 (추가 S3 DB 덤프 / 읽기 복제본 없음) |
| 15 | 학회 크롤 범위 | **c** (데이터는 국내 전부+국제 주요) | DB에는 국내 전체 + 국제 주요 적재. 크롤/구독은 **사용자가 고른 학회**만 |
| 16 | PDF 용량 | **a** | Phase 1: 제한 없음 (비용 모니터링 후 차등 제한 재검토) |
| 17 | 오프라인 | **c** | 즐겨찾기(별표) PDF **자동** 다운로드 |
| 18 | PubMed 표시 | **b** | 제목·저자·초록 + **Impact Factor·인용 수·관련 논문** (full-text 자체 호스팅 X) |
| 19 | 피드백 | **a + b** | support@ 이메일 + 인앱 「의견 보내기」(+ 스크린샷) |
| 20 | 다국어 | **b** | Phase 1부터 KO+EN i18n 구조 |
| 21 | 분석 | **b** | Mixpanel(행동) + Sentry(오류) |
| 22 | 법무 | **a + b** | 기존 GuideOne privacy/terms **수정** + **변호사 검토** (PDF 저작권 조항 추가) |

### 3.2 구현 세부 (23–30)

| # | 주제 | 선택 | 해석 |
|---|---|---|---|
| 23 | PDF 추출 | **b + c** | pdfplumber(+한글) + Tesseract OCR(한글 팩) — 텍스트 PDF·이미지 PDF 모두 |
| 24 | 크롤러 주기 | **a** | **수동** 실행 (관리자가 필요할 때) |
| 25 | 계산기 선택 UI | **b** | 분과(심장/신경/응급 등) **그룹핑** 후 선택 |
| 26 | 멀티 프로필 UI | **c** | 홈 상단 드롭다운 + 설정/프로필 탭 편집 |
| 27 | 관리자 | **b + c** | 별도 **웹 대시보드** + **앱 내 관리자 모드** |
| 28 | 검색 정렬 | **c** | 사용자가 관련도/최신/인기 선택 |
| 29 | 푸시 (Phase 1) | **b** | 학회 일정(D-7, D-1) + 새 가이드라인/공용 PDF 업로드 |
| 30 | 환경 | **b** | 로컬 SQLite + 프로덕션 Supabase |

### 3.3 실행 전략 (31–34)

| # | 주제 | 선택 | 해석 |
|---|---|---|---|
| 31 | 코드 재사용 | **a + b + c** | UI 컴포넌트 + 계산기 로직 + 아키텍처/폴더 패턴 모두 |
| 32 | 시작 우선순위 | **b + c** | **Figma 목업** + **PDF 기술 POC** 후 본개발 |
| 33 | 계획서 활용 | **a + b + c** | MD 보관 + Task 분해 실행 + 외주/팀 공유 스펙 |
| 34 | 지금 다음 단계 | **b** | **계획서만 먼저** → 검토 후 scaffolding/POC |

---

## 4. 기능 명세 (모듈별)

### 4.1 멀티 프로필 (병원별 / 역할별)

**범위**
- 한 계정이 **N개 프로필** 보유 (예: A병원 내과 R2 / B병원 응급실 당직 / 연구 프로필).
- 프로필 필드(초안): `displayName`, `hospital`, `role` (학생|인턴|전공의|전문의|교수|관리자), `specialty`, `department`, `preferredCalcs[]`, `subscribedSocieties[]`, `locale`.

**UX**
- 홈 상단: 토스 스타일 프로필 전환 칩/드롭다운 (26=c).
- 설정 > 프로필 관리: 생성·편집·삭제·기본 프로필 지정.
- 전환 시 홈 위젯·계산기 핀·학회 구독·PDF 최근 목록이 프로필 컨텍스트로 바뀜.

**데이터**
- Supabase: `profiles` (user_id FK) + RLS (`auth.uid() = user_id`).
- 로컬: SQLite 미러 + Zustand persist (오프라인 전환용).

**기존 재사용**
- `mobile/src/stores/auth.ts`의 `segment`/`specialty`/`department` 개념을 **프로필 단위로 승격**.
- `specialtyModes.ts` / `HomeWidgetRenderer` 패턴 유지.

---

### 4.2 PDF 관리 (공용 + 개인)

**범위**
- **공용 라이브러리**: 관리자 업로드 (가이드라인 PDF·교육 자료). 메타데이터 + S3 오브젝트.
- **개인 라이브러리**: 사용자 업로드. Phase 1 **용량 제한 없음**(16=a). 비용 대시보드로 감시.
- 검색: 제목·태그·추출 텍스트(인덱스). 정렬: 관련도/최신/인기 사용자 선택(28=c).
- 오프라인: **즐겨찾기 자동 다운로드**(17=c). 캐시 위치 = 디바이스 로컬 스토리지.
- 추출: 백엔드 워커 — **pdfplumber** → 실패/스캔본이면 **Tesseract(kor+eng)**(23=b+c).

**법적 가드 (필수)**
- 학회 가이드라인 **본문을 제품이 무단 재배포**하지 않도록 [`LEGAL.md`](../LEGAL.md) §1·[`PDF_LICENSE_GATE.md`](../PDF_LICENSE_GATE.md) 준수.
- 공용 업로드는 **라이선스 티어 필드 필수** (`LicenseType`). `UNKNOWN`/`PROPRIETARY` → 앱 내 전문 표시 정책은 기존 게이트와 동일하게 설계 리뷰.
- 개인 업로드 = 사용자 책임 조항을 privacy/terms에 명시 (22=a+b, 변호사 검토).
- PHI: PDF 내 환자 식별정보 업로드 금지 UX + 서버 측 휴리스틱 경고.

**인프라**
- 파일: **AWS S3** (ap-northeast-2 권장) + pre-signed URL.
- 메타/검색 인덱스: Supabase Postgres (+ 필요 시 `tsvector` / pgvector).
- 추출 워커: FastAPI job 또는 별도 worker (Cloud Run / ECS).

**기존 재사용**
- `PdfViewer.tsx`, `PdfSectionNav.tsx`, license gate 문서·패턴.
- handoff PDF wizard는 **개인 템플릿** 참고용 (학회 본문 저장 경로로 쓰지 않음).

---

### 4.3 학회 일정

**데이터**
- **국내 학회 전체** + **국제 주요**(ACC, ESC, AHA 등)를 DB에 보유(15).
- 필드 초안: `society_id`, `name_ko/en`, `region` (KR|INTL), `event_title`, `start_at`, `end_at`, `location`, `url`, `tags[]`, `source`, `last_crawled_at`.

**동작**
- 사용자는 관심 학회만 구독 → 홈/캘린더에 맞춤 노출(15=c).
- 크롤링: **관리자 수동 실행**(24=a). 자동 일일/실시간 없음.
- 알림: D-7, D-1 푸시 + 인앱 배지(29=b).

**기존 재사용**
- `dday` 기능·카테고리 `학회`를 SmallCap 캘린더의 **개인 오버레이**로 통합 가능.
- `content/societies-canonical.json`을 시드 후보로 사용.

---

### 4.4 PubMed

**범위 (18=b)**
- 검색 (기존 E-utilities 클라이언트 확장).
- 결과: 제목·저자·초록 + **Impact Factor** + **인용 수** + 관련 논문 추천.
- 저장 목록 + 메모 (프로필 스코프 또는 계정 스코프 — 구현 시 기본 = 프로필).
- Full-text PDF 자체 호스팅 **비목표**. DOI/외부 링크만.

**기존 재사용**
- `mobile/src/lib/pubmed.ts`, `pubmedDetail.ts`, `PubMedQueryBuilder`, `research.tsx`, `paper/[pmid].tsx`.

**신규**
- IF/인용 메타 소스 어댑터 (캐시 테이블; 외부 API 약관 준수).
- `saved_papers` / `paper_notes` 테이블 + RLS.

---

### 4.5 점수 계산기

**범위 (13=c, 25=b)**
- 기존 GuideOne 계산기 **전부 사용 가능** (마케팅 카피의 「27종」이 아니라 **현 레지스트리 기준**: formula ~71 + interactive scores ~30 — SmallCap 초기 노출 세트는 제품 리뷰로 확정).
- 사용자별 **분과 그룹 선택/핀**.
- **커뮤니티 요청**: 인앱/이메일로 계산기 요청 → 관리자 승인 → 레지스트리 추가 (웹 UI 공식 빌더는 Phase 2 후보; Phase 1은 코드/시드 배포).

**SaMD / F250**
- 점수·분류 결과만. 「처방/투여/권고/시행」 금지.
- 모든 임상 화면 `DisclaimerFooter`.
- 골든 계산기 회귀 테스트 (`calc-golden` 방향, MASTER_HARDENING_PLAN E6b).

**기존 재사용 (31)**
- `features/calc/registry.ts`, `features/score/registry.ts`, calc/score 화면, RecentCalcTiles, design tokens.

---

### 4.6 인증

- **이메일 + 비밀번호만** (소셜 로그인 없음).
- Supabase Auth.
- 비밀번호 재설정 플로우 유지/강화 (`reset-password`).
- 세션: SecureStore (native) / 안전한 웹 스토리지 패턴.

---

### 4.7 관리자

**웹 대시보드 (27=b)**
- 공용 PDF 업로드·라이선스 태깅·통계.
- 사용자/역할(관리자 부여).
- 학회 크롤 수동 트리거·결과 검수.
- 계산기 요청 큐 승인.
- 기존 `admin/` Streamlit을 **대체 또는 승격** (프로덕션 웹 앱으로 재설계 권장).

**앱 내 관리자 모드 (27=c)**
- `role=admin` 시 관리 메뉴 노출 (업로드 바로가기, 요청 큐, 크롤 상태).

---

### 4.8 알림

- 학회 D-7 / D-1.
- 관리자 공용 PDF(새 가이드라인) 업로드.
- Expo Push + (웹) 가능 범위 내 폴백.
- 알림 설정은 프로필 단위 on/off.

---

### 4.9 피드백 · 분석 · i18n · 법무

| 영역 | Phase 1 |
|---|---|
| 피드백 | support@ 이메일 + 인앱 「의견 보내기」+ 스크린샷 첨부 (19) |
| 분석 | Mixpanel + Sentry (21). PHI/식별자 스크러빙 |
| i18n | KO+EN 동시, 기존 `strings.ts` 패턴 확장 (20) |
| 법무 | 기존 `policies/*` 수정 + PDF 저작권·업로드 책임 조항 + 변호사 검토 (22) |

---

## 5. 기술 아키텍처

### 5.1 스택

| 영역 | 선택 |
|---|---|
| 클라이언트 | Expo (iOS / Android / Web 동시) · TypeScript strict · NativeWind · expo-router · Zustand · TanStack Query |
| 로컬 DB | SQLite (개발·오프라인 미러) |
| 프로덕션 DB | Supabase Postgres (+ Auth, RLS) |
| 오브젝트 스토리지 | AWS S3 (PDF) |
| 웹 배포 | Cloudflare Pages |
| API / 워커 | FastAPI (기존 GuideOne backend 패턴) — PDF 추출·크롤 트리거·푸시 오케스트레이션 |
| PDF 추출 | pdfplumber + Tesseract (`kor+eng`) |
| 관측 | Mixpanel + Sentry |

### 5.2 논리 다이어그램

```
┌──────────────────────────────────────────────┐
│  Expo App (iOS / Android / Web)              │
│  · Multi-profile switcher (home + settings)  │
│  · PDF lib (shared + personal)               │
│  · Society calendar · PubMed · Calculators   │
│  · SQLite offline (favorites auto-cache)     │
└─────────────────────┬────────────────────────┘
                      │ HTTPS
        ┌─────────────┼─────────────┐
        ▼             ▼             ▼
┌─────────────┐ ┌───────────┐ ┌──────────────┐
│ Cloudflare  │ │ FastAPI   │ │ Supabase     │
│ Pages (web) │ │ API/Worker│ │ Auth+Postgres│
└─────────────┘ └─────┬─────┘ └──────┬───────┘
                      │              │
                      ▼              ▼
               ┌────────────┐  RLS policies
               │ AWS S3 PDF │
               └────────────┘
```

### 5.3 환경 전략 (30=b)

| 환경 | DB | Storage | 비고 |
|---|---|---|---|
| Local | SQLite | 로컬/minio 또는 S3 dev bucket | `EXPO_PUBLIC_*` 로 토글 |
| Production | Supabase | S3 | 자동 백업만 (14=a) |

Staging 전용 Supabase는 Phase 1 비목표. 필요 시 Phase 2.

### 5.4 백업 (14=a)

- Supabase 기본 자동 백업에 의존.
- S3 버전닝/라이프사이클은 PDF 오브젝트에 적용 (DB 덤프 수동 파이프라인은 Phase 1 제외).

---

## 6. 기존 GuideOne 재사용 맵 (31=a+b+c)

| 자산 | 경로 (대표) | SmallCap 활용 |
|---|---|---|
| Formula calc registry | `mobile/src/features/calc/**` | 그대로 이식·분과 핀 |
| Score registry | `mobile/src/features/score/**` | 그대로 이식 |
| Design tokens / atoms | `mobile/src/ui/**`, theme | UI 재사용 |
| PubMed client | `mobile/src/lib/pubmed*.ts` | IF/인용·저장으로 확장 |
| PDF viewer | `PdfViewer.tsx` 등 | 라이브러리 뷰어 |
| Auth (email) | `stores/auth.ts`, `lib/supabase.ts` | 소셜 경로 제거/비활성 |
| Specialty modes | `specialtyModes.ts` | 프로필·분과 기본값 |
| D-day | `features/dday/**` | 학회 일정과 병치 |
| i18n | `i18n/strings.ts` | KO+EN 확장 |
| Admin stub | `admin/` | 웹 대시보드로 재설계 |
| Legal policies | `policies/*`, `docs/LEGAL.md` | 수정 + 변호사 검토 |
| 아키텍처 패턴 | expo-router · Zustand · TanStack · FastAPI | 폴더/네이밍 유지 |

---

## 7. 데이터 모델 초안 (핵심 테이블)

```text
users                 — Supabase Auth
profiles              — id, user_id, hospital, role, specialty, ...
profile_calc_prefs    — profile_id, calc_code, pinned
societies             — id, name_ko/en, region, crawl_config
society_events        — id, society_id, title, start_at, end_at, url, ...
society_subscriptions — profile_id, society_id
pdf_assets            — id, scope(shared|personal), owner_id, s3_key,
                        license_type, title, tags, extracted_text, ...
pdf_favorites         — profile_id, pdf_id  → offline auto-download trigger
pubmed_saves          — profile_id, pmid, meta_json, saved_at
pubmed_notes          — id, save_id, body, updated_at
calc_requests         — id, user_id, title, rationale, status
feedback_tickets      — id, user_id, body, screenshot_s3, created_at
admin_roles           — user_id, role
notification_prefs    — profile_id, society_alerts, new_pdf_alerts
```

RLS: 개인 행은 `auth.uid()` 소유만. `pdf_assets.scope=shared`는 인증 사용자 read, write는 admin.

---

## 8. 보안 · 컴플라이언스 체크리스트

매 PR에 [`LEGAL.md`](../LEGAL.md) §5 적용.

- [ ] 가이드라인 학회 본문 0-byte 제품 저장 (메타+라이선스 게이트)
- [ ] 개인 PDF 업로드 ToS: 저작권·PHI 책임
- [ ] F250 액션 동사 금지 / F120 DisclaimerFooter
- [ ] PHI 입력·로그 스크러빙 (Mixpanel/Sentry 포함)
- [ ] PIPA: 가능하면 Seoul 리전 (Supabase/S3)
- [ ] 소셜 로그인 코드 경로 비활성 (스펙 일치)
- [ ] 관리자 권한 서버 검증 (클라이언트 플래그만 금지)
- [ ] Pre-signed URL TTL·버킷 퍼블릭 차단

---

## 9. 로드맵 (검토 승인 후)

> 34=b: **본 문서 검토 완료 전 코딩/scaffolding 착수하지 않음.**

### Phase 0 — Discovery (선행, 32=b+c)

| 트랙 | 산출물 | 완료 조건 |
|---|---|---|
| **Design** | Figma 목업 (홈·프로필 전환·PDF 라이브러리·학회·PubMed·계산기·관리자) | Darren 사인오프 |
| **PDF POC** | S3 업로드 + pdfplumber/Tesseract(한글) 추출 + 인덱스 검색 스파이크 | 한글 스캔 PDF 샘플 성공률 기록 |
| **Legal draft** | privacy/terms diff (PDF 조항) | 변호사 리뷰 요청 발송 |

### Phase 1 — MVP

1. Auth (email/password) + multi-profile CRUD/switch  
2. Calculator port + specialty group picker  
3. Personal PDF library + favorites offline  
4. Admin shared PDF (web dashboard 최소 + in-app admin entry)  
5. Society DB seed (KR all + major INTL) + manual crawl + subscriptions + push  
6. PubMed IF/citations + save/notes  
7. Feedback (email + in-app) · Mixpanel · Sentry · i18n KO/EN  

### Phase 2 — 확장 (백로그)

- 계산기 웹 UI 공식 빌더  
- PDF 용량 등급제 (16 재검토)  
- Staging Supabase  
- 커뮤니티 투표 게시판 (19=c 미채택 → 보류)  
- PubMed full-text 딥링크 UX 강화 (18=c 미채택 → 보류)

---

## 10. Task Breakdown 초안 (33 — 실행용, 승인 후 상세화)

```text
SC-00  계획서 리뷰·확정 (본 문서)
SC-01  Figma: IA + 핵심 5화면
SC-02  PDF POC: upload → extract(kor) → search
SC-03  Legal: policies patch + counsel
SC-04  Repo/scaffold 결정 (monorepo 내 package vs 신규 앱 경로)
SC-05  Supabase schema + RLS (profiles …)
SC-06  S3 buckets + IAM + pre-signed
SC-07  Auth email-only hardening
SC-08  Multi-profile UI (home + settings)
SC-09  Calculators port + group picker + request queue
SC-10  Personal PDF + favorites offline
SC-11  Admin web + in-app admin mode
SC-12  Societies seed + manual crawl admin
SC-13  Push: society + new PDF
SC-14  PubMed meta (IF/cites) + saves/notes
SC-15  Feedback channel
SC-16  Mixpanel + Sentry
SC-17  i18n KO/EN gate
SC-18  Persona verification (≥5) per user-facing slice
SC-19  Beta checklist (store / SaMD copy / data safety)
```

---

## 11. 성공 지표 (초기)

| 지표 | 목표 (베타) |
|---|---|
| 프로필 전환 사용률 (MAU 중 ≥1회) | ≥ 40% |
| 즐겨찾기 PDF 오프라인 오픈 성공률 | ≥ 95% |
| 학회 구독자 중 D-1 알림 CTR | 측정 시작 |
| 계산기 주간 사용 (세션당) | ≥ 1 |
| PubMed 저장 전환율 (검색→저장) | 측정 시작 |
| Sentry crash-free sessions | ≥ 99% |

---

## 12. 리스크 & 완화

| 리스크 | 완화 |
|---|---|
| PDF 무제한 용량 → S3 비용 폭증 | 버킷 메트릭 알람; Phase 2 등급(16 재오픈) |
| 학회 PDF 저작권 | LicenseType 게이트 + 변호사 조항 + 무단 재배포 금지 |
| 한글 OCR 품질 | POC에서 실패 케이스 분류; 수동 메타 태깅 폴백 |
| 수동 크롤 운영 부담 | 관리자 체크리스트 + 우선 학회 화이트리스트 |
| IF/인용 데이터 라이선스 | 캐시·약관 준수 소스만; 불확실 시 필드 숨김 |
| GuideOne 본선과 범위 충돌 | SmallCap을 별도 제품선으로 문서화; 공유 패키지 경계 명시 |

---

## 13. 열린 결정 (검토 시 확정)

1. **코드 배치**: 기존 `/workspace` monorepo 내 `smallcap/` vs 별도 repo.  
2. **초기 노출 계산기 세트**: 전체 레지스트리 vs 큐레이션 27+α.  
3. **공용 PDF 라이선스 운영**: Tier 1만 전문 표시 vs 링크-only 기본.  
4. **IF 데이터 벤더**: 구체 API/데이터셋 선정 (POC와 병행).  
5. **푸시 제공자**: Expo Push만 vs FCM/APNs 직접.  
6. **관리자 웹 스택**: 기존 Streamlit 확장 vs Next.js on Pages.

---

## 14. 다음 액션 (사용자 검토 대기)

본 계획서(34=b) 승인 시 권장 순서:

1. Figma 목업 킥오프 (SC-01)  
2. PDF 추출 POC (SC-02) — 한글 샘플 3종(텍스트/스캔/혼합)  
3. Legal patch 초안 (SC-03)  
4. 위 3개 완료 후 scaffolding (SC-04+)  

**지금은 계획서 파일만 추가한다. 구현·scaffold는 리뷰 후.**

---

## 부록 A — 결정 코드 요약 (복붙용)

```
13=c(+existing+per-user select), 14=a, 15=c(KR-all+major-INTL in DB),
16=a, 17=c, 18=b, 19=a+b, 20=b, 21=b, 22=a+b,
23=b+c, 24=a, 25=b, 26=c, 27=b+c, 28=c, 29=b, 30=b,
31=a+b+c, 32=b+c, 33=a+b+c, 34=b
```

## 부록 B — 참조 문서

- [`docs/LEGAL.md`](../LEGAL.md)  
- [`docs/PDF_LICENSE_GATE.md`](../PDF_LICENSE_GATE.md)  
- [`docs/GUIDELINE_LICENSE_TIERS.md`](../GUIDELINE_LICENSE_TIERS.md)  
- [`docs/ARCHITECTURE.md`](../ARCHITECTURE.md)  
- [`docs/ARCHITECTURE_DEPLOYMENT.md`](../ARCHITECTURE_DEPLOYMENT.md)  
- [`docs/INFRA_RECOMMENDATION.md`](../INFRA_RECOMMENDATION.md)  
- [`docs/MASTER_PLAN.md`](../MASTER_PLAN.md)  
- [`docs/MASTER_HARDENING_PLAN.md`](../MASTER_HARDENING_PLAN.md)  
- [`policies/privacy-policy-ko.md`](../../policies/privacy-policy-ko.md)  
- [`policies/terms-of-service-ko.md`](../../policies/terms-of-service-ko.md)  
- [`CLAUDE.md`](../../CLAUDE.md) Rule C (SaMD/저작권/면책)
