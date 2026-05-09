# Mobile Native Deploy Guide — EAS Build + Submit

> **상태**: 2026-05-10. Phase 0 → Phase 1 전환. 첫 native 빌드부터 정식 스토어 출시까지.

GuideOne 의 native iOS/Android 앱은 **EAS Build** (Expo cloud) 가 빌드하고 **EAS Submit** 이 App Store / Play Store 에 제출. macOS 없이도 iOS 빌드 가능.

자동화 워크플로우: [`.github/workflows/eas-build.yml`](../.github/workflows/eas-build.yml) (수동 trigger).

---

## 사전 준비 (사용자 작업, ~3-5일)

### 1) Expo 계정 (1분, 무료)

1. https://expo.dev → Sign up (GitHub OAuth)
2. Username 메모 (예: `ingo-lab`) — `app.json` 의 `owner` 와 일치해야 함

### 2) EAS CLI 설치 + 로그인 (1분)

```bash
npm install -g eas-cli
eas login
```

### 3) EAS 프로젝트 link (1분)

```bash
cd mobile
eas init --id  # 새 프로젝트 ID 발급 + app.json 자동 업데이트
```

→ `app.json` 의 `extra.eas.projectId` 와 `updates.url` 이 자동 채워짐. commit:
```bash
git add mobile/app.json
git commit -m "chore: link EAS project"
git push origin main
```

### 4) Apple Developer 가입 ($99/년, ~1-3일 본인인증)

https://developer.apple.com/programs/enroll → Individual 또는 Company.

**한국 사용자 주의**:
- 본인인증 1-3일 (DUNS 번호 회사면 별도)
- 신용카드 결제 — 환불 불가
- 가입 후 App Store Connect 접근 가능

