# Persona Verification Log

> Per Rule B (CLAUDE.md). Each user-facing feature gets ≥5 persona daily-life impact assessments spanning ≥3 categories.
> Source: `content/personas/library.json` (141 personas, Round 122). Template per Rule D Doctor Persona (HR) prompt — (a) when they would open this, (b) what task it replaces, (c) friction it introduces, (d) one risk. 60-100 words per block, 해요체.

> Round 126 첫 검증 — 6 features × 5 personas = 30 mini-assessments. Categories covered: 실습생 / 인턴 / R1 / R2 / R3 / R4 / 교수님 / 연구자 (8/8).

---

## Feature: CR01 — AI 의학 튜터 (`useTutorAsk`)

> 학습용 Claude streaming Q&A. Network 실패 시 5개 curated 토픽 (CURB-65/qSOFA/CHA2DS2-VASc/당뇨/eGFR) keyword fallback. F120 면책 항상 주입.

### `stu-002` — 본과 4학년 KMLE prep (이ㅁㅅ)
- **(a) When**: 새벽 12시 KMLE 마이너 분과 야마 정리 중 CURB-65 기준치가 헷갈려서 켜요. "야마에 적힌 점수 cutoff 이 KATRD 가이드와 다르다"는 의심이 들 때.
- **(b) Replaces**: KMLE 강의 영상 되돌리기 + 동기 단톡방 질문 + Harrison 22판 색인 검색 3-step 을 한 번 질문으로.
- **(c) Friction**: Fallback 모드 진입 시 "오프라인 모드…" 문구가 답변 신뢰도를 떨어뜨려요. 5개 curated 토픽 외 질문은 generic 답변이라 결국 다시 검색해야 함.
- **(d) Risk**: AI 답변을 KMLE 정답으로 신뢰 → 실제 보드 microdetail (예: 호기율 cutoff) 놓쳐서 1점 차이로 떨어질 수 있어요.

### `intern-002` — 내과 ward 인턴 3개월차 (정ㅇㅇ)
- **(a) When**: 새벽 4시 80세 폐렴 입원 환자 progress note 작성 중, 내일 회진에서 attending 이 "왜 CURB-65 4점인데 ward 입원했냐" 물을까봐 미리 학습.
- **(b) Replaces**: R1 선배 카톡 깨우기 + UpToDate 한국 IP 차단 우회 + 한국형 CURB-65 vs PSI 분기 결정 표 검색.
- **(c) Friction**: 답변에 "Harrison Ch.121 참고"가 붙어도 새벽 ward 에 책이 없어서 reference 가 사실상 dead-end. 결국 deep link 안 따라감.
- **(d) Risk**: 선배 가르침 vs AI 답변 충돌 시 인턴이 attending 앞에서 AI 답을 인용 → 의국 신뢰 깎임.

### `r1-im-003` — 내과 R1 호흡기 분과 지망 (장ㅇㅇ)
- **(a) When**: 외래 5분 짬에 PSI Class III 환자 외래 vs 입원 결정 망설일 때, 빠른 sanity check 용도로.
- **(b) Replaces**: KATRD 2024 PDF 60 페이지 spinning + 호흡기 분과장 R3 카톡 ("바쁘세요?").
- **(c) Friction**: 외래 진료실 wifi 가 약해서 stream 끊기면 fallback 으로 떨어지는데, fallback 답변 길이가 짧아서 "이게 다야?" 싶어요.
- **(d) Risk**: AI 가 GINA / KATRD 가이드 cutoff 을 혼동한 답을 줄 경우 — Class III 잘못 admit 결정 → 병상 효율 저하.

### `r3-im-002` — 내과 R3 내분비 (박ㅇㅂ)
- **(a) When**: GLP-1 신약 (tirzepatide) 보드 임박 시 ESC/ADA 2025 변경점 빠른 lookup. 회진 사이 5분.
- **(b) Replaces**: ADA Standards of Care PDF 다운 + 분과장 메일 회신 대기 + 보드 카드 다시 정리.
- **(c) Friction**: GLP-1 / SGLT2 는 5개 curated 토픽 밖이라 generic 답변. 보드 prep 디테일 (renal cutoff 별 dose) 부족.
- **(d) Risk**: AI 의 "오프라인 모드" 답변이 ADA 2024 기준이라 환자에게 outdated info 적용 가능 — 보드 직전 잘못된 mental model 형성.

