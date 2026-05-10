# Google Play Store 출시 가이드

> **상태**: 2026-05-10. Apple Developer 가입 전 (비용 절감) Google Play 먼저 출시하는 전략.
> **타깃**: Internal Testing → Closed Testing → Open Testing → Production 점진 출시.

GuideOne Android 앱을 Google Play Store 에 출시하는 전체 프로세스. EAS Build + EAS Submit 자동화 기반.

자동화 워크플로우: [`.github/workflows/eas-build.yml`](../.github/workflows/eas-build.yml)
EAS 설정: [`mobile/eas.json`](../mobile/eas.json)

---

## 비용 정리

| 항목 | 비용 | 비고 |
|---|---|---|
| Google Play Console 가입 | **$25 1회** | 평생 1회. 신용카드 등록만 |
| EAS Build | 무료 30 builds/월 | Android app-bundle = 1 build |
| Internal Testing | **무료** | 100 명 까지, 심사 없음 |
| Production 출시 | **무료** | 첫 출시 시 review 1-7일 |

**Apple 비교**: Apple Developer Program $99/년 + EAS iOS build 시간 더 길음 → 베타 단계 Google Play first 정당화.

---

## 사전 준비 (1회, ~1-2시간)

### 1) Google Play Console 계정 생성

1. https://play.google.com/console/signup 접속
2. **개인 계정** vs **조직 계정** 선택
   - **권장: 조직 계정** (`INGO Lab` 명의) — 추후 팀 추가 가능, 비즈니스 신뢰도
   - 개인 계정 → 조직으로 변경 불가 (재가입 필요)
3. 등록 비용 $25 결제 (1회)
4. D-U-N-S 번호 등록 (조직 계정만, 무료 발급 ~1주)
5. 신원 확인 — 정부 발급 신분증 + 주소 증빙 (~1-3일)

### 2) 앱 등록

Play Console → "앱 만들기":
- **앱 이름**: GuideOne
- **기본 언어**: 한국어 (ko-KR)
- **앱 또는 게임**: 앱
- **무료 또는 유료**: 무료
- **선언**:
  - ✓ 앱이 Google Play 정책을 준수합니다
  - ✓ 앱이 미국 수출법을 준수합니다

이후 다음 항목들을 완료해야 출시 가능:
- 앱 액세스 (어떤 기능에 로그인 필요한지)
- 광고 (없음)
- 콘텐츠 등급 (IARC 설문)
- 타깃 사용자층
- 데이터 보안
- 정부 앱 (해당 없음)
- 뉴스 앱 (해당 없음)
- COVID-19 추적 앱 (해당 없음)
- 앱 설명서 (스토어 등록정보)

각 항목 답안 → [`mobile/store/google-play/`](../mobile/store/google-play/) 의 메타데이터 파일들 참고.

### 3) EAS 프로젝트 초기화

`mobile/app.json` 의 `extra.eas.projectId` 가 `"TBD-replace-after-eas-init"` 으로 되어 있음. 실제 프로젝트 ID 발급 필요.

```bash
cd mobile
npm install -g eas-cli  # 미설치 시
eas login                # Expo 계정 로그인
eas init                 # ingo-lab/guideone 프로젝트 생성
                         # → app.json 의 projectId 자동 갱신
                         # → updates.url 도 자동 갱신
```

확인:
```bash
cat app.json | grep -A2 '"eas"'
# {
#   "projectId": "abcd1234-..."  ← TBD 가 사라져야 함
# }
```

### 4) Service Account 생성 (Play Console API)

`eas submit` 이 Play Console 에 자동 업로드하려면 service account JSON 키가 필요.

**Step 1**: Google Cloud Console 에서 service account 생성
1. https://console.cloud.google.com → 새 프로젝트 (`guideone-play`)
2. APIs & Services → Library → "Google Play Android Developer API" 활성화
3. IAM & Admin → Service Accounts → Create Service Account
   - 이름: `play-deploy`
   - 역할: 일단 빈 상태로 생성
4. 생성된 SA → "Keys" 탭 → Add Key → JSON → 다운로드
   - 파일을 `mobile/google-play-service-account.json` 으로 저장
   - **절대 git commit X** (`.gitignore` 에 이미 등록됨)