가입 후 메모할 정보:
- Apple ID (이메일)
- Team ID (Membership 페이지)
- App-specific password (https://appleid.apple.com → Sign-In and Security → App-Specific Passwords)

### 5) App Store Connect — Bundle ID + 앱 생성 (10분)

1. https://appstoreconnect.apple.com → My Apps → "+" → New App
2. **Platform**: iOS
3. **Name**: `GuideOne — 임상 가이드라인`
4. **Bundle ID**: 새로 만들기 → `com.ingolab.guideone` (`app.json` 과 일치 필수)
5. **SKU**: `guideone-ios`
6. **Primary Language**: Korean
7. ASC App ID 메모 (앱 페이지 URL 의 숫자) → `mobile/eas.json` 의 `submit.production.ios.ascAppId` 채워야 함

### 6) Google Play Console 가입 ($25 일회, ~1일)

https://play.google.com/console/signup → 신청 + 카드 결제 → Google 검토 ~1일.

### 7) Play Console — 앱 생성 (10분)

1. Console → Create app
2. **App name**: `GuideOne — 임상 가이드라인`
3. **Default language**: 한국어
4. **App or game**: App
5. **Free or paid**: Free
6. Package name: `com.ingolab.guideone` (`app.json` 과 일치 필수)

### 8) Play Console — Service Account (자동 submit 용, 10분)

[공식 가이드](https://docs.expo.dev/submit/android/) 따라:
1. Play Console → Setup → API access
2. Create service account → Google Cloud Console 로 이동 → JSON key 다운로드 → `mobile/google-play-service-account.json` 으로 저장 (gitignored)
3. Play Console 에서 그 SA 한테 "Release manager" 권한 부여

> JSON key 는 절대 commit X. `.gitignore` 에 이미 `*.json` 패턴 있는지 확인.

### 9) GitHub Secrets 등록

```bash
# EAS 토큰 (expo.dev → Access Tokens → Create)
gh secret set EXPO_TOKEN --repo ingo-lab/Guideone --body "expo_xxxxxxxxxx"
```

---

## 첫 native 빌드 (1시간)

### 로컬 (개발자 본인 폰 테스트용)

```bash
cd mobile
eas build --platform ios --profile preview        # iOS simulator 빌드
eas build --platform android --profile preview    # Android APK
```

빌드 시작 → expo.dev 대시보드에서 진행 모니터링 → 끝나면 다운로드 링크.

- **iOS simulator build** (.tar.gz): macOS 시뮬레이터에서 드래그 앤 드롭으로 설치
- **Android APK**: 폰에 USB 또는 다운로드 후 sideload

### GitHub Actions (팀 공유용)

대시보드 → Actions → "EAS Mobile Build" → **Run workflow**:
- **Profile**: `preview`
- **Platform**: `all`
- 시작 → 빌드 완료까지 ~20분

---

## 베타 채널 — TestFlight + Play Internal

### iOS TestFlight

```bash
eas build --platform ios --profile production
eas submit --platform ios --latest
```

→ App Store Connect → TestFlight 탭 → Apple beta review (~24h) → 본인 + 베타 테스터 100명까지 초대.

### Android Play Internal

```bash
eas build --platform android --profile production
eas submit --platform android --latest
```

→ Play Console → Internal testing → 즉시 활성 (Apple 과 다르게 review 없음) → 베타 테스터 100명까지.

---

## 정식 출시 (Phase 1, ~1-2주)

체크리스트 — 출시 전 모두 완료:

### App Store (iOS)
- [ ] Screenshots: iPhone 6.5" (1284×2778) + 6.7" (1290×2796) + iPad 12.9" (2048×2732) — 각 5-10 장
- [ ] App icon 1024×1024 (이미 있음 ✓)
- [ ] Privacy Policy URL public 호스팅 (https://guideone.pages.dev/policies/privacy 같은)
- [ ] Marketing URL (https://guideone.pages.dev/landing/)
- [ ] Support URL (https://guideone.pages.dev/landing/support)
- [ ] Description (kr+en) — `docs/store/metadata.md` 참조
- [ ] Keywords (한국어, 100자 제한)
- [ ] Age rating questionnaire — Medical/Health 카테고리는 17+ 권장
- [ ] App Review Information: Demo 계정 정보 (베타 사용자 ID/PW), notes
- [ ] Export Compliance: encryption 사용 X (`ITSAppUsesNonExemptEncryption: false` 이미 설정 ✓)

### Play Store (Android)
- [ ] Screenshots: phone (16:9, 1920×1080) 5-8 장 + tablet
- [ ] Feature graphic 1024×500
- [ ] Short description (80자)
- [ ] Full description (4000자)
- [ ] Category: Medical → 검토 빡셈, Health & Fitness 도 고려
- [ ] Content rating questionnaire
- [ ] Target audience: 18+
- [ ] Privacy Policy URL
- [ ] Data safety form (수집하는 데이터 목록)
- [ ] App access (login required if true)

### 의료기기 회피 가드 (둘 다)
- [ ] Description 에 "권고/시행/처방" 같은 액션 동사 X (F250 lint 가 코드는 막지만 metadata 도 같은 톤)
- [ ] "진단 도구 X / 학습 레퍼런스" 명시
- [ ] 면책 (`policies/medical-disclaimer-ko.md`) 링크
- [ ] First-launch onboarding 에 면책 동의 체크박스

---

## 트러블슈팅

### `eas init` 실행 시 owner 불일치
- `app.json` 의 `owner: "ingo-lab"` 가 expo.dev 의 본인 username 과 일치해야 함

### iOS 빌드 실패 — credentials 에러
- `eas credentials` 명령으로 push notification cert / distribution cert 자동 생성 가능
- Apple Developer 계정의 2FA 가 켜져 있어야 함

### Android 빌드 실패 — keystore
- 첫 빌드 시 EAS 가 자동 생성 (managed). 수동 keystore 사용 시 `eas.json` 의 build profile 에 `credentialsSource: local` 명시.

### Submit 실패 — App Store Connect 거부
- TestFlight 도 Apple 의 (가벼운) review 통과해야 함. 의료 앱 거부 사유 top 3:
  1. Privacy policy 누락 또는 데이터 수집 항목 불일치
  2. 의료기기 인증 (식약처 등) 미증명 (← 우리는 SaMD 회피 전략으로 회피 — Description 에 명확히 "Reference / Education tool" 명시)
  3. App icon / screenshots 가 의료 행위처럼 보이는 표현

### EAS Update (OTA)
- 코드 (JS) 만 변경 시 native 재빌드 X. `eas update --branch production` 으로 즉시 배포.
- Native 모듈 추가 / app.json 변경 시는 재빌드 필수.

---

## 참고 명령

```bash
# EAS 프로젝트 정보
eas project:info

# 빌드 목록
eas build:list

# Credentials 관리
eas credentials

# OTA 업데이트
eas update --branch production --message "fix: Round 110 prod fix"

# Submit 상태
eas submit:list
```
