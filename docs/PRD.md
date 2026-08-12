# GuideOne — Product Requirements Document v1.1

> **상태**: v1.1 가설형. 기존 구현 감사 + 임상 협업 확장 계획 반영. CNU 베타 인터뷰로 검증·수정 예정.
> **출처**: Darren GuideOne 원안 (2026-04-26) + Atelier+ 분석 (guideone-plan.md).
> **마지막 수정**: 2026-08-12.
> **임상 협업 상세**: [`docs/plans/2026-08-12-clinical-collaboration-plan.md`](./plans/2026-08-12-clinical-collaboration-plan.md)

---

## 1. Overview

GuideOne 은 한국·글로벌 학회 임상 가이드라인을 통합 substrate 로 만들어, 의대생·임상의·연구자가 segment 별 view 로 사용하는 모바일 앱이다. 한국 학회 가이드라인 + 한국어 검색 + 보험·급여 layer + 임상 노하우 layer (Phase 3) 가 글로벌 경쟁자가 못 따라오는 해자.

**Phase 0 (현재, ~100 commits)**: 한국 학회 271개 가이드라인 메타 디지털화 + 665 계산기·보험 통합 검색 + ClinRef 4-module (case sim / MCQ / tutor / textbook) + Rounds mode + 보험 layer (EDI/KDC) + 학생 학습 모드 + 카톡 봇 + 개정 알림.

**v1.0 범위 (M1-M3 MVP, Phase 1)**: Phase 0 통합 + Apple/Play store 등록 + Supabase real-time wiring + push 알림 + API key rotation + SaMD 식약처 자문 + 50명 CNU 베타.

**한 줄 가치 제안**: "가이드라인을 찾고, 현장 차이를 토론하고, 우리 병원 기준으로 안전하게 협업."

---

## 2. Users & Personas

### P1 본과생 (Medical student, year 3-4)
- 임상실습 시작. 시험 위주 사고에서 임상 사고로 전환 중.
- 페인: 가이드라인을 처음 만나지만 학습 도구 0. UpToDate 비싸고 영어. 야마/족보로만 공부하다 갑자기 임상 가이드라인 마주침.
- JTBD: 임상실습 케이스가 어떤 가이드라인에 매핑되는지 + 국시 출제 패턴 + 윗년차 코멘트 한 화면에.

### P2 인턴·저년차 전공의 (Intern, R1-R2)
- 새벽 당직, 빠른 결정 필요. 카톡 단톡에서 윗년차 답 기다림.
- 페인: 검색 안 빨리 됨, UpToDate 한국 임상 안 맞음, 의국 윗년차 매번 카톡으로 묻기 미안함.
- JTBD: 30초 안에 답. 가이드라인 + 보험 적용 + 윗년차 노하우 + 한국 약명.

### P3 전공의 후반·전문의 (R3-R4, fellow, attending)
- 본인 전문 분야 가이드라인 개정 추적 + 후배 교육.
- 페인: 가이드라인 개정 알림 부족, 옛 버전 기억으로 진료 위험.
- JTBD: 본인 분야 가이드라인 변경 자동 알림 + 변경점 diff + 후배에게 노하우 전달.

### P4 임상·기초 연구자 (Researcher, MD/PhD/student)
- 가이드라인 갭 기반 연구 디자인.
- 페인: PubMed + 가이드라인 + 임상 데이터 도구가 다 따로.
- JTBD: 가이드라인의 약권고 + 최근 RCT 부재 영역 = 연구 기회 시각화. **(v2 이후, v1 X)**

**v1.0 우선순위**: P1 + P2 (학생·인턴·저년차). P3·P4 는 substrate 위에 덧붙는 view, v2.

---

## 3. Jobs To Be Done (v1.0)

JTBD-1. 본과생/인턴이 임상실습/당직 중 가이드라인을 30초 안에 찾는다.
JTBD-2. 학생이 시험 공부 중 가이드라인을 학습 카드로 본다.
JTBD-3. 전공의가 약·검사·시술의 보험 적용을 빠르게 확인한다.
JTBD-4. 검증된 의료인이 가이드라인 버전·페이지/섹션에 연결된 현장 적용 한계와 근거 토론을 본다.
JTBD-5. 사용자가 카톡 단톡방에서 봇으로 가이드라인 검색한다 (Phase 1, M1-3).
JTBD-6. 사용자가 가이드라인 개정 알림을 받는다 (Phase 2, M4-6 — 큐레이션 알림 형태).
JTBD-7. 의료인이 비식별 교육 케이스를 발표하고 함께 볼 포인트와 근거를 제한된 동료에게 공유한다.
JTBD-8. 병원·분과 reviewer가 공식 가이드라인과 분리된 로컬 프로토콜 오버레이를 검토·승인·배포한다.