### `att-fm-001` — 가정의학과 교수 개원의 (신ㅎㅁ)
- **(a) When**: 외래 50명 중 35번째 환자, eGFR 32 인데 metformin 유지할지 묻는 환자에게 답하기 전 5초 sanity check.
- **(b) Replaces**: KAFM 만성질환 카드 종이책 + 약사 전화 + 기존 EMR 처방 history 회상.
- **(c) Friction**: 답변 길어서 외래 5분 환자에게 다 못 봐요. Top-line 1-line 만 원함. 면책 footer 2줄이 화면 차지.
- **(d) Risk**: 환자 앞 화면에 AI 답변 띄우면 환자가 "AI 가 진료" 라 오해 — 실비보험 회사 분쟁 시 chart 증거로 불리.

---

## Feature: CR02 — MCQ 문제풀이 (`useMcqGenerate`)

> 학습용 MCQ on-demand 생성 (Claude). Network 실패 시 bundled 5문제 fallback. Topic / specialty / difficulty / count 파라미터.

### `stu-001` — 본과 3학년 (김ㄱㄷ)
- **(a) When**: 회진 동행 후 자취방 새벽 1시. 오늘 본 STEMI 환자에 대해 5문제 풀고 자려고 켜요.
- **(b) Replaces**: KMLE 기출 PDF 검색 + 학원 강의 모의 풀이 + 동기 단톡 quiz 요청.
- **(c) Friction**: Network 실패 시 bundled 5문제만 — 매번 같은 문제 반복돼요. Spaced repetition 효과 떨어짐.
- **(d) Risk**: AI 가 만든 distractor 가 실제 KMLE 보다 쉬워서 false confidence — 모의고사에서 점수 무너짐.

### `stu-003` — 재수생 본4 (박ㅈㅎ)
- **(a) When**: 작년 약점 분과 (혈액종양) 매일 30문제 retention. 오전 7시 도서관 도착하자마자.
- **(b) Replaces**: 작년 모의고사 종이 인쇄본 다시 풀기 + KMLE 강의 시청 (시간 비용 큼).
- **(c) Friction**: bundled 5문제 fallback 은 retention 학습용으로 양 부족. 30문제 받으려면 network 필수인데 도서관 wifi 가 출렁여서 frustration.
- **(d) Risk**: AI 문제 난이도 분포가 실제 KMLE 와 달라서 — 재수생 입장에서 "쉬운 듯 어려운" 분포에 적응 못 함.

### `intern-001` — ER 인턴 1개월차 (최ㅇㅇ)
- **(a) When**: ER 야간 idle 30분 (대기 환자 0). 의국 컴퓨터 앞에서 외상 / 응급 5문제 quick drill.
- **(b) Replaces**: 응급의학 학회 케이스북 PDF + 선배 R3 의 "옛날 사진" 챌린지.
- **(c) Friction**: ER 컴퓨터에서 mobile 만 잘 돼서 화면 작음. 보기 4개 텍스트 길면 스크롤 필요 — drill 흐름 깨짐.
- **(d) Risk**: AI 문제 답이 실제 응급의학 protocol (e.g. 한국형 STEMI D2B) 과 다른 경우 — 인턴이 잘못된 reflex 형성.

### `r2-er-001` — 응급의학과 R2 (장ㅇㅇ)
- **(a) When**: 응급의학 보드 D-200, 야간 shift 사이 의국 침대에서 휴대폰 30문제 풀이.
- **(b) Replaces**: 응급의학 보드 카드 PDF + 학회 회원만 접근 가능한 모의고사.
- **(c) Friction**: 5문제 bundled fallback 은 의국 wifi 약할 때 매일 똑같이 나와요. Specialty='emergency' filter 가 generic 응급 답변만 줘서 R2 수준 부족.
- **(d) Risk**: 보드 prep 시간 한정 — AI 문제 풀이로 30분 쓰고 실제 보드와 거리 멀면 시간 낭비 (R2 시간이 가장 비쌈).