**Step 2**: Play Console 에서 권한 부여
1. https://play.google.com/console → Settings → API access
2. "Link a project" → 위에서 만든 GCP 프로젝트 연결
3. Service accounts 섹션에서 `play-deploy` 찾기 → "Grant access"
4. 권한:
   - ✓ View app information and download bulk reports
   - ✓ Manage testing tracks (internal/closed/open)
   - ✓ Release apps to testing tracks
   - ✓ Release to production (단, 처음에는 internal 만 권장)
5. "Apply" → 저장

### 5) 스토어 등록정보 (Store Listing) 작성

Play Console → 메인 스토어 등록정보 페이지에서 입력:

| 항목 | 출처 | 필수 |
|---|---|---|
| 앱 이름 (50자) | [`metadata-ko.md`](../mobile/store/google-play/metadata-ko.md) | ✓ |
| 간단한 설명 (80자) | 같은 파일 | ✓ |
| 자세한 설명 (4000자) | 같은 파일 | ✓ |
| 앱 아이콘 (512×512) | `mobile/assets/images/icon.png` 자동 사용 | ✓ |
| 그래픽 이미지 (1024×500) | [`feature-graphic-spec.md`](../mobile/store/google-play/feature-graphic-spec.md) | ✓ |
| 휴대전화 스크린샷 (최소 2장, 9:16) | `mobile/store/google-play/screenshots/phone/` | ✓ |
| 7인치 태블릿 스크린샷 | 동일 폴더의 `tablet-7/` | 선택 |
| 10인치 태블릿 스크린샷 | 동일 폴더의 `tablet-10/` | 선택 |
| 카테고리 | "의료" | ✓ |
| 태그 | 의료, 교육, 참고, 한국 | 선택 |
| 이메일 | bokeumi03@gmail.com | ✓ |
| 웹사이트 | https://guideone.app | 선택 |
| 개인정보처리방침 | https://guideone.app/privacy | ✓ |

### 6) 데이터 보안 양식

Play Console 의 "데이터 보안" 섹션 입력. 답안 → [`data-safety-form.md`](../mobile/store/google-play/data-safety-form.md)

GuideOne 의 핵심 답변:
- **개인정보 수집**: 이메일, segment(역할/분과)
- **저장 위치**: 디바이스 + 서버 (Supabase)
- **3rd party 공유**: Anthropic (Claude API, 검색 쿼리만), 광고 X
- **암호화**: 전송 (HTTPS) + 저장 (서버 측)
- **삭제 요청**: 앱 내 "데이터 삭제" 메뉴 + 이메일

### 7) 콘텐츠 등급 설문

IARC 설문 → [`content-rating.md`](../mobile/store/google-play/content-rating.md) 답안 사용. 예상 등급: **"3세 이상" (Everyone)** + "사용자 생성 콘텐츠" 부가 표시.

### 8) 타깃 사용자층

- 만 14세 이상 (한국 PIPA 가입 연령 기준 일치)
- 의료 전문가 대상이지만 공개 출시 — 일반인도 다운로드 가능

### 9) 앱 액세스 권한 설명

Play Console 가 reviewer 가 테스트할 때 사용할 데모 계정 요구:
- 데모 이메일: `demo@guideone.app` (별도 생성)
- 데모 비밀번호: 별도 secure 채널로 전달
- 또는 "이 앱은 회원가입 없이 사용 가능합니다" 체크 (Phase 0 데모 모드)

---

## 첫 출시 (Internal Testing)

### 1) 빌드 + 제출

```bash
cd mobile
# Android only, production profile
eas build --profile production --platform android --non-interactive --no-wait
# → EAS 클라우드에서 빌드. ~10분 소요. 완료 시 .aab 파일 생성.

# 빌드 완료 후 자동 submit
eas submit --platform android --latest --non-interactive
# → eas.json 의 submit.production.android 설정 사용
# → track: internal, releaseStatus: draft 로 업로드
```

또는 GitHub Actions 트리거:
- Actions → "EAS Mobile Build" → Run workflow
- profile: `production`, platform: `android`, autoSubmit: ✓

### 2) Play Console 에서 internal testing 활성화

업로드 직후 Play Console → Testing → Internal testing:
1. 새 release 가 "Drafts" 에 생김
2. **Release notes (한국어)** 작성:
   ```
   첫 베타 릴리스입니다. 핵심 기능:
   - 한국 임상진료지침 검색
   - 점수 계산기 27종
   - 보험 EDI/KDC 코드 참고
   - 메모 + Follow-up 추적
   ```
