# GuideOne 임상 협업·로컬 프로토콜 계획

> 상태: 제안 v1 · 2026-08-12 · Round 333  
> 범위: 가이드라인 포인트 토론 · 비식별 케이스 발표 · 병원별 로컬 오버레이 · 지정 공유  
> 기준 문서: `docs/LEGAL.md` · `docs/PRD.md` · `docs/USER_GUIDE_HOSPITAL_PROTOCOLS.md`

## 1. 결정 요약

GuideOne의 커뮤니티는 일반 익명 게시판이 아니라 **검증된 의료인 협업 네트워크**로 확장한다.

1. 학회 가이드라인 원문은 수정하지 않는다. 사용자는 `가이드라인 ID + 버전 + 공식 URL + 페이지/섹션 위치`에 토론을 연결하고 자기 말로 쓴 의견만 저장한다.
2. “이 환자에게 무엇을 할까요?” 형태의 환자별 의사결정 요청은 허용하지 않는다. 케이스 발표는 비식별 교육 토론이며 `적용이 어려운 조건`, `확인할 근거`, `토론 질문`에 집중한다.
3. 병원별 차이는 공식 가이드라인의 수정본이 아니라 **로컬 프로토콜 오버레이**로 분리한다. 원문과 로컬 기준은 항상 나란히 라벨링한다.
4. 공개 범위는 `나만 보기 → 지정 사용자 → 팀 → 분과 → 병원 → 검증된 의료인 전체` 순으로 명시한다. 인터넷 전체 공개와 검색엔진 색인은 하지 않는다.
5. 로컬 프로토콜은 병원 자산이다. 작성자 1인이 바로 “공식”으로 배포할 수 없고, 작성·검토·승인 역할을 분리한다.
6. MVP에서는 텍스트만 허용한다. 환자 사진, EMR 캡처, DICOM, PDF·문서 첨부는 자동 비식별화와 운영 검수 체계가 생기기 전까지 제외한다.

현재 앱에는 로컬 커뮤니티 피드·댓글·반응, 가이드라인 부속 `CommunityNotes`, 병원별 프로토콜 CRUD·revision·RLS 초안이 이미 있다. 그러나 서버 커뮤니티, 가이드라인 anchor, 수신자별 ACL, 승인 workflow, 실제 인증 기반 병원 멤버십, 서버 PHI moderation은 아직 없다. 따라서 기존 화면을 버리지 않고 아래 세 개의 vertical slice로 서버화한다.

## 2. 사용자 문제

### JTBD-C1 — 가이드라인의 “안 맞는 지점”을 근거와 함께 토론

- 사용자가 가이드라인 상세에서 특정 버전의 페이지·섹션을 지정한다.
- 토론 유형을 `적용 한계`, `로컬 차이`, `근거 질문`, `업데이트 제보`, `운영 장벽` 중 선택한다.
- 본문을 복사하지 않고 자기 말로 쓴 요약, 근거 URL/DOI, 질문을 남긴다.
- 가이드라인이 개정되면 기존 토론에 `이전 버전 기준` 배지를 붙이고 새 버전으로 이어갈지 선택한다.

### JTBD-C2 — 비식별 케이스 발표와 집중 포인트 공유

- 의료인이 구조화된 비식별 케이스를 작성한다.
- 정확한 생년월일·진료일·병원·병실·희귀 직업 대신 연령대·상대 시간·진료 환경 범주만 사용한다.
- `왜 공유하는가`, `가이드라인 적용이 애매한 조건`, `함께 볼 근거`, `교육 토론 질문`을 필수로 한다.
- 답변은 관찰·근거·경험을 구분한다. 환자별 치료 지시나 처방 요청으로 변하면 차단·신고한다.

### JTBD-C3 — 병원·분과 프로토콜을 공식 지침 옆에 겹쳐 보기

- 병원 멤버가 공식 가이드라인 메타데이터에 로컬 오버레이를 연결한다.
- 오버레이에는 차이점, 적용 범위, 근거, 소유 부서, 검토자, 시행일, 다음 검토일이 있다.
- 사용자는 `공식 출처`와 `우리 병원 기준`을 시각적으로 혼동하지 않는다.
- 만료·폐기된 로컬 기준은 신규 화면에서 기본 숨김 처리하고 이력에서만 볼 수 있다.

