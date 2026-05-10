# Feature Graphic — Play Store 메인 그래픽

> Play Console → 그래픽 자료 → 그래픽 이미지 (필수).
> 검색 결과 + 앱 페이지 상단에 노출되는 핵심 마케팅 자산.

## 요구사항

| 항목 | 값 |
|---|---|
| 크기 | **1024 × 500 px** (정확히) |
| 형식 | PNG 또는 JPEG (24-bit) |
| 파일 크기 | 1 MB 이하 |
| 텍스트 안전 영역 | 중앙 924 × 400 (좌우 50px / 상하 50px 여백) |

## 디자인 방향

### 컨셉 A: 미니멀 — 브랜드 + 핵심 메시지

```
┌────────────────────────────────────────────────────────┐
│                                                        │
│   [logo]   GuideOne                                    │
│                                                        │
│   한국 임상지침 + 점수 계산기 + 의학 학습              │
│                                                        │
│            의대생·인턴·전공의를 위한                   │
│            non-medical-device 참고 앱                  │
│                                                        │
└────────────────────────────────────────────────────────┘
```

- 배경: 브랜드 teal 그라데이션 (#059669 → #047857)
- 타이포: Pretendard Bold (한글) + Inter SemiBold (영문)
- 로고: 좌측 상단, 흰색
- "non-medical-device" 명시 — 출시 심사 통과율 향상

### 컨셉 B: 화면 미리보기

좌측 1/3 — 텍스트 카피 / 우측 2/3 — 앱 화면 모크업 3장 fan-out.

### 컨셉 C: 사용자 페르소나 일러스트

의대생/인턴/전공의 3인 일러스트 + 앱 아이콘 위에서 빛 발산. 인간미 강조.

## 추천: 컨셉 A (베타 단계)

1. 빠르게 만들 수 있음 (~30분)
2. 텍스트 명확 → 검색 시 "이게 뭔지" 즉각 전달
3. Phase 1 정식 출시 시 컨셉 B/C 로 업그레이드

## 제작 도구

- **Figma** (무료): https://www.figma.com/templates → "Google Play feature graphic" 검색
- **Canva**: https://www.canva.com → "Play Store" 템플릿
- **Adobe Express**: https://express.adobe.com

## 텍스트 카피 옵션

**한국어**:
- "한국 임상지침 + 점수 계산기"
- "의대생·전공의를 위한 의학 참고서"
- "GuideOne — 한국 의료진 옆자리 동료"

**영어 (영어 listing 시)**:
- "Korean Clinical Reference for Doctors"
- "Guidelines + Calculators + Cases"

## 색상 팔레트 (브랜드)

```
Primary (Emerald):    #059669  ← 메인
Primary Dark:         #047857  ← 그라데이션 끝
Background Light:     #FFFFFF
Text Primary:         #11181C
Text on Primary:      #FFFFFF
Accent (warm):        #F59E0B  ← CTA 액센트 (원형 강조)
```

## 출력 파일 위치

```
mobile/store/google-play/feature-graphic.png   # 1024×500
mobile/store/google-play/feature-graphic.svg   # 편집 원본 (선택)
```

## Generation (code-defined assets)

코드로 정의된 브랜드 자산이 같은 폴더에 들어 있다 — Figma/Canva 없이 PR
변경분으로 곧장 추적·갱신 가능.

| 파일 | 역할 |
|---|---|
| `wordmark.svg` | 240×60 벡터 wordmark — 칩, 헤더, 워크 등 어디든 사용 |
| `feature-graphic.html` | 1024×500 셀프-컨테인드 프리뷰 — Chrome 으로 라스터화 |

### Rasterize feature-graphic.html → feature-graphic.png

1. `mobile/store/google-play/feature-graphic.html` 을 Chrome 으로 연다
   (`open feature-graphic.html` 또는 `file://` 드래그-드롭).
2. 줌 100% 확인 — 보기 → 실제 크기 (`Cmd+0`).
3. DevTools (`Cmd+Option+I`) → Elements 탭 → `<div class="frame">` 선택.
4. `Cmd+Shift+P` → `Capture node screenshot` 실행.
5. 다운로드된 이미지가 정확히 1024×500 인지 확인 — `sips -g pixelWidth -g
   pixelHeight ~/Downloads/screenshot-*.png`.
6. `mobile/store/google-play/feature-graphic.png` 로 저장 (덮어쓰기 OK).
7. 1MB 이하 확인 — `du -h feature-graphic.png`. 초과 시 `pngquant` 또는
   `oxipng` 로 무손실 압축.

### Tweaking copy

`feature-graphic.html` 의 `.tagline-ko` / `.tagline-en` / `.badge` 텍스트만
바꾸면 PR 한 번으로 카피 A/B 가 가능. 그라데이션 색상은 `.frame` 의
`background` 속성 (`#084848 → #0F7575`) — 이는 디자인 시스템의
`--brand-700 → --brand-500` 와 일치.

## 검토 체크리스트

- [ ] 1024 × 500 정확히 (Play Console 자동 거부됨, 1px 라도 다르면)
- [ ] 텍스트가 텍스트 안전 영역 내
- [ ] "의료기기" "진단" "처방" 단어 X
- [ ] 한국어 표기 정확
- [ ] 브랜드 컬러 일치 (#059669)
- [ ] 1MB 이하