---

## 4. User Stories (v1.0 MVP, M1-M3)

### Auth
- US-001: 사용자로서, 이메일/패스워드 또는 카카오/Apple 로 가입할 수 있다.
- US-002: 사용자로서, 본과생/인턴/전공의/의사/연구자 중 segment 를 선택해 등록한다.
- US-003: 의료인 사용자로서, 지원되는 학생·면허·소속 인증을 마친 뒤 자격과 조직 scope에 맞는 협업 기능이 활성화된다.

### 임상 협업 커뮤니티
- US-100: 검증된 사용자로서, 가이드라인의 특정 버전·페이지·섹션 위치에 적용 한계·로컬 차이·근거 질문을 연결한다.
- US-101: 사용자로서, 원문 복사 없이 자기 말로 쓴 의견과 공식 URL·DOI를 공유한다.
- US-102: 의료인으로서, 비식별 구조화 케이스와 집중해서 볼 포인트를 발표한다.
- US-103: 작성자로서, 게시물을 지정 사용자·그룹·분과·병원·검증된 의료인 전체 중 하나에 공유하고 접근을 회수한다.
- US-104: 사용자로서, 경험·가이드라인·연구·질문을 구분한 답변과 moderation 상태를 본다.
- US-105: 사용자로서, PHI·환자별 지시·저작권 복제·사칭·괴롭힘을 신고한다.

### 병원별 로컬 프로토콜
- US-110: 병원 멤버로서, 공식 가이드라인 메타데이터에 연결된 로컬 차이 오버레이 draft를 작성한다.
- US-111: reviewer/publisher로서, revision diff와 근거를 검토하고 승인·반려·폐기한다.
- US-112: 병원 구성원으로서, 공식 출처와 우리 병원 기준을 혼동 없이 나란히 본다.
- US-113: 소유 부서로서, 시행일·다음 검토일·stale 상태·승인 감사 이력을 관리한다.

### 검색 (5.1)
- US-010: 사용자로서, 한국어 또는 영어 키워드로 가이드라인을 검색한다.
- US-011: 사용자로서, 학회·발행연도·과별 필터로 결과를 좁힌다.
- US-012: 사용자로서, 검색 결과 리스트에서 가이드라인 카드 미리보기 (제목·출처·발행일·핵심 권고 1줄) 를 본다.
- US-013: 사용자로서, 검색 결과를 본인 즐겨찾기에 추가한다.
- US-014: 사용자로서, 최근 검색 history 를 본다.

### 가이드라인 카드 (5.1)
- US-020: 사용자로서, 가이드라인 카드에서 진단 기준·치료 알고리즘·약 용량·주의사항을 한 화면에 본다.
- US-021: 사용자로서, 권고 등급 (Class I/IIa/IIb/III · Level A/B/C) 을 시각적으로 구분해서 본다.
- US-022: 사용자로서, 카드 하단의 출처 (학회 + 고시 + 마지막 검수일) 를 본다.
- US-023: 사용자로서, 카드 안의 약명을 탭하면 보험 layer (US-040) 로 이동한다.
- US-024: 사용자로서, 카드 안의 점수명을 탭하면 점수 계산기 (US-030) 로 이동한다.
- US-025: 사용자로서, 카드를 한국어/영어 토글로 본다.

### 점수 계산기
- US-030: 사용자로서, Wells, CHA₂DS₂-VASc, HAS-BLED, qSOFA, GCS, NIHSS, CURB-65 등 30개 점수를 계산한다.
- US-031: 사용자로서, 점수 입력 후 결과 + 임상적 해석 + 관련 가이드라인 링크를 본다.

### 보험·급여 layer (Add-up 2.6 / Section 10)
- US-040: 사용자로서, 약 검색 시 한국 보험 코드 + 자기부담률 + 일반 적응증을 본다.
- US-041: 사용자로서, 검사 검색 시 EDI 코드 + 급여 적용 조건 + 마지막 갱신일을 본다.
- US-042: 사용자로서, 보험 카드 하단 disclaimer "참고용, 정확한 처리는 원무과/심평원" 을 명확히 본다.
- US-043: 사용자로서, 보험 정보 마지막 갱신일이 90일 이상 지났으면 경고 표시를 본다.

### 학습 모드 (5.4)
- US-050: 학생 사용자로서, 가이드라인 카드를 학습 카드 (앞·뒤 flashcard) 형태로 변환한다.
- US-051: 학생 사용자로서, 학습 카드를 Anki .apkg 파일로 export 한다.
- US-052: 학생 사용자로서, 가이드라인이 KMLE 국시에 출제된 빈도/년도를 본다 (콘텐츠는 v1.5).