### JTBD-C4 — 특정 동료·팀에게 안전하게 공유

- 글·케이스·프로토콜 draft를 지정 사용자 또는 그룹과 공유한다.
- 공유자는 `보기`, `댓글`, `편집`, `검토`, `게시` 중 최소 권한을 선택한다.
- 수신자는 앱 안 알림에서 열며, 전달 가능 여부·만료일·워터마크가 표시된다.
- 공유자는 언제든 접근을 회수하고 감사 이력을 확인한다.

## 3. 사용자와 인증 경계

| 사용자 | 읽기 | 토론/댓글 | 케이스 발표 | 로컬 프로토콜 작성 | 승인 |
|---|---|---|---|---|---|
| 비로그인 방문자 | 공개 메타데이터만 | 불가 | 불가 | 불가 | 불가 |
| 미인증 계정 | 본인 draft만 | 불가 | 불가 | 불가 | 불가 |
| 인증 의대생 | 교육 토론·허용 그룹 | 질문·학습 댓글 | 지도자 포함 그룹만 | draft 제안 | 불가 |
| 인증 의사 | 허용 scope | 가능 | 가능 | 가능 | 병원 역할 필요 |
| 인증 간호사·약사·기타 면허직 | Phase 2 인증 도입 후 직역 허용 scope | 가능 | 직역 범위 내 가능 | 조직 역할에 따라 | 조직 역할 필요 |
| 병원 reviewer/publisher | 병원·분과 전체 | 가능 | 가능 | 검토·편집 | 2인 승인 정책 |
| 운영 moderator | 신고된 최소 범위 | 중재 | 격리·삭제 | 격리 | 임상 승인 불가 |

“의료 종사자 전체” 열람은 자격 검증 경로가 완성된 직역부터 단계적으로 연다. 현재 코드가 지원하는 `student`·`physician`만으로 모든 의료종사자를 인증했다고 표시하면 안 된다.

익명 표시는 선택할 수 있지만 운영 서버에는 검증 계정이 연결된다. 익명은 동료에게 표시되는 이름을 가릴 뿐, 책임·신고·감사 추적을 없애지 않는다.

## 4. 정보 구조와 주요 화면

### 4.1 커뮤니티 홈

- `내 병원`, `가이드라인 토론`, `케이스 컨퍼런스`, `팔로잉`, `전체` 탭
- 분과·직역·가이드라인·토론 상태 필터
- 정렬: 최신, 근거 추가, 답변 대기, 내 병원
- 신뢰 표시: 자격 직역, 병원 인증, 근거 링크 수, 최종 moderation 상태
- 단순 upvote 대신 `근거 도움`, `현장 경험`, `추가 검토 필요` 반응

### 4.2 가이드라인 상세의 “현장 토론” 섹션

- 공식 메타데이터와 deep link 아래에 별도 카드로 배치
- `이 버전 토론 N건`, `우리 병원 오버레이 N건`
- 새 토론 anchor: `페이지`, `섹션 번호/제목을 자기 말로 요약`, `공식 URL fragment`
- 원문 인용 붙여넣기 금지. 15단어 미만 인용 예외도 MVP에서는 허용하지 않는다.
- 개정 버전 전환 시 토론 stale 상태와 migration 링크 표시

### 4.3 케이스 컨퍼런스 작성기

필수 필드:

- 연령대: 소아/청소년/20대/…/80대 이상
- 진료 환경: 외래/병동/응급/중환자/수술 전후/지역사회
- 분과·주제 태그
- 비식별 요약
- 적용이 애매했던 조건
- 집중해서 볼 포인트(최대 3개)
- 토론 질문
- 관련 가이드라인 메타데이터·논문 URL/DOI
- 공개 범위와 보존 기간
- “식별정보가 없음을 확인” attestation

차단 필드:

- 이름·이니셜·병록번호·연락처·주소·정확한 날짜
- 병실·정확한 병원명과 희귀 사건의 조합
- 원본 이미지·EMR 캡처·DICOM·검사 PDF
- 환자별 처방·투여·시행 요청

### 4.4 로컬 오버레이 작업실

