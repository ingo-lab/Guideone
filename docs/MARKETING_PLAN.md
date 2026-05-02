# GuideOne 마케팅 플랜 v0

**최종 수정**: 2026-05-02

---

## 1. 포지셔닝

**한 문장**: "의대생·전공의를 위한 가이드라인 + 임상 도구 허브"

**핵심 가치 제안**:
- 당직 중 30초 안에 가이드라인 → 보험 코드 → 임상 계산기 완결
- 가이드라인 본문 저장 없이 학회 딥링크로 저작권 안전
- 한국 가이드라인 우선 + 미국·유럽·일본·국제 학회 병용
- 의료기기 아님 — 교육·참고 도구로 명확히 포지셔닝

**차별화**:
- 경쟁 앱(UpToDate·Epocrates)은 구독료 월 수만 원, GuideOne은 학생 무료
- 한국 HIRA 보험 코드 연동 — 해외 앱은 제공 불가
- 한국어 전용 UI + 한국 전문의 segment 설계

---

## 2. 타겟 키워드 (KR SEO)

### Primary keywords
- `진료지침`
- `임상 점수 계산기`
- `의대생 앱`
- `전공의 앱`

### Secondary keywords
- `임상 가이드라인 앱`
- `CHADS2 계산기`
- `SOFA 점수`
- `EDI 코드 검색`
- `건강보험 급여 기준`
- `당직 의사 앱`
- `임상 의사결정 도구`
- `내과 가이드라인`
- `응급 프로토콜`

### Long-tail
- `전공의 당직 필수 앱`
- `의대생 공부 앱 추천`
- `ESC ACC 가이드라인 한국어`
- `보험 코드 자기부담률 계산`

---

## 3. 배포 채널

### Phase 0 (베타 전 — 현재)
- **의대 커뮤니티**: 메디스코프(mediscope.kr), 의대맘카페 게시판에 "베타 테스터 모집" 포스트
- **트위터(X) 의료 그룹**: #의대생, #전공의, #레지던트 해시태그 스레드
- **카카오 단톡방**: 의국별 전공의 단톡방 — 지인 네트워크 통해 공유 요청
- **GitHub**: README + 릴리즈 노트로 개발자·학술 사용자 유입

### Phase 1 (베타 출시 후)
- **이메일 캠페인**: 대기자 명단 → ConvertKit / Mailchimp 자동화 시퀀스
  - D0: 출시 환영 + 온보딩 가이드
  - D3: 핵심 기능 3가지 (계산기, 보험 카드, 가이드라인)
  - D7: 전문과목별 추천 가이드라인
- **App Store / Google Play**: 출시 후 스토어 페이지 최적화 (ASO)
- **의대 학보·SNS**: 각 의대 학생회 SNS 채널 홍보 요청

### Phase 2
- **학회 파트너십**: 대한심장학회·대한내과학회 뉴스레터 게재
- **유튜브 쇼츠**: "30초 당직 꿀팁" 시리즈
- **카카오 채널**: 봇 연동 + 채널 구독자 빌드업

---

## 4. 메일 캡처 구현 계획

### Phase 0 (현재 — 정적 사이트)
- 랜딩 페이지 `#waitlist` 섹션의 `<form>` → Mailchimp embedded form URL로 action 교체
- 또는 ConvertKit embed snippet 삽입

### Phase 1 (백엔드 준비 후)
- `/api/waitlist` POST endpoint (FastAPI)
- Supabase `waitlist` 테이블에 이메일 저장
- ConvertKit API로 자동 구독자 추가
- 이중 수신 확인(double opt-in) 이메일 발송

### Mailchimp 연결 방법
```html
<!-- Mailchimp embedded form — replace ACTION with your list URL -->
<form action="https://guideone.us1.list-manage.com/subscribe/post?u=XXXX&id=YYYY" method="POST">
  <input type="email" name="EMAIL" placeholder="이메일 주소" />
  <button type="submit">신청하기</button>
</form>
```

---

## 5. 성과 측정 지표

| 지표 | Phase 0 목표 | Phase 1 목표 |
|---|---|---|
| 대기자 이메일 수집 | 200명 | 2,000명 |
| 랜딩 페이지 방문자 | 1,000 UV | 10,000 UV |
| 이메일 오픈율 | - | 40%+ |
| App Store 다운로드 | - | 500+ (출시 1주) |
| 30일 리텐션 | - | 40%+ |

---

## 6. 주요 메시지 프레임

**의대생에게**: "시험·국시 준비에 필요한 가이드라인을 한 앱에서. 무료."

**전공의에게**: "당직 중 흉통 케이스? 30초 안에 ESC 가이드라인 + 보험 코드까지."

**임상의에게**: "개정된 가이드라인을 자동 알림으로. 분과별 맞춤 구독."

---

## 7. Phase 0 배포 계획 (2026-05-02 기준)

### 현재 구성

| 역할 | URL | 기술 |
|---|---|---|
| 랜딩 사이트 | `guideone-landing.surge.sh` (배포 예정) | Next.js 15 static export → `web/out/` |
| 앱 (개발) | `http://localhost:8081/(tabs)/` | Expo web build → `mobile/dist/` |
| 앱 (배포 예정) | `app.guideone.app` | Expo EAS hosting 또는 Fly.io |

### 랜딩 → 앱 연결 방식

- `NEXT_PUBLIC_APP_URL` 환경 변수로 앱 URL 주입.
- 기본값: `http://localhost:8081/(tabs)/` (개발 환경).
- NavBar + Hero CTA "앱 시작하기" 버튼 → `target="_blank"` 로 앱 새 탭 오픈.
- "앱 미리보기" 섹션: iframe으로 앱 인터랙티브 임베드 (X-Frame-Options 차단 시 캡션+링크 fallback).

### Phase 0 배포 순서

```bash
# 1. 랜딩 빌드 + Surge 배포
bash scripts/deploy-landing.sh
npx surge web/out guideone-landing.surge.sh

# 2. Expo 앱 서빙 (개발 환경)
cd mobile && npx serve dist -p 8081

# 3. 앱 URL을 Surge 배포 후 .env.local에 업데이트
#    NEXT_PUBLIC_APP_URL=http://localhost:8081/(tabs)/
#    → 나중에: https://app.guideone.app
```

### Phase 1 단일 도메인 전환 계획

Phase 1에서 Cloudflare Pages 또는 Vercel을 통해 단일 도메인으로 통합:

```
guideone.app          → 랜딩 (web/out)           Vercel / Cloudflare Pages
app.guideone.app      → Expo 웹 앱               EAS Hosting 또는 Fly.io
api.guideone.app      → FastAPI 백엔드            Fly.io (Tokyo → Seoul)
```

- `target="_blank"` 제거 → 단일 도메인 내 앱으로 라우팅 (`/app` prefix).
- iframe 미리보기 `src` → `https://app.guideone.app` (CORS + X-Frame 정책 조율 필요).
- Cloudflare Workers로 `/app/*` 트래픽을 EAS 앱으로 프록시 가능.