3. **Testers** 탭 → 이메일 리스트 또는 Google Groups 추가 (최대 100명)
4. "Save" → "Review release" → "Start rollout to internal testing"
5. 즉시 활성화 (심사 없음)

테스터에게 opt-in URL 공유:
```
https://play.google.com/apps/internaltest/1234567890123456789
```

### 3) 검증 체크리스트

테스터가 다음을 확인:
- [ ] 앱 다운로드/설치 정상
- [ ] 첫 실행 시 splash screen → onboarding 정상
- [ ] 주요 기능 동작 (검색, 계산기, 메모)
- [ ] 면책 푸터 모든 임상 화면에 표시
- [ ] crash 없음 (Play Console → Quality → Android vitals 모니터)

---

## Closed Testing (Promoting from Internal)

Internal 에서 1-2주 안정성 확인 후 → Closed testing 으로 promote.

1. Play Console → Closed testing → "Create new track"
2. Track 이름: `closed-alpha`
3. Internal testing 의 release 를 "Promote" 버튼으로 그대로 복사
4. Closed track 만의 testers 그룹 추가 (최대 무제한)
5. Closed testing 부터는 첫 출시 시 Google review 발생 (1-3일)

---

## Open Testing → Production

Closed 안정 → Open testing (누구나 가입 가능) → Production (정식 출시).

Production 출시 시 추가 review (3-7일):
- 정책 위반 점검 (의료 앱 카테고리 강화 점검)
- 면책 고지 적정성
- 개인정보처리방침 일치 여부

**의료 앱 특화 요구사항 (Play 정책)**:
- ✓ 진단·처방 자동 권고 X (F250 컴파일 enforce 로 충족)
- ✓ 면책 고지 모든 임상 화면 (F120 DisclaimerFooter 로 충족)
- ✓ 개인정보처리방침 https URL 게시
- ✓ 의료기기 인증 주장 X (앱 설명에 "의료기기 아닙니다" 명시)

---

## 트러블슈팅

### `eas submit` 실패: "Service account does not have permission"
- Play Console → Settings → API access → 해당 SA 권한 재확인
- 특히 "Manage testing tracks" 체크 필수

### Internal track 업로드 후 "앱 다운로드 안 됨"
- Tester 이메일이 Google 계정과 일치해야 함 (icloud.com 등 외부 메일 X)
- Tester 가 opt-in URL 클릭 후 "테스터로 가입" 클릭 필요
- 활성화 ~1시간 지연 가능 (Play Store 캐시)

### 앱 카테고리 거부됨 (Medical)
- 의료기기로 인식되지 않도록 설명 재작성 필요
- "참고용", "교육용" 단어 강조
- "진단", "처방", "권고" 단어 제거

### Target SDK 경고
- Play Store 는 매년 target SDK 상향 강제
- 2025년 8월부터 API 35 (Android 15) 필수
- Expo SDK 52 = API 34 → SDK 53+ 업그레이드 시점 모니터

---

## 자동화 스크립트

### 출시 준비 검증
```bash
bash scripts/check-play-store-readiness.sh
```

체크 항목:
- ✓ EAS project ID 가 TBD 가 아닌지
- ✓ google-play-service-account.json 존재
- ✓ 모든 필수 store metadata 파일 존재
- ✓ Privacy policy URL 응답 200
- ✓ android.versionCode 가 이전 build 보다 큰지

### 다음 build 의 versionCode 증가
EAS 가 자동 처리 (`autoIncrement: true` in eas.json production profile).

---

## 참고 링크

- [Google Play Console](https://play.google.com/console)
- [Play Console policies](https://play.google.com/about/developer-content-policy/)
- [EAS Submit docs](https://docs.expo.dev/submit/android/)
- [Internal Testing 공식 가이드](https://support.google.com/googleplay/android-developer/answer/9845334)
- 본 repo:
  - [mobile/eas.json](../mobile/eas.json) — 빌드/제출 프로필
  - [mobile/store/google-play/](../mobile/store/google-play/) — 스토어 자료
  - [.github/workflows/eas-build.yml](../.github/workflows/eas-build.yml) — CI 빌드