- 상태: `draft → in_review → approved → effective → retired`
- 역할: `author`, `reviewer`, `publisher`
- 동일인이 author와 최종 publisher를 동시에 맡지 못하도록 병원 정책에서 선택
- 공식 기준 locator, 로컬 차이 요약, 근거, 적용 조직, 예외, 시행일, 다음 검토일
- 버전 diff, 댓글, 승인 로그, rollback
- `개인 메모`와 `병원 공식`을 색·아이콘·문구로 구분

### 4.5 수신자 선택기

- 사용자 검색은 같은 조직 또는 명시적으로 연결된 검증 계정만
- 그룹: 당직팀/분과/교육팀/위원회 등 병원 admin이 관리
- 권한과 만료일을 공유 전에 확인
- 링크 공유는 로그인 필수의 1회성 capability token으로만 제공
- 토큰에는 raw resource ID를 노출하지 않고 서버에서 해시 저장

## 5. 데이터 모델

### 5.1 공통 조직·권한

```text
organizations
  id, type(hospital|school|society), name, status

organization_memberships
  id, organization_id, user_id, profession, department_code,
  role(member|reviewer|publisher|admin), verification_status,
  verified_at, expires_at

groups
  id, organization_id, name, group_type, created_by

group_members
  group_id, membership_id, role
```

병원 접근은 클라이언트의 `hospitalCode` 헤더를 신뢰하지 않는다. 서버가 JWT의 `auth.uid()`로 membership을 확인하고 조직 context를 계산한다.

### 5.2 토론과 anchor

```text
discussion_threads
  id, target_type(guideline|local_protocol|case_presentation),
  target_id, guideline_version, anchor_locator_json,
  thread_type(applicability_gap|local_variation|evidence_question|
              update_notice|implementation_barrier),
  title, body, scope, organization_id, group_id,
  author_id, display_mode(named|pseudonymous),
  status(open|answered|resolved|archived|superseded),
  created_at, updated_at

discussion_comments
  id, thread_id, parent_id, author_id, body,
  evidence_kind(experience|guideline|study|question),
  created_at, edited_at, deleted_at

evidence_links
  id, owner_type, owner_id, url, doi, title, source_type,
  submitted_by, moderation_status
```

`anchor_locator_json` 예:

```json
{
  "sourceUrl": "https://official-society.example/guideline",
  "page": 42,
  "sectionLabel": "사용자가 직접 쓴 짧은 위치 설명",
  "sourceVersion": "2026"
}
```

가이드라인 본문·표·그림·검색용 excerpt는 저장하지 않는다.

### 5.3 케이스 발표

```text
case_presentations
  id, author_id, case_origin(synthetic|real_deidentified),
  age_band, care_setting, specialty_code,
  summary, applicability_gap, focus_points_json, question,
  scope, organization_id, group_id,
  retention_until, deidentification_attested_at,
  moderation_status, created_at, updated_at

case_guideline_links
  case_id, guideline_id, guideline_version, source_url
```

정확한 날짜 대신 `relative_timeline_json`(`day_0`, `day_plus_2`)만 허용한다. 자유 텍스트는 클라이언트와 서버의 PHI 가드를 모두 통과해야 하며 고위험 조합은 자동 게시하지 않고 moderation queue로 보낸다.

`synthetic`은 명확한 합성 배지를 붙이고 자동 가드를 통과하면 게시할 수 있다. `real_deidentified`는 자동 가드 통과 여부와 관계없이 privacy moderator의 사전 검토 후에만 게시한다.

### 5.4 로컬 프로토콜 오버레이

기존 `hospital_protocols`와 `hospital_protocol_revisions`를 아래처럼 확장한다.

```text
local_protocols
  id, organization_id, department_code, title,
  official_guideline_id, official_guideline_version,
  official_anchor_locator_json,
  status, scope, owner_department,
  effective_at, review_due_at, retired_at,
  current_revision_id, created_by, created_at, updated_at

local_protocol_revisions
  id, protocol_id, revision_no, local_delta_summary,
  rationale, evidence_links_json, authored_by,
  created_at, immutable_hash

protocol_approvals
  id, revision_id, reviewer_id, decision(approve|request_changes),
  note, decided_at
```

