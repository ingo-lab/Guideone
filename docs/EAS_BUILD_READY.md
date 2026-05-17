# EAS Build 준비 상태 + 첫 빌드 체크리스트

> **목적**: 사용자가 Apple Developer / Google Play 가입 완료 시점부터 첫 TestFlight + Play Internal 빌드까지의 정확한 step-by-step procedure.
>
> **R185 시점 코드 readiness**: 99% (config 4 profile + submit pre-configured + identifiers locked + 5,957 mobile tests pass)
>
> **남은 3 사용자 정보 입력 항목**:
> 1. `eas init` → projectId 발급 → `app.json` 자동 교체
> 2. Apple Developer 정보 → `eas.json` submit.production.ios
> 3. Google Play service account JSON → `mobile/google-play-service-account.json`

---

## 한 장 그림 — EAS Build Lifecycle

```
사용자 ─────────> EAS Cloud ────────> Build Artifact ───────> Store
가입+결제          Build job (~20분)    .ipa / .aab           review
   │                  │                   │                    │
   │                  v                   v                    v
   ├──> Apple Developer ($99)          TestFlight upload    Apple review
   │      + ASC App ID                  (auto via submit)    1-3 days
   │                                                          │
   └──> Google Play Console ($25)      Play Internal track  Play Internal
          + service account JSON       (auto via submit)     즉시
```

**자동화 핵심**: `eas.json` 의 `submit` 섹션이 빌드 완료 후 store 업로드 자동화. 사용자는 store 측 검수 응답만 기다리면 됨.

---

## 코드 readiness 검증 (R185 시점)

### `mobile/eas.json` ✅ 4 profile 준비
- **development**: simulator 빌드 + `EXPO_PUBLIC_DEMO_MODE=true` (dev 용)
- **preview**: simulator + APK + demo mode (스토어 검수 전 internal 배포용)
- **preview-device**: real device + APK (device 검증용)
- **production**: m-medium iOS + app-bundle Android + `EXPO_PUBLIC_DEMO_MODE=false`

### `mobile/app.json` ✅ identifier 등록
- name: `Guideone`
- slug: `guideone`
- version: `1.0.0` (autoIncrement 활성화로 빌드마다 증가)
- iOS bundleIdentifier: `com.ingolab.guideone`
- Android package: `com.ingolab.guideone`
- **TBD**: `extra.eas.projectId` (사용자 액션 후 자동 교체)

### `scripts/check-play-store-readiness.sh` ✅ 사전 검증 자동화
사용자 액션 전 실행:
```bash
bash scripts/check-play-store-readiness.sh
# 검증 항목: store metadata, screenshots, data safety form, content rating, etc.
```

### `scripts/setup-eas-android.sh` ✅ Android one-time setup
```bash
bash scripts/setup-eas-android.sh
# Android keystore + service account 등록 자동화
```

---

## 사용자 액션 1 — Apple Developer 가입

### Apple Developer 가입 ($99/년)
1. https://developer.apple.com → "Enroll"
2. Apple ID 로그인 → Individual 또는 Organization 선택 (Organization = D-U-N-S 번호 필요)
3. **본인 인증**: Apple 이 1-3일 검증
4. 가입 완료 후 Team ID 확인 (Account → Membership)

### App Store Connect 앱 생성
1. https://appstoreconnect.apple.com → My Apps → "+" → New App
2. Platform: iOS, Name: `Guideone`, Bundle ID: `com.ingolab.guideone`
3. SKU: `guideone-001` (임의 unique)
4. ASC App ID 확인 (Apps → Guideone → App Information → Apple ID)

### `mobile/eas.json` submit 정보 입력
```json
{
  "submit": {
    "production": {
      "ios": {
        "appleId": "<your-apple-id>@example.com",
        "ascAppId": "1234567890",
        "appleTeamId": "ABC123XYZ4"
      }
    }
  }
}
```

3개 값 모두 Apple Developer / ASC 에서 발급된 실 값. 그 외 변경 없음.

---

## 사용자 액션 2 — Google Play Console 가입

### Google Play Console 가입 ($25 일회성)
1. https://play.google.com/console → 가입 + 신원 확인
2. Developer account 활성화

### Service Account 생성 (자동 submit 용)
1. Google Cloud Console → IAM → Service Accounts → Create
2. 이름: `eas-play-submit`
3. Roles: `Service Account User`
4. Keys → Add Key → JSON → 다운로드
5. 파일을 `mobile/google-play-service-account.json` 으로 저장 (gitignore 확인 — 이미 `.gitignore` 에 포함됨)

### Play Console 에서 service account 권한 부여
1. Play Console → Setup → API access
2. Choose existing service account → 위에서 만든 service account
3. 권한: Releases — `Admin` 또는 최소 `Release manager`
4. Apps: 전체 또는 `Guideone` 만

### Play Console 앱 생성
1. Play Console → All apps → Create app
2. App name: `Guideone`, Default language: 한국어
3. Application type: App
4. Free / Paid: Free (베타 시점)
5. Declarations 모두 체크 (개발자 정책, 미국 수출 컴플라이언스 등)
6. **Package name 입력**: `com.ingolab.guideone` (eas.json + app.json 과 일치)

---

## 사용자 액션 3 — Expo 계정 + EAS CLI

### Expo 계정 가입 (무료)
1. https://expo.dev → Sign up
2. CLI 설치:
   ```bash
   npm install -g eas-cli
   ```

### EAS init (worktree 에서)
```bash
cd mobile
npx eas init
```
**자동**:
- Expo project 자동 생성
- `app.json` 의 `extra.eas.projectId` 자동 교체 (TBD → 실 ID)
- account / owner 설정

