# GuideOne

> 한국·글로벌 학회 임상 가이드라인을 통합 substrate 로, 의대생·임상의·연구자가 segment 별 view 로 사용하는 모바일 앱.

🩺 학회 가이드라인 + 한국 보험·급여 layer + 임상 노하우 — 한 화면에서.

---

## 무엇

**의대생/전공의/임상의가 임상실습·당직·외래 중에 학회 가이드라인을 30초 안에 찾아보는 도구.** UpToDate가 비싸고 영어이고 한국 임상 안 맞는 빈 자리를 메움.

**차별화 4축**:
1. 한국 학회 가이드라인 통합 (대한심장학회, KDA, 대한내과학회 등 10대 학회) — 글로벌 경쟁자 절대 못 함
2. 보험·급여 layer 자동 부착 (HIRA 고시 + EDI 코드 + 자기부담률) — 글로벌 경쟁자 절대 못 함
3. 자동 업데이트 추적 (가이드라인 개정 알림 + diff)
4. 임상 노하우 레이어 (의국·교수·전공의 코멘트, Phase 3+)

---

## 누구를 위해

- 본과 3-4학년: 임상실습 동반자 + 국시 출제 매핑
- 인턴 / R1-R2: 새벽 당직 빠른 참조 + 보험 적용
- R3-R4 / fellow: 본인 분야 가이드라인 개정 추적
- 임상의: 빠른 reference + 보험 코드
- 연구자: 가이드라인 갭 → 연구 아이디어 (v2)

---

## 가격 (계획)

- 의대생 무료 (학습 모드 + 검색)
- 인턴/실습생 1년 무료 (전체 기능)
- 의사 월 9,900원
- 의국·병원 인당 월 7,000원
- 학회 후원 시 공식 endorsement 협의

광고: 의약품·의료기기 광고 X. 학회/학술대회 알림만 허용.

---

## 의료 면책

본 앱은 의료기기가 아니며, 진단·치료 결정 도구가 아닙니다. 모든 진료 판단은 자격 있는 의료진의 책임입니다.

자세한 내용: [policies/medical-disclaimer-ko.md](./policies/medical-disclaimer-ko.md) · [English](./policies/medical-disclaimer-en.md)

---

## 디렉토리 구조

```
.
├── CLAUDE.md                       # 매 Claude 세션 자동 로드되는 프로젝트 brief
├── README.md                       # 이 파일
├── features.json                   # v1.0 features 50+ (acceptance criteria)
├── .claude/                        # Atelier+ agents · commands · settings
│   ├── agents/                     # 35개 specialist agents
│   ├── commands/                   # /new-app, /add-feature, /ship-it, /debug-parallel, /status
│   └── settings.json               # 권한 + 훅
├── docs/
│   ├── 00_ORIGINAL_BRIEF.md        # Darren 기획안 (source of truth)
│   ├── 01_ATELIER_PLAN.md          # Atelier+ 비판적 분석 + 35명 활성화
│   ├── PRD.md                      # Product Requirements Document
│   ├── ARCHITECTURE.md             # 스택 + 데이터 모델 + API + 다이어그램
│   └── DESIGN.md                   # 디자인 토큰 + 14개 화면 + 컴포넌트 시스템
├── content/
│   └── samples/
│       ├── stemi-card.json         # STEMI 가이드라인 카드 sample
│       └── stemi-insurance-cards.json # STEMI 약·시술 보험 카드 sample
├── policies/
│   ├── privacy-policy-ko.md        # 개인정보처리방침 (PIPA)
│   ├── medical-disclaimer-ko.md    # 의료 면책 고지
│   ├── medical-disclaimer-en.md
│   └── terms-of-service-ko.md      # 이용약관
├── scripts/
│   └── setup.sh                    # 시험 후 1번 실행하면 전체 scaffold
├── mobile/                         # Expo + React Native (setup.sh 실행 후)
└── backend/                        # FastAPI (setup.sh 실행 후)
```

---

## 시작하기

### 시험 끝나고 (5월 초)

```bash
cd "0 Guideone"
bash scripts/setup.sh
```

스크립트가 자동으로:
- git init + GitHub remote (`ingo-lab/Guideone`)
- `.gitignore` + `.env.example`
- `.claude/` Atelier agents·commands·settings
- `mobile/` Expo 스캐폴드 + 핵심 deps
- `backend/` FastAPI 스캐폴드 + venv + deps
- 첫 commit 준비 (push 는 사용자 직접)

### 사전 준비 (시험 후 등록)

| 서비스 | 비용 | 우선순위 |
|---|---|---|
| Apple Developer Program | $99/년 | iOS 출시 직전 |
| Google Play Console | $25 1회 | Android 출시 직전 |
| Supabase | 무료 → Pro $25/월 (Seoul region) | 즉시 |
| Fly.io | 무료 tier | 즉시 |
| Anthropic API | $50/월 estimate | 즉시 |
| OpenAI API (embeddings) | $5-10/월 estimate | 즉시 |
| Sentry | 무료 tier | 즉시 |
| Kakao Developers | 무료 | 봇 빌드 직전 |

총 월 ~$80 (출시 전), ~$120 (출시 후, 사용자 1,000명까지)

---

## 로드맵 (12개월)

| 기간 | Phase | 내용 |
|---|---|---|
| M0 (시험 전) | Phase 0 사전 | ✅ PRD/ARCH/DESIGN/policies/sample 작성 완료 |
| M1-3 | Phase 1 MVP | 학회 5개 가이드라인 디지털화 + 한/영 검색 + 보험 layer + 학습 + 카톡 봇 |
| M4-6 | Phase 2 자동화 | 큐레이션 알림 + 글로벌 가이드라인 5개 + 영상·논문 라이브러리 + 키워드 매칭 |
| M7-9 | Phase 3 노하우 | 댓글·평판·익명 노하우 레이어 + CNU 의국 1곳 pre-launch |
| M10-12 | Phase 4 Publish | App Store + Google Play 정식 출시 + 의국 비공개 채널 + 의사면허 검증 |

자세한 내용: [docs/01_ATELIER_PLAN.md](./docs/01_ATELIER_PLAN.md)

---

## 팀

- **PM**: Darren ([@bokeumi03](mailto:bokeumi03@gmail.com))
- **Atelier+ 35명**: orchestrator + product-manager + solution-architect + ui-ux-designer + 6 build specialists + 4 quality + 2 meta + 5 ideation + 5 validation + 7 GuideOne 신규 (content/insurance/legal/partnership/community/pipeline/vector/publish)
- **공동 창업자 / 의학 콘텐츠팀 / 학회 협력**: TBD (시험 후 모집)

---

## License

(TBD — 시험 후 결정. 권장: 상업적 비공개 + 가이드라인 데이터는 학회 라이선스 별도)

---

## 문의

privacy@guideone.app · [Issues](https://github.com/ingo-lab/Guideone/issues)

---

🩺 **본 앱은 의료기기가 아닌 학습·참고 도구입니다.**