현재 `body_md` 하나에 전체 내용을 저장하는 모델은 “공식 원문 복사”와 “자체 작성 로컬 기준”을 구분하기 어렵다. 신규 모델은 공식 locator와 자체 작성 delta를 분리하고, 업로드 화면에서 원문 붙여넣기 방지 검사를 수행한다.

### 5.5 지정 공유와 감사

```text
resource_grants
  id, resource_type, resource_id,
  grantee_type(user|group|organization),
  grantee_id, permission(view|comment|edit|review|publish),
  granted_by, expires_at, revoked_at

share_tokens
  id, resource_grant_id, token_hash, one_time,
  expires_at, consumed_at, revoked_at

audit_events
  id, actor_id, organization_id, action, resource_type,
  resource_id, metadata_json, occurred_at
```

감사 로그에는 PHI나 본문을 복제하지 않고 actor·action·resource ID·시간·결과만 저장한다.

## 6. 권한 모델

평가 순서는 다음과 같다.

1. 인증된 계정인가.
2. 자격 상태가 승인·유효한가.
3. resource의 조직 membership이 있는가.
4. scope 기본 권한이 있는가.
5. explicit grant가 있는가.
6. resource 상태가 현재 역할에 허용되는가.

기본 거부 원칙:

- `private`: 작성자만
- `direct`: 명시된 사용자 grant만
- `group`: 해당 group membership만
- `department`: 같은 조직·같은 분과
- `hospital`: 같은 조직의 검증 membership
- `verified_network`: 허용된 자격의 검증 계정

RLS는 모든 `SELECT/INSERT/UPDATE/DELETE`에 적용하고 service role 이외의 우회 경로를 금지한다. API request의 `user_id`, `hospital_code`, `changed_by_user_id` 입력값으로 권한을 판정하지 않는다.

## 7. 안전·컴플라이언스

### 7.1 PHI

- 텍스트: 기존 `looksLikePhi`/backend `phi_guard`를 공통 패키지 규칙으로 정렬
- 조합 위험: 희귀질환 + 정확한 나이 + 정확한 날짜 + 작은 병원처럼 개별 값은 안전해도 조합이 재식별 가능한 경우를 별도 탐지
- 고위험 결과는 자동 삭제가 아니라 작성자에게 필드를 구체적으로 수정하도록 안내
- 신고 즉시 해당 콘텐츠를 일반 피드에서 격리하고 moderator 최소 접근
- 케이스 기본 보존 90일, 작성자가 더 짧게 선택 가능
- 데이터 export·삭제는 댓글, grant, case, draft까지 포함하되 감사 로그는 법적 최소 항목만 pseudonymize하여 보존

### 7.2 저작권

- 공식 가이드라인은 메타데이터·버전·공식 URL·페이지/섹션 locator만 저장
- 본문 붙여넣기, 표·그림 캡처, PDF 업로드 차단
- 토론 작성자는 paraphrase와 독립 의견만 작성
- local protocol에는 작성자 보증과 출처 링크 필수
- 신고 유형에 `저작권/원문 복제` 추가

### 7.3 SaMD와 임상 책임

- 토론과 케이스는 동료 의견이며 GuideOne의 권고가 아님을 명시
- 시스템은 댓글을 환자별 “정답”으로 요약·랭킹하지 않음
- “인기 답변” 대신 근거 유형·최신성·검토 상태 표시
- 가이드라인 적용 한계를 토론할 수 있으나 환자별 처방·투여·시행 요청은 게시 차단
- 모든 detail·compose 화면에 `DisclaimerFooter`

### 7.4 운영 moderation

- 신고: PHI, 환자별 지시, 저작권, 직역 사칭, 괴롭힘, 광고, 위험한 허위정보
- 우선순위: PHI 즉시 격리, 자해·위협 즉시 escalation, 임상 논쟁은 삭제보다 근거 요청·라벨링
- 제재: 경고 → 작성 제한 → 조직 admin 검토 → 계정 정지
- moderator는 임상적 옳고 그름을 단독 판정하지 않고, 임상 reviewer에게 escalation
- 모든 운영 결정에 이유·담당자·시간·appeal 상태 기록