### 카톡 봇 (Phase 1 격상, 5.8)
- US-060: 사용자로서, 카카오톡 채널에 메시지로 가이드라인을 검색한다.
- US-061: 사용자로서, 봇 응답에 앱 deep link 가 포함되어 탭 시 앱이 열린다.
- US-062: 사용자로서, 봇으로 본인 분야 가이드라인 개정 알림을 broadcast 받는다.

### 오프라인
- US-070: 사용자로서, 즐겨찾기한 가이드라인 카드를 오프라인에서 본다.
- US-071: 사용자로서, 와이파이 가능할 때 nightly 자동 동기화된다.

### 설정
- US-080: 사용자로서, 언어 (한국어/영어) 를 토글한다.
- US-081: 사용자로서, 다크모드/라이트모드를 선택한다.
- US-082: 사용자로서, 본인 segment (본과생/인턴/전공의/의사/연구자) 를 변경한다.
- US-083: 사용자로서, 데이터 export·삭제·계정 탈퇴를 요청한다 (PIPA).

### 면책·고지
- US-090: 사용자로서, 첫 실행 시 의료 면책 + Privacy Policy + Terms 를 동의한다.
- US-091: 사용자로서, 모든 가이드라인 카드 하단의 면책 문구 "교육·참고용, 진료 판단은 의료진 책임" 을 본다.
- US-092: 14세 미만 사용자는 가입할 수 없다 (PIPA).

---

## 5. Functional Requirements (F-IDs)

### 5.1 검색 + 가이드라인 카드 [Core]

- F-001: 한국어/영어 cross-lingual hybrid 검색 (vector + keyword). p95 latency < 500ms.
- F-002: 검색 결과 ranking — 매칭 정확도 + 학회 권위도 + 발행 최신도 가중치.
- F-003: 가이드라인 카드 표준 schema (제목, 출처, 진단, 알고리즘, 약, 주의사항, 권고 등급, 출처, 검수일).
- F-004: 권고 등급 시각화 (색·아이콘) — Class I 초록, IIa 노랑, IIb 주황, III 빨강.
- F-005: 카드 안 약명/검사명/점수명 자동 cross-link.
- F-006: 한국어/영어 카드 동시 보유 + 토글.

### 5.2 자동 업데이트 (큐레이션 알림 v1)
- F-010: 학회 가이드라인 개정 시 사람이 등록 → 푸시 알림 + 이메일.
- F-011: 사용자 segment 별 관심 분야 알림 구독.
- F-012: 가이드라인 카드 우상단 "최신 검수 YYYY-MM-DD" 표시.
- F-013: 폐기된 가이드라인은 빨간 배지 + "최신 버전으로 이동" 링크.

### 5.3 키워드/시나리오 매칭 (5.3 안전화)
- F-020: 임상 시나리오 정적 큐레이션 — "급성 흉통", "당뇨 + 신부전", "쇼크" 등 50개 시나리오 → 관련 가이드라인 카드.
- F-021: 시나리오 카드는 "이 환자에게" 가 아니라 "이 시나리오에서" 로 표현 (SaMD 회피).
- F-022: 자연어 케이스 입력은 v1.0 X. v2.0 SaMD 자문 후 검토.

### 5.4 학습 모드
- F-030: 학생 segment 사용자에게만 학습 모드 노출.
- F-031: 가이드라인 카드 → 자동 flashcard 생성 (Claude API).
- F-032: Anki .apkg export.
- F-033: KMLE 출제 매핑 (v1.5, 콘텐츠 작업 후).

### 5.5 보험·급여 layer
- F-040: 약·검사·시술별 보험 카드 schema (EDI 코드, 급여 분류, 자기부담률, 적응증, 마지막 갱신일, 출처 고시번호).
- F-041: 보험 카드는 가이드라인 카드와 같은 검색 인덱스에 통합.
- F-042: 90일 이상 미갱신 카드는 경고 배지.
- F-043: 모든 보험 카드 하단 disclaimer 강제 표시.

### 5.6 카톡 봇 (Phase 1)
- F-050: 카카오 채널 봇 등록 (카카오 i Open Builder 또는 카톡 챗봇 API).
- F-051: 채널 친구 추가 → 키워드 입력 → 가이드라인 카드 요약 + 앱 deep link.
- F-052: 채널 broadcast — 사용자가 본인 segment 등록 시 해당 분야 가이드라인 개정 알림.
- F-053: 봇 응답 latency < 2s.