### `att-er-003` — 응급의학과 학회 이사 교수 (이ㅎㅈ)
- **(a) When**: 학회 정책 review 중, intern / R1 학습 도구로 적합한지 평가 차원에서 5문제 직접 풀어봄.
- **(b) Replaces**: 학회 주관 모의고사 + 출판사 ER 케이스북 평가.
- **(c) Friction**: 정책 평가자 입장에서 "AI 가 만든 문제" 가 학회 가이드 신뢰도와 충돌 우려. Disclaimer 문구가 학회 책임 회피용으로 보일 수 있어요.
- **(d) Risk**: 학회 임원이 "이 도구로 인턴이 잘못 학습" 사례 발견 시 학회 차원 endorsement 거부 → 채택 막힘.

---

## Feature: CR03 — Clinical 검색 (Claude-parsed `useClinicalSearch`)

> Unified search (가이드라인 + PubMed) — Claude 파싱. Empty fallback (배열 빈 채로) → 화면이 local index search 로 fallthrough. Hospital_specialty 파라미터 forward.

### `intern-001` — ER 인턴 1개월차 (최ㅇㅇ)
- **(a) When**: 새벽 3시 STEMI 의증, "흉통 + ST elevation V1-V3" 자연어 검색하고 싶을 때.
- **(b) Replaces**: KSC 가이드 PDF 검색 + UpToDate (한국 IP 차단) + 의국 R1 콜.
- **(c) Friction**: Network fallback 시 결과 0 — local index search 로 떨어지면 한국어 키워드만 매칭되어 "흉통 ST elevation" 같은 mixed 입력 시 결과 적어요.
- **(d) Risk**: 새벽 응급에 AI 가 PubMed 영어 RCT 결과 우선 노출 → 인턴이 한국 학회 가이드와 다른 protocol 시도 → D2B 지연.

### `r1-er-001` — 응급의학과 R1 (고ㅇㅇ)
- **(a) When**: 외상 활동 중 "다발성 갈비뼈 골절 + 폐좌상" 입력해서 5분 안에 1-pager.
- **(b) Replaces**: ATLS 한국형 매뉴얼 + 외상센터 R3 카톡 + 분과 콜.
- **(c) Friction**: Hospital_specialty='emergency' 필터 정확히 외상센터 결과만 주면 좋은데, 일반 ER 가이드까지 섞여서 "또 필터링" 노력 필요.
- **(d) Risk**: 다중 환자 상황에서 검색 1회당 1-2초 지연이 누적 — 분과 콜 5분 늦으면 trauma triage 실패 가능.

### `r1-obgy-001` — 산부인과 R1 (안ㅇㅇ)
- **(a) When**: BP 160/110 + headache 임산부 응급실 콜 받고 분만실 가기 전 magnesium 결정 sanity check.
- **(b) Replaces**: KSGOG 가이드 PDF + ACOG bulletin + 분과장 콜 (새벽 4시).
- **(c) Friction**: "preeclampsia" 영어 검색 vs "전자간증" 한국어 — cross-lingual 매칭이 약해서 결과 다름. 두 번 검색해야 안심.
- **(d) Risk**: AI 가 ACOG 2023 vs KSGOG 2025 차이 (magnesium loading dose) 무시한 답 — 신생아 toxicity 가능.

### `r3-im-003` — 내과 R3 종양 (송ㅎㅇ)
- **(a) When**: 항암 protocol 결정 회의 30분 전, "KRAS G12C non-small cell lung cancer second-line" 자연어 입력.
- **(b) Replaces**: NCCN 로그인 + ESMO 2024 abstract 검색 + 분과장 자료 폴더 뒤지기.
- **(c) Friction**: 종양은 specialty taxonomy 24개 중 oncology→internal_medicine fallback 매핑인데, 결과가 너무 generic IM 가이드라 종양 특화 부족.
- **(d) Risk**: PubMed 결과 우선 노출 시 한국 보험 인정 안 되는 신약 (e.g. sotorasib) 처방 의도 → 실제 처방 못 함 → 환자 신뢰 깎임.

