# App Store / Play Store Metadata Draft

> **상태**: 2026-05-10. 초안. 출시 전 의료 검토자 + 변호사 sign-off 필수.
> **F250 SaMD 가드**: 모든 description 에 "권고·시행·처방" 동사 사용 X. "참조·학습·찾기" 만.

---

## App Store (iOS) — Korean

### App Name (30자 제한)
`GuideOne — 임상 가이드라인`

### Subtitle (30자 제한)
`의대생·전공의 학습 도구`

### Promotional Text (170자, 업데이트 시 자유롭게)
```
한국 임상 가이드라인 665개 + 약물 용량 계산기 + 점수 도구 + 보험 코드.
의대생·전공의·임상의를 위한 학습 레퍼런스 앱.
```

### Description (4000자)
```
GuideOne 은 한국의 학회별 임상 가이드라인 665개를 인덱싱한 학습 레퍼런스
앱입니다. 의대생, 전공의, 임상의의 학습과 참조 작업을 돕는 도구로,
진단·치료를 대신하지 않습니다.

【 주요 기능 】

▶ 가이드라인 검색 (665개 인덱스)
대한고혈압학회, 당뇨병학회, 신장학회 등 한국 학회의 공식 가이드라인을
키워드·증상·ICD-10 코드로 검색. 본문은 학회 공식 사이트로 직접 연결.

▶ 점수 계산기 (45개)
GCS, CHA2DS2-VASc, Wells Score, MELD 등 국제 표준 임상 점수 도구.
점수만 출력하며 진단·처방을 제시하지 않습니다.

▶ 약물 용량 계산기 (8개)
Cockcroft-Gault CrCl 기반 신장기능별 용량 참조. 메트포민, 반코마이신,
DOAC 등. 본 앱의 출력값은 학습용이며 처방의 근거가 아닙니다.

▶ 보험 코드 (138개 카드)
HIRA 의 한국 보험 코드 빠른 조회. 분기별 갱신.

▶ 회진/문진/동의서/노트 템플릿 (10개)
SOAP, SAMPLE, 수술/시술 동의서 골격. 학습 + 작성 보조용.

▶ 5개 모드 (실습생/인턴/레지던트/교수님/연구자)
역할별 홈 화면 + 알림 프로필 + 빠른 단축키.

【 의료기기·진단 도구 아님 】

GuideOne 은 식품의약품안전처의 의료기기 인증 대상이 아니며, 진단·치료
판단의 근거로 사용되지 않습니다. 임상적 판단은 반드시 면허 의사가 직접
수행해야 하며, 본 앱의 출력은 학습 및 참조 자료입니다.

【 개인정보 】

PHI (환자 정보) 입력은 권장하지 않습니다. 입력된 메모는 사용자 기기에만
저장되며 30일 후 자동 삭제됩니다 (PIPA 23조 준수).

【 학회 출처 】

모든 가이드라인은 학회 공식 사이트의 deep link 로 연결되며, 본문 자체는
앱 내에 저장되지 않습니다 (저작권 준수).

문의: support@guideone.app
```

### Keywords (100자 제한, 콤마 구분)
```
임상가이드라인,의대생,전공의,임상도구,점수계산기,임상점수,진료지침,약물용량,의료앱,KMLE
```

### Category
- Primary: **Medical** — Apple 카테고리, 의료 카테고리지만 우리는 학습 도구
- Secondary: **Education**

### Age Rating
**17+** — 의료 정보 카테고리. Apple 의 age rating questionnaire 응답:
- Medical/Treatment Information: Frequent/Intense → "Frequent"
- 그 외 모두 None

### Support URL
`https://guideone.pages.dev/landing/support`

### Marketing URL
`https://guideone.pages.dev/landing/`

### Privacy Policy URL
`https://guideone.pages.dev/policies/privacy-ko`

---

## App Store (iOS) — English (출시 후 추가)

### App Name
`GuideOne — Clinical Guidelines KR`

### Subtitle
`Reference for medical students`