## 8. 알림과 검색

- 알림: mention, 답글, 근거 추가, 검토 요청, 승인/반려, 만료 임박, 공식 가이드라인 개정
- 기본은 batched digest. PHI 또는 본문을 OS push payload에 넣지 않고 “새 답글이 있습니다”만 전송
- 검색 index는 권한 scope별로 분리하고, 검색 결과에도 RLS를 재적용
- private/direct/group 콘텐츠를 external search, analytics payload, AI embedding provider로 보내지 않음
- verified-network 공개 토론도 검색엔진 `noindex`

## 9. 단계별 출시

### Slice A — 가이드라인 anchor 토론

범위:

- 인증 의사·의대생
- 텍스트 토론/댓글/근거 링크
- `private`, `hospital`, `verified_network`
- 가이드라인 버전·페이지/섹션 locator
- 신고·PHI/F250·저작권 가드

완료 기준:

- 공식 본문 0 byte 저장
- 권한 없는 계정은 존재 여부도 알 수 없음
- 이전 버전 토론에 stale 배지
- 댓글·답글·신고·삭제·export 동작
- 동일 화면에서 공식 출처와 동료 의견이 명확히 구분

### Slice B — 비식별 케이스 컨퍼런스

범위:

- 텍스트 구조화 form, 첨부 없음
- 합성 케이스와 실제 비식별 케이스 구분, 실제 케이스 사전 privacy review
- `direct`, `group`, `hospital`, `verified_network`
- 90일 기본 보존
- 상대 시간만
- 집중 포인트·토론 질문·근거 링크

완료 기준:

- 이름·병록번호·정확 날짜·연락처·주소가 client/server 양쪽에서 차단
- 재식별 조합 위험은 moderation queue
- 수신자 아닌 사용자는 검색·알림·deep link 모두 접근 불가
- 환자별 지시 문구가 게시되지 않음
- 작성자가 grant를 즉시 회수 가능

### Slice C — 로컬 프로토콜 오버레이와 승인

범위:

- 기존 hospital protocol 마이그레이션
- 공식 locator + 자체 delta 분리
- direct/group/department/hospital ACL
- draft/review/approve/effective/retire
- revision diff·승인 로그·검토 만료

완료 기준:

- 작성자는 official guideline 레코드를 변경할 수 없음
- reviewer/publisher만 effective 전환 가능
- 다른 병원에서 행 존재 여부 포함 접근 불가
- 만료 오버레이에 stale 표시, 폐기 버전 기본 숨김
- 공유 권한 회수·만료·감사 로그 검증

### 후속 범위

- 간호사·약사 등 직역 인증
- 안전한 이미지 redaction pipeline과 운영 검수
- 학회 공식 Q&A 채널
- 기관 간 federation
- 콘텐츠 추천은 충분한 안전 데이터와 SaMD 자문 후 별도 검토

## 10. 테스트 전략

### 자동 테스트

- 순수 로직: scope/role/상태별 permission matrix 전 조합
- API 통합: 다른 병원·분과·그룹·direct grant 접근 차단
- RLS: user A/B, hospital A/B, expired membership, revoked grant, draft author/reviewer
- PHI: 단일 패턴과 재식별 조합, unicode/공백/하이픈 우회
- 저작권: 장문 인용·표 형태·PDF/이미지 MIME 차단
- workflow: draft→review→approved→effective→retired, 동시 수정 conflict
- versioning: guideline 개정 후 anchor stale/migrate
- lifecycle: retention purge, account deletion, audit pseudonymization
- 알림: push payload에 본문·환자 정보 0
- 접근성: role/label/live region, dynamic type, focus order

### 수동 검증

- 의사 2명·의대생 1명·병원 reviewer 1명·moderator 1명 계정으로 end-to-end
- 공식 가이드라인 링크에서 토론 생성 → 병원 댓글 → 신고 → 수정
- 비식별 케이스를 direct group 공유 → 권한 회수 → deep link 재접근 실패
- 로컬 오버레이 작성 → 다른 reviewer 승인 → 만료·폐기 표시
- 네트워크 단절 중 draft 작성 후 재연결 conflict 처리

### 정량 게이트

