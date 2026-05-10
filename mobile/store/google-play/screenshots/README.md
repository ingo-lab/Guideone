# Google Play 스크린샷

> Play Console → 그래픽 자료 → 휴대전화 스크린샷.
>
> 브랜드 자산은 부모 폴더에 코드로 정의되어 있다 —
> `../wordmark.svg` (240×60 벡터 wordmark) +
> `../feature-graphic.html` (1024×500 라스터화 가능한 프리뷰).
> 라스터화 절차는 `../feature-graphic-spec.md` 의 *Generation* 섹션 참고.

## 요구사항

| 항목 | 값 |
|---|---|
| 최소 개수 | 2장 |
| 최대 개수 | 8장 |
| 권장 비율 | 16:9 또는 9:16 (세로) |
| 최소 해상도 | 320 px (짧은 변) |
| 최대 해상도 | 3840 px (긴 변) |
| 파일 형식 | PNG, JPEG (24-bit) |
| 파일 크기 | 8 MB 이하 |
| 권장 사이즈 | **1080×1920** (Pixel 7 비례) |

## 디바이스별 폴더

```
mobile/store/google-play/screenshots/
├── phone/             # 9:16, 1080×1920 권장
│   ├── 01-home.png
│   ├── 02-search.png
│   ├── 03-calculator.png
│   ├── 04-dosing.png
│   ├── 05-tutor.png
│   ├── 06-mock-case.png
│   ├── 07-followup.png
│   └── 08-rounds.png
├── tablet-7/          # 7인치 태블릿 (선택)
└── tablet-10/         # 10인치 태블릿 (선택)
```

## 추천 스크린샷 흐름

베타 출시 시 8장 권장 (각 화면이 베타 핵심 가치 전달):

1. **홈 — 인사 + 회진 진입** — "오늘 뭘 봐야 하는지" 명확
2. **임상 검색 — 가이드라인 인덱스** — 60+ 학회 메타데이터
3. **점수 계산기 — CHA₂DS₂-VASc** — 27종 중 대표
4. **약물 용량 참고 — Vancomycin** — 신기능 조정 표시
5. **AI 의학 튜터 — 개념 설명** — 교과서 챕터 안내 강조
6. **모의 케이스 시뮬레이션** — `🎓 학습용 가상 케이스` 배지 보임
7. **메모 + Follow-up** — "오늘 확인할 것" 위젯
8. **회진 모드** — 환자 N명 일괄 정리

## 캡처 방법

### Expo dev (개발 단계)

```bash
cd mobile
npx expo start
# → 시뮬레이터에서 화면 이동 후 cmd+s (iOS) / power+vol-down (Android)
```

### EAS preview build (실제 디바이스)

```bash
eas build --profile preview-device --platform android
# → APK 다운로드 → 실제 폰에 설치 → 캡처
```

## 텍스트 오버레이 (선택)

스토어 listing 상단 노출용 6장에는 한글 caption 추가 권장:

| # | Caption |
|---|---|
| 1 | "한국 임상지침 60+ 학회 인덱스" |
| 2 | "27종 점수 계산기" |
| 3 | "약물 용량 참고 (가이드라인 기준)" |
| 4 | "AI 의학 튜터" |
| 5 | "모의 케이스 학습" |
| 6 | "회진 + 메모 + Follow-up" |

도구: Figma 무료, https://www.previewed.app/, Screenshot Maker (Adobe Express)

## 검토 체크리스트

- [ ] 8장 (phone) 모두 1080×1920 또는 동일 비율
- [ ] 환자 식별정보 표시 X (실명 X, 익명 라벨만)
- [ ] 면책 푸터 ("본 앱은 의학 참고용..." ) 적어도 1-2 장에 보임
- [ ] 한국어 UI 일관성
- [ ] 다크 모드 / 라이트 모드 일관성 (한 모드로 통일 권장 — 라이트)
- [ ] 시계 시간 통일 (예: 09:41 — 애플 관례지만 깨끗해 보임)
- [ ] 배터리 100%, 신호 풀