### 5.7 오프라인
- F-060: 즐겨찾기 가이드라인 카드 + 자주 본 카드 (최근 30일 top 20) 자동 디바이스 캐시.
- F-061: 오프라인 검색은 캐시된 카드 + 키워드 매칭 (vector 검색은 온라인만).
- F-062: nightly 동기화 (와이파이 + 충전 중).

### 5.8 인증
- F-070: 이메일/패스워드 + 카카오 SSO + Apple SSO.
- F-071: Segment 등록 (본과생/인턴/R1-R4/fellow/attending/researcher).
- F-072: 14세 미만 가입 차단 (생년월일 검증).
- F-073: 의사 면허번호 검증 — Phase 3 (M7-9) 활성화. v1.0 은 등록만, 검증 X.

### 5.9 임상 협업 커뮤니티
- F-100: 가이드라인 anchor 토론 — guideline ID·version·official URL·page/section locator만 저장하며 원문은 저장하지 않는다.
- F-101: 토론 유형 — 적용 한계·로컬 차이·근거 질문·업데이트 제보·운영 장벽.
- F-102: 구조화 비식별 케이스 — 연령대·진료 환경·상대 시간·집중 포인트·교육 질문·근거 링크.
- F-103: 공개 범위 — private·direct·group·department·hospital·verified-network. 인터넷 공개·검색엔진 색인 없음.
- F-104: 댓글·답글·근거 유형·신고·격리·appeal·감사 로그.
- F-105: client/server PHI 및 재식별 조합 가드. MVP 첨부파일 금지, 케이스 기본 보존 90일.
- F-106: 가이드라인 개정 시 이전 버전 토론 stale 표시와 새 버전 연결.

### 5.10 병원별 로컬 프로토콜 오버레이
- F-110: 공식 지침 수정이 아닌 별도 overlay — official locator와 자체 작성 local delta 분리.
- F-111: lifecycle — draft·in-review·approved·effective·retired.
- F-112: author·reviewer·publisher 역할 분리, revision·승인·rollback·audit 이력.
- F-113: 지정 사용자·그룹·분과·병원 ACL과 view·comment·edit·review·publish 최소 권한.
- F-114: 시행일·검토 예정일·stale·retired 표시.
- F-115: JWT `auth.uid()` + verified organization membership 기반 RLS. 요청 body/header의 user ID·hospital code는 권한 근거로 사용하지 않는다.

---

## 6. Non-Functional Requirements

### 6.1 성능
- 앱 cold start < 2s (mid-range Android)
- 검색 p95 < 500ms (온라인)
- 가이드라인 카드 렌더 < 200ms
- 봇 응답 < 2s

### 6.2 신뢰성
- Uptime 99.5% (v1) → 99.9% (v2)
- Crash-free session ≥ 99.5%
- 데이터 백업 daily, 복원 drill 분기

### 6.3 보안·개인정보
- HTTPS 전용. TLS 1.3.
- 사용자 PII 한국 region 저장 (PIPA 데이터 거주성).
- 패스워드 argon2id 해싱.
- API 토큰 expo-secure-store 저장 (AsyncStorage X).
- 외부 SDK PII 수집 audit (Sentry PII 마스킹).
- 14세 미만 차단 + PIPA 동의 + 처리방침 + 책임자 연락처.
- 사용자 데이터 export·삭제 30일 내 처리.
- 익명 표시는 검증 계정에 연결된 pseudonym이며 운영 감사 책임을 제거하지 않는다.
- private/direct/group 임상 콘텐츠는 외부 검색·분석·embedding provider로 전송하지 않는다.
- OS push payload에는 게시물·댓글·케이스 본문을 넣지 않는다.
- cross-tenant 접근은 존재 여부까지 노출하지 않는 기본 거부 RLS를 적용한다.

### 6.4 접근성
- WCAG 2.2 AA + 한국 KS 접근성 표준.
- Dynamic Type / 폰트 크기 조정 지원.
- 다크모드 + 고대비 모드.
- 색각이상 친화 (권고 등급은 색 + 아이콘 + 텍스트 3중).
- VoiceOver / TalkBack 모든 인터랙션.

### 6.5 i18n
- 한국어 + 영어 동시. 모든 UI 문자열 i18next.
- 가이드라인 카드 자체도 한/영 toggle.
- 보험 카드는 한국어 only (한국 보험 시스템 specific).

### 6.6 규제·면책
- "교육·참고용" 포지셔닝 — 모든 화면 footer.
- 진단·치료 권고 표현 X.
- 출처·검수자 자격·검수일 모든 카드 표시.
- 의약품 광고 X (학회·학술대회 알림만 허용).