### Description (요지)
```
GuideOne is a learning reference app indexing 665 Korean clinical guidelines
plus 45 score calculators, drug dose tools, and insurance codes for medical
students, residents, and clinicians.

NOT a diagnostic device. Output is for educational purposes only.
Clinical judgment must be made by licensed physicians.

[ Main features ]
...
[ Korean medical society sources only — Korean-language content ]
```

---

## Play Store (Android) — Korean

### Short description (80자)
```
한국 임상 가이드라인 665개 + 점수 계산기 45개 + 약물 도구. 학습 레퍼런스 앱.
```

### Full description (4000자) — App Store 와 같은 내용

### Category
- App category: **Medical**
- Tags: Education, Reference, Health & Fitness

### Content rating
- Target age: **18+**
- Medical: Reference content (not advice)

### Data safety form
- 수집 데이터: 사용자 입력 노트 (기기 로컬만, 서버 X)
- 공유 데이터: 없음
- 보안: HTTPS 전송, 30일 auto-purge
- 사용자 삭제 요청 가능 (앱 내 설정 → 데이터 초기화)

---

## Screenshots 가이드 (출시 전 작성 필요)

### iOS — 6.5" iPhone (1284 × 2778)
1. **Hero — 검색**: 가이드라인 검색 결과 화면. 위에 "665개 인덱스" 라벨.
2. **점수 계산기**: CHA2DS2-VASc 결과 화면. 점수만 표시, 권고 텍스트 X.
3. **약물 용량**: 메트포민 신장기능별 용량 참조. 면책 footer 보임.
4. **모드 선택**: 5 모드 (실습생/인턴/레지던트/교수님/연구자).
5. **템플릿**: SOAP 노트 자동 채움.
6. **오프라인**: 비행기 모드에서도 동작.

### Android — Phone (1080 × 1920) + Tablet
같은 6장 + 추가 1장 (Phone 만): "오늘의 가이드라인 큐레이션".

### Feature graphic (Play Store, 1024 × 500)
- 좌측: GuideOne 로고 + "한국 임상 가이드라인, 한 손에"
- 우측: phone mockup with search screen

---

## App Review Information (Apple)

### Sign-in required
- TestFlight 사용자에게 베타 코드 공유.
- Demo account: `reviewer@guideone.app` / `Reviewer2026!` (Apple reviewer 용 시연 계정)

### Notes
```
Reviewer notes:

GuideOne is an educational reference app for Korean clinical guidelines. It is
NOT a medical device per Korean MFDS classification, as it:
1. Does not provide diagnostic recommendations
2. Outputs scores/dosages without prescriptive language
3. Links to original society guidelines instead of redistributing content
4. Compile-time enforcement: TypeScript contract `recommendationKo: never`
   prevents action verbs (권고/시행/처방) in scoring tiers

All medical content is sourced from publicly available Korean medical society
publications (대한고혈압학회 et al.) via deep-links to official URLs.

Privacy: No PHI collected. User notes stored locally only with 30-day
auto-purge per PIPA Article 23.
```

---

## 출시 전 체크리스트

### 콘텐츠 검수
- [ ] 의료 reviewer (의사) 가 description 검토 + sign-off
- [ ] 변호사가 medical disclaimer + privacy policy 검토 + sign-off
- [ ] F250 컴파일 가드 통과 (mobile/ 코드 build green)
- [ ] F350 ESLint 룰 4개 통과

### 자산
- [ ] App icon 1024×1024 PNG (이미 있음)
- [ ] iOS screenshots 6장 (3 device sizes)
- [ ] Android screenshots 6장 + tablet
- [ ] Feature graphic (Play)
- [ ] Privacy policy URL public 호스팅 + 한/영 버전

### Metadata
- [ ] App Store: name, subtitle, keywords, description (한/영)
- [ ] Play Store: short + full description (한/영)
- [ ] Category: Medical (둘 다)
- [ ] Age rating: 17+ (iOS), 18+ (Android)

### 기술
- [ ] EAS production build 통과
- [ ] TestFlight + Play Internal 베타 5명+ 통과
- [ ] Crash-free rate ≥ 99.5% (Sentry)
- [ ] 면책 footer 100% 화면 통과