---

## 첫 빌드 + Submit

### iOS TestFlight (Apple Developer 가입 + ASC 앱 생성 후)

```bash
cd mobile
npx eas build --platform ios --profile preview
```
- 첫 빌드: certificates / provisioning profile 자동 생성 (Y 선택)
- 빌드 시간: ~20분
- 결과: `.ipa` artifact + EAS Build 페이지 URL

빌드 완료 후 submit:
```bash
npx eas submit -p ios --latest
```
- TestFlight 에 자동 업로드
- App Store Connect 에서 "테스터 추가" → external testing 신청 (Apple 검수 1-3일)

### Android Play Internal (Google Play 가입 + service account 후)

```bash
cd mobile
npx eas build --platform android --profile preview
```
- 첫 빌드: Android keystore 자동 생성 (Y 선택)
- 빌드 시간: ~15분
- 결과: `.apk` artifact

빌드 완료 후 submit:
```bash
npx eas submit -p android --latest --track internal
```
- Play Internal 채널에 자동 업로드
- Play Console → Testing → Internal testing → 테스터 이메일 추가 (즉시 접근)

---

## Production 빌드 (베타 검증 완료 후)

```bash
# 둘 다 한 번에 (parallel)
npx eas build --platform all --profile production --auto-submit
```

**autoIncrement** 가 활성화되어 build number 자동 증가. Bundle (Android) + 코드 서명 production 인증서 사용.

---

## 검증 체크리스트

### 사용자 액션 전 ✅
- [x] `mobile/eas.json` 4 profile 정의됨 (development / preview / preview-device / production)
- [x] `mobile/app.json` bundleIdentifier + package 등록됨
- [x] EAS submit 자동화 config 준비됨
- [x] gitignore 에 `google-play-service-account.json` 포함됨
- [x] `scripts/check-play-store-readiness.sh` 사전 검증 스크립트 존재
- [x] R182 시점 5,957 mobile tests / 0 TS errors

### 사용자 액션 1: Apple Developer
- [ ] developer.apple.com 가입 + 결제 완료
- [ ] Team ID 확인
- [ ] App Store Connect 에서 Guideone 앱 생성
- [ ] ASC App ID 확인
- [ ] `eas.json` submit.production.ios 3개 값 입력

### 사용자 액션 2: Google Play
- [ ] play.google.com/console 가입 + 결제 완료
- [ ] Service account JSON 발급 + 다운로드
- [ ] `mobile/google-play-service-account.json` 저장
- [ ] Play Console 에서 API access 권한 부여
- [ ] Play Console 에 Guideone 앱 생성 (package `com.ingolab.guideone`)

### 사용자 액션 3: Expo + EAS
- [ ] expo.dev 가입
- [ ] `npm install -g eas-cli`
- [ ] `cd mobile && npx eas init` (projectId 자동 교체)

### 첫 빌드 검증
- [ ] iOS: `npx eas build --platform ios --profile preview` 성공
- [ ] iOS: `npx eas submit -p ios --latest` → TestFlight 업로드 확인
- [ ] Android: `npx eas build --platform android --profile preview` 성공
- [ ] Android: `npx eas submit -p android --latest --track internal` → Play Internal 업로드 확인
- [ ] 테스터 이메일 등록 (iOS external testing 신청 / Play Internal 직접 추가)

---

## 트러블슈팅 (예상되는 흔한 이슈)

### "Bundle identifier already in use" (iOS)
- 다른 Apple 계정에서 `com.ingolab.guideone` 사용 중. App Store Connect 에서 release-the-claim 또는 다른 identifier 선택.
- `app.json` 의 `ios.bundleIdentifier` + `eas.json` 의 submit + App Store Connect 모두 일치해야 함.

### "Package name already used" (Android)
- 같은 이유. Play Console 다른 계정에서 사용 중. 새 package name (예: `com.ingolab.guideoneapp`) 으로 전체 일치 변경.

### EAS Build credentials 자동 생성 실패
- Apple/Google 계정 인증 만료. `eas credentials` 명령으로 재인증.
- Apple: `eas credentials -p ios` → "All credentials" → 재발급

### "service account not authorized" (Android submit)
- Play Console → Setup → API access → service account 권한 확인
- Permissions 변경 후 24-48시간 대기 필요할 수 있음 (Google 알려진 propagation 지연)

### "app version is not greater than the latest version" (재빌드 시)
- `eas.json` production 에 `autoIncrement: true` 설정됨 → 자동 해결
- preview 빌드는 수동 증가 또는 `--clear-cache` 옵션

---

## R185 시점 코드 변경 요약

R185 는 **document-only**. EAS 자체 config 는 R116 부터 준비됨, R185 는 사용자 가이드 추가:
- `docs/EAS_BUILD_READY.md` (본 문서) ← 신규
- `docs/PHASE_1_BACKEND_WIRING.md` ← R185 신규
- `docs/HANDOFF.md` ← R185 갱신 (R136 → R185)
- `docs/PHASE_1_LAUNCH.md` ← R185 부분 갱신

코드 변경 0. 사용자 액션 unblock 즉시 실행 가능한 상태.

---

## 빠른 reference

- 자세한 모바일 배포: `docs/DEPLOY_MOBILE.md`
- 자세한 Play Store: `docs/DEPLOY_GOOGLE_PLAY.md`
- Backend 활성화: `docs/PHASE_1_BACKEND_WIRING.md`
- 전체 마일스톤: `docs/PHASE_1_LAUNCH.md`
- 워크플로우: `docs/WORKFLOW.md`
- 세션 인계: `docs/HANDOFF.md`