---

## 7. Out of Scope (v1.0)

- 자연어 케이스 입력 (5.3 원안) → v2.0 SaMD 자문 후
- 사진·ECG 업로드 (Vision) → v2.0
- 자동 가이드라인 크롤링·diff (5.2 원안) → v1.5+
- 영상·논문 라이브러리 (5.6) → Phase 2 (M4-6)
- 연구 갭 엔진 (5.7) → v2.0
- 원본 EMR·DICOM·환자 사진·검사 PDF를 커뮤니티에 업로드
- 환자별 진단·처방·투여·시행 답변 또는 AI 토론 결론 생성
- 인터넷 전체 공개·검색엔진 색인·미인증 익명 의료 게시
- 간호사·약사 등 추가 직역 인증은 공식 검증 경로 확정 후 단계 도입
- 실손보험 청구 자동화 → v2.5+
- 환자 segment (병원 외부 환자 대상) → v3.0+

---

## 8. Success Metrics

### v1.0 (M1-3, MVP, CNU 5명 내부)
- DAU/MAU > 0.4 (의료 학습 앱 벤치마크)
- 검색 → 가이드라인 카드 도달률 > 80%
- Crash-free > 99.5%
- 사용자 5명 인터뷰에서 "30초 안에 답 찾음" 경험 5/5

### v1.0 베타 (M3-6, CNU 50명 베타)
- 등록자 50 → 활성 (주 1회+) 30
- 카톡 봇 친구 추가 30 → 주간 검색 100건
- 즐겨찾기 평균 5개+/사용자
- NPS > 40
- 토론 중 근거 URL/DOI 포함 비율 ≥ 50%
- PHI fixture 차단율 100%, cross-tenant 접근 성공 0건
- 로컬 프로토콜 중 검토 기한 내 상태 ≥ 90%

### v1.0 정식 (M9-12)
- 한국 의대생 1,000 + 인턴/전공의 200 등록
- 학회 1곳 정식 endorsement
- 카톡 봇 채널 친구 1,000+

---

## 9. Risks & Open Questions

### 풀린 결정 (2026-04-26 Darren 답변)
- ✅ 앱 이름 = GuideOne 가칭
- ✅ 카톡 봇 Phase 1 격상
- ✅ 연구 갭 엔진 v2 이동
- ✅ 5.3 케이스 매칭 → 키워드/시나리오
- ✅ macOS 보유
- ✅ Apple Developer/Google Play 등록은 시험 후 Darren

### 시험 끝나고 결정 (deferred)
- CNU 30명 인터뷰 일정
- 학회 outreach (시험 후 partnership-coordinator + Darren 듀오)
- SaMD 식약처 사전상담 신청
- Anthropic API key 예산
- Supabase 프로젝트 (한국 region)
- CNU 의국 1곳 노하우 pre-launch (Phase 3 진입 시)
- 공동 창업자 채용

### Open Questions for orchestrator
- OQ-1: 보험 데이터 — HIRA OpenAPI 의 어떤 endpoint 가 무료로 사용 가능한가? `insurance-data-curator` 가 v1.0 콘텐츠 범위 (200개 약·검사 보험 카드) 를 채울 수 있는가?
- OQ-2: 카카오 i Open Builder vs 카톡 챗봇 API — 어느 쪽이 무료 + 검색 응답 < 2s 만족하는가?
- OQ-3: 한국 학회 가이드라인 PDF 의 OCR + 구조 추출 정확도 — Claude Vision + Layout 모델 (LayoutLMv3, Unstructured) 중 어느 조합?
- OQ-4: pgvector vs ChromaDB — 사용자 1,000명 + 가이드라인 200개 + 보험 카드 200개 규모에서 검색 latency·운영 cost 비교.

---

## 10. Glossary

- **EDI 코드**: 건강보험 청구 시 사용하는 진료 행위 코드 (5자리 영문+숫자).
- **HIRA**: 건강보험심사평가원 (Health Insurance Review and Assessment Service).
- **KDC 코드**: Korean Drug Code, 의약품 보험 코드.
- **DUR**: Drug Utilization Review, 약물 사용 평가 (상호작용·금기 확인).
- **KMLE**: 한국 의사 국가시험 (Korean Medical Licensing Examination).
- **SaMD**: Software as a Medical Device, 식약처 의료기기 분류.
- **Class I/IIa/IIb/III · Level A/B/C**: 학회 가이드라인 권고 등급 시스템.
- **PIPA**: 개인정보보호법 (Personal Information Protection Act, Korea).
- **PHI**: Protected Health Information.
- **PROM**: Patient-Reported Outcome Measures.