### `researcher-001` — 임상연구 RCT designer (박ㄴㅁ 박사)
- **(a) When**: RCT protocol 작성 중 "atrial fibrillation rate vs rhythm control 2024-2026 RCT" PubMed 결과 모으기.
- **(b) Replaces**: PubMed 직접 검색 + Citation Manager 수동 import + 의대 도서관 librarian 의뢰.
- **(c) Friction**: 결과 형식이 "title + snippet" 만 — RCT design 에 필요한 sample size / endpoint 자동 추출 안 돼요.
- **(d) Risk**: Claude 파싱이 abstract 일부 누락한 채 snippet 줘서 — 연구자가 abstract 만 보고 protocol 인용 → 실제 paper 와 mismatch → IRB reject.

---

## Feature: RD01 — Rounds Mode 재설계 (Sticky CTA + 회진)

> Brand-700 헤더 + 진행률 바 + 5필터칩 (전체/신환/TODO/중환자/퇴원) + 환자 카드 (room# 사각형 + alias + 상태/긴급도 배지) + 하단 sticky CTA "다음 환자 N호로". PIPA 30일 hard-purge + alias guard.

### `intern-002` — 내과 ward 인턴 3개월차 (정ㅇㅇ)
- **(a) When**: 오전 7시 회진 시작 직전, 12명 ward 환자 30초 정리.
- **(b) Replaces**: 의국 화이트보드 + 종이 회진 list + EMR 환자 list 다중 탭.
- **(c) Friction**: PIPA aliasGuard 가 한국 성씨 100+ 개 차단해서 "이지원-1" 같은 alias 입력 시 거부 — 인턴이 입력 컨벤션 학습 시간 필요.
- **(d) Risk**: Sticky CTA "다음 환자 7호로" 클릭이 실수로 "퇴원" 환자에게 진행 → 회진 흐름 망가짐 + 동기 보면 망신.

### `r1-im-001` — 내과 R1 (윤ㅇㅇ)
- **(a) When**: 회진 lead 중, attending 도착 5분 전 12명 신환 / TODO / 중환자 분류로 발표 순서 결정.
- **(b) Replaces**: 의국 칠판 매직펜 정리 + R2 형 한테 "오늘 누구부터?" 질문.
- **(c) Friction**: 5필터칩 (전체/신환/TODO/중환자/퇴원) 이 중복 필터 안 됨 — "신환 + 중환자" 동시 보고 싶을 때 못 해요.
- **(d) Risk**: 진행률 바 (3/12) 가 attending 에게 "회진 절반 끝" 시각적 압박 — 실제로 8명 환자 중 4명 신환 추가되면 mental model 깨짐.

### `r2-im-002` — 내과 R2 호흡기 분과 (최ㅇㅎ)
- **(a) When**: 호흡기 ward 회진 시, R1 보조 받으며 환자 cards 빠르게 swipe.
- **(b) Replaces**: 분과 회의실 화이트보드 + EMR 다중 환자 탭 + 종이 회진 list.
- **(c) Friction**: 환자 card room# 사각형이 60×60 작아서 ward 침대 번호 4-digit (예: 7081A) 일부 잘림. Status pill 1개만 보여서 BiPAP + isolation 동시 환자 정보 부족.
- **(d) Risk**: PIPA 30일 purge 가 갑자기 데이터 삭제 → 다음 회진에 어제 환자 alias 재입력 필요 → 시간 낭비.

### `r3-er-001` — 응급의학과 R3 chief (후ㅇㅇ)
- **(a) When**: ER chief shift, 실시간 다중 환자 (12-20명) 상태 추적 — sticky CTA 로 다음 환자 이동.
- **(b) Replaces**: ER 보드 (화이트보드) + EMR 환자 list refresh + 콜 받은 환자 메모지.
- **(c) Friction**: ER 환자는 회진 모드보다는 trauma activation/STEMI 같은 우선순위 토글 필요. "퇴원" 필터는 ER 에 없는 개념.
- **(d) Risk**: ER 환자 alias 가 ward 회진과 충돌 (같은 alias 가 다른 환자) → chief 가 데이터 중복 정리 책임.

### `att-im-001` — 내과 교수 심장내과 펠로우 후 1년차 (최ㅇㅇ 교수)
- **(a) When**: 분과 회진 30-50명 환자 중 "오늘 cath 예정 + 심방세동 신환" 만 빠른 review.
- **(b) Replaces**: EMR 분과 환자 list + R3 의 카톡 update + 종이 회진 sheet.
- **(c) Friction**: 교수 입장에서 alias 시스템이 본인 주관 환자에게 매번 새 alias 부여하는 것이 비효율. Hospital EMR 환자 ID 와 sync 안 됨.
- **(d) Risk**: 교수 회진 후 R3 가 alias 이해 못 해서 "어떤 환자 말씀이세요?" 질문 → mental model 차이 → 회진 후 R3 업무 누락.

---

## Feature: GL02 — Guidelines 5-type filter + society icon

> 5필터칩 (가이드라인/점수/보험/약물/학습) — 가이드라인 default. 학회 abbreviation 색 사각형 (KSC/KSID 등 cardio=teal, infectious=blue). Single-line row + ellipsis. Zustand persist + secureStorage.

### `stu-002` — 본과 4학년 KMLE prep (이ㅁㅅ)
- **(a) When**: KMLE 야마 정리 중 "심장학회 STEMI 2024" 검색해서 학회 가이드 vs 야마 차이 확인.
- **(b) Replaces**: KSC 사이트 직접 들어가기 + 학회 검색 (PDF) + KMLE 야마 색인.
- **(c) Friction**: 5필터칩 중 "학습" 이 따로 있어서 "가이드라인" 클릭하면 학습 카드 안 나옴 — 두 번 클릭 필요.
- **(d) Risk**: KMLE 야마 vs 학회 가이드 cutoff 차이 (예: CHA2DS2-VASc 점수) 모르고 학회 답 적었다가 KMLE 에서 야마 답을 정답으로 채점 → 실력 vs 시험 불일치.

### `intern-003` — 외과 ward 인턴 5개월차 (강ㅇㅇ)
- **(a) When**: 수술 동의서 작성 중 "VTE 예방 enoxaparin dose" 빠른 lookup — "약물" 필터로 진입.
- **(b) Replaces**: KSS 가이드 PDF + 약사 전화 + 의국 종이 매뉴얼.
- **(c) Friction**: 학회 abbreviation 사각형 색 (cardio=teal) 알아보기 어려워요. 외과 인턴은 학회 약자 안 외워서 KSS=대한외과학회 매핑 학습 필요.
- **(d) Risk**: 약물 필터 결과가 KDC code 기준 정렬 → 임상 인턴이 일반명 (enoxaparin) 검색 안 되면 결과 0 → frustration.

### `r1-fm-001` — 가정의학과 R1 (신ㅇㅁ)
- **(a) When**: 외래 5분 환자, "당뇨병 SGLT2 보험" 으로 "보험" 필터 진입해서 EDI 코드 확인.
- **(b) Replaces**: 심평원 사이트 로그인 + 의약품 검색 + 약사 전화.
- **(c) Friction**: Single-line row + ellipsis 가 보험 카드 (자기부담률 + 인정기준) 같은 다행 정보를 잘라먹음. Tap 한 번 더 필요.
- **(d) Risk**: 보험 카드 outdated (90일 미갱신 경고 배지 안 보고) 처방 → 환자 보험 청구 거부 → 외래 신뢰 떨어짐.

### `r4-im-002` — 내과 R4 류마티스 (오ㅁㅎ)
- **(a) When**: Biologics (adalimumab → tocilizumab → JAK) 보험 coverage 변경점 빠른 lookup.
- **(b) Replaces**: KCR 가이드 PDF + 심평원 고시 검색 + 분과장 자료 폴더.
- **(c) Friction**: "보험" 필터가 Biologics 같은 고가 약물에 대해 인정기준 + 고시번호 다 보여줘야 하는데 single-line ellipsis 로 잘려서 항상 detail 진입 필요.
- **(d) Risk**: Biologics 인정기준 변경 (예: TNF-α 실패 후 12주) 못 보고 처방 → 청구 거부 → R4 책임 부담.

### `att-im-003` — 내과 교수 호흡기 노년 교수 (김ㄱㅈ 교수)
- **(a) When**: 외래 사이 5초, "고령자 COPD GOLD 2025" 빠른 검색.
- **(b) Replaces**: KATRD 사이트 직접 + 비서 한테 "PDF 출력해줘" 부탁.
- **(c) Friction**: 5필터칩이 노년 교수 입장에 너무 많아 보여요. "가이드라인" default 가 좋지만 학회 abbreviation 색 시각 인식 어려움 — 색맹 endorsement 부재.
- **(d) Risk**: 단순 UI 선호하는 노년 교수가 첫 사용 시 "복잡해" 라고 의국 추천 거부 → 후학에게도 영향.

---

## Feature: F250 — SaMD 회피 점수 가드 (`recommendationKo: never`)

> 11개 점수 (CHA2DS2-VASc, GRACE, Killip, Wells, MELD, Child-Pugh, qSOFA, CURB-65, NIHSS, GCS, TIMI) 컴파일 단계에서 "권고/시행/처방/투여" 한국어 action verb 차단. 결과 화면 = 점수 + tier + 학회 deep-link.

### `intern-001` — ER 인턴 1개월차 (최ㅇㅇ)
- **(a) When**: 새벽 3시 STEMI 의증, TIMI score 빠른 계산 + tier 확인.
- **(b) Replaces**: MDCalc 영문 사이트 + 의국 종이 카드 + R1 콜.
- **(c) Friction**: 결과 화면에 "tier=high" 만 떠서 "그래서 다음에 뭐?" 의 next step 정보 없어요. 학회 deep-link 따라가야 protocol 보임.
- **(d) Risk**: Tier 만 보고 인턴이 R1 / attending 에게 "TIMI 5점 high" 만 전달 — 의사결정 책임 모호 → 의국 절차 문제.

### `r1-im-002` — 내과 R1 소화기 분과 (조ㅇㅇ)
- **(a) When**: GI bleeding 응급실 콜, Glasgow-Blatchford / Rockall 빠른 계산.
- **(b) Replaces**: 종이 카드 + MDCalc + R3 카톡.
- **(c) Friction**: 11개 점수에 GBS / Rockall 미포함 (CHA2DS2-VASc / Wells / qSOFA 등 11개만) → 결국 다른 도구로 이동 → 분리된 mental model.
- **(d) Risk**: GBS 점수가 있다고 가정하고 검색했다가 없어서 시간 낭비 → 응급 GI 결정 지연.

### `r1-anesth-001` — 마취과 R1 (양ㅇㅇ)
- **(a) When**: PreOp 평가 30분 짬에 ASA / STOP-BANG 빠른 계산.
- **(b) Replaces**: PreOp 종이 form + 의국 카드 + senior 자문.
- **(c) Friction**: 결과에 "ASA III + STOP-BANG 5" 점수만 → 마취 plan (regional vs general) 결정 정보 없음 → deep link 따라가도 한국형 KSA 가이드는 PDF.
- **(d) Risk**: 점수 + tier 만 보고 R1 이 마취 plan 결정 → senior 검토 없이 진행 → 합병증 시 책임 R1.

### `r2-er-002` — 응급의학과 R2 외상 senior (남ㅇㅇ)
- **(a) When**: 외상 4명 동시, NIHSS / GCS 빠른 계산 후 분과 콜 priority.
- **(b) Replaces**: ATLS 종이 매뉴얼 + 분과 콜 직접.
- **(c) Friction**: F250 가 action verb 다 차단해서 "이 점수면 분과 콜 권장" 같은 직관적 가이던스 없음 — R2 가 매번 deep link 클릭해야 다음 단계 학습.
- **(d) Risk**: SaMD 안전성과 임상 효율 trade-off — R2 가 "그냥 외워" 모드로 쓰면 시간 단축이지만 신환 R1 인계 시 학습 단절.

### `att-anesth-002` — 마취과 교수 만성통증 클리닉 (정ㅎㅎ 교수)
- **(a) When**: 외래 환자 BPI / NRS score 빠른 trend 추적.
- **(b) Replaces**: EMR 점수 history + 종이 차트.
- **(c) Friction**: F250 11개 점수에 BPI / NRS 미포함 → 통증 클리닉 환자 trend 추적 불가 → 별도 도구 사용.
- **(d) Risk**: 교수 입장에서 "내 분과 점수 없음" → 의국 채택 거부 → 마취과 다른 점수 (Ramsay, Apfel) 도 추가 요청 → backlog 무한 증가.

---

> **검증 통계**: 6 features × 5 personas = 30 mini-assessments. Categories: 실습생 (3 unique) / 인턴 (3 unique) / R1 (5 unique) / R2 (3 unique) / R3 (3 unique) / R4 (1 unique) / 교수님 (4 unique) / 연구자 (1 unique) = **8/8 categories covered**. Departments: IM / ER / Sx / OBGY / Anesth / FM (6 of 9 dept).

---

## R160+ 페르소나 검증 — 다음 feature 우선순위 (2026-05-11)

R149-R160 누적 회진 모드 + FAQ 출시 이후 다음 라운드 후보 도출.

### 페르소나 1 — `stu-002` 본과 4학년 (이ㅁㅅ)
- **(a) When**: rotation 중 마주친 환자 case 를 본인 학습 노트로 변환.
- **(b) Friction**: 회진 owner 권한 X → R149-R160 직접 가치 낮음. 학습 노트 import 경로 없음.
- **(c) Top wish**: "실습 모드" 저장 슬롯 — 회진 모드 환자 카드를 익명 case 로 본인 메모로 import. FAQ "실습생 시작" 카테고리.
- **(d) 연동**: 호실/분류 read-only mode.

### 페르소나 2 — `intern-001` 응급의학과 인턴 1년차 (최ㅇㅇ)
- **(a) When**: 새벽 응급실 multiple admission 동시 처리.
- **(b) Friction**: 회진 모드 ward 위주 — ER triage 흐름과 mismatch.
- **(c) Top wish**: ER 모드 (ESI 1-5 tier 카드, 호실 대신 triage tier). 신환/TODO/중환자 ↔ ESI 매핑.
- **(d) 연동**: long-press 빠른 분류 (R157) 가 ER 5초 결정에 더 가치.

### 페르소나 3 — `r2-im-003` 내과 R2 신장 분과 (윤ㅈㅎ)
- **(a) When**: KDIGO 변경 catch-up + 투석 환자 dose adjust.
- **(b) Friction**: 메모 caseType 필터 (R159) 에 분과 sub-tag 부재.
- **(c) Top wish**: 분과 sub-filter + 시간 태그 ("투석 day 1/2/3").
- **(d) 연동**: FAQ "분과별 자주 묻는 질문" 카테고리.

### 페르소나 4 — `r4-sx-001` 외과 R4 (허ㅎㅇ)
- **(a) When**: 수술 lead 25-30 case/월 + 보드 prep.
- **(b) Friction**: 수술 schedule 과 회진 환자 list 연결 X.
- **(c) Top wish**: "수술 stage" displayStatus (pre-op / OR / post-op day 1-7) — R155 picker 확장.
- **(d) 연동**: FAQ "외과 R4 회진 효율 팁" + 수술 동의서 템플릿.

### 페르소나 5 — `att-er-001` 응급의학과 교수 (정ㅇㅁ 교수)
- **(a) When**: 야간 attending + 외상 instructor + 학회 활동.
- **(b) Friction**: R1/R2 회진 모드 사용 가시성 X.
- **(c) Top wish**: 멘토 read-only 공유 링크 — R1 회진 mode 데이터를 시간 제한 read-only 로.
- **(d) 연동**: FAQ "교수님 모드" 카테고리. SaMD 회피 — 자료 출력만.

---

> **검증 통계 (R160+)**: 5 페르소나 × 1 feature 도출 = **5 assessments**. Categories: 실습생 / 인턴 / R2 내과 신장 / R4 외과 / 교수 응급 — **5/9 categories**.
>
> **종합 우선순위**:
> 1. **분과/단계별 displayStatus 확장** (3/5 — ER 인턴 / R2 신장 / R4 외과) — M, ~4-6시간.
> 2. **FAQ 카테고리 페르소나별 태깅** (5/5 — 모든 페르소나) — S, ~2시간.
> 3. **메모 caseType 분과/시간 sub-filter** (2/5 — R2 신장 + R4 외과) — M, ~3-4시간.
>
> **R161 진행**: 우선순위 1+2 + Phase 1 backend prep (3 트랙 병렬).

---

## R164 Multi-Dimensional Rigorous Audit (2026-05-13)

R163 의 248 페르소나 풀에서 **50 random sample (segment × 분과 stratified)** 로 14 라운드 (R149-R163) 누적 feature 8-dim 까다로운 review.

### 8 평가 차원

| Dim | 항목 |
|---|---|
| D1 | 임상 정확성 (한국 KSC/KDIGO 등 표준 부합) |
| D2 | 워크플로우 적합성 |
| D3 | 시간 절약 (분/일 측정 가능) |
| D4 | 안전성 (SaMD/F250/PHI) |
| D5 | **학습 leverage** — 페르소나가 어떤 임상 지식 학습 가능 |
| D6 | 경쟁 우위 (MDCalc/UpToDate/EMR 대비) |
| D7 | 장기 채택 (6개월 후) |
| D8 | 비판적 약점 (까다로운 시각) |

### 전체 평균 점수표 (14 feature × 8 dim, 50 페르소나)

| Dim | 평균 |
|---|---|
| D1 임상 | 3.8 |
| D2 워크플로 | 3.9 (외래/연구/개원의 segment 만 2.5) |
| D3 시간 | 2.6 |
| D4 안전 | 5.0 |
| **D5 학습 leverage** | **1.6** ← 가장 약함 |
| D6 경쟁 | 3.0 |
| D7 장기 채택 | 3.6 (실습+연구+개원의 만 3.1) |
| **Mean (전체)** | **3.36** |

### Bottom 5 dimensions

1. **D5 학습 leverage = 1.6** — 페르소나 48/50 이 학습 wish 명시. 14 라운드는 UX 만, 임상 지식 자원 부재.
2. **D3 시간 절약 = 2.6** — 측정 가능한 분/일 단축 부족 (R157 ~3-5분 외)
3. **D6 경쟁 우위 = 3.0** — EMR/MDCalc 대비 명확 우위 R157 (long-press) 만
4. **D7 장기 채택 (외래·연구·개원의) = 3.1** — 회진 중심으로 이탈 위험
5. **D2 워크플로우 (비-회진 segment) = 2.5** — 외래 50건/일 페르소나 흡수 X

### Top 5 unmet wishes (ROI 순)

| # | Wish | Hit/50 | D5 학습 | D1 임상 | Size | ROI |
|---|---|---|---|---|---|---|
| 1 | 분과 학회 가이드 diff feed | 24 | 5 | 5 | L | 1 |
| 2 | 분과 score panel ↔ displayStatus chip | 22 | 4 | 4 | M | **2** |
| 3 | 약물 dose calculator ↔ 환자 weight/eGFR | 18 | 5 | 5 | M | 3 |
| 4 | 회진 → DDx 학습 카드 자동 추출 | 17 | 5 | 4 | L | 4 |
| 5 | 외래 segment / 비대면 워크플로 | 14 | 3 | 4 | L | 5 |

### 잘 작동하는 기존 feature (계속 유지)

1. R157 long-press 빠른 분류 (D2 4.6 / D7 4.0)
2. R155 displayStatus chip + R161 preset (D2 4.5 / D7 4.0)
3. R154 Edit modal (D2 4.4 / D7 4.0)
4. R152-153 시작 호실 settings (D2 4.1)
5. R159 메모 caseType 필터 (D2 4.0)

### R165+ 진행 계획

- **R165**: ROI #2 분과 score panel — R155/R161 chip 위 append (Size M)
- R166: ROI #1 가이드 diff feed (Size L, R161 backend prep 위 stack)
- R167: ROI #3 약물 dose ↔ 환자 weight/eGFR (Size M)
- R168: ROI #4 회진 → DDx 학습 카드 (Size L)
- R169: ROI #5 외래 segment (Size L)

### 검증 통계 누적

- R126: 30 mini-assessments (6 features × 5 personas)
- R161: 5 페르소나 × 1 feature = 5
- R164: **50 페르소나 × 3-4 feature × 8 dim = ~150-200 mini-assessments**
- 총 누적 ~200 mini-assessments

페르소나 audit cycle 의 첫 valid iteration 완료. R165+ 부터 모든 feature 가 248 페르소나 데이터에 grounded.