- PHI fixture 차단율 100%, 안전 fixture 오탐률 추적
- cross-tenant 접근 성공 0건
- 공식 가이드라인 본문 저장 0 byte
- push/analytics/로그 PHI 0건
- 권한 회수 후 모든 access path 차단
- 모든 임상 화면 F120, F250 테스트 통과

## 11. 제품 지표

- 가이드라인 상세 → 유용한 토론 열람률
- 질문 후 첫 근거 있는 답변까지의 시간
- 근거 링크가 포함된 토론 비율
- 신고율, PHI 사전 차단율, moderation 처리 시간
- 로컬 프로토콜 검토 기한 준수율과 stale 비율
- direct/group 공유의 열람·댓글·승인 전환
- 4주 내 재방문하는 토론 참여자 비율

upvote 수나 게시글 총량은 핵심 성공 지표로 사용하지 않는다. 안전하고 근거 있는 해결과 로컬 운영 반영이 우선이다.

## 12. 구현 순서와 기존 자산 재사용

1. 인증·조직 membership SoT를 서버 JWT 기반으로 교정
2. 공통 `resource_grants`와 permission evaluator/RLS 구축
3. 기존 `CommunityNotes`, `userPosts`, `noteComments`, `ReactionBar` UI를 Slice A 서버 API에 연결
4. 가이드라인 detail에 versioned anchor composer 추가
5. Slice B structured case schema와 retention/moderation 추가
6. 기존 `hospitalProtocols`·`protocols.py`·migration 004를 Slice C 모델로 마이그레이션
7. recipient picker, 알림, 감사 화면 통합

기존 화면의 로컬 demo 데이터는 개발 fixture로만 유지하고 실사용 계정과 섞지 않는다. 신규 서버 데이터가 없을 때 “다른 사용자에게 공유됨”처럼 보이는 표현을 금지한다.

## 13. 명시적 비범위

- 환자 또는 보호자 참여
- 인터넷 공개·검색엔진 노출
- 환자별 진단·치료 추천
- AI가 토론 결론이나 병원 프로토콜을 자동 작성·승인
- 원본 EMR·DICOM·환자 사진 업로드
- 학회 가이드라인 본문 저장·변형본 배포
- 검증되지 않은 사용자의 의료인 사칭형 익명 게시

## 14. 출시 전 결정이 필요한 항목

1. 첫 베타 조직과 reviewer/publisher 담당자
2. verified-network 읽기 범위에 의대생을 포함할지
3. 병원 프로토콜의 최소 승인자 수와 검토 주기
4. 케이스 기본 보존 기간(제안 90일)과 조직별 단축 허용 여부
5. 임상 moderation의 책임자·appeal 절차
6. 간호사·약사 등 추가 직역 인증의 공식 데이터 소스

## 15. 조사 근거

- [Doximity HIPAA/HITECH](https://support.doximity.com/hc/en-us/articles/360046933113-Is-Doximity-HIPAA-HITECH-Compliant)
- [Doximity Community Guidelines](https://www.doximity.com/clinicians/community/guidelines)
- [Figure 1 Safe and Secure Platform](https://www.figure1.com/safe-and-secure-platform/)
- [Figure 1 Case Sharing](https://www.figure1.com/resources/faqs/sharing-a-case/how-to-share-a-case/)
- [Medscape Consult 연구](https://doi.org/10.1038/s41746-018-0064-y)
- [UpToDate Permission to Reproduce](https://www.wolterskluwer.com/en/solutions/uptodate/policies-legal/permission-to-reproduce)
- [대한민국 개인정보 보호법](https://www.law.go.kr/LSW/lsInfoP.do?ancYnChk=0&lsId=011357)
- [개인정보보호위원회 가명정보 처리 가이드라인](https://www.pipc.go.kr/np/cop/bbs/selectBoardArticle.do?bbsId=BS217&mCode=G010030000&nttId=11931)
- [의료법 제19조 관련 판례](http://www.law.go.kr/LSW/precInfoP.do?precSeq=69785)

본 계획은 제품·위험 설계이며 법률 자문이 아니다. 실제 출시 전 한국 개인정보·의료법과 첫 베타 기관의 보안·IRB 정책을 별도로 검토한다.
