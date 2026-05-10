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

## 검토 체크리스트

- [ ] 1024 × 500 정확히 (Play Console 자동 거부됨, 1px 라도 다르면)
- [ ] 텍스트가 텍스트 안전 영역 내
- [ ] "의료기기" "진단" "처방" 단어 X
- [ ] 한국어 표기 정확
- [ ] 브랜드 컬러 일치 (#059669)
- [ ] 1MB 이하
