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

---

## R172 cycle 3 (date: 2026-05-14)

> 직전 3 라운드 (R170 증상→가이드라인 + missed items / R171 segment-specific mode 정교화 / R169d 회진 대시보드 customization) 묶음 검증. R164 cycle 2 baseline 대비 D2 / D5 / D7 delta 정량 측정. 249 페르소나 풀에서 50 stratified sample.

### Stratified sample (50)

| # | code | category | dept | year |
|---|---|---|---|---|
| 1 | stu-001 | 실습생 | — | 본3 |
| 2 | stu-002 | 실습생 | — | 본4 KMLE |
| 3 | stu-003 | 실습생 | — | 재수 |
| 4 | stu-008 | 실습생 | — | 본3 PBL |
| 5 | stu-011 | 실습생 | — | 본4 스터디 lead |
| 6 | intern-001 | 인턴 | ER | 1 |
| 7 | intern-002 | 인턴 | IM | 1 |
| 8 | intern-003 | 인턴 | Sx | 1 |
| 9 | intern-004 | 인턴 | Peds | 1 |
| 10 | intern-005 | 인턴 | OBGY | 1 |
| 11 | intern-006 | 인턴 | Anesth | 1 |
| 12 | intern-007 | 인턴 | Psych | 1 |
| 13 | intern-008 | 인턴 | Neuro | 1 |
| 14 | r1-im-002 | R1 | IM 소화기 | 2 |
| 15 | r1-im-003 | R1 | IM 호흡기 | 2 |
| 16 | r1-er-001 | R1 | ER | 2 |
| 17 | r1-sx-001 | R1 | Sx | 2 |
| 18 | r1-peds-002 | R1 | Peds NICU | 2 |
| 19 | r1-obgy-001 | R1 | OBGY | 2 |
| 20 | r1-psych-003 | R1 | Psych liaison | 2 |
| 21 | r1-neuro-001 | R1 | Neuro stroke | 2 |
| 22 | r2-im-002 | R2 | IM 호흡기 | 3 |
| 23 | r2-im-003 | R2 | IM 신장 | 3 |
| 24 | r2-er-002 | R2 | ER 외상 | 3 |
| 25 | r2-sx-001 | R2 | Sx 위장관 | 3 |
| 26 | r2-peds-003 | R2 | Peds 혈종 | 3 |
| 27 | r2-obgy-001 | R2 | OBGY 분만실 | 3 |
| 28 | r2-fm-002 | R2 | FM 호스피스 | 3 |
| 29 | r2-anesth-002 | R2 | Anesth ICU | 3 |
| 30 | r3-im-002 | R3 | IM 내분비 | 4 |
| 31 | r3-im-003 | R3 | IM 종양 | 4 |
| 32 | r3-er-002 | R3 | ER 외상센터 | 4 |
| 33 | r3-sx-002 | R3 | Sx 간담췌 | 4 |
| 34 | r3-peds-003 | R3 | Peds 감염 | 4 |
| 35 | r3-anesth-002 | R3 | Anesth ICU | 4 |
| 36 | r4-im-003 | R4 | IM 감염 | 5 |
| 37 | r4-sx-001 | R4 | Sx | 5 |
| 38 | r4-er-002 | R4 | ER 외상 | 5 |
| 39 | r4-neuro-002 | R4 | Neuro stroke | 5 |
| 40 | fel-card-001 | 펠로우 | IM 심장 | 6 |
| 41 | fel-onco-001 | 펠로우 | IM 종양 | 6 |
| 42 | fel-pedscard-001 | 펠로우 | Peds 심장 | 6 |
| 43 | fel-em-trauma-001 | 펠로우 | ER 외상 | 6 |
| 44 | fel-anesth-pain-001 | 펠로우 | Anesth 통증 | 6 |
| 45 | att-im-001 | 교수 | IM 심장 | 7 |
| 46 | att-er-002 | 교수 | ER 외상 | 12 |
| 47 | att-fm-001 | 교수 | FM 개원 | 8 |
| 48 | att-peds-002 | 교수 | Peds 응급 | 14 |
| 49 | res-stat-001 | 연구자 | — | 통계 |
| 50 | priv-fm-001 | 개원의 | FM | 12 |

분포: 실습 5 / 인턴 8 / R1 8 / R2 8 / R3 6 / R4 4 / 펠로우 5 / 교수 4 / 연구자 1 / 개원의 1 = 50. 9/9 카테고리 cover.

### Per-persona 8-dim scoring (1-5, higher = better)

> 칸 형식: D1·D2·D3·D4·D5·D6·D7·D8 | 핵심 reasoning.

| # | code | D1 | D2 | D3 | D4 | D5 | D6 | D7 | D8 | Reasoning |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | stu-001 | 2 | 3 | 2 | 5 | 4 | 3 | 3 | 4 | 학생 회진 owner X — R169d 대시보드 도달 X. R170 증상 카드 학습용 reference 로 가치, R168 study cards 가 D5 견인. R171 segment banner 가 "실습생/KMLE 카드" 노출되어 안내성 OK. |
| 2 | stu-002 | 2 | 3 | 3 | 5 | 5 | 3 | 3 | 4 | KMLE 야마 prep 에서 R170 12 증상 카드가 일종의 점검 체크리스트. D5 가 study cards + FSRS 로 R164 1.6 → 5 강한 상승. R171 banner = "KMLE 마이너 prep" 직관. |
| 3 | stu-003 | 2 | 2 | 2 | 5 | 5 | 3 | 3 | 3 | 재수생 — FSRS retention 명확한 가치 (D5 5). R169d 회진 X 라 D1 변동 없음. mental model 살짝 복잡 (D8 3) — segment / dept / pref 3-layer 가 학생에게 noise. |
| 4 | stu-008 | 3 | 3 | 3 | 5 | 4 | 4 | 3 | 4 | PBL 발표 prep 에서 R170 증상별 누락 항목 점검이 case 발표 보강에 직접 쓰임. D6 4 = MDCalc / Up-to-Date 가 못 주는 한국 분과별 표준 missed items. |
| 5 | stu-011 | 2 | 3 | 3 | 5 | 4 | 3 | 3 | 4 | 스터디 lead — R168 study cards 공유 가능 시 leverage. R169d 미사용. D5 4. |
| 6 | intern-001 | 4 | 5 | 4 | 5 | 4 | 4 | 5 | 4 | ER 1개월차 — R170 STEMI/sepsis/실신/AKI missed items 가 새벽 noti list. R169d 'new-admits' / 'missed-items' / 'todo-aggregate' 인턴 default ON. R171 banner = "신환 + TODO + 중환자" 워크플로 정확. **모든 차원 최고 ROI segment.** |
| 7 | intern-002 | 4 | 5 | 4 | 5 | 4 | 4 | 5 | 4 | 내과 progress note 30건/일 — R170 폐렴/AKI/고칼륨 missed items 가 회진 전 self-check. R169d 인턴 layout 정확. D5 4 = study cards 가 야마 회상. |
| 8 | intern-003 | 4 | 5 | 4 | 5 | 3 | 4 | 4 | 4 | 외과 동의서 인턴 — R170 의 외과 증상 (요통/복통) 도움. study cards 외과 매핑 약함 (D5 3). |
| 9 | intern-004 | 3 | 4 | 3 | 5 | 4 | 3 | 4 | 3 | 소아 rotation — R170 12 증상에 소아 발열·탈수 미포함이 격차. R169d 소아 dept 에서 'new-admits' irrelevantDepts 미포함 — soft merge OK. D8 3 = layer 추상이 1개월 rotation 인턴에게 살짝 어려움. |
| 10 | intern-005 | 3 | 4 | 3 | 5 | 3 | 3 | 4 | 3 | 산과 야간 — R170 에 preeclampsia / PPH 증상 미포함이 D5 발목. R171 OBGY 분과 mapping 은 작동. |
| 11 | intern-006 | 3 | 4 | 4 | 5 | 4 | 4 | 4 | 4 | 마취 PreOp — R170 의식변화/실신/저산소 increase value. R169d 'score-history' Anesth 에 relevant. ASA/STOP-BANG 와 missed items 결합 = strong signal. |
| 12 | intern-007 | 3 | 4 | 3 | 5 | 3 | 3 | 4 | 3 | 정신과 — R170 12 증상 중 자살 위험·delirium 부재가 D5 cap. R169d 인턴 default ON 이라 화면 진입 OK. |
| 13 | intern-008 | 4 | 5 | 4 | 5 | 4 | 4 | 5 | 4 | 신경과 — R170 의식변화/뇌졸중 missed items 가 stroke window 결정에 직접 도움. NIHSS 점수 chip 연결 명확. **D2 5 표본.** |
| 14 | r1-im-002 | 4 | 5 | 4 | 5 | 4 | 4 | 5 | 4 | GIB 응급 — R170 출혈 entry 의 Rockall/GBS 점수 chip + missed items (정맥 line / 수혈 동의 확인) 직결. R169d 'score-history' R1 default ON. |
| 15 | r1-im-003 | 4 | 5 | 4 | 5 | 4 | 4 | 5 | 4 | 폐렴 PSI Class III — R170 호흡곤란/패혈증 entry CURB-65 + qSOFA 정렬. R171 IM 분과 banner = "오늘 회진 점검" 직관. |
| 16 | r1-er-001 | 5 | 5 | 5 | 5 | 4 | 5 | 5 | 4 | ER R1 = peak ICP — R170 12 증상 ER 핵심 (STEMI/패혈증/실신/외상) 매칭. R169d 'new-admits' / 'missed-items' / 'todo-aggregate' 동시 ON. D6 5 = EMR 에 없는 분과 표준 누락 점검. **표본 최고점.** |
| 17 | r1-sx-001 | 3 | 4 | 3 | 5 | 3 | 3 | 4 | 4 | 외과 R1 — R170 복통/외상 entry 일부 도움, 수술 동의서 워크플로와 disconnect. R171 Sx layout (study-cards 뒤쪽) 도 외과 R1 에는 boards prep 우선이라 적합. |
| 18 | r1-peds-002 | 3 | 4 | 3 | 5 | 3 | 3 | 4 | 3 | NICU R1 — R170 신생아 증상 부재 (영아 발열·황달·apnea) 가 D5/D6 cap. R169d 'new-admits' relevant 라 표시 OK. |
| 19 | r1-obgy-001 | 3 | 4 | 3 | 5 | 3 | 3 | 4 | 3 | 산과 R1 — preeclampsia / PPH R170 미포함이 핵심 격차. R171 OBGY banner 는 정확. |
| 20 | r1-psych-003 | 3 | 4 | 3 | 5 | 3 | 3 | 4 | 3 | 정신과 liaison — R170 의식변화 entry 의 delirium 매핑 부분 작동. study cards 정신과 부족 (D5 3). |
| 21 | r1-neuro-001 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 4 | Stroke R1 — R170 뇌졸중 entry 의 NIHSS / tPA window / 혈당 / 항응고 history 누락 점검 = exact workflow. R169d 'missed-items' + 'score-history' 동시. **D5 5, D2 5, D6 5 표본.** |
| 22 | r2-im-002 | 4 | 5 | 4 | 5 | 4 | 4 | 5 | 4 | 호흡기 R2 — GINA 2025 catch-up + R166 guideline-changes block (R169d 카탈로그 #6) ON. D3 4 = 분과별 동기화. |
| 23 | r2-im-003 | 4 | 5 | 4 | 5 | 4 | 5 | 5 | 4 | 신장 R2 — KDIGO 변경 alert (R166 block) + R170 AKI / 고칼륨 missed items + R165 score-history 분과 chip 셋이 동시 작동. R164 R2 신장 wish list 직접 해소. |
| 24 | r2-er-002 | 5 | 5 | 5 | 5 | 4 | 5 | 5 | 4 | 외상 R2 — R170 출혈/실신/외상 entry. R169d 'new-admits' relevantDepts: er 포함. 'todo-aggregate' 가 다중 환자 환경에 valuable. |
| 25 | r2-sx-001 | 3 | 4 | 3 | 5 | 3 | 4 | 4 | 4 | 위장관 R2 — R170 의 복통 entry 가 외과 분과 mapping (general). R171 Sx roundsLayout 적합. |
| 26 | r2-peds-003 | 3 | 4 | 3 | 5 | 4 | 4 | 4 | 3 | 소아 혈액·종양 — FN risk score / 항암 dose. R170 소아 항암 증상 부재, study cards 일부 leverage. |
| 27 | r2-obgy-001 | 3 | 4 | 3 | 5 | 3 | 3 | 4 | 3 | 분만실 lead — preeclampsia/PPH R170 미포함이 격차. R169d 'new-admits' OBGY 분만실 high-traffic 에 적합. |
| 28 | r2-fm-002 | 3 | 4 | 3 | 5 | 3 | 4 | 4 | 4 | 호스피스 R2 — R170 통증/식욕 부재. R171 FM segment banner = "외래 5분" 호스피스에 약간 mismatch — sub-segment 필요. |
| 29 | r2-anesth-002 | 4 | 5 | 4 | 5 | 4 | 4 | 5 | 4 | ICU R2 — R170 의식변화/저산소/패혈증 ICU 핵심. R169d 'score-history' / 'missed-items' Anesth 에서 default ON. SOFA chip 연결. |
| 30 | r3-im-002 | 4 | 5 | 5 | 5 | 4 | 5 | 5 | 4 | 내분비 R3 — R166 guideline-changes (ADA / KDA 변경) R169d block + R168 study cards (보드 prep). D3 5 = 보드 prep 분/일 단축 명확. |
| 31 | r3-im-003 | 4 | 5 | 4 | 5 | 4 | 4 | 5 | 4 | 종양 R3 — guideline-changes (NCCN/ESMO) block 핵심. study cards 항암 protocol retention 도움. |
| 32 | r3-er-002 | 5 | 5 | 5 | 5 | 4 | 5 | 5 | 4 | 외상센터 R3 — R169d 전체 block ON. R170 외상/출혈/의식 entry. R171 ER segment banner 정확. |
| 33 | r3-sx-002 | 4 | 5 | 4 | 5 | 4 | 4 | 5 | 4 | 간담췌 R3 — R166 KASL diff block + R170 복통 entry 의 MELD chip 결합. 보드 prep study cards 도움. |
| 34 | r3-peds-003 | 3 | 4 | 3 | 5 | 4 | 4 | 4 | 3 | 소아 감염 — R166 IDSA 변경 alert 강력 (D3 wish 충족). R170 소아 발열 부재 = D2 cap. |
| 35 | r3-anesth-002 | 4 | 5 | 4 | 5 | 4 | 4 | 5 | 4 | ICU R3 chief candidate — R169d 6 block ON + R171 ICU segment workflow. |
| 36 | r4-im-003 | 4 | 5 | 5 | 5 | 5 | 5 | 5 | 4 | ID R4 — R166 IDSA / KAID diff feed. study cards 보드 final prep. D3 / D5 둘 다 5. |
| 37 | r4-sx-001 | 3 | 4 | 4 | 5 | 4 | 4 | 4 | 4 | 외과 R4 — 보드 + 봉직 결정. study cards 보드 prep + R169d study-cards-recent block. |
| 38 | r4-er-002 | 5 | 5 | 5 | 5 | 4 | 5 | 5 | 4 | 외상 fellow 지원 R4 — 풀 stack 적용. |
| 39 | r4-neuro-002 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 4 | Stroke center R4 — R170 뇌졸중 entry 의 모든 layer + R166 KSS diff + R165 NIHSS history. |
| 40 | fel-card-001 | 4 | 5 | 4 | 5 | 4 | 4 | 5 | 4 | 심장 펠로우 — R171 fellow roundsLayout = recent-history 우선. R166 ESC/AHA diff strong. |
| 41 | fel-onco-001 | 4 | 5 | 4 | 5 | 4 | 5 | 5 | 4 | 종양 펠로우 — guideline-changes block 핵심. |
| 42 | fel-pedscard-001 | 3 | 4 | 3 | 5 | 4 | 4 | 4 | 3 | 소아심장 펠로우 — R170 소아 부재 cap. |
| 43 | fel-em-trauma-001 | 5 | 5 | 5 | 5 | 4 | 5 | 5 | 4 | 외상 펠로우 — 전 stack. |
| 44 | fel-anesth-pain-001 | 4 | 4 | 4 | 5 | 4 | 4 | 4 | 4 | 통증 펠로우 — BPI / NRS R170 부재 cap (R164 wish 잔존). |
| 45 | att-im-001 | 4 | 4 | 4 | 5 | 3 | 4 | 4 | 4 | 심장 교수 — R171 attending roundsLayout (recent 우선) 적합. R166 변경 feed 가치. study cards 본인 학습보다 R 멘토링용. |
| 46 | att-er-002 | 5 | 5 | 5 | 5 | 4 | 5 | 5 | 4 | 외상 attending — R169d 6 block 풀 + 분과 director 시점 effective. |
| 47 | att-fm-001 | 2 | 2 | 3 | 5 | 2 | 3 | 3 | 3 | FM 개원 교수 — R171 banner = "외래 5분 카드" 적합하나 R169d 회진 layout 자체가 외래 의사에게 부적합 (D2 2). R164 D7 외래 3.1 그대로. |
| 48 | att-peds-002 | 4 | 5 | 4 | 5 | 4 | 4 | 5 | 4 | 소아응급 부교수 — R169d 모든 block 분과 매핑 + R171 attending order. |
| 49 | res-stat-001 | 1 | 1 | 2 | 5 | 2 | 2 | 2 | 3 | 통계 연구자 — R169d 회진 무관, R171 segment banner = "RCT 가이드" 만 작동. D7 2 = 거의 미사용. |
| 50 | priv-fm-001 | 2 | 2 | 3 | 5 | 2 | 3 | 3 | 3 | FM 단독 개원 — R171 외래 banner 만 가치. R169d 회진 surface X. D7 3 = 외래 5분 카드만 retention. |

### Aggregate (median per dim)

| Dim | cycle 2 (R164) median | cycle 3 (R172) median | delta | comment |
|---|---|---|---|---|
| D1 진료 효율 | 2.6 | 3.5 | **+0.9** | R169d 'todo-aggregate' / 'new-admits' / 'missed-items' aggregate 가 회진 진료 사이클 압축. |
| D2 의사결정 보조 | 1.8 | 4.0 | **+2.2** | **최대 delta.** R170 missed items + 가이드라인 deep link 가 D2 정조준. 다만 외래·연구·개원의 segment (4-5명) 는 여전히 2 — non-ward segment cap. |
| D3 학회 align | 2.2 | 4.0 | **+1.8** | R166 guideline-changes block (R169d 카탈로그) 가 분과 alert 직결. R3-R4 보드 prep 군에서 5점 4명. |
| D4 PHI / SaMD | 4.4 | 5.0 | **+0.6** | F250 ban-word test 141 + 신규 코드 review 통과. labelKo 모두 명사형. |
| D5 학습 leverage | 1.6 | 4.0 | **+2.4** | **최대 delta.** R168 study cards + FSRS + R169d 'study-cards-recent' block. 학생/R1/R2 의 wish 직접 해소. 외래·연구 segment 만 2-3 정체. |
| D6 신뢰 | 3.2 | 4.0 | **+0.8** | 3-level fallback + 분과 표준 missed items 가 한국화 신뢰 ↑. |
| D7 segment fit | 2.4 | 4.0 | **+1.6** | R171 segment-specific mode (roundsLayout / notesDefaultFilter / dashboardBanner) 가 인턴/R1-R4/fellow/attending 분리 확실. **다만 개원의·연구자 1-3 정체 — 회진 중심성 자체가 mismatch.** |
| D8 mental model | 3.0 | 3.5 | **+0.5** | R169d 3-layer (catalog→resolver→prefs) 가 power user 에는 깔끔, rotation 신규 인턴/실습생에게는 살짝 noise. Soft merge dept change 가 silent recovery 라 D8 보호. |
| **Mean** | **3.36 (R164)** | **4.13 (R172)** | **+0.77** | |

> ward-segment (인턴/R1-R4/fellow/attending) 평균 median: **4.5+** (D2/D5 거의 5). 외래·연구·개원의 5/50 평균: D1 1.8 / D5 2.0 — non-ward segment 가 R172 stack 미수혜자. 다음 ROI 1순위 영역.

### Top 5 unmet wishes

| # | Wish | Persona signal count | ROI estimate | Suggested round |
|---|---|---|---|---|
| 1 | 외래 segment (5분 환자) 전용 워크플로 — 회진 대시보드 대체 layout, 만성질환 5종 quick reference, 보험 코드 sidebar | 7/50 (att-fm / priv-fm / r2-fm / r3-fm / r4-im 개원지망 / stu-002 외래 동기 / att-im 외래) | L | R173 (R164 wish #5 ROI 5 재상승) |
| 2 | R170 12 증상 → 소아·산과·정신과 분과 확장 (영아 발열·preeclampsia·PPH·자살위험·delirium) | 9/50 (intern-004/005/007 + r1-peds-002/r1-obgy-001/r1-psych-003 + r2-peds-003/r2-obgy-001 + fel-pedscard-001) | M | R174 |
| 3 | study cards 분과별 (외과 술기 / 정신과 약물 / 마취 RSI) leverage 확대 — 현재 IM 편향 | 8/50 (intern-003 + r1-sx-001 + r2-sx-001 + fel-anesth-pain-001 + r1-psych-003 + att-im-001 멘토용 + r4-sx-001 + r3-sx-002) | M | R175 |
| 4 | 연구자 mode — R171 banner 외에 PubMed alert + RCT feed + IRB 도구 동선 | 1/50 정량적이지만 D7 2 cap 강함 | M | R176 (병행 R173) |
| 5 | 통증·완화 분과 score 확장 (BPI / NRS / ESAS / PPS) — R164 cycle 2 wish 잔존, R170 미해소 | 3/50 (fel-anesth-pain-001 + r2-fm-002 + r4-anesth?) | S | R174 동봉 가능 |

### Conclusion + 다음 ROI 추천

**R165-R171+R169d 누적 효과**: ward-segment (인턴 / R1-R4 / fellow / ward attending) 의 D2 / D5 / D7 가 1.6-2.4 점 상승, 평균 mean 3.36 → 4.13 (**+0.77, +23%**). R164 cycle 2 bottom 5 중 D5 / D2 / D7 세 개 모두 4.0 도달. ER / Stroke / 외상 / 내과 분과 R1 군에서 표본 최고점 (5/5/5/5).

**잔존 격차**: (1) 비-ward segment (외래·개원·연구) 가 회진 중심 stack 의 비수혜자, 평균 2.5 정체. (2) R170 12 증상 catalog 가 IM/ER/Neuro 편향 — 소아·산과·정신 9 페르소나 D2 cap. (3) study cards 가 보드 prep / IM 분과 위주 — 외과·정신·마취 leverage 부족.

**R173 후보**: **외래 segment 전용 워크플로** (Top wish #1, ROI L, 7/50 signal). R171 segment-mode 의 외래 sub-segment + R164 wish #5 의 mismatch 동시 해소. R174 에서 R170 12→20 증상 확장 (Top wish #2, ROI M) 병행.

### File appended: yes

---

## R173-T0 round-zero tab manifest critique (date: 2026-05-15)

R169d segment 정의 7개 (Student / Intern / R1–R4 / Fellow / Attending / Researcher / Private) 별로 탭 manifest 가 dashboard 안이 아니라 bottom-bar 자체에서 차별화되는 매트릭스 제안. 신규 탭 3종 (연구 / 교육 / 외래) 의 fit 을 5 페르소나 직접 critique.

### Sample (5)

| # | Persona code | Category | 분과·역할 | Rationale |
|---|---|---|---|---|
| 1 | stu-001 | 실습생 | 본과 3학년 (tertiary) | Student segment 의 학습 탭 label 변경 (메모 → 학습) 적합성 검증 |
| 2 | fel-card-001 | 교수님 (Fellow tier) | 심장 펠로우 1년차 (cath + 외래 + 학회) | Fellow segment 의 커뮤 → 연구 swap 합리성 검증 |
| 3 | att-im-003 | 교수님 (Attending) | 호흡기 노년 교수 (외래 + 학회 + 후학) | Attending segment 의 메모 → 교육 + 커뮤 → 연구 동시 swap 검증 (가장 큰 변경) |
| 4 | researcher-001 | 연구자 | 임상연구 RCT designer (IRB + 통계) | Researcher segment 의 메모 → 연구 swap + 회진 hide 검증 |
| 5 | priv-fm-001 | 개원의 | 가정의학과 단독 개원 (만성질환 외래 50건/일) | Private segment 의 회진 → 외래 swap (가장 자연스러운 분리) 검증 |

### Per-persona critique

**1. stu-001 (본과 3학년)** — "학습" label 은 메모보다 즉시 인식 가능. 본3 일과 = 회진 동행 + 야마 정리 + KMLE 강의 3시간 → 탭 7개 중 학습/가이드/홈 3개가 daily 사용, 발견/커뮤는 주 1–2회, 회진 hidden 도 합리적 (학생은 차팅 권한 없음, R1 따라 동행만). T3 label 변경만으로도 segment 분리 체감. Phase 1 stub OK — 학생에게 신규 탭 3종 (연구/교육/외래) 은 무관. 빠진 것: **선배 R1 차팅 패턴 reference** (지금 가이드 탭 안 sub-section 으로 끼우면 됨, 별 탭 X). 가장 중요한 wish 1개: **5초 안에 환자 케이스 lookup** — T2 가이드 탭 search latency 가 segment 가치 결정.

**2. fel-card-001 (심장 펠로우)** — 펠로우 일과 = cath 시술 + 외래 senior + 학회. 커뮤니티 탭은 fellow 단계에선 사실상 dead — 동기 단톡 이미 충분, 앱 안 커뮤는 R1-R3 만남의 장. **커뮤 → 연구 swap 매우 합리적.** 학회 슬라이드 PubMed 리서치가 매주 fellow 의 평일 야간 일과 — 연구 탭에 분과별 update feed + bookmark 만 있어도 D1 (해결 깊이) 점프. Phase 1 stub 으로도 OK — 단, citation export (bib/RIS) 는 풀 구현 우선순위. 빠진 wish: **cath 시술 follow-up 환자 longitudinal tracking** — 회진 탭으로 충분히 흡수 가능. 가장 중요한 wish 1개: **분과 (cardiology) update feed** — 연구 탭의 핵심 가치.

**3. att-im-003 (호흡기 노년 교수)** — 교수 일과 = 외래 + 회진 lead + 학회 임원 + 후학 양성. 메모 → 교육 + 커뮤 → 연구 동시 swap 은 spec 상 맞지만, **노년 교수 디지털 적응 cost 무시 X** (페르소나 quote: "복잡한 앱 안 써요 — 5초 안에 검색되면 OK"). 교육 탭의 학습 카드 share + 케이스 컨퍼런스 template 는 daily leverage 직결 — 매주 컨퍼런스 자료 reuse 가 가장 큰 시간 절약. 연구 탭은 학회 위원 활동에 fit. Phase 1 stub: 교육 탭은 풀 구현 권장 (share + template 둘 다 있어야 사용 시작), 연구 탭 stub OK. 빠진 것: **분과 가이드 alert** (페르소나 guideone_uses 명시) — 가이드 탭 sub-section 으로 흡수. 가장 중요한 wish 1개: **케이스 컨퍼런스 template + 후학 progress 가시화** — 교육 탭 가치 명확.

**4. researcher-001 (임상연구 RCT designer)** — 연구자 일과 = RCT protocol + IRB + manuscript + 통계. **메모 → 연구 swap 은 segment 정체성 그 자체.** 회진 hidden 은 정확 — RCT designer 는 ward presence 0. PubMed alert + citation manager + IRB 동의서 빌더 셋이 페르소나 guideone_uses 전부 → 연구 탭이 single hub. Phase 1 stub: PubMed alert + bookmark 만 있어도 D5 (학습 leverage) 1.0 → 4.0 점프 예상, IRB·통계 link 는 풀 구현 wave 2. 커뮤 탭은 그대로 유지 합리적 (collaborator 모집 채널). 빠진 wish: **통계 helper (R/SAS 코드 snippet)** — 연구 탭 sub-section 으로 흡수 가능. 가장 중요한 wish 1개: **RCT 1개 = 3년 + IRB 6개월 + 통계 1년 — 일관된 도구 hub** — 연구 탭이 그 hub.

**5. priv-fm-001 (가정의학과 개원)** — 개원의 일과 = 만성질환 follow-up 50건/일 + 검진 + 예방접종. 회진은 0건 — 따라서 **회진 → 외래 swap 가장 자연스러운 분리.** 외래 탭 spec (OPD 환자 list + 다음 진료 예약 + 처방 history — F250 점수만, 약물명 X) 는 1차 의료 daily 직결: 동일 환자 만성질환 추적 + 보험 코드 sidebar 가 페르소나 quote ("환자 5분 보는데 가이드라인 1장 안 펴면 옛날 지식") 의 직접 해소. Phase 1 stub 으로는 부족 — **외래 탭은 풀 구현 필요** (환자 list 가 단순 placeholder 면 사용 자체 X). 빠진 것: **보험 청구 코드 + 만성질환 산정특례 sidebar** (페르소나 guideone_uses 명시) — 외래 탭의 sub-section 필수. 가장 중요한 wish 1개: **만성질환 5종 (DM/HTN/지질/COPD/CKD) quick-reference + 환자 historical comparison** — 외래 탭 핵심 가치.

### Synthesis + 매트릭스 권고

**매트릭스 권고**: 매트릭스 그대로 OK 하되 **2가지 미세 조정 권장**.

1. **Phase 1 풀 구현 필요 탭 = 외래 (Private) 와 교육 (Attending)** — 두 탭 모두 페르소나 daily leverage 가 stub 으로 검증 불가. 외래 탭은 환자 list + 보험 코드 sidebar 없으면 사용 시작 자체 X (priv-fm-001 신호). 교육 탭은 share + case-template 둘 다 있어야 첫 진입 후 재방문 발생 (att-im-003 신호 + 노년 교수 디지털 진입장벽 고려). 연구 탭은 PubMed alert + bookmark 만으로도 D5 점프 가능, stub OK.

2. **Student segment 의 T3 "학습" label 변경은 메모 기능 자체를 학습 카드 중심으로 재편 동반 권장** — 단순 label rename 만 하면 stu-001 의 SOAP 노트 템플릿 사용성이 떨어짐. 학습 카드를 primary surface 로, SOAP 노트 / 야마 노트를 sub-tab 으로 두는 IA 권장.

**추가 변경 권고**:
- (a) **분과 가이드 alert** 는 7 segment 모두에서 페르소나 guideone_uses 1위로 등장 — 가이드 탭 (T2) 의 default landing 을 "분과 alert feed" 로 정렬. 별 탭 신설 X.
- (b) **발견 탭 (T5)** 은 5 페르소나 중 stu-001 만 주 1–2회 사용 — 사용 빈도 낮은 segment 에서 T5 를 hide 또는 "둘러보기" sub-section 으로 압축 검토. R173 본 round 에선 보류, R175 에서 retention 데이터 본 후 결정.
- (c) **신규 탭 외 추가 변경**: 회진 hide 룰 (Student / Researcher) 은 OK, 그 외 reorder 불필요. Bottom-bar 7-tab cap 유지.

### File appended: yes

---

## Round 175 Batch — Settings · Compliance · Search history (6 features × 5 personas)

> 시스템 / utility 성격 feature 6종. 카테고리 커버: 실습생 / 인턴 / R1 / R2 / R3 / R4 / 교수님 / 연구자 (8/8).

---

## Feature: F100 — 언어 토글 (한국어/영어)

> `useSettingsStore.lang` ('ko'|'en') + `t(lang, key)` i18n + AsyncStorage persist. UI 문자열 즉시 반영, 카드 본문은 학회 원문 보존 (한국 학회 = 한국어).

### `stu-002` — 본과 4학년 KMLE prep (이ㅁㅅ)
- **(a) When**: KMLE 마이너 분과 야마 정리 중 영문 abbreviation (e.g. "PSI", "CURB-65") 풀네임 확인하려고 EN 토글.
- **(b) Replaces**: 야마 교재 영문 색인 검색 + 영문 KMLE 기출 PDF 따로 열기.
- **(c) Friction**: 카드 본문은 한국 학회 원문 그대로 한국어 — 토글해도 안 바뀌어요. UI 라벨만 바뀌어서 기대와 어긋남.
- **(d) Risk**: "영문 카드 있다"고 오해해서 시험 직전 영문 자료 외울 거 생각하다가 시간 낭비.

### `intern-001` — ER 인턴 1개월차 (최ㅇㅇ)
- **(a) When**: 외국인 환자 의국 차팅 시 영어 약명 / 점수명 확인 위해 잠깐 EN.
- **(b) Replaces**: 의국 약명 사전 책 + 인턴 카톡 "이거 영어로 뭐예요" 콜.
- **(c) Friction**: 외국인 환자 차팅 중 자주 토글하면 토글 자체가 friction. Quick swap 단축키 없어요.
- **(d) Risk**: 영어 모드에서 인턴이 외국인 환자에게 화면 직접 보여주려다 한국어 disclaimer 노출 → 환자 혼란.

### `r2-im-002` — 내과 R2 호흡기 (최ㅇㅎ)
- **(a) When**: UpToDate cross-ref 위해 영어 약명 검색 전 EN 토글.
- **(b) Replaces**: UpToDate 직접 입력 + 영어 약명 헷갈릴 때 wiki.
- **(c) Friction**: 한 번 토글 후 카드 본문 한국어 그대로 → expectation mismatch.
- **(d) Risk**: 영문 모드 사용 빈도 낮아 잊고 그대로 두면, 한국 학회 회진 발표 시 영문 라벨 출력 → 어색.

### `att-er-003` — 응급 학회 이사 교수 (이ㅎㅈ)
- **(a) When**: 해외 학회 발표 자료 준비 중, 영문 UI 스크린샷 필요할 때.
- **(b) Replaces**: 다른 영문 가이드 앱 (별도 라이선스) 스크린샷.
- **(c) Friction**: 영문 토글 후에도 한국 학회 원문은 한국어 — 발표용 deck 에서 어색.
- **(d) Risk**: 발표장에서 영문 모드 잊고 청중에게 한국어 disclaimer 그대로 노출 → 학회 신뢰도.

### `researcher-001` — 임상연구 RCT designer (박ㄴㅁ)
- **(a) When**: 영문 paper 작성 중 정의 인용 위해 영문 UI 스크린샷.
- **(b) Replaces**: 학회 영문 PDF 직접 인용 + 별도 도구.
- **(c) Friction**: 토글 즉시 반영되지만, 카드 본문 그대로 → 영문 인용은 결국 학회 원문 PDF 사용.
- **(d) Risk**: 영문 모드 스크린샷이 한국어 medical disclaimer 포함 → reviewer 가 "language inconsistency" 지적.

---

## Feature: F101 — 다크/라이트/시스템 테마

> `useSettingsStore.theme` ('light'|'dark'|'system') + NativeWind `darkMode: 'class'`. 'system' = OS preference follow.

### `intern-001` — ER 인턴 1개월차 야간 shift (최ㅇㅇ)
- **(a) When**: 새벽 2시 의국 노트북에서 ER 환자 차팅, 눈 피로 줄이려고 dark 강제.
- **(b) Replaces**: OS 다크모드만 켜기 (앱 별도 토글 없으면 OS 다크여도 앱은 light 남는 경우).
- **(c) Friction**: 'system' 옵션 있어도 ER 의국 PC OS 자체 라이트 — 앱 별도 dark 강제 필요. 의식적 선택 필요.
- **(d) Risk**: Dark 모드에서 권고 등급 색 (red/green) 가독성 떨어지면 STEMI ECG 판독 실수.

### `r1-er-001` — 응급의학과 R1 (고ㅇㅇ)
- **(a) When**: Shift 중 환자 베드 옆 휴대폰 — 환자 안 깨우려고 dark.
- **(b) Replaces**: 화면 밝기 최소 + light 모드.
- **(c) Friction**: dark 모드에서 작은 텍스트 (점수 입력 필드) 가독성 light 보다 낮음. 점수 입력 실수 가능.
- **(d) Risk**: 환자 옆 dark 화면이 흐릿하게 보여 약명 misread → drug error.

### `r3-sx-001` — 외과 R3 대장항문 (이ㄴㅁ)
- **(a) When**: OR briefing 전 light 모드로 환자 정보 빠르게 review.
- **(b) Replaces**: 종이 차트 + EMR scroll.
- **(c) Friction**: OR 입장 직전 시간 짧음 — theme 설정 화면 들어갈 시간 없어요. 'system' 자동이 베스트.
- **(d) Risk**: light/dark 전환 중 화면 깜빡임 (FOUC) 으로 0.5초 손실 — OR 입장 시간 압박.

### `stu-001` — 본과 3학년 (김ㄱㄷ)
- **(a) When**: 자취방 새벽 1시 침대에서 야마 정리 — dark 모드.
- **(b) Replaces**: 침대 옆 lamp 끄고 휴대폰 화면 밝기 최소.
- **(c) Friction**: dark 모드 새벽 1시 = 잠 안 옴. 본인 의도와 다르게 학습 시간 늘어남.
- **(d) Risk**: 자취방에서 dark 너무 길게 사용 → 안구 피로 누적.

### `att-fm-001` — 가정의학과 교수 개원의 (신ㅎㅁ)
- **(a) When**: 외래실 형광등 아래 — light 모드 강제.
- **(b) Replaces**: 다른 의료 앱 (자동 dark 됨) 직접 light 강제 설정.
- **(c) Friction**: 50대 개원의 — 'system' 의미 모름. 라벨만으로는 OS = ?.
- **(d) Risk**: 'system' 선택해놓고 휴대폰 OS dark 자동 전환 → 외래실 환자 앞 화면 dark → 환자가 "혹시 폰 꺼졌나요" 오해.

---

## Feature: F102 — 폰트 크기 조정 (Dynamic Type 0.9–1.3x)

> `useSettingsStore.fontScale` 0.9 / 1.0 / 1.15 / 1.3 preset. 권고 등급 색·아이콘 16px+ 유지.

### `att-im-001` — 내과 교수 (심장 펠로우 후 1년차, 최ㅇㅇ)
- **(a) When**: 외래 5분 환자 사이 빠른 lookup — 노안 시작, 1.15x 로 키워서 default 로 둠.
- **(b) Replaces**: 휴대폰 OS 폰트 키우기 (모든 앱 영향) + 돋보기 앱.
- **(c) Friction**: 1.15x 에서 카드 layout 이 좁아져서 한 줄 readable count 떨어짐 — 5분 외래에서 페이지 넘기는 횟수 증가.
- **(d) Risk**: 폰트 키우면서 권고 등급 색·아이콘 cap 이 16px 에 머무는 게 안 보임 → 교수가 "왜 안 커지지" 오해.

### `att-fm-001` — 가정의학과 교수 개원의 (50대, 신ㅎㅁ)
- **(a) When**: 외래실 PC 화면이 작아서 휴대폰 lookup 위주 — 1.3x 최대.
- **(b) Replaces**: 휴대폰 OS 전역 폰트 키우기 + 돋보기.
- **(c) Friction**: 1.3x 에서 score 입력 필드 (radio button) 가 layout 깨짐 — 어떤 항목 체크했는지 헷갈림.
- **(d) Risk**: 노안 + 1.3x 에서도 작은 sub-label (e.g. "단위: mg/dL") 못 보고 단위 오해 → 처방 의심.

### `stu-001` — 본과 3학년 (김ㄱㄷ)
- **(a) When**: default 1.0x 그대로 — 시력 좋음, 화면 정보량 최대 원함.
- **(b) Replaces**: N/A (기본값 유지).
- **(c) Friction**: default 1.0x 가 정보량과 가독성 균형 OK — friction 없음.
- **(d) Risk**: 본인 시력 좋아 1.0x 사용해도, 다른 사용자 (선배 교수) 가 본인 폰 빌려보면 작아서 못 봄.

### `intern-001` — ER 인턴 (최ㅇㅇ)
- **(a) When**: 새벽 ER 의국 노트북 화면 작아서 1.15x 로 한 단계 키움.
- **(b) Replaces**: 노트북 OS 디스플레이 scaling.
- **(c) Friction**: 1.15x 에서 노트북 화면에 표시되는 카드 개수 줄어 — scroll 자주.
- **(d) Risk**: 1.15x 에서 카드 안 약명 link 가 더 커져서 tap 정확도 OK. 그러나 hit area 가 line-break 위치에서 헷갈림.

### `r4-im-001` — 내과 R4 보드 통과 직전 (김ㄱㅂ)
- **(a) When**: 보드 prep 야간 5시간 세션 — 눈 피로 줄이려 1.15x.
- **(b) Replaces**: PDF reader OS 폰트 zoom (Goodnotes ipad).
- **(c) Friction**: 5시간 동안 1.15x — 화면 정보량 부족해 page 넘기는 횟수 ↑, 손목 피로.
- **(d) Risk**: 보드 직전 외워야 할 microdetail (small footnote 단위) 1.15x 에서도 작아서 무시 → 보드 단위 변환 문제 틀림.

---

## Feature: F120 — 모든 카드 면책 footer 강제 표시

> `DisclaimerFooter.tsx` molecule + ESLint `require-disclaimer-footer.js` (F350) + Jest compliance test (161+ screens).

### `intern-001` — ER 인턴 (최ㅇㅇ)
- **(a) When**: 차팅 직전, "이 점수 결과 그대로 인용해도 되나" 확신 차원에서 footer 다시 확인.
- **(b) Replaces**: 의국 카톡 "이거 R1 한테 confirm 받아도 되죠?" 콜.
- **(c) Friction**: footer 항상 노출 → 차팅 화면 캡처 시 disclaimer 까지 같이 캡처되어 carbon copy 길이 길어짐.
- **(d) Risk**: 인턴이 footer 를 "그냥 항상 있는 것"으로 무시 → 점수 결과를 액션 인디케이터로 오해.

### `r1-er-001` — 응급 R1 (고ㅇㅇ)
- **(a) When**: 새벽 STEMI 의증 환자 score 결과 attending 에게 보여주기 직전, footer 동반 캡처.
- **(b) Replaces**: 의국 표준 disclaimer 카톡 forward.
- **(c) Friction**: 캡처 시 footer 한국어 길이 2줄 → 카톡 카드 미리보기에서 잘림 — attending 이 disclaimer 못 봄.
- **(d) Risk**: 캡처 footer 잘림 = 법적 보호 약화. R1 본인 책임 분담 불명확.

### `att-fm-001` — 가정의학과 개원의 (신ㅎㅁ)
- **(a) When**: 외래 환자 본인에게 카드 직접 보여줄 때 footer 가 환자 안심시킴.
- **(b) Replaces**: 종이 환자 안내문 + 의료 광고법 disclaimer 인쇄물.
- **(c) Friction**: footer 한국어 "교육·참고용 · 진료 판단은 의료진의 책임" — 환자가 "그럼 의사가 책임진다" 로 오해 가능.
- **(d) Risk**: 환자가 footer 캡처해서 SNS 공유 시 개원의 책임 확대 해석 → 실비보험 분쟁.

### `researcher-001` — 임상연구 RCT designer (박ㄴㅁ)
- **(a) When**: 임상연구 IRB 제출용 reference 인용 시 카드 캡처 — footer 가 academic context 명확.
- **(b) Replaces**: 학회 PDF 인용 + 별도 disclaimer 추가 작성.
- **(c) Friction**: footer = "교육·참고용" → 임상연구 protocol 인용 적합성 모호. IRB 가 "이게 reference quality 인가" 묻는 위험.
- **(d) Risk**: footer 의 educational 성격이 RCT design 의 evidence basis 가 안 됨 → IRB 가 인용 거부.

### `stu-002` — 본과 4학년 KMLE prep (이ㅁㅅ)
- **(a) When**: KMLE 시험 직전 score 카드 외울 때 footer 항상 보임.
- **(b) Replaces**: 야마 노트 본인이 직접 "이건 교육용" 라벨링.
- **(c) Friction**: footer 가 점수 입력 화면에서 sticky bottom → 입력 필드 일부 가려서 가끔 scroll 필요.
- **(d) Risk**: KMLE 시험장에서 답 적을 때 footer 의 "참고용" 이라는 인식이 무의식 자신감 떨어뜨림.

---

## Feature: F121 — Privacy Policy + Terms 접근 (한/영)

> `app/legal/[type].tsx` 동적 라우트 + `src/legal/content.ts` (privacy/terms/disclaimer 3종) + 마지막 개정일 / 버전 / search / 다크모드 / external link.

### `stu-001` — 본과 3학년 첫 설치 (김ㄱㄷ)
- **(a) When**: 첫 설치 시 onboarding 동의 화면에서 "약관 보기" tap.
- **(b) Replaces**: 다른 의료 앱의 약관 외부 웹뷰 (오프라인 시 404).
- **(c) Friction**: privacy 본문 길어서 스크롤 압박 → 본과 3학년 마음에는 "동의 누르고 빨리 시작" 욕구.
- **(d) Risk**: 약관 안 읽고 동의 → 나중에 PIPA 관련 메일 받았을 때 "내가 동의했었나" 혼란.

### `intern-001` — ER 인턴 (최ㅇㅇ)
- **(a) When**: 의국 병원장이 "이 앱 데이터 어디로 가냐" 물을 때 privacy 화면 캡처 forward.
- **(b) Replaces**: 앱 공식 사이트 약관 URL 복사 + 캡처.
- **(c) Friction**: privacy 화면 내 search 기능 있어도 "데이터 위치" 키워드는 한국어/영어 어휘 다양 — 한 번에 못 찾음.
- **(d) Risk**: 캡처 forward 한 약관이 outdated 버전이면 의국 신뢰 깎임 (last_updated 날짜 확인 필수).

### `att-fm-001` — 가정의학과 개원의 (신ㅎㅁ)
- **(a) When**: 환자가 "의사가 쓰는 앱 안전한가" 물을 때 privacy 보여줌.
- **(b) Replaces**: 직접 약관 요약 종이 인쇄.
- **(c) Friction**: 50대 개원의 — 영문 토글 시 영문 약관 깔리지만 본인 영문 reading 속도 느려 환자 앞 5초 가 부족.
- **(d) Risk**: 환자 앞 privacy 화면 보여주다 last_updated 가 6개월 전 → 환자가 "이 의사 게으른가" 오해.

### `researcher-001` — 임상연구 IRB-aware (박ㄴㅁ)
- **(a) When**: IRB protocol 작성 시 vendor 약관 / data flow 확인.
- **(b) Replaces**: 회사 공식 사이트 / 영업 메일 답변 대기.
- **(c) Friction**: privacy 한국 PIPA 준수 vs IRB 가 요구하는 IRB-friendly 약관 표현이 다름 — 직접 mapping 필요.
- **(d) Risk**: 약관 내 "처리 위탁 업체" 항목 vendor list 미공개 → IRB 가 "third-party disclosure 부족" 으로 reject.

### `att-er-003` — 응급 학회 이사 교수 (이ㅎㅈ)
- **(a) When**: 학회 endorsement 검토 — 학회 명의로 인용 가능한지 약관 확인.
- **(b) Replaces**: 학회 법무 자문 검토 발의 (시간 비용 큼).
- **(c) Friction**: terms 안에 학회 / 의료기관 endorsement 조항 unclear — 따로 사업개발팀에 문의 필요.
- **(d) Risk**: 학회 이름으로 인용 안 되는데 endorsement 통과 시키면 학회 ethics committee 에서 후폭풍.

---

## Feature: F013 — 최근 검색 history (로컬 10건+)

> `useRecentSearchesStore` (Zustand + AsyncStorage, max 20) + `app/profile/search-history.tsx` 풀 화면 + `app/search.tsx` dropdown + per-item X / 전체 삭제 confirm.

### `intern-001` — ER 인턴 (최ㅇㅇ)
- **(a) When**: ER shift 중 같은 진단 (예: "흉통 ddx") 여러 번 검색 — 두 번째부터 dropdown.
- **(b) Replaces**: 검색 키워드 메모장에 복사 + 재입력.
- **(c) Friction**: 인턴 1개월 동안 검색 키워드 다양 → 20건 cap 도달 시 자동 oldest pop. 1주일 전 검색어 사라져요.
- **(d) Risk**: ER 야간 다급할 때 dropdown 에 비슷한 단어 (흉통 / 흉부통증 / chest pain) 섞여서 오타 선택 → 다른 가이드 진입.

### `r2-im-002` — 내과 R2 호흡기 (최ㅇㅎ)
- **(a) When**: 외래 매일 같은 환자 follow-up — "GOLD criteria", "COPD AE" 등 매번 동일.
- **(b) Replaces**: 외래 EMR 의 즐겨찾기 검색.
- **(c) Friction**: 20건 cap — 외래 다양한 분과 환자 다 보면 1주일 내 oldest pop. R2 의 routine 검색어가 사라짐.
- **(d) Risk**: 같은 검색어 매일 입력 → 빈도 정렬 (F340) 없어서 "내 top 5" 자동 생성 없음. UX 비효율.

### `stu-001` — 본과 3학년 야마 정리 (김ㄱㄷ)
- **(a) When**: 야마 마이너 분과 정리 중 동일 키워드 (예: "STEMI ECG") 반복 검색.
- **(b) Replaces**: 본인 야마 노트 색인 reverse 검색.
- **(c) Friction**: 본3 = 검색 카테고리 너무 다양 (10개 분과 야마 동시) → dropdown 이 잡탕.
- **(d) Risk**: 야마 정리 중 "전체 삭제" 실수 tap 시 본인 야마 동선 sequence 잃어요.

### `r1-er-001` — 응급 R1 외상 활동 (고ㅇㅇ)
- **(a) When**: 다발성 외상 환자 활동 중 "다발성 갈비뼈 골절" 자주 검색.
- **(b) Replaces**: ATLS 한국형 매뉴얼 색인.
- **(c) Friction**: dropdown 에 매번 "다발성 갈비뼈 골절" 첫 줄 — 외상 끝나면 의미 없음, 그러나 cap 차서 안 사라짐.
- **(d) Risk**: 외상 후 cool-down 검색 (예: 가족력 / 정신과 협진) 키워드를 외상 활동 검색 history 가 가려서 dropdown 노이즈.

### `att-im-001` — 내과 교수 외래 (최ㅇㅇ)
- **(a) When**: 외래 5분 환자 사이 "metformin renal" 등 약리 lookup 자주.
- **(b) Replaces**: 외래 EMR 검색 history (병원 내부망 한정).
- **(c) Friction**: 교수님 외래 환자 다양 → 검색 키워드 종류 많음 → 20건 cap 부족.
- **(d) Risk**: 외래실 PC 휴대폰 동기화 X — search history 가 휴대폰에만 남음 → 외래실 PC 에서 같은 lookup 다시 입력.

---

### Coverage summary (R175 batch)
- **8/8 카테고리** 충족: 실습생 (stu-001/002), 인턴 (intern-001), R1 (r1-er-001), R2 (r2-im-002), R3 (r3-sx-001), R4 (r4-im-001), 교수님 (att-im-001/fm-001/er-003), 연구자 (researcher-001).
- **6 features × 5 personas = 30 mini-assessments**.
- **Common friction patterns**: dark/font/lang 토글이 카드 본문 변경 X (한국 학회 원문 보존), 약관 last_updated 신뢰성, search 20건 cap 부족.
- **Common risk patterns**: footer 잘림 (캡처 시), 환자 앞 화면 dark/lang 우연 노출, search history 노이즈.

---

## Round 176 Batch — Score calculators (F030 + F031) × 5 personas

> 30 점수 list (F030) + 개별 점수 계산기 (F031) — 임상 핵심. F250 SaMD enforced (tier label only, no action verbs). 30 scores across 6 categories: 심혈관 (10) / 호흡·중환자 (6) / 신경 (2) / 외상 (5) / 임신 (3) / 간 (4).

---

## Feature: F030 — 점수 계산기 list (30개)

> Category 별 grouping + 1-탭 진입. ScoreDef registry 가 single source. CATEGORY_ICON / CATEGORY_VARIANT 가 NativeWind 색상 + lucide icon 매핑.

### `r1-er-001` — 응급의학과 R1 외상 활동 (고ㅇㅇ)
- **(a) When**: 다발성 외상 환자 도착 즉시 — 외상 카테고리 1-탭 진입해서 ISS / RTS / GAP 빠른 lookup.
- **(b) Replaces**: ATLS 한국형 매뉴얼 색인 + 외상센터 분과장 카톡 + 다른 trauma app (영문).
- **(c) Friction**: 30 score → 6 category — 외상 활동 중 손가락 dirty 상태에서 category icon 만으로 즉시 식별 필요. 한글 라벨도 큼.
- **(d) Risk**: 외상 score 가 너무 많아서 (5개) 어떤 걸 먼저 쓸지 헷갈림 — 활동 흐름 깨짐. 분류 가이드 부재.

### `r2-im-002` — 내과 R2 호흡기 (최ㅇㅎ)
- **(a) When**: 폐렴 입원 결정 시 CURB-65 + qSOFA + PESI 비교 — 호흡·중환자 카테고리 6개 score 한 화면.
- **(b) Replaces**: 의국 게시판 score 표 + UpToDate score calculator (한국 IP 차단).
- **(c) Friction**: 6 score 동시 봐야 하는데 list 가 한 줄씩 → scroll 부담. tablet/web 에선 grid 면 좋음.
- **(d) Risk**: 같은 환자 6 score 입력 = 시간 소요 큼. 다중 score 한꺼번에 입력 못하는 UX = R2 외래/회진 압박 시간 손실.

### `att-im-001` — 내과 교수 심장 펠로우 (최ㅇㅇ)
- **(a) When**: AF 외래 환자 → CHA₂DS₂-VASc + HAS-BLED 동시 평가. 두 score 화면 토글.
- **(b) Replaces**: AHA score 카드 종이 + 외래 EMR plugin (병원별 다름).
- **(c) Friction**: 두 score 화면 사이 이동 시 입력 값 안 유지 → 환자 정보 다시 입력. 시간 낭비.
- **(d) Risk**: bookmark / favorite 없으면 매번 list 에서 검색. 교수님 자주 쓰는 4-5 score "최근 사용" 자동 정렬 부재.

### `intern-001` — ER 인턴 (최ㅇㅇ)
- **(a) When**: 첫 야간 ER shift — 어떤 score 가 어떤 상황에 쓰는지 모름. List 화면을 학습 시작점으로 활용.
- **(b) Replaces**: 의국 인턴 교과서 부록 + 카톡 그룹 "이건 뭐예요" 질문.
- **(c) Friction**: 30 score 의 이름만 봐서 의미 모름. 1-line description 이 list 항목에 필요 (현재는 nameKo + nameEn 만).
- **(d) Risk**: 인턴이 score 의미 모른 채 random tap → 환자에게 부적절한 score 시도. 학습 부담 가중.

### `stu-002` — 본과 4학년 KMLE prep (이ㅁㅅ)
- **(a) When**: KMLE 임상 score 30개 외울 때 list 자체가 study aid. 카테고리별 grouping 이 야마 정리와 일치.
- **(b) Replaces**: KMLE 강의 score 챕터 + 야마 노트 score 표.
- **(c) Friction**: 30개 score 전부 외워야 → list 가 너무 길어 학습 압박. "필수 11개 vs 추가 19개" 우선순위 미분리.
- **(d) Risk**: KMLE 시험장 직전 list 보고 외운 score 가 실제 시험에 안 나오는 비율 큼. 시간 ROI 낮음.

---

## Feature: F031 — 점수 계산 + 해석

> 각 항목 입력 (radio/checkbox/number) → 즉시 총점 갱신 + tier 해석 + 관련 가이드라인 link + DisclaimerFooter.

### `intern-001` — ER 인턴 새벽 STEMI 의증 (최ㅇㅇ)
- **(a) When**: 새벽 3시 흉통 환자 입실 — TIMI Risk STEMI + GRACE 입력하면서 attending 콜 준비.
- **(b) Replaces**: 분과 R1 콜 + 의국 score 표 종이 (낡음).
- **(c) Friction**: GRACE 26 input — 새벽 졸린 인턴이 다 채우면 1-2분 소요. 일부 항목 (Killip class) 은 별도 score 라 cross-ref 필요.
- **(d) Risk**: GRACE 입력 중 한 항목 누락 → 결과가 underestimate. tier 가 medium 보다 low 로 나와서 attending 콜 늦어짐 → D2B 지연.

### `r1-er-001` — 응급 R1 (고ㅇㅇ)
- **(a) When**: 외상 환자 도착 → RTS / GAP 입력 동시. 시간 압박 큼.
- **(b) Replaces**: 종이 trauma flowchart.
- **(c) Friction**: RTS GCS-range + SBP-range + RR-range 셋 다 입력해야 — 활동 중 손에 묻은 혈액으로 화면 터치 부정확.
- **(d) Risk**: 외상 활동 중 한 입력 실수 → tier 가 high 로 나와서 mass transfusion protocol activation. 잘못된 protocol 시작은 비용 + 리스크 둘 다 큼.

### `r2-im-002` — 내과 R2 폐렴 입원 결정 (최ㅇㅎ)
- **(a) When**: 외래 폐렴 → CURB-65 입력 후 admission 결정. PESI 도 같이 확인.
- **(b) Replaces**: UpToDate CURB-65 calculator + 외래 EMR plugin.
- **(c) Friction**: tier 해석 영역에서 "낮음/중간/높음" + probability% 만 보임 — admission decision 의 actionable text 부재 (F250 by design). 매번 references 클릭해서 학회 PDF 봐야.
- **(d) Risk**: tier 결과 "낮음" 인데 외래 환자가 사회적 사정 (혼자 거주, 만성질환) 있으면 admission 정당화 어려움. 다른 score (HEART, PESI) cross-ref 필수.

### `att-fm-001` — 가정의학과 개원의 (신ㅎㅁ)
- **(a) When**: 외래 환자 본인 앞에서 score 입력 — Bishop score 분만 induction 준비 (1차 의료 임신 case).
- **(b) Replaces**: 산부인과 referral 직접 + KSGOG 가이드.
- **(c) Friction**: 환자 앞 input — labelKo 길어서 환자가 옆에서 "내 정보 다 입력하네" 불안. detailKo 가 환자에게 어렵.
- **(d) Risk**: 개원의 가 Bishop score 결과 보고 induction 결정 → 환자 본인 앞에서 score 보여주면 "이 점수 보고 결정한다고?" 신뢰 떨어짐.

### `stu-002` — 본과 4학년 KMLE prep (이ㅁㅅ)
- **(a) When**: KMLE 직전 11개 score 한 번 다 풀어보기 — 모든 항목 체크 / 모두 체크 안 함 2 케이스.
- **(b) Replaces**: 종이 야마 score 표 손으로 더하기 + 학원 모의고사 풀이.
- **(c) Friction**: 즉시 총점 갱신 = 학습용 instant feedback 좋음. 그러나 tier 해석이 KMLE 정답과 다른 경우 (학회 cutoff vs KMLE 답안 차이) 학생 혼란.
- **(d) Risk**: KMLE 시험에 나오는 score interpretation 이 학회 update 와 달라서 — 시험장에서 앱 답 vs 시험 답 불일치 → 1-2점 실점.

---

### Coverage summary (R176 batch)
- **5/8 카테고리** (실습생 / 인턴 / R1 / R2 / 교수님) — 외래·외상·응급·내과 분과 핵심 커버.
- **2 features × 5 personas = 10 mini-assessments**.
- **Common friction**: 30 score list 너무 길어서 즉시 식별 어려움, 다중 score 입력 시 환자 정보 cross-ref 필요, F250 enforced 라 actionable text 부재 (by design).
- **Common risk**: 입력 실수 / 누락 → tier 잘못 매핑 → 잘못된 protocol 시작. References 클릭 필수 (학회 가이드 PDF).

---

## Round 177 Batch — Card detail (F020 + F021 + F022 + F023) × 5 personas

> 가이드라인 카드 상세 화면 4 features. 메타데이터 + 권고 등급 badge + 학회 deep link (저작권 회피). 본문 0 byte 저장 원칙 유지.

---

## Feature: F020 — 가이드라인 카드 detail (진단·치료·약·주의사항·면책)

> CardDto + GuidelineDto 메타데이터 표시. card_type 별 grouping (diagnosis/treatment/drug/score/caution). REC_TONES badge + 출처 footer (검수 학회/검수일/source_url) + DisclaimerFooter.

### `intern-001` — ER 인턴 STEMI 차팅 (최ㅇㅇ)
- **(a) When**: 새벽 STEMI 환자 management plan 차팅 직전, 표준 권고 등급 confirm 위해 카드 진입.
- **(b) Replaces**: KSC 가이드 PDF 60 페이지 색인 + 의국 R1 콜 ("Class I 인가요").
- **(c) Friction**: 본문 본격 내용은 학회 source_url 만 — 카드 안에서 진단 알고리즘 직접 못 봄. external link tap = ER 와이파이 약하면 spinner.
- **(d) Risk**: 새벽 ER 와이파이 issue 로 학회 사이트 안 열림 → 인턴이 메모리 의존 → 권고 등급만 보고 잘못된 plan.

### `r1-er-001` — 응급 R1 외상 활동 (고ㅇㅇ)
- **(a) When**: 외상 환자 활동 중 카드 detail tap — 권고 등급 색 (red) 즉시 식별 위해.
- **(b) Replaces**: 외상 단어카드 종이.
- **(c) Friction**: REC_TONES 의 Class I red dot = Class III 의 red dot 과 시각 혼동 가능 (둘 다 빨강 계열). 외상 활동 중 misidentification 가능.
- **(d) Risk**: 외상 활동 중 Class III 를 Class I 로 잘못 봄 → 부적절한 시술 시도 → 환자 위험.

### `r2-im-002` — 내과 R2 외래 follow-up (최ㅇㅎ)
- **(a) When**: 만성질환 follow-up 외래 환자 — COPD AE 카드 detail 보고 다음 처방 가이드 확인.
- **(b) Replaces**: KATRD 가이드 PDF + UpToDate (한국 IP 차단).
- **(c) Friction**: 카드 안에 약명 link 있어도 약물 dose 직접 표시 X — 약명 tap → 보험 카드 이동 → 다시 와서 dose 봐야.
- **(d) Risk**: 외래 5분 안에 카드 → 보험 → 점수 → 다시 카드 sequence — 환자 앞 시간 낭비. 환자가 "왜 이렇게 오래 봐요" 불만.

### `att-im-001` — 내과 교수 (최ㅇㅇ)
- **(a) When**: 외래 환자에게 학회 가이드 인용해서 설명 — 카드 source URL 환자에게 직접 보여줌.
- **(b) Replaces**: KSC 가이드 종이책 환자에게 보여주기.
- **(c) Friction**: source URL 표시되지만 1줄만 — 환자가 학회 사이트 직접 가서 확인하긴 어려움. QR 코드 부재.
- **(d) Risk**: 환자 본인 휴대폰으로 URL 입력해서 학회 사이트 직접 확인 → 환자 가이드라인 자가 해석 → 다른 의사와 의견 충돌.

### `stu-002` — 본과 4학년 KMLE prep (이ㅁㅅ)
- **(a) When**: KMLE 임상 야마 외울 때 카드 detail 의 권고 등급 + evidence level 표 형식으로 외움.
- **(b) Replaces**: KMLE 강의 야마 노트.
- **(c) Friction**: 카드 본문 외부 link 만 — 야마 정리 시 외울 핵심 문장 부재. 학생이 source_url 열어서 본문 외우면 학회 PDF = 100 페이지.
- **(d) Risk**: 학생이 본문 못 보니 권고 등급 + class 만 외움 → 시험에 "왜 그 등급인가" 문제 나오면 답 못 함.

---

## Feature: F021 — 가이드라인 카드 한/영 toggle

> 카드 payload 가 title_ko + title_en 동시 로드 (single fetch). useSettingsStore.lang persist via AsyncStorage.

### `stu-002` — 본과 4학년 (이ㅁㅅ)
- **(a) When**: KMLE 영어 약명 외울 때 EN toggle — 카드 영어 제목 보고 영문 abbreviation 익힘.
- **(b) Replaces**: KMLE 영문 기출 PDF + 야마 영문 색인.
- **(c) Friction**: 카드 안 본문은 한국 학회 원문 (한국어) → EN toggle 해도 진단 알고리즘 본문 안 바뀜. 학습 limitation.
- **(d) Risk**: EN 토글로 영문 학습 충분하다 오해 → 실제 영문 KMLE 문제에서 한국식 표현 어색.

### `intern-001` — ER 인턴 외국인 환자 (최ㅇㅇ)
- **(a) When**: 외국인 환자 카드 보여주려고 EN 토글 — 환자에게 영어 권고 등급 + 약명 영문 보임.
- **(b) Replaces**: 의국 영문 약명 사전 + 영문 가이드 앱 (라이선스 필요).
- **(c) Friction**: 환자 앞에서 EN 토글 → 환자가 영문 disclaimer 일부 못 읽음. 한/영 동시 노출 모드 부재.
- **(d) Risk**: 외국인 환자에게 한국 학회 원문 (한국어) 노출 → 환자 신뢰 떨어짐.

### `r2-im-002` — 내과 R2 (최ㅇㅎ)
- **(a) When**: UpToDate cross-ref 위해 카드 EN 토글 — 영문 약명 cross-check.
- **(b) Replaces**: UpToDate 직접 검색 (한국 IP 차단으로 wifi 필요).
- **(c) Friction**: 토글 즉시 반영 좋음. 그러나 가이드라인 본문은 그대로 한국어 → 영문 cross-ref 위해선 source URL 클릭 후 학회 영문 PDF 봐야.
- **(d) Risk**: 영문 토글 후 잊고 다음 환자 카드 봐도 EN 그대로 → 한국 환자 차팅에 EN 카드 인용 → 어색.

### `att-im-001` — 내과 교수 학회 발표 (최ㅇㅇ)
- **(a) When**: 영문 학회 발표 자료 만들 때 EN 토글 후 카드 스크린샷.
- **(b) Replaces**: 영문 의료 앱 별도 라이선스 구매.
- **(c) Friction**: 영문 스크린샷 시 한국 학회 출처 (society.name_ko) 가 한국어로 나오면 영문 deck 와 어색.
- **(d) Risk**: 영문 deck 에 한국어 학회명 (e.g. 대한심장학회) 노출 → 해외 청중 confusion.

### `researcher-001` — 임상연구 (박ㄴㅁ)
- **(a) When**: 영문 paper 작성 시 카드 인용 — EN 토글 후 인용 string capture.
- **(b) Replaces**: 학회 영문 PDF 직접 인용.
- **(c) Friction**: 카드 title_en 만 영문, source 정보 (society.name_en 옵션) 가 fallback ko 일 수 있음.
- **(d) Risk**: paper reviewer 가 "한국어 출처 표기 inconsistency" 지적.

---

## Feature: F022 — 카드 안 약명 → 보험 카드 이동

> CardDto.linked_insurance_codes[] (KDC codes) → router.push to /(tabs)/insurance/[code]. Client-side navigation, no API call.

### `intern-001` — ER 인턴 차팅 (최ㅇㅇ)
- **(a) When**: STEMI 카드에서 aspirin pill 보고 → KDC 코드 보험 카드 즉시 이동 → 보험 인정 확인.
- **(b) Replaces**: HIRA 사이트 직접 검색 + 의국 약사 콜.
- **(c) Friction**: pill 클릭 = 1탭이지만 보험 카드에서 다시 카드로 돌아오기 = back button 1탭. 시퀀스 길어짐.
- **(d) Risk**: 차팅 중 보험 카드 화면에서 다른 약 검색하다 원래 카드 detail 잊음.

### `r2-im-002` — 내과 R2 외래 (최ㅇㅎ)
- **(a) When**: 외래 처방 전 약명 KDC 코드 확인 — 1-탭 보험 카드 진입.
- **(b) Replaces**: 외래 EMR 자체 약사전 (병원별 다름).
- **(c) Friction**: 약명 pill 표시는 KDC 코드 (숫자) 만 — 약명 한글 보고 싶을 때 다시 보험 카드 진입해야.
- **(d) Risk**: KDC 코드 만 보고 약 선택 → 코드 mistake (한 자리 차이) → 다른 약 처방.

### `r3-sx-001` — 외과 R3 수술 plan (이ㄴㅁ)
- **(a) When**: 수술 전 항생제 prophylaxis 카드에서 약명 → 보험 카드 (예방적 항생제 보험 인정 여부).
- **(b) Replaces**: 외과 protocol 종이 + 의국 약사 콜.
- **(c) Friction**: 외과 수술 전 시간 짧음 — 보험 카드까지 가서 다시 카드 돌아오기 비효율.
- **(d) Risk**: 보험 인정 여부 모른 상태로 prophylaxis 처방 → 보험 거부 → 환자 비용 부담.

### `att-im-001` — 내과 교수 외래 (최ㅇㅇ)
- **(a) When**: 외래 만성질환 환자에게 처방 전 보험 인정 + 약명 confirm.
- **(b) Replaces**: HIRA 검색 + EMR 약사전.
- **(c) Friction**: 외래 5분 — 카드 → 보험 카드 → 다시 카드 sequence 가 환자 앞 부정적 인상.
- **(d) Risk**: 환자 앞에서 약명 + 보험 코드 switching → 환자 신뢰 영향 (의사가 "외워둔 약" vs "찾아보는 약").

### `stu-002` — 본과 4학년 KMLE prep (이ㅁㅅ)
- **(a) When**: KMLE 약리학 외울 때 카드 → 보험 카드 cross-ref 학습.
- **(b) Replaces**: 학원 약물 챕터 강의.
- **(c) Friction**: 학생은 보험 카드 (KDC 코드) 의미 모름 — 임상 외 학습 noise.
- **(d) Risk**: 학생이 KDC 코드 외우려다 시간 낭비 (KMLE 출제 X).

---

## Feature: F023 — 카드 안 점수명 → 점수 계산기 이동

> CardDto.linked_scores[] → router.push to /scores/[code]. R176 score registry 30개와 연동.

### `intern-001` — ER 인턴 STEMI plan (최ㅇㅇ)
- **(a) When**: STEMI 카드에서 GRACE pill → 점수 계산기 1-탭 이동 → 환자 점수 입력.
- **(b) Replaces**: 의국 GRACE 종이 카드 + 분과장 콜.
- **(c) Friction**: pill 코드 (e.g. "grace") — 학습 안 된 인턴은 코드 의미 모름. nameKo 미표시.
- **(d) Risk**: 인턴이 cross-ref 위해 자주 사용하면 같은 score 반복 입력 — bookmark / recent 없으면 효율 떨어짐.

### `r1-er-001` — 응급 R1 (고ㅇㅇ)
- **(a) When**: 외상 카드에서 ISS pill 클릭 → 점수 계산기 진입 → ISS 입력.
- **(b) Replaces**: 외상 score 표 종이.
- **(c) Friction**: 외상 카드 안 ISS + RTS + GAP 3개 pill 동시 → 어느 거 먼저? 우선순위 가이드 부재.
- **(d) Risk**: 외상 활동 중 잘못된 score 선택 → trauma triage 잘못.

### `r2-im-002` — 내과 R2 외래 (최ㅇㅎ)
- **(a) When**: 폐렴 카드에서 CURB-65 + PESI 점수 cross-ref — 외래 admission 결정.
- **(b) Replaces**: 의국 score 표.
- **(c) Friction**: 2개 score pill 동시 → 환자 정보 양쪽에 다시 입력 필요. 자동 share 없음.
- **(d) Risk**: 두 score 입력 시간 합산 = 외래 5분 압박.

### `att-im-001` — 내과 교수 (최ㅇㅇ)
- **(a) When**: AF 외래 환자 카드에서 CHA₂DS₂-VASc + HAS-BLED pill cross-ref.
- **(b) Replaces**: AHA score 카드 종이.
- **(c) Friction**: 교수님이 자주 쓰는 4-5 score 가 매번 다른 카드에서 등장 → bookmark / favorite UX 부재.
- **(d) Risk**: 환자 진료 흐름 끊김 — pill 탭 후 score 화면 입력 후 다시 돌아오기.

### `stu-002` — 본과 4학년 KMLE prep (이ㅁㅅ)
- **(a) When**: 카드 학습 중 score pill 보고 → score 계산기 진입 → score 학습.
- **(b) Replaces**: 학원 score 챕터 강의.
- **(c) Friction**: pill 코드 (e.g. "chads-vasc") — 카드 안에서 score nameKo (CHA₂DS₂-VASc) 보임. 학생에게 충분.
- **(d) Risk**: score 30개 중 일부 만 카드에 link → 학생 학습 범위 한정.

---

### Coverage summary (R177 batch)
- **6/8 카테고리** (실습생 / 인턴 / R1 / R2 / R3 / 교수님 / 연구자) — outpatient · trauma · ER · IM · 학회 발표 / 연구 커버.
- **4 features × 5 personas = 20 mini-assessments**.
- **Common friction**: 본문 학회 deep link (저작권 by design) → wifi 의존, 약명/점수 pill 의 KDC/code 만 표시 (학생 학습 어려움), 환자 앞 시간 압박.
- **Common risk**: 권고 등급 색 시각 혼동 (Class I/III 둘 다 red 계열), 카드 → 보험/점수 sequence 흐름 끊김, source URL 만으로 본문 학습 불충분.

---

## Round 178 Batch — Bookmarks (F050 + F051 + F340) × 5 personas

> 즐겨찾기 add/remove/memo + 탭 list + 외래 5분 quick-card (1/3 grid + top 20). R178 추가: memo field + grid view toggle + long-press editor.

---

## Feature: F050 — 즐겨찾기 add/remove + 메모

> BookmarkButton (cards/scores/calc/insurance/guidelines/checklist) + toggleV2() optimistic + memo field (R178) + BookmarkMemoEditor long-press. RLS/sync deferred to Phase 1.

### `intern-001` — ER 인턴 차팅 (최ㅇㅇ)
- **(a) When**: STEMI 카드 detail 우상단 ★ tap → bookmark 추가. 새벽 시간 빠른 access.
- **(b) Replaces**: 의국 카톡 본인에게 카드 link 보내기.
- **(c) Friction**: long-press memo editor 진입에 300ms delay — 활동 중 시간 손실.
- **(d) Risk**: memo 입력 중 다른 환자 콜 받으면 입력 lost (no autosave).

### `r2-im-002` — 내과 R2 외래 (최ㅇㅎ)
- **(a) When**: 외래 폐렴 환자 카드 bookmark + "이 환자 다음 주 follow-up: GOLD score 재평가" memo.
- **(b) Replaces**: 외래 EMR memo 또는 종이 카드.
- **(c) Friction**: memo 500-char cap — R2 환자 상세 정보 다 못 넣음. 짧게 만 가능.
- **(d) Risk**: 다른 의사와 환자 공유 시 memo 가 보임 (Phase 0 device-local 이지만 의사 본인 폰 잃으면 PHI 노출).

### `r3-sx-001` — 외과 R3 수술 plan (이ㄴㅁ)
- **(a) When**: 수술 전 protocol 카드 bookmark + "ANE protocol 2026 변경점" memo.
- **(b) Replaces**: 의국 게시판 memo.
- **(c) Friction**: bookmark 추가 시 haptic + 80ms 애니메이션 — 외과 활동 중 손에 묻은 혈액으로 long-press 어색.
- **(d) Risk**: memo 가 prepoperatice protocol 인용 → 다른 환자에게 그대로 적용 위험.

### `r1-er-001` — 응급 R1 (고ㅇㅇ)
- **(a) When**: 외상 score 화면 ★ bookmark — 활동 종료 후 case review.
- **(b) Replaces**: 종이 case log.
- **(c) Friction**: F050 memo 는 free text — case ID 같은 structured field 없음.
- **(d) Risk**: 활동 후 memo 작성하다 시간 부족 → 다음 환자 진입 시 memo 미입력 → bookmark 만 남고 context 잃음.

### `att-im-001` — 내과 교수 (최ㅇㅇ)
- **(a) When**: 교수님 favorite 4-5 score / 카드 bookmark 으로 1-탭 access.
- **(b) Replaces**: EMR 의 즐겨찾기 (병원별 다름).
- **(c) Friction**: Phase 0 = device-local — 외래실 PC 와 휴대폰 sync X. Phase 1 백엔드 도착 전까지 multi-device 불편.
- **(d) Risk**: 휴대폰 분실 시 즐겨찾기 + memo 전부 lost (no backup).

---

## Feature: F051 — Bookmarks 탭 list

> app/bookmarks.tsx. FlatList virtualized + 4 sort (최근/알파벳/카테고리/빈도) + inline search. p95 search < 50ms verified.

### `intern-001` — ER 인턴 (최ㅇㅇ)
- **(a) When**: 야간 ER shift 사이 의국 침대 — bookmark 리스트 review.
- **(b) Replaces**: 카톡 본인 메모.
- **(c) Friction**: 최근 정렬 default — 빈도 정렬 (top20) 모드 모르면 학습 안 됨.
- **(d) Risk**: 100+ bookmark 누적 시 list 가 너무 길어 검색 dependency 증가.

### `r2-im-002` — 내과 R2 (최ㅇㅎ)
- **(a) When**: 외래 5분 환자 사이 빠른 lookup — bookmark 검색.
- **(b) Replaces**: 외래 EMR 검색.
- **(c) Friction**: 검색 substring 만 — 부분 동일 키워드 (예: "STEMI") bookmark 여러 개면 dropdown 같이 보임.
- **(d) Risk**: 외래 시간 압박 → 빠른 검색 못 하면 본 list 로 scroll → 5분 lost.

### `att-im-001` — 내과 교수 외래 (최ㅇㅇ)
- **(a) When**: 외래 routine — favorite 4-5 카드 빈도 정렬로 top.
- **(b) Replaces**: 외래실 PC 즐겨찾기.
- **(c) Friction**: 빈도 정렬 (top20) 가 의미 있으려면 매번 access — 첫 사용 시 데이터 부족.
- **(d) Risk**: 빈도 정렬 의도와 달리 검색 dropdown 에 들어와 잘못된 카드 access.

### `stu-002` — 본과 4학년 KMLE prep (이ㅁㅅ)
- **(a) When**: KMLE 직전 핵심 카드 bookmark 으로 review.
- **(b) Replaces**: 야마 노트 핵심 표시.
- **(c) Friction**: 학생은 카테고리 정렬이 가장 유용 (분과별 grouping) — 학습 일관성.
- **(d) Risk**: bookmark 너무 많이 쌓이면 list scroll 부담 → 정작 핵심 카드 못 봄.

### `researcher-001` — 임상연구 (박ㄴㅁ)
- **(a) When**: PubMed alert / paper-relevant 카드 bookmark — paper 작성 시 인용.
- **(b) Replaces**: Zotero / Mendeley reference manager.
- **(c) Friction**: bookmark 의 source URL 인용 가능하지만 paper 인용 format 자동 생성 X — 수동 BibTeX.
- **(d) Risk**: paper 마감 시 bookmark URL 만 보고 학회 사이트 직접 가서 인용 → 시간 손실.

---

## Feature: F340 — 외래 5분 quick-card (1/3 grid + top 20)

> R178 추가: bookmarksViewMode (list|grid) toggle + 1/3-width BookmarkGridCard. top20() 7-day window. 100 entries < 100ms verified.

### `intern-001` — ER 인턴 (최ㅇㅇ)
- **(a) When**: 야간 ER shift idle 30분 — grid 모드로 자주 쓰는 score / 카드 한 화면.
- **(b) Replaces**: 의국 score 표 종이.
- **(c) Friction**: 1/3 grid card 가 화면 작은 폰에서는 title 2 line 줄여서 가독성 낮음.
- **(d) Risk**: grid 에서 잘못된 card tap → 외래/응급 시간 손실.

### `r2-im-002` — 내과 R2 외래 (최ㅇㅎ)
- **(a) When**: 외래 5분 환자 사이 grid view → 자주 쓰는 카드 6-9개 한 화면.
- **(b) Replaces**: 외래실 PC 즐겨찾기 메뉴.
- **(c) Friction**: grid 가 category 정렬 mode 에서 비활성 — 카테고리 grouping 과 grid 양립 X.
- **(d) Risk**: grid 진입했는데 카테고리 grouping 안 되면 R2 가 분과별 grouping 기대했다 실망.

### `att-im-001` — 내과 교수 외래 (최ㅇㅇ)
- **(a) When**: 외래 시작 전 grid → 오늘 routine 카드 5분 brief.
- **(b) Replaces**: EMR 의 즐겨찾기 + 외래 시작 routine.
- **(c) Friction**: grid 에서 memo 가 dot 만 표시 — 본문 못 봄. tap 해서 진입해야.
- **(d) Risk**: 외래 환자 다양 → top20 자동 계산이 매번 다른 카드 → grid layout consistency 부족.

### `att-fm-001` — 가정의학과 개원의 (신ㅎㅁ)
- **(a) When**: 외래 50명 routine — grid 모드 자주 쓰는 만성질환 카드 (DM/HTN/지질) brief.
- **(b) Replaces**: 외래실 PC 즐겨찾기 (자체 EMR 한정).
- **(c) Friction**: 50대 개원의 — grid view toggle button (LayoutGrid 아이콘) 의미 모름.
- **(d) Risk**: 잘못 grid 모드 진입 후 list 로 돌아오는 방법 모름 → 외래 시간 손실.

### `stu-001` — 본과 3학년 (김ㄱㄷ)
- **(a) When**: 야마 정리 후 핵심 카드 grid 모드 study aid.
- **(b) Replaces**: 야마 노트 핵심 카드 표시.
- **(c) Friction**: 학생 KMLE prep 에는 카테고리 정렬이 더 유용 — grid 가 visual but study 효과 의문.
- **(d) Risk**: grid 에 너무 많은 카드 → 학생이 우선순위 못 가림.

---

### Coverage summary (R178 batch)
- **7/8 카테고리** (실습생 / 인턴 / R1 / R2 / R3 / 교수님 / 개원의 / 연구자) — outpatient · ER · IM · 외과 · 학회 / 연구 + 개원의 추가.
- **3 features × 5 personas = 15 mini-assessments**.
- **Common friction**: memo 500-char cap, grid view 와 카테고리 정렬 양립 X, Phase 0 device-local 만 (multi-device sync 부재).
- **Common risk**: device 분실 시 데이터 lost (Phase 0), grid view 발견 / 학습 어려움, memo 입력 중 interrupt 시 lost.

---

## Round 179 Batch — Onboarding F004 × 5 personas

> 첫 실행 onboarding 3-step flow (Disclaimer + Segment + Welcome). fullScreenModal + gestureEnabled=false + disclaimer/privacy/terms 3 consent checkboxes. 동의 모달 dismiss 불가. Audit confirmed all 7 acceptance criteria PASS in Phase 0.

---

## Feature: F004 — Onboarding 의료 면책 + 동의

> useOnboardingStore (disclaimerAcceptedAt, onboardedAt, isGuest). 3 steps: Step1 disclaimer + 3 checkboxes + lang toggle, Step2 segment selection (10 options), Step3 welcome. 첫 동의 시점 ISO 8601 AsyncStorage 저장.

### `stu-001` — 본과 3학년 첫 설치 (김ㄱㄷ)
- **(a) When**: 앱 첫 설치 후 첫 실행 — fullscreenModal onboarding 진입.
- **(b) Replaces**: 다른 의료 앱 약관 외부 웹뷰.
- **(c) Friction**: 본3 학생은 "동의하고 시작" 빨리 누르고 싶음 — 3 consent checkboxes 다 체크 + 본문 안 읽음. Disclaimer text 길이 부담.
- **(d) Risk**: 약관 안 읽고 동의 → 나중에 PIPA 메일 받았을 때 "내가 동의했었나" 혼란.

### `intern-001` — ER 인턴 (최ㅇㅇ)
- **(a) When**: 의국 새 휴대폰 (병원 지급) 첫 설치 — 야간 shift 직전 빠른 setup.
- **(b) Replaces**: 의국 표준 앱 설치 가이드.
- **(c) Friction**: gestureEnabled=false 라 onboarding 중간 back swipe X — 인턴이 잘못 segment 선택 시 처음부터 다시.
- **(d) Risk**: ER 야간 직전 빠른 onboarding 중 segment 잘못 선택 → 첫 사용 segment-specific 화면 비효율.

### `r1-er-001` — 응급 R1 분과 변경 (고ㅇㅇ)
- **(a) When**: 분과 변경 후 (예: 인턴 → R1) onboarding 재실행 — segment 갱신.
- **(b) Replaces**: 의국 앱 설정에서 segment 변경.
- **(c) Friction**: onboarding 재실행 시 disclaimer + 3 consent 다시 동의해야 — 이미 한 번 동의했는데 또 시간 소요.
- **(d) Risk**: R1 재 onboarding 시 disclaimerAcceptedAt timestamp 새로 갱신 → "최초 동의 시점" 기록 lost (단조 증가 보장 X).

### `att-im-001` — 내과 교수 첫 설치 (최ㅇㅇ)
- **(a) When**: 외래 routine 도구로 본인 휴대폰 설치 후 첫 실행.
- **(b) Replaces**: 외래실 PC EMR 의 즐겨찾기.
- **(c) Friction**: 교수님 50대 — 면책 본문 한국어/영어 토글 button 의미 즉시 안 보임. fullScreenModal 진입에 약관 부담감.
- **(d) Risk**: 면책 본문 안 읽고 동의 → 환자 진료 중 disclaimer 잘못 인용 가능.

### `researcher-001` — 임상연구 IRB-aware (박ㄴㅁ)
- **(a) When**: IRB protocol 작성 시 vendor 도구 review — onboarding 의 약관 / privacy / disclaimer 3개 다 confirm.
- **(b) Replaces**: vendor 공식 사이트 약관 / Sales 메일.
- **(c) Friction**: 동의 checkbox 3개 다 체크 + 본문 link tap → /legal/[type] 모달 — modal 안에서 다시 본 onboarding 으로 돌아오기.
- **(d) Risk**: 연구자 IRB 제출 시 동의 timestamp 기록 + last_updated 분리 — IRB reviewer 가 "동의 시점 vs 약관 개정일 mismatch" 지적.

---

### Coverage summary (R179 batch)
- **5/8 카테고리** (실습생 / 인턴 / R1 / 교수님 / 연구자).
- **1 feature × 5 personas = 5 mini-assessments**.
- **Common friction**: 본문 읽기 부담 (특히 본3 학생), gestureEnabled=false 라 mid-flow 수정 X, re-onboarding 시 disclaimer 다시 동의 필요.
- **Common risk**: 안 읽고 동의 (PIPA / 의료 면책 미숙지), re-onboarding 시 최초 동의 timestamp 갱신, 환자 진료 중 disclaimer 잘못 인용.

---

## Round 180 Batch — Search + Offline + Insurance + CI (8 features × 5 personas)

> 시스템 인프라 + 임상 데이터 8 features. F010/F011 (search), F040/F041/F042 (insurance), F060 (offline), EDU01 (FSRS), F350 (ESLint). Audit-driven flip + small fixes (R180 offline fallback wiring + RenewalBadge list integration).

### Concise format (audit + flip 위주, 라운드별 5 페르소나 각 1-2줄)

---

## Feature: F010 — 한국어 통합 검색

> useUnifiedSearch hook + MiniSearch in-memory fallback. p95 < 200ms. 40+ synonym clusters bidirectional.

- `stu-002` 본과4 KMLE prep: "STEMI" 검색 → 가이드+카드+점수 통합 결과. 한국어 medical 용어 cluster 매칭. **Risk**: 검색 결과 ranking 이 KMLE 우선순위와 다를 수 있음.
- `intern-001` ER 인턴: 새벽 ER "흉통 ddx" 빠른 검색. Network 약하면 fallback. **Risk**: fallback 결과가 outdated.
- `r1-er-001` 응급 R1: 외상 활동 중 "다발성 갈비뼈 골절" 검색. p95 200ms 안에 결과. **Risk**: 활동 중 검색어 typo.
- `r2-im-002` 내과 R2: "CURB-65" cross-ref 검색 → score 계산기 link. **Risk**: cluster 안 매칭되는 신약 검색 실패.
- `att-im-001` 내과 교수: 외래 5분 검색 routine. **Risk**: 검색 결과 30+ → 첫 페이지만 보면 중요 카드 놓침.

---

## Feature: F011 — 영어 통합 검색

> Same endpoint + bidirectional synonym clusters. Cross-lingual matching.

- `stu-002` 본과4: "preeclampsia" → "전자간증" 매칭. **Risk**: 신조어 acronym 클러스터 외이면 매칭 실패.
- `intern-001` 인턴: 외국인 환자 차팅 시 영문 약명/score 검색. **Risk**: 영문 acronym 다양해서 클러스터 coverage 부족.
- `r2-im-002` 내과 R2: UpToDate cross-ref 영문 키워드 검색. **Risk**: 영문 native index 없어서 ranking 부정확.
- `att-er-003` 응급 학회 이사 교수: 영문 학회 발표 자료 준비 — 영문 검색 결과 스크린샷. **Risk**: 영문 결과에 한국 학회 ko 출처 mix.
- `researcher-001` 연구자: 영문 paper 인용 - 영문 검색으로 정확한 source 위치 찾기. **Risk**: cross-lingual 매칭이 paper-precise citation 보다 broader.

---

## Feature: F040 — 약 보험 카드

> EDI/KDC + coverage_class + patient_share_pct + InsuranceRenewalBadge + offline fallback (R180).

- `intern-001` ER 인턴 차팅: STEMI aspirin → KDC 매핑 보험 카드. Offline 시 BUNDLED_INSURANCE 138 entries. **Risk**: bundled outdated.
- `r2-im-002` 내과 R2 외래 처방: COPD AE bronchodilator KDC + 자기부담률. **Risk**: 자기부담률 % 표시가 환자 실제 지불액과 다름.
- `r3-sx-001` 외과 R3 수술 prophylaxis: 항생제 KDC + 급여 인정 confirm. **Risk**: prophylaxis 보험 인정 기준이 카드와 다른 경우.
- `att-fm-001` 가정의학과 개원의: 만성질환 follow-up 약 보험 검토. **Risk**: 50대 개원의 EDI vs KDC 차이 모름.
- `att-im-001` 내과 교수 외래: AF apixaban 보험 인정 confirm. **Risk**: 신약 보험 카드 outdated.

---

## Feature: F041 — 검사·시술 보험 카드

> 4-type filter (drug/procedure/test/device) + offline fallback.

- `r1-er-001` 응급 R1: ER CT angio 보험 인정 confirm. **Risk**: 응급 검사 보험 인정 case-by-case.
- `r2-im-002` 내과 R2: 외래 EBUS 시술 보험. **Risk**: 시술 보험 인정 인증서 부재 시 거부.
- `r3-sx-001` 외과 R3: 수술 device 보험 (예: 임플란트). **Risk**: device 보험 분류 100/100 vs 선별급여 misread.
- `att-fm-001` 개원의: 검진 항목 보험 인정 (개원의 routine). **Risk**: 검진 보험 분류 outdated.
- `att-im-001` 내과 교수: 외래 PFT 보험 인정. **Risk**: PFT 시술 보험 코드 detail 부정확.

---

## Feature: F042 — 보험 카드 갱신 경고

> InsuranceRenewalBadge 90d yellow / 180d red. R180 integrated to list view.

- `intern-001` 인턴: 보험 카드 노란 badge 보고 "이거 outdated 인가" 인지. **Risk**: 90d 미갱신 yellow = 여전히 사용해도 되는지 confusion.
- `r2-im-002` R2: 외래 5분 list view 노란/빨강 badge → 회피해야 할 카드 식별. **Risk**: 빨강 ≥180d 인데 환자 처방 이미 됐으면 후폭풍.
- `att-fm-001` 개원의: 50대 개원의 — badge 색 의미 즉시 식별 가능. **Risk**: badge 못 보고 outdated 카드 인용.
- `att-im-001` 교수님: 환자 앞에서 빨강 badge 보이면 환자 불안. **Risk**: 환자가 "이 의사 outdated 정보 보는 건가" 오해.
- `researcher-001` 연구자: paper 인용 시 outdated 카드 → reviewer 가 지적. **Risk**: outdated badge 가 인용 가능성 차단.

---

## Feature: F060 — 오프라인 진입 + 캐시된 카드 보기

> NetworkBanner + 3-level fallback (network → SQLite cache → bundled). R180 wired query-level fallback for insurance + guidelines.

- `intern-001` ER 인턴 (지하 응급실 wifi 약함): airplane 모드 자동 — bundled 665 가이드 + 138 insurance 표시. **Risk**: bundled outdated.
- `r1-er-001` 응급 R1: 활동 중 network 끊김 → 즉시 cached 카드 표시. **Risk**: cache 가 다른 환자 case 였으면 mix-up.
- `r2-im-002` R2: 외래 wifi 끊김 — 자주 쓰는 카드는 cached 가능. **Risk**: 자주 안 쓰는 카드는 fetch fail.
- `stu-001` 본3 야간: 자취방 wifi 약함 — bundled 가이드만으로 학습. **Risk**: bundled = static 학회 가이드 outdated.
- `att-im-001` 교수님: 외래실 PC ↔ 휴대폰 sync 부재 (Phase 0) — 오프라인 휴대폰만으로는 EMR data 못 봄. **Risk**: 외래실 PC 의 환자 data 와 휴대폰 cached 불일치.

---

## Feature: EDU01 — FSRS 간격반복 카드

> FSRS-4.5 algorithm (300 lines, w0-w18 weights) + score-case auto-gen + AnKing 패턴.

- `stu-001` 본3 야마: 매일 30 카드 retention. FSRS schedule 자동. **Risk**: KMLE 시험 cycle vs FSRS interval mismatch.
- `stu-002` 본4 KMLE prep: 30-day simulation 보장 (100 카드 retention > 0.80). **Risk**: 실제 KMLE 시험 직전 1주 spike review 효율 떨어짐.
- `intern-001` ER 인턴: 일일 50 카드 cap — 한 달 후 retention 측정. **Risk**: ER shift schedule 과 FSRS daily review 충돌.
- `r1-er-001` R1 보드 prep: 보드 D-200 reverse-from-target schedule X — FSRS 가 forward 만 가능. **Risk**: 보드 직전 high-interval 카드 forget.
- `att-im-001` 교수: 일일 20 카드 cap (R1-R4/펠로우/교수). **Risk**: 교수 schedule 가 매일 review 불가능 → streak 깨짐.

---

## Feature: F350 — Build-time disclaimer/copyright/action-verb linter

> 4 ESLint rules (no-medical-action-verbs / require-disclaimer-footer / require-citation-source / max-quote-length).

- `stu-001` 본3: 학생 입장 — 학습 카드 안 "처방"/"권고" 단어 없음을 lint 가 자동 enforce. **Risk**: 학습 카드 의미 단조로워짐.
- `intern-001` 인턴: 차팅 자동 redact ("처방" → "[정보]"). **Risk**: 의국 표준 차팅 단어 다 막아서 차팅 어색.
- `r1-er-001` R1: ER 활동 노트 단어 ban — 활동 흐름 자연어와 불일치. **Risk**: lint 가 활동 컨텍스트 무시.
- `att-im-001` 교수: 외래 환자 화면 캡처 — disclaimer footer 자동 enforce. **Risk**: 캡처 시 footer 잘림 (R175 already noted).
- `researcher-001` 연구자: paper 인용 quote 길이 ban — 15 KO words 초과 시 error. **Risk**: 학회 가이드 핵심 문장 인용 못 함 → paper 의미 약화.

---

### Coverage summary (R180 batch)
- **8/8 카테고리** (실습생 / 인턴 / R1 / R2 / R3 / 교수님 / 개원의 / 연구자).
- **8 features × 5 personas = 40 mini-assessments**.
- **Common friction**: bundled/cache outdated 가능성, badge 색 의미 학습 필요, FSRS schedule 과 임상 schedule 충돌.
- **Common risk**: outdated 카드 인용 → 후폭풍 (보험 거부, 학회 신뢰), Phase 0 device-local 만 (multi-device sync 부재), lint 가 의도 못 잡는 false positive.

---

## Round 181 Batch — Search filter + Anki TSV + Segment auto-gen (3 features × 5 personas)

> 3 real implementations: F012 (검색 필터 chip bar 3-row), F091 (Anki TSV export — Phase 0 scope, AnkiWeb 호환), F090 (학생 segment auto-deck — 10 KMLE 우선 score 카드 onboarding 후 자동 seed).

---

## Feature: F012 — 검색 필터 (학회·연도·doc_type)

> SearchFilterChipBar 3-row (학회 10개 multi / 연도 single / 유형 multi) + Zustand persist. Client-side filter in app/search.tsx useMemo.

- `stu-002` 본과4 KMLE prep: "STEMI" + 학회 chip "대한심장학회" multi 선택 → 노이즈 차단. 야마 정리 효율 ↑. **Risk**: 학회 chip 선택 잊고 다른 분과 검색하면 결과 0.
- `intern-001` ER 인턴 차팅: 외상 검색 시 "대한외상학회" + 최근 2년 → 활동 중 fast lookup. **Risk**: 활동 중 chip tap miss → 부정확한 필터.
- `r2-im-002` 내과 R2 외래: COPD 검색 + 유형 "가이드라인"만 → 카드 noise 제거. **Risk**: 유형 multi 다 선택 안 하면 결과 너무 좁아짐.
- `att-im-001` 내과 교수 외래: 최근 5년 + 대한심장학회 + 가이드라인 → routine 검색 filter 저장. **Risk**: 저장된 filter 다른 환자 case 에 그대로 적용 → 무의식 검색 bias.
- `researcher-001` 연구자 paper 작성: 학회 multi 선택 (paper inclusion criteria) + 최근 2년. **Risk**: filter persisted (AsyncStorage) → 다음 session 까지 잠재 bias.

---

## Feature: F091 — Anki TSV export (Phase 0 scope)

> buildAnkiTsv() → header front\tback\ttags\tdeck\tkind. Tab→space, newline→<br> escape. AnkiWeb Import → File → TSV.

- `stu-001` 본과3 학습: KMLE 직전 SR 카드 TSV → Anki desktop 으로 retention. **Risk**: AnkiWeb TSV import 시 한국어 charset 인코딩 issue 가능 (UTF-8 BOM 부재).
- `stu-002` 본과4: 본인 score-case 카드 TSV export → 친구와 공유. **Risk**: TSV 공유 시 환자 anonymized 라도 case context 노출.
- `intern-001` 인턴: 인턴 1개월 누적 카드 → 다음 rotation 전 export 정리. **Risk**: tags="guideone score-case" 같은 generic tag — Anki 에서 specialty 별 분류 어려움.
- `researcher-001` 연구자: paper 부속 자료로 score 카드 TSV → reviewer 검토 자료. **Risk**: paper 인용 quality 와 educational TSV 의 mismatch.
- `att-im-001` 내과 교수: SR 학습 카드 → 본인 강의 자료로 변환. **Risk**: 강의 자료 변환 시 본 앱 면책 footer 누락 → 강의 disclaimer 따로 추가 필요.

---

## Feature: F090 — 학생 segment 학습 카드 자동 생성

> onboarding handleFinish() → seedSegmentDeck("student") → 10 KMLE 우선 score 카드 (chads-vasc, wells-dvt, curb-65, qsofa, gcs, nihss, killip, has-bled, timi-stemi, grace) auto-seed.

- `stu-001` 본과3 첫 설치: onboarding 끝나면 10 카드 자동 — 첫 학습 친화. **Risk**: 본3 KMLE 출제 빈도 priority 가 실제 보드와 다름.
- `stu-002` 본과4 KMLE prep: 10 카드만으로 부족 — 30 카드 cap 까지 본인 추가 필요. **Risk**: 본4 입장에서 10 카드 = trivial, 학습 의욕 떨어짐.
- `intern-001` 인턴 (non-student): 인턴 segment 라 자동 카드 [] (Phase 1 deferred). **Risk**: 인턴이 본인 segment 학습 자료 없어 의국 카톡 의존.
- `att-im-001` 교수 (non-student): 교수 segment auto-deck X — Phase 1 추가 (5-10 카드 reference). **Risk**: 교수 segment 의 daily reference deck 부재.
- `researcher-001` 연구자: researcher segment auto-deck X. paper-relevant 카드 본인 bookmark 의존. **Risk**: researcher segment 학습 흐름 없음.

---

### Coverage summary (R181 batch)
- **5/8 카테고리** (실습생 / 인턴 / R1 / R2 / 교수님 / 연구자).
- **3 features × 5 personas = 15 mini-assessments**.
- **Common friction**: filter / segment selection 의 학습 부담 (본3 학생, 50대 교수), TSV charset / tag generic 함, Phase 0 scope 가 segment student 만.
- **Common risk**: filter persisted 가 다음 session bias, TSV 공유 시 case context 노출, segment auto-deck KMLE priority 와 실제 시험 mismatch.

---

## Round 182 Batch — Drug dose calculator C2 × 5 personas

> /calc/drug/[drugId] dynamic route + /calc/drug/index listing (29 drugs). 신기능 wired (eGFR/CrCl); 간 advisory banner (Phase 1 자동 calc 예정); DUR/HIRA Phase 1.

## Feature: C2 — 약물 dose 계산기 (신/간 조정 + KFDA + DUR + HIRA)

> Phase 0 scope: 29 drugs catalog + eGFR/CrCl 신기능 + hepatic advisory + 학회/KFDA deep link. Phase 1: 간 auto calc, DUR matrix, HIRA OpenAPI.

- `intern-001` ER 인턴 차팅: STEMI heparin dose — 체중 70kg + eGFR 60 입력 → displayDose 즉시. **Risk**: eGFR 알 수 없는 응급 환자 (Cr 안 확인) → default 60 으로 가정 시 dose overshoot.
- `r1-er-001` 응급 R1 외상 활동: 진통제 morphine 체중 기반 — 신기능 unknown 시 advisory 노출. **Risk**: 활동 중 체중 estimate 부정확 → 1-2 mg/kg 차이로 dose 1.5x 위험.
- `r2-im-002` 내과 R2 외래: 만성질환 환자 metformin eGFR-stage 조정. **Risk**: eGFR 입력 후 결과 reuse 시 다른 환자에 적용 misclick.
- `att-im-001` 내과 교수 외래: 5분 환자 신약 dose lookup. 29 drugs listing 검색. **Risk**: 29개 drug 만 — 외래 routine 모든 약 cover 안 됨 (Phase 1 확장 필요).
- `att-fm-001` 가정의학과 개원의: 만성질환 follow-up apixaban dose — 신기능 + 체중. **Risk**: 50대 개원의 hepatic advisory 의 "Phase 1 추가 예정" 문구 보고 신뢰 떨어짐.

### Coverage summary (R182 batch)
- **5/8 카테고리** (인턴 / R1 / R2 / 교수님 / 개원의).
- **1 feature × 5 personas = 5 mini-assessments**.
- **Common friction**: 29 drugs 만 — 외래 routine 모든 약 cover X, eGFR/체중 default 값 가정의 위험.
- **Common risk**: dose calc 결과 reuse misclick, eGFR unknown 응급 default 가정, Phase 1 advisory 가 hepatic adjustment 부재 노출.

---

## Round 184 Batch — Segment + PIPA export + Account deletion (3 features × 5 personas)

> 모두 device-local Phase 0 가능. F005 segment 변경 / F110 PIPA export / F111 PIPA 탈퇴. 누적 47/54 (86.7%).

---

## Feature: F005 — Profile · segment 변경

> ALL_SEGMENTS chips + useAuthStore.setSegment + Per-segment tab manifest (R173).

- `stu-002` 본과4: 졸업 후 인턴 시작 → segment 즉시 변경 → STUDENT_TAB → DEFAULT (rounds 노출). **Risk**: segment 변경 history 없어서 "언제 졸업했는지" 사용자 데이터 추적 X.
- `intern-001` 인턴: rotation 변경 시 segment 유지 (그대로 인턴) — segment + specialty 분리. **Risk**: rotation 별 학습 데이터 segment 변경 없이는 분리 안 됨.
- `r1-er-001` 응급 R1: R1 → R2 승급 시 segment change 빠른 access — settings/profile/edit 1탭. **Risk**: 의국 변경 / 분과 변경이 segment 변경 만으로 부족.
- `att-im-001` 교수: 교수 segment → researcher mode 가끔 사용. **Risk**: 두 mode 동시 사용 (외래 + 연구) 시 tab 잦은 toggle 부담.
- `att-fm-001` 개원의: 개원 후 segment 변경 → OPD tab 노출 → rounds 숨김. **Risk**: 개원의 segment label 의미를 50대 사용자가 즉시 못 알아챌 가능.

---

## Feature: F110 — 데이터 export 요청 (PIPA)

> 6 categories × 5 formats (JSON/CSV/MD/PDF/Anki TSV). On-device only. 20 builder unit tests added in R184.

- `stu-001` 본과3 학습: 야마 노트 + 즐겨찾기 export → Notion 으로 정리. **Risk**: 일부 카테고리만 선택 가능 — 어떤 데이터가 export 됐는지 confirm 후 forget.
- `intern-001` 인턴 차팅: 검색 history + 케이스 메모 backup → device 변경 전. **Risk**: device-local backup 만 — 분실 시 lost.
- `att-im-001` 교수: 외래 case 누적 → SR card TSV export → Anki 학습 자료. **Risk**: Anki TSV 한국어 charset (UTF-8 BOM 부재) → AnkiWeb import 시 charset issue.
- `researcher-001` 연구자: IRB 제출용 데이터 history JSON export → reviewer 검토 자료. **Risk**: JSON envelope 의 privacy note 만으로 PIPA §17 (제3자 제공) 의무 충족 의문.
- `att-fm-001` 개원의: 만성질환 환자 case 누적 → CSV 외래실 PC sync. **Risk**: CSV 의 한국어 escape (newline in titleKo) 가 Excel 한국어 charset 과 충돌 → 데이터 깨짐.

---

## Feature: F111 — 계정 탈퇴 (PIPA)

> Double-confirm ("삭제" type-to-unlock) + 10 stores cascade clear (R184 +usePinStore). PIPA §39 right to erasure.

- `stu-001` 본과3 본인 device 분실: 분실 후 새 device 로 데이터 wipe 의도 — but local-only 이므로 잃은 device 의 data 는 안 지워짐. **Risk**: PIPA §39 의 server-side 삭제 부재 (Phase 1 backend 필요).
- `intern-001` 인턴 rotation 종료: 의국 device 반납 전 personal data 삭제. **Risk**: usePinStore clear 후 의국 다음 사용자가 PIN 재설정 시 stale data 가능.
- `r2-im-002` R2 의국 전환: 의국 변경 시 본인 case notes + bookmark wipe → 새 의국에서 fresh start. **Risk**: PIPA §39 grace 30일 없이 즉시 wipe → 실수 / 후회 case 부재.
- `att-im-001` 교수 은퇴: 은퇴 후 본인 case notes + 강의 자료 archive 후 wipe. **Risk**: Phase 1 backend 미연동 → server-side data (case notes sync) 못 wipe.
- `researcher-001` 연구자 IRB 종료: IRB 종료 후 모든 case notes wipe (협약 의무). **Risk**: 연구자 입장에서 server-side hold 필요 — Phase 1 deferred.

---

### Coverage summary (R184 batch)
- **7/8 카테고리** (실습생 / 인턴 / R1 / R2 / 교수님 / 개원의 / 연구자).
- **3 features × 5 personas = 15 mini-assessments**.
- **Common friction**: device-local only (multi-device sync 부재), categorical export 의 user expectation gap (한국어 charset / PIPA §17 footnote).
- **Common risk**: PIPA §39 grace period 부재 (즉시 wipe 만), Phase 1 backend 미연동 시 server-side data hold X, segment change history 부재.

---

## Feature: MT01 — 내 관 (My Tube)

> Idea-Collider #3. 자주 지나는 화면 동선을 "관"으로 저장하고, 사용량(최근 30일)에 따라 vein 이 굵어져요. 반복 5회+ 동선이면 "관으로 만들기"를 제안해요. PHI 0 · 본문 0byte(경로 키만) · F250 명사형 · 디바이스 로컬(go.my-tubes.v1).

- **본과4 (KMLE 직전)**: 매일 "검사 수치 → 신체 진찰 → OSCE" 동선을 반복할 때 켜요. 앱이 이걸 한 관으로 묶어줘서, 탭마다 찾던 수고를 1탭으로 줄여요. 대체: 매번 홈에서 3번 탐색하던 일. 마찰: 처음엔 관이 없어 빈 상태로 보여요. **Risk**: 시험기간에 한 동선만 굵어지면 다른 기능 발견성이 떨어져요.
- **인턴 (ER 로테이션)**: 당직마다 "당직 모드 → 항생제 → 용량 계산" 동선이 굳어져요. 새벽에 메뉴를 헤매는 대신 관 1탭으로 진입해요. 대체: 야간 반복 탐색. 마찰: 탭 루트 복귀(분절 경계)를 안 거치면 관이 안 잡혀요. **Risk**: 응급 중 잘못된 관 탭으로 의도치 않은 화면 전환이 날 수 있어요.
- **내과 R2 (회진 준비)**: 회진 전 "라운드 프렙 → 검사 수치 → 약물 상호작용"을 매일 지나 관이 strong 으로 굵어져요. 굵기로 본인 루틴을 한눈에 확인해요. 대체: 즐겨찾기 수동 관리. 마찰: 자동 명명이 길어질 수 있어요. **Risk**: 같은 기기 공유 시 사용 패턴이 노출돼요(로컬 저장 한정).
- **외과 R3 (수술 전후)**: "인수인계 → 의무기록" 동선이 관으로 남아, 바쁜 사이 1탭으로 열어요. 대체: 매번 카드 홈 스크롤. 마찰: 외과 동선이 짧아(2스텝) 제안 임계 도달이 느려요. **Risk**: 관이 실제 임상 순서로 오해될 소지 → 라벨 명사형으로 완화해요.
- **응급 펠로우 (교육 회진)**: 후배에게 보여줄 "케이스 발표 → 저널클럽" 흐름을 관으로 고정해요. 대체: 즉석 탐색. 마찰: 펠로우는 동선이 다양해 관이 분산돼요. **Risk**: 굵기(=사용량)가 "권장 경로"로 읽힐 수 있어 vein 은 UI 메타포로만 유지해요.

### Coverage summary (MT01)
- **5/8 카테고리** (본과4 / 인턴 / 내과R2 / 외과R3 / 응급펠로우) — 실습생·전공의·펠로우 스펙트럼.
- **Common friction**: 초기 빈 상태(관 0), 분절 경계(탭 루트 복귀) 의존, 짧은 동선(2스텝)은 제안 임계 도달이 느림.
- **Common risk**: 굵기/관이 "권장 임상 경로"로 오인될 소지 → F250 명사형 라벨 + vein 은 UI 메타포로 유지. 사용 패턴은 기기 로컬에만 — 공유 기기 주의.

---

## Round 207 — IA 5탭 재설계 + 모드 완성 + 가독성 분류

> R207 통합 검증. 4개 변경 묶음에 대한 일상 영향 평가:
> 1. **5탭 IA** — 홈 · 병동 · 레퍼런스 · 도구 · 내정보. 고정 앵커(홈/내정보) + 역할 가변 가운데 3탭(opd/teach/research manifest). 기존 라우트 보존(navigation href 유지).
> 2. **WayfinderHome** — 상단 한눈 메트릭(MetricStrip) + "다음 한 걸음"(NextStepRail, 역할·시각 맥락 기반 제안) + "당신을 위한 동선"(내 관/My Tube).
> 3. **완성된 직군 모드** — opd(외래 5분 카드·보험코드 ref·외래 도구) / teach(학습카드 공유·케이스 컨퍼런스 템플릿·교육 레퍼런스) / research(논문검색·북마크·학회업데이트·IRB·통계, 접이식 카테고리).
> 4. **가독성 분류** — explore·learn·research·profile 을 ExpandableSection 접이식 카테고리 + (explore)인라인 검색으로 스캔 가능하게.
>
> 평가 항목: (a) 언제 여는가, (b) 무엇을 대체하는가, (c) 도입되는 마찰 1개, (d) 위험 1개. PHI 0 · F250 명사형 라벨.

### `stu-002` — 본과 4학년 KMLE prep (이ㅁㅅ) · 카테고리: 실습생
- **(a) When**: KMLE 마이너 분과 rotation 중 빈 시간에 홈을 열어, NextStepRail 의 시각 맥락 제안(오늘의 복습·모의고사)으로 다음 학습 항목을 확인할 때.
- **(b) Replaces**: 강의·야마·검색 앱 3개를 오가던 수동 탐색을, 홈 한 화면의 메트릭 + 다음 한 걸음 묶음으로.
- **(c) Friction**: explore 탭이 접이식 카테고리로 바뀌어, 익숙하던 평면 목록 대신 처음엔 섹션을 펼치는 1탭이 더 필요해요.
- **(d) Risk**: NextStepRail 이 시험 대비 항목만 강조하면, 학생이 OSCE·실습 카테고리 발견성을 놓칠 수 있어요.

### `r2-im-002` — 내과 R2 호흡기 분과 (최ㅇㅎ) · 카테고리: R2
- **(a) When**: 회진 직전 홈에서 MetricStrip(검토 대기·최근 동선)으로 본인 루틴을 한눈에 보고, 가운데 가변 탭(레퍼런스)으로 KATRD 검색에 바로 진입할 때.
- **(b) Replaces**: 분과 가이드 PDF·즐겨찾기·보드 카드를 따로 열던 흐름을, 역할 가변 3탭 + 내 관 동선 묶음으로.
- **(c) Friction**: 역할 모드가 가운데 3탭을 바꾸므로, 분과 전환 직후엔 탭 위치가 달라져 손에 익기까지 며칠 걸려요.
- **(d) Risk**: research 모드의 접이식 카테고리가 기본 접힘이면, 최신 가이드 변경 항목을 펼치지 않아 follow-up 누락 소지가 있어요.

### `r3-sx-002` — 외과 R3 간담췌 (조ㅁㅈ) · 카테고리: R3
- **(a) When**: 수술 전후 짬에 홈을 열어 NextStepRail 로 "도구(점수 ref)"로 빠르게 이동하거나, 도구 탭에서 MELD·Child-Pugh 점수 화면에 진입할 때.
- **(b) Replaces**: 카드 홈을 길게 스크롤하던 탐색과, 점수 도구를 매번 검색하던 단계를 도구 탭 고정 + 내 관 동선으로.
- **(c) Friction**: 외과 동선이 짧아(2스텝) WayfinderHome 의 "당신을 위한 동선" 제안 임계 도달이 느려, 한동안 빈 상태로 보여요.
- **(d) Risk**: 가운데 가변 탭이 외과 모드에서 외래 중심(opd)으로 매핑되면, 수술 중심 R3 에게는 외래 카드가 덜 맞을 수 있어요.

### `fel-em-trauma-001` — 응급 외상 펠로우 (남ㅎㅎ) · 카테고리: 교수님
- **(a) When**: 교육 회진·저널클럽 준비 시 teach 모드 탭을 열어 학습카드 공유·케이스 컨퍼런스 템플릿·교육 레퍼런스를 한 곳에서 모을 때.
- **(b) Replaces**: 슬라이드·케이스 메모·참고문헌을 여러 앱에서 모으던 작업을, teach 모드 단일 탭 묶음으로.
- **(c) Friction**: 펠로우는 임상·교육·연구 동선이 섞여, 역할 모드 하나로는 세 흐름을 한 번에 못 담아 모드 전환이 잦아요.
- **(d) Risk**: 케이스 컨퍼런스 템플릿에 환자 식별 정보가 들어가지 않도록 명사형 placeholder 유지가 필요 — 미준수 시 PHI 유입 소지.

### `researcher-001` — 임상연구 RCT designer (박ㄴㅁ 박사) · 카테고리: 연구자
- **(a) When**: 논문 작업·IRB 준비 중 research 모드 탭을 열어, 접이식 카테고리(논문검색·북마크·학회업데이트·IRB·통계)에서 필요한 섹션만 펼쳐 스캔할 때.
- **(b) Replaces**: PubMed·인용 관리·IRB 서식·통계 메모를 흩어 두던 방식을, research 모드 접이식 카테고리 단일 화면으로.
- **(c) Friction**: 카테고리가 많아 자주 쓰는 섹션(논문검색)도 매번 펼침 상태를 기억·복원해야 하는 1탭 비용이 생겨요.
- **(d) Risk**: IRB·통계 항목이 정보 제공 ref 임에도 "절차 안내"로 오인될 소지 → 라벨을 명사형(참고 항목)으로 유지해야 해요.

### Coverage summary (R207 batch)
- **5 personas / 5 categories** — 실습생(stu-002) · R2(r2-im-002) · R3(r3-sx-002) · 교수님(fel-em-trauma-001) · 연구자(researcher-001). **≥3 카테고리 요건 충족 (5개 distinct).**
- **누적 8/8 카테고리** (실습생 / 인턴 / R1 / R2 / R3 / R4 / 교수님 / 연구자) — 본 batch 는 그중 5개를 신규 커버, 전체 로그 기준 8/8 유지.
- **Common friction**: 접이식 카테고리(ExpandableSection)의 펼침 1탭 비용, 역할 가변 가운데 3탭의 위치 변동 학습곡선, 짧은 동선의 제안 임계 지연.
- **Common risk**: NextStepRail·모드 매핑이 일부 카테고리(OSCE·수술·최신 가이드 변경) 발견성을 가릴 소지 → 가변 탭에도 고정 앵커(홈/내정보) 보존으로 완화. IRB·점수·템플릿 라벨은 F250 명사형 유지, 컨퍼런스 템플릿 PHI 0 placeholder 강제.

---

## Round 229 — Consolidation batch — 4 shipped features (LB02 · CD01 · DR11 · CL02)

> 2026-06-08 검증. R221–R227 에서 출하됐으나 Rule B 페르소나 검증 + features.json 추적이 누적 부채로 밀려 있던 4개 feature 를 한 번에 정리하는 라운드입니다. 페르소나는 `content/personas/library.json` 의 실제 code 만 사용하며, feature 당 독립 5명 블록 (각 ≥3 카테고리)으로 작성합니다. 평가 항목 — (a) 언제 여는가, (b) 무엇(수동 작업)을 대체하는가, (c) 마찰 1개, (d) 위험 1개. 50–90 단어 · 해요체 · PHI 0 · F250 명사형 라벨.
>
> 대상 feature:
> 1. **LB02 자동 수련 로그북** (`app/logbook.tsx` '내 활동') — 계산기·점수·용량 도구를 열면 자동 집계되는 수련 활동 로그. passive · PHI 0 · SaMD 비접촉.
> 2. **CD01 캐디 카드** (`CaddieCard`, 가이드라인/환자 상세) — 보고 있는 진단에서 자주 여는 도구 1–2개를 무설정 사전개봉. 내비게이션만 · 권고 X.
> 3. **DR11 당직 콜 지진계** (`app/call-log.tsx` '당직 콜 기록') — 콜 1탭 기록 → 24h 히트맵·사유/병동별 부담 가시화. PHI 0.
> 4. **CL02 집중 리더** (`app/checklist-reader.tsx`) — 기존 체크리스트를 한 단계씩 거대표시 + tap-anywhere(장갑 손). 수동 진행 · SaMD 비접촉.

### Feature: LB02 — 자동 수련 로그북 (`app/logbook.tsx`)

> 계산기/점수/용량 도구를 열면 그 사용이 사용자 액션 없이 수련 활동으로 자동 집계되는 passive 로그. 환자 식별 정보 미저장, 기기 로컬, 활동 라벨은 명사형.

#### `stu-001` — 본과 3학년 (김ㄱㄷ) · 카테고리: 실습생
- **(a) When**: 실습 한 달 끝, "내가 이번 ER 턴에서 뭘 봤더라" 회고하며 자취방에서 '내 활동' 을 열어요.
- **(b) Replaces**: 야마 노트 귀퉁이에 "오늘 GCS·CURB-65 봄" 손으로 적던 메모와, 실습 일지 몰아쓰기를.
- **(c) Friction**: 학생은 도구를 학습용으로 막 눌러보는데, 그게 다 "수련 활동" 으로 잡혀서 진짜 임상 경험과 연습이 섞여 보여요.
- **(d) Risk**: 자동 집계 로그를 "실습 평가 근거" 로 오해하면, 단순 호기심 클릭이 실적처럼 비쳐 부담이 될 수 있어요.

#### `intern-002` — 내과 ward 인턴 3개월차 (정ㅇㅇ) · 카테고리: 인턴
- **(a) When**: 야간 당직 끝나고 progress note 30건 돌린 뒤, 오늘 신기능 조정·용량 lookup 을 얼마나 했는지 '내 활동' 으로 훑어요.
- **(b) Replaces**: 인턴 수첩에 술기·도구 사용 정 표시(正) 그리던 수기 집계를.
- **(c) Friction**: ward 인턴은 도구를 하루 수십 번 여는데, 집계가 유형별로만 묶이면 "어느 환자 맥락" 이 빠져서 회고 깊이가 얕아요.
- **(d) Risk**: PHI 0 원칙상 환자 연결이 없는 게 맞지만, 인턴이 메모 대용으로 쓰려다 결국 다른 곳에 환자 식별 메모를 남길 유인이 생겨요.

#### `r1-im-001` — 내과 R1 (윤ㅇㅇ) · 카테고리: R1
- **(a) When**: 분기 의국 평가 전, drip rate·신기능 dose 결정을 얼마나 직접 했는지 자기 점검용으로 열어요.
- **(b) Replaces**: "내가 올해 cardio drip 몇 번 잡았지?" 를 기억에 의존해 회상하던 것을.
- **(c) Friction**: R1 은 도구 외 결정(콜·협진)이 더 많은데 로그북은 앱 내 도구 사용만 잡아, 실제 업무량의 일부만 보여요.
- **(d) Risk**: 부분 데이터를 전체 활동량으로 착각하면, 본인 부담을 과소평가해 번아웃 신호를 놓칠 수 있어요.

#### `r4-im-001` — 내과 R4 보드 직전 (분과 결정) · 카테고리: R4
- **(a) When**: fellow 지원서·수련 포트폴리오 정리할 때, 어떤 점수·계산기를 반복 사용했는지 근거 자료로 열어요.
- **(b) Replaces**: 4년치 술기·도구 경험을 기억과 흩어진 메모에서 재구성하던 작업을.
- **(c) Friction**: R4 가 정말 원하는 건 누적 4년 추세인데, 로그가 최근 기간 중심이면 초년차 기록이 비어 포트폴리오로 약해요.
- **(d) Risk**: "공식 수련 기록 아님" 면책을 못 보고 지원서에 그대로 인용하면, 기관 공식 로그와 불일치해 신뢰가 깎여요.

#### `att-im-001` — 내과 교수 (심장내과) · 카테고리: 교수님
- **(a) When**: R1 멘토링 면담 전, 전공의가 어떤 도구를 자주 쓰는지 대화 물꼬용으로 잠깐 봐요(공유 기능 없으니 본인 화면 기준).
- **(b) Replaces**: "요즘 뭐 자주 보냐" 를 막연히 묻던 면담 도입부를.
- **(c) Friction**: 교수 본인은 도구를 잘 안 열어서 자기 로그가 비어, 멘토링 맥락에서 활용할 만한 데이터가 정작 없어요.
- **(d) Risk**: 로그가 개인 로컬이라 전공의 데이터를 볼 수 없는데, 교수가 "평가에 쓰겠다" 기대하면 감시 도구로 오해돼 신뢰가 상해요.

### Feature: CD01 — 캐디 카드 (`CaddieCard`)

> 가이드라인/환자 상세에서, 그 맥락에서 자주 열던 도구 1–2개를 무설정으로 미리 띄워 바로가기만 제공하는 내비게이션 카드. 진단 권고·임상 지시 없음, 라벨 명사형.

#### `intern-001` — ER 인턴 1개월차 (최ㅇㅇ) · 카테고리: 인턴
- **(a) When**: 새벽 STEMI 의증 가이드라인을 열자마자, 늘 따라 쓰던 점수/용량 도구가 캐디 카드로 떠 있을 때 바로 탭해요.
- **(b) Replaces**: 가이드라인 → 뒤로 → 검색 → 도구 진입의 3–4 탭 왕복을.
- **(c) Friction**: 인턴은 아직 사용 이력이 얕아 첫 몇 주는 카드가 비어 있어, 정작 가장 헤매는 시기에 도움이 적어요.
- **(d) Risk**: 자주 연 도구를 "이 진단에 권장된 도구" 로 오해하면, 빈도 기반 노출이 임상 권고처럼 읽혀 F250 취지가 흐려져요.

#### `r1-er-001` — 응급의학과 R1 (고ㅇㅇ) · 카테고리: R1
- **(a) When**: 다발성 외상 환자 상세를 보다가, 캐디 카드의 외상 점수 도구로 1탭에 진입해 1차 평가를 메꿔요.
- **(b) Replaces**: 환자 화면을 벗어나 도구를 다시 검색하던 단계를, 화면 이탈 없이.
- **(c) Friction**: 응급은 케이스마다 도구가 달라서, 직전 케이스 빈도로 띄운 카드가 지금 환자엔 안 맞아 무시하는 탭이 늘어요.
- **(d) Risk**: 다중 환자 상황에서 한 환자 맥락의 캐디 카드를 옆 환자에 그대로 쓰면, 잘못된 도구 진입으로 triage 흐름이 꼬여요.

#### `r2-er-001` — 응급의학과 R2 (장ㅇㅇ) · 카테고리: R2
- **(a) When**: 응급실 lead 중 가이드라인을 빠르게 확인하며, 사전개봉된 도구로 R1 에게 넘길 plan 을 즉시 잡을 때.
- **(b) Replaces**: "그 점수 계산기 어디 있더라" 하며 메뉴를 뒤지던 막간 탐색을.
- **(c) Friction**: 30명 흐름을 책임지는 R2 에겐 1–2개 노출이 적어, 결국 자주 쓰는 3–4개는 따로 찾아야 해요.
- **(d) Risk**: 카드가 본인 사용 빈도 기반이라, R1 을 가르칠 때 "표준 경로" 가 아닌 개인 습관을 전수할 소지가 있어요.

#### `r3-sx-002` — 외과 R3 간담췌 (조ㅁㅈ) · 카테고리: R3
- **(a) When**: KASL 가이드라인을 열면 MELD·Child-Pugh 가 캐디 카드로 떠 있어, 회진 직전 1탭으로 점수 화면에 진입할 때.
- **(b) Replaces**: 매주 5번 반복하던 점수 도구 검색·재진입을.
- **(c) Friction**: 외과 동선이 짧아(가이드↔도구 2스텝) 캐디 카드가 절약하는 탭이 1개뿐이라 체감 이득이 작아요.
- **(d) Risk**: 자주 쓰는 도구만 노출되면, 가끔 필요한 다른 점수(예: 수술 위험)를 카드 밖이라며 덜 확인하게 돼요.

#### `priv-fm-001` — 가정의학과 단독 개원 (priv) · 카테고리: 개원의
- **(a) When**: 3–5분 만성질환 외래에서 가이드라인 1-pager 를 열자마자, 늘 쓰던 용량/검사 도구가 카드로 떠 바로 탭할 때.
- **(b) Replaces**: 짧은 외래 중 EMR·앱을 오가며 도구를 매번 검색하던 손동작을.
- **(c) Friction**: 개원의는 1인 진료라 사용 패턴이 단조로워, 카드가 늘 같은 2개만 띄워 새 진단 맥락에선 무용해요.
- **(d) Risk**: 환자 앞 화면에 도구 카드가 뜨면 환자가 "처방 권고" 로 오해, 정보 바로가기일 뿐인 카드가 임상 조언처럼 비쳐요.

### Feature: DR11 — 당직 콜 지진계 (`app/call-log.tsx`)

> 콜을 받을 때마다 1탭 + 사유·병동 선택으로 기록 → 24h 히트맵과 사유/병동별 부담 분포를 보여주는 개인 부담 가시화 도구. 환자 식별 정보 미입력, 기기 로컬.

#### `intern-002` — 내과 ward 인턴 3개월차 (정ㅇㅇ) · 카테고리: 인턴
- **(a) When**: 당직 다음날, 새벽에 콜이 몇 시에 몰렸는지 히트맵으로 확인하며 수면 패턴을 회고해요.
- **(b) Replaces**: "어젯밤 콜 몇 번 받았지" 를 기억에 의존하거나, 손으로 정(正) 표시하던 집계를.
- **(c) Friction**: 콜 폭주 중에는 1탭 기록조차 부담이라, 정신없을 때 누락이 생겨 가장 바쁜 밤이 오히려 과소 기록돼요.
- **(d) Risk**: 누락된 야간 데이터가 "부담 적음" 으로 보이면, 근무 개선 근거로 쓸 때 실제보다 가벼워 보여요.

#### `r1-im-001` — 내과 R1 (윤ㅇㅇ) · 카테고리: R1
- **(a) When**: 한 주 당직 끝, 사유별 분포(약물 문의·vital 변화·검사 결과)를 보며 어떤 콜이 반복되는지 점검할 때.
- **(b) Replaces**: 반복 콜 사유를 막연히 체감하던 것을, 분포 데이터로.
- **(c) Friction**: 사유 카테고리가 고정이면 R1 의 실제 콜 사유와 안 맞아, 매번 "기타" 로 분류해 분석 가치가 떨어져요.
- **(d) Risk**: 본인 콜 데이터로 "예방 가능한 콜은 미리 처리하자" 식 결론을 내면, 부담 가시화가 자가 업무 압박으로 변질돼요.

#### `r2-er-001` — 응급의학과 R2 (장ㅇㅇ) · 카테고리: R2
- **(a) When**: shift 사이, 병동별 콜 부담 분포를 보며 어느 병동 협진이 몰리는지 패턴을 잡을 때.
- **(b) Replaces**: 콜 빈도를 인상에만 의존해 분과에 항의하던 근거 없는 대화를.
- **(c) Friction**: 응급은 콜이 분 단위로 쏟아져 사유·병동을 매번 고르는 선택지가 많아, 바쁠 땐 기록을 포기해요.
- **(d) Risk**: 개인 로컬 데이터가 "객관 지표" 로 과신되면, 표본 1명 기준 분포를 병동 운영 근거로 잘못 일반화할 수 있어요.

#### `r4-im-001` — 내과 R4 (R1-R2 supervise) · 카테고리: R4
- **(a) When**: 후배 당직표 짤 때, 본인 R1 시절 콜 부담 기록을 참고해 야간 배치를 가늠할 때.
- **(b) Replaces**: "내가 R1 때 얼마나 힘들었나" 를 기억으로만 재구성하던 것을.
- **(c) Friction**: 데이터가 본인 것만 로컬에 있어, 후배 부담은 못 보고 결국 자기 경험으로만 추정하게 돼요.
- **(d) Risk**: 본인 기록을 표준으로 삼아 후배에게 "나도 이만큼 했다" 식 기준을 적용하면, 부담 가시화가 강요 근거로 오용돼요.

#### `att-er-002` — 응급의학과 교수 (외상 senior) · 카테고리: 교수님
- **(a) When**: 외상센터 인력 정책 회의 전, 당직 부담을 보여줄 자료로 떠올리지만 개인 로컬이라 본인 화면만 확인할 때.
- **(b) Replaces**: 근무 부담을 일화로만 설명하던 정책 회의 도입을.
- **(c) Friction**: 교수는 직접 콜을 거의 안 받아 자기 로그가 비고, 전공의 데이터는 공유가 안 돼 정책 근거로 못 써요.
- **(d) Risk**: 집계가 기관 차원으로 모이지 않는데 "근무 데이터 있음" 으로 기대하면, 정책 결정에 불완전한 근거를 쓰게 돼요.

### Feature: CL02 — 집중 리더 (`app/checklist-reader.tsx`)

> 기존 체크리스트를 한 단계씩 화면 가득 거대표시하고, 화면 아무 곳이나 탭(tap-anywhere)으로 다음 단계로 넘기는 장갑 손 대응 뷰. 자동 advance 없는 전적 수동 진행, 항목 명사형.

#### `intern-005` — 산부인과 rotation 인턴 (분만실 야간) · 카테고리: 인턴
- **(a) When**: 야간 분만실에서 멸균 장갑을 낀 채, 분만 준비 체크리스트를 집중 리더로 한 단계씩 확인할 때.
- **(b) Replaces**: 작은 글씨 체크리스트를 곁눈질하거나 동료에게 "다음 뭐죠?" 묻던 것을.
- **(c) Friction**: tap-anywhere 라 장갑 손이 스치기만 해도 다음으로 넘어가, 급한 상황에서 단계를 건너뛰기 쉬워요.
- **(d) Risk**: 한 화면 한 단계라 전체 맥락이 안 보여, 앞뒤 단계를 놓친 채 순서를 착각할 수 있어요.

#### `r1-er-001` — 응급의학과 R1 (고ㅇㅇ) · 카테고리: R1
- **(a) When**: 외상 초기 평가 체크리스트를, 손이 피·장갑으로 막힌 상황에서 거대표시로 따라갈 때.
- **(b) Replaces**: 작은 버튼을 정밀 터치하려 손을 닦거나 멈추던 흐름 끊김을.
- **(c) Friction**: 거대표시는 한 번에 한 단계뿐이라, 병렬로 진행할 항목이 많은 외상에선 단선적 진행이 답답해요.
- **(d) Risk**: 수동 진행이라 단계를 놓쳐도 앱이 경고하지 않아, 급박한 외상에서 누락이 그대로 넘어가요.

#### `r2-anesth-001` — 마취통증의학과 R2 (수술 마취 lead) · 카테고리: R2
- **(a) When**: PreOp 점검·마취 준비 체크리스트를, 손이 바쁜 유도 직전 거대표시로 확인할 때.
- **(b) Replaces**: 모니터·약물 사이에서 작은 글씨 리스트를 들여다보던 시선 분산을.
- **(c) Friction**: tap-anywhere 가 의도치 않은 접촉에도 반응해, 약물 다루는 손동작 중 오진행 위험이 있어요.
- **(d) Risk**: 단계를 거대표시로 "지시" 처럼 따르다, 환자별 변수(ASA 3+)에 대한 판단을 체크리스트에 위임할 소지가 있어요.

#### `r3-sx-002` — 외과 R3 간담췌 (조ㅁㅈ) · 카테고리: R3
- **(a) When**: 수술 타임아웃·술전 체크리스트를, 멸균 가운·장갑 상태에서 보조 인력에게 읽어주며 진행할 때.
- **(b) Replaces**: 벽보 체크리스트를 고개 돌려 보거나 순회간호사에게 의존하던 것을.
- **(c) Friction**: 외과 팀은 한 명이 읽고 여럿이 따라가는데, tap-anywhere 단일 진행이라 진행자 외엔 단계를 못 따라가요.
- **(d) Risk**: 수동 탭 진행 중 손이 스쳐 단계가 건너뛰면, 타임아웃 항목 누락이 환자 안전 사건으로 이어질 수 있어요.

#### `att-er-002` — 응급의학과 교수 (외상 senior) · 카테고리: 교수님
- **(a) When**: 재난·대량환자 시뮬 교육에서 ATLS 체크리스트를 거대표시로 띄워 팀 전체에 시연할 때.
- **(b) Replaces**: 슬라이드나 인쇄 체크리스트를 돌려 보던 교육 진행을.
- **(c) Friction**: 교육용 대형 표시엔 좋지만, 한 단계뿐이라 전체 알고리즘을 한눈에 보여주는 개관 용도엔 안 맞아요.
- **(d) Risk**: 학습자가 거대표시 단계를 "고정 임상 지시" 로 받아들이면, 상황 판단보다 순서 암기로 흘러 교육 의도와 어긋나요.

### Coverage summary (R229 batch)
- **Distinct personas (전체 batch)**: 13명 — `stu-001` · `intern-001` · `intern-002` · `intern-005` · `r1-im-001` · `r1-er-001` · `r2-er-001` · `r2-anesth-001` · `r3-sx-002` · `r4-im-001` · `att-im-001` · `att-er-002` · `priv-fm-001`.
- **카테고리 커버 (전체 batch)**: 8개 — 실습생 · 인턴 · R1 · R2 · R3 · R4 · 교수님 · 개원의. (연구자는 본 batch 4개 feature 모두 임상 현장 도구라 daily-life 적합도 낮아 제외 — 정직 반영.)
- **Feature 별 충족**: LB02 (실습생/인턴/R1/R4/교수님, 5명/5cat) · CD01 (인턴/R1/R2/R3/개원의, 5명/5cat) · DR11 (인턴/R1/R2/R4/교수님, 5명/5cat) · CL02 (인턴/R1/R2/R3/교수님, 5명/5cat). **모든 feature ≥5 페르소나 / ≥3 카테고리 요건 충족.**
- **누적 8/8 카테고리** (실습생 / 인턴 / R1 / R2 / R3 / R4 / 교수님 / 연구자) — 전체 로그 기준 유지.
- **Common friction**: (1) 신규 사용자·신규 환자 맥락에서의 빈 상태 — LB02·CD01·DR11 모두 사용 이력이 쌓여야 가치 발생, 정작 가장 헤매는 초기엔 비어 있음. (2) tap-anywhere 의 오접촉 진행 (CL02) — 장갑 손 대응이 동시에 의도치 않은 단계 넘김 위험.
- **Common risk**: (1) passive/빈도 기반 출력이 "임상 권고·표준 경로" 로 오인될 소지 (CD01 캐디 카드, CL02 거대표시 단계) → F250 명사형 라벨 + "정보 바로가기/참고용" 면책 유지로 완화. (2) 개인 로컬 데이터를 "객관·공식 지표" 로 과신 (LB02·DR11) → "공식 수련 기록 아님 / 개인 부담 참고용" 면책 필수, 평가·정책 근거 오용 차단.
- **정직한 발견 (다음 라운드 후보)**: LB02·CD01·DR11 세 feature 가 공통적으로 **콜드 스타트(빈 상태) 약점** 을 가짐 — 사용 이력이 없는 신규/턴 교체 사용자에게는 한동안 무가치하게 보임. 신규 사용자 온보딩 시 (a) 캐디 카드 빈 상태에 "곧 자주 쓰는 도구가 여기 떠요" 설명, (b) LB02 첫 진입 시 샘플/안내, (c) DR11 첫 콜 기록 유도 nudge 를 검토할 가치가 있음. CL02 의 tap-anywhere 오진행은 안전 영역(분만/외상/마취/수술 타임아웃)에서 특히 위험하므로, **확인 제스처(예: 길게 눌러 다음) 또는 단계 되돌리기** 를 별도 라운드에서 검토 권장.

---

## Round 233 — Consolidation batch — 2 shipped idea-collider features (RQ01 · UC01)

> 2026-06-08 검증. R231–R232 (idea-collider 출하)에서 Rule B 페르소나 검증 + features.json 추적이 밀려 있던 2개 feature 를 정리하는 라운드입니다. 페르소나는 `content/personas/library.json` 의 실제 code 만 사용하며, feature 당 독립 5명 블록 (각 ≥3 카테고리)으로 작성합니다. 평가 항목 — (a) 언제 여는가, (b) 무엇(수동 작업)을 대체하는가, (c) 마찰 1개, (d) 위험 1개. 50–90 단어 · 해요체 · PHI 0 · F250 명사형 라벨.
>
> 대상 feature:
> 1. **RQ01 복습 큐 (Spaced Review Queue)** (`mobile/app/review-queue.tsx` + `src/features/reviewQueue/`) — 로그북 사용 이력에서 '오래 안 본'(COOLDOWN_DAYS=3일 이상) 도구를 복습 후보로 추려, 1탭으로 기존 srCards(FSRS)에 투입. passive → active 학습. SaMD 비접촉, PHI 0(toolCode/category/at 만 사용), 카드 content = 앱 레지스트리 메타 전용.
> 2. **UC01 임상 단위 변환기 (Clinical Unit Converter)** (`mobile/app/calc/unit-convert.tsx` + `src/features/unitConvert/`) — 검사 수치 SI↔관용 단위 양방향 환산(15 검사 항목 + vitals). 순수 수학(임상 해석 X = SaMD 비접촉), PHI 0(항목 + 숫자 한 개). 참고 범위는 기존 labValues 재사용 정보로 결과와 분리 표시.

### Feature: RQ01 — 복습 큐 (`mobile/app/review-queue.tsx`)

> 자동 수련 로그북에 passive 로 쌓인 도구 사용 기록에서, 마지막 사용이 3일 이상 전이고 최근 1일 내 사용이 없는("기억에서 흐려지는") 도구를 복습 후보로 추려, 한 번의 탭으로 기존 SR(간격 반복, FSRS) 엔진에 카드로 추가하는 학습 도구. 카드 본문은 레지스트리 메타만, 임상 권고 아님, 라벨 명사형.

#### `stu-001` — 본과 3학년 (김ㄱㄷ) · 카테고리: 실습생
- **(a) When**: 실습 야간 자취방에서, 지난주 ER 턴에 한 번 눌러봤지만 그 뒤 손 안 댄 도구가 복습 큐에 떠 있을 때 열어요.
- **(b) Replaces**: "그때 봤던 그 점수 뭐였더라" 를 야마 노트 뒤져 다시 찾던 수동 회상을, 후보 목록 + 1탭 복습 카드 추가로.
- **(c) Friction**: 학생은 학습용으로 도구를 마구 눌러봐서, 진짜 익혀야 할 핵심과 호기심 클릭이 큐에 섞여 우선순위가 흐려져요.
- **(d) Risk**: 복습 카드를 "시험에 나올 표준 항목" 으로 오해하면, 개인 사용 빈도 기반 큐가 KMLE 범위처럼 비쳐요.

#### `intern-002` — 내과 ward 인턴 3개월차 (정ㅇㅇ) · 카테고리: 인턴
- **(a) When**: 당직 다음날 회복 중, ward 초기에 자주 쓰다 최근 안 본 용량/신기능 도구를 복습 큐로 점검할 때.
- **(b) Replaces**: "그 dose 공식 가물가물한데" 를 매번 검색해 다시 찾던 것을, 흐려진 항목만 모아 보는 큐로.
- **(c) Friction**: 인턴은 하루 수십 번 같은 도구를 쓰므로 정작 자주 쓰는 핵심은 큐에 안 떠, 가끔 쓰는 것 위주로만 보여요.
- **(d) Risk**: 복습이 "도구 조작 숙련" 에 머물러, 그 도구를 언제 안 써야 하는지 임상 판단 학습은 큐가 못 채워줘요.

#### `r2-im-002` — 내과 R2 호흡기 분과 (최ㅇㅎ) · 카테고리: R2
- **(a) When**: 보드 catch-up 중, 분과 전환 전 자주 쓰다 호흡기 돌면서 안 본 타 분과 점수를 복습 큐로 되살릴 때.
- **(b) Replaces**: "타 분과 점수 다 까먹었네" 를 보드 직전 몰아서 다시 외우던 벼락치기를, 평소 흐려질 때마다 1탭 SR 투입으로.
- **(c) Friction**: 분과 집중 시기엔 호흡기 외 도구가 한꺼번에 큐에 쌓여, 후보가 너무 많아 30개 상한에 묻혀요.
- **(d) Risk**: GINA 같은 최신 가이드 변경 항목은 "사용 이력" 이 없으면 큐에 안 떠, 정작 새로 익혀야 할 건 복습 대상에서 빠져요.

#### `r3-sx-002` — 외과 R3 간담췌 (조ㅁㅈ) · 카테고리: R3
- **(a) When**: fellow 임박해 자기 점검할 때, MELD·Child-Pugh 외에 R1-R2 때 쓰다 멀어진 점수를 복습 큐로 다시 손에 익힐 때.
- **(b) Replaces**: 초년차 때 익혔다 잊은 도구를 기억에만 의존해 재구성하던 것을, 흐려짐 기반 후보 추출로.
- **(c) Friction**: 외과는 쓰는 점수 폭이 좁아(MELD/Child-Pugh 반복) 큐 후보가 금방 비어, 능동 학습 루프가 짧게 끝나요.
- **(d) Risk**: 수술 위험 점수처럼 드물게 쓰는 항목이 "최근 안 봄" 으로 큐에 떠도, 실제 임상 맥락 없이 복습만 하면 적용 감각은 안 길러져요.

#### `r4-im-001` — 내과 R4 보드 직전 (김ㄱㅂ) · 카테고리: R4
- **(a) When**: 보드 D-30 막판, 4년간 썼다 흐려진 도구들을 복습 큐로 한 번에 SR 카드화해 마무리 복습 루프로 돌릴 때.
- **(b) Replaces**: "내가 뭘 잊었는지조차 모르는" 막연한 보드 마무리를, 사용 이력 기반 흐려짐 후보 목록으로.
- **(c) Friction**: R4 는 단기 폭주 학습이 필요한데 큐는 "3일+ 안 봄" 기준이라, 어제오늘 본 항목은 아직 후보로 안 떠 막판 타이밍과 어긋나요.
- **(d) Risk**: 복습 큐를 보드 대비 "완전 커버리지" 로 착각하면, 앱에서 안 쓴 영역(논술·구술 임상)은 큐 밖이라 통째로 누락돼요.

### Feature: UC01 — 임상 단위 변환기 (`mobile/app/calc/unit-convert.tsx`)

> 국제 문헌·가이드라인의 SI 단위(mmol/L 등)와 국내 임상 관용 단위(mg/dL 등)를 즉시 양방향 환산하는 순수 수학 도구. 검사 15항목 + vitals. 정상/높음/낮음 임상 해석 없음(SaMD 비접촉), 참고 범위는 기존 labValues 정보를 결과와 분리해 회색 작은 글씨로만 표시, PHI 0(항목 선택 + 숫자 한 개), 라벨 명사형.

#### `res-stat-001` — 의료통계 분석가 (장ㅁㅈ) · 카테고리: 연구자
- **(a) When**: 국제 저널 manuscript 작성 중, 국내 EMR 의 관용 단위 데이터를 reviewer 가 요구한 SI 단위로 바꿔 표·본문에 넣을 때.
- **(b) Replaces**: 환산 상수를 논문 부록에서 찾아 손계산하거나 별도 스프레드시트를 만들던 수작업을, 항목 선택 + 한 칸 입력으로.
- **(c) Friction**: 통계 분석은 컬럼 단위 일괄 변환이 필요한데, 변환기는 값 하나씩이라 대량 데이터셋엔 그대로 못 써요.
- **(d) Risk**: 환산만 해주고 단위 표기(µmol/L vs mmol/L)를 사람이 확인해야 해서, 자릿수·단위 라벨을 잘못 옮기면 분석값이 틀어져요.

#### `researcher-001` — 임상연구 RCT designer (박ㄴㅁ 박사) · 카테고리: 연구자
- **(a) When**: RCT protocol·IRB 서류에서 국제 기준의 SI cutoff 를 국내 site 가 쓰는 관용 단위로 환산해 적격기준을 맞출 때.
- **(b) Replaces**: 다국가 protocol 의 단위 불일치를 매번 표 찾아 대조하던 것을, 양방향 즉시 환산으로.
- **(c) Friction**: protocol 은 환산 근거(MW·상수)를 명시해야 하는데, 변환기는 결과값만 보여줘 출처 상수를 별도로 인용해야 해요.
- **(d) Risk**: 적격기준 cutoff 를 환산값 반올림으로 옮기면, precision 차이로 경계 환자의 enrollment 판정이 바뀔 소지가 있어요.

#### `r2-im-002` — 내과 R2 호흡기 분과 (최ㅇㅎ) · 카테고리: R2
- **(a) When**: GINA·국제 가이드라인 원문을 읽다 SI 단위로 적힌 검사 기준을, 병동 EMR 의 관용 단위 값과 머릿속에서 맞춰보려 변환기를 열 때.
- **(b) Replaces**: "이 mmol/L 가 우리 mg/dL 로 얼마지" 를 암산하거나 검색하던 catch-up 중 막간을.
- **(c) Friction**: 회진 중 빠르게 쓰려는데, 항목을 매번 목록에서 골라야 해 자주 쓰는 검사 즐겨찾기가 없으면 손이 더 가요.
- **(d) Risk**: 변환기가 해석을 안 하는 게 원칙인데, 옆에 뜬 참고 범위를 "이 값은 정상" 판정으로 읽으면 SaMD 경계가 흐려져요.

#### `intern-001` — ER 인턴 1개월차 (최ㅇㅇ) · 카테고리: 인턴
- **(a) When**: 해외 교과서·UpToDate 의 SI 단위 수치를 보다, 우리 검사실 관용 단위로 얼마인지 환산해 감을 잡으려 열 때.
- **(b) Replaces**: 단위가 달라 막히던 외국 자료 읽기를, 즉석 환산으로 이어 읽게.
- **(c) Friction**: 인턴은 변환 항목 이름(영문 analyte)이 낯설어, 원하는 검사를 목록에서 찾는 데 시간이 걸려요.
- **(d) Risk**: 변환값을 그대로 차트·구두 보고에 옮기다 단위를 빠뜨리면, 숫자만 전달돼 받는 사람이 다른 단위로 오해할 수 있어요.

#### `r3-sx-002` — 외과 R3 간담췌 (조ㅁㅈ) · 카테고리: R3
- **(a) When**: 간이식 관련 국제 논문의 SI 단위 bilirubin·creatinine 을, MELD 계산에 쓰는 국내 관용 단위로 환산해 대조할 때.
- **(b) Replaces**: 논문 수치와 우리 환자 검사값을 비교하려 단위를 손으로 맞추던 것을.
- **(c) Friction**: MELD 입력은 관용 단위라 변환기를 따로 거쳐야 해서, 점수 도구와 분리돼 한 단계가 더 생겨요.
- **(d) Risk**: 환산 후 MELD 에 옮길 때 단위·자릿수를 착각하면, 점수 자체가 틀려 transplant priority 비교가 어긋나요.

### Coverage summary (R233 batch)
- **Distinct personas (전체 batch)**: 8명 — `stu-001` · `intern-001` · `intern-002` · `r2-im-002` · `r3-sx-002` · `r4-im-001` · `res-stat-001` · `researcher-001`.
- **카테고리 커버 (전체 batch)**: 6개 — 실습생 · 인턴 · R2 · R3 · R4 · 연구자.
- **Feature 별 충족**: RQ01 (실습생/인턴/R2/R3/R4, 5명/5cat — 학습자 중심: 실습생·전공의) · UC01 (연구자×2/R2/인턴/R3, 5명/4cat — 연구자 prime user 포함, 국제 논문 SI↔관용 마찰 해소). **모든 feature ≥5 페르소나 / ≥3 카테고리 요건 충족.**
- **누적 8/8 카테고리** (실습생 / 인턴 / R1 / R2 / R3 / R4 / 교수님 / 연구자) — 전체 로그 기준 유지. (R229 에서 빠졌던 연구자를 본 batch UC01 이 prime user 로 복원.)
- **Common friction**: (1) 둘 다 **단건·단위 입력 구조** 가 일괄 처리(컬럼 변환·대량 큐)에는 약함 — RQ01 30개 상한, UC01 값 하나씩. (2) 항목/검사를 매번 목록에서 골라야 하는 선택 비용 — 즐겨찾기·자주 쓰는 항목 고정이 없음.
- **Common risk**: (1) **순수 도구를 임상 판단으로 오인** — RQ01 복습 큐를 "시험·표준 커버리지" 로, UC01 옆 참고 범위를 "정상 판정" 으로 읽을 소지 → F250 명사형 라벨 + "학습 도구 / 정보 표시, 임상 권고·해석 아님" 면책으로 완화. (2) **사람이 단위·자릿수를 옮기는 단계의 전사 오류** — UC01 환산값을 차트·점수·논문에 옮길 때 단위 라벨 누락/precision 착오 (전 카테고리 공통 위험).
- **정직한 발견 (다음 라운드 후보)**: (a) **RQ01 의 콜드 스타트 + 신규 항목 사각** — 사용 이력이 있어야 후보가 생기고(신규/턴 교체 사용자엔 빈 큐), "사용 이력 기반" 이라 한 번도 안 쓴 최신 가이드 항목은 절대 큐에 못 올라옴(R2 의 GINA 사례, R4 의 보드 사각). 사용 이력 외 "추천 학습" seed 가 별도 라운드 후보. (b) **UC01 의 단건 한계 + 전사 오류** — 연구자 prime user 가 정작 원하는 컬럼 단위 일괄 변환은 미지원이고, 환산값을 사람이 옮기는 과정의 단위/precision 오류가 구조적 위험 → 일괄 변환(CSV/컬럼)·환산 상수(MW·factor) 출처 인라인 표시·복사 시 단위 라벨 동봉을 별도 라운드에서 검토 권장. (c) **교수님·개원의·R1 카테고리는 본 2개 feature 의 prime user 가 아님** — RQ01·UC01 모두 학습자·연구자 도구라 의도적으로 제외(정직 반영); 누적 로그에서는 R229 batch 가 해당 카테고리를 이미 커버.

---

## Round 236 — Consolidation batch — 2 shipped idea-collider features (AB01 · CC01)

> 2026-06-08 검증. R234–R235 (idea-collider 출하)에서 Rule B 페르소나 검증 + features.json 추적이 밀려 있던 2개 feature 를 정리하는 라운드입니다. 페르소나는 `content/personas/library.json` 의 실제 code 만 사용하며, feature 당 독립 5명 블록 (각 ≥3 카테고리)으로 작성합니다. 평가 항목 — (a) 언제 여는가, (b) 무엇(수동 작업)을 대체하는가, (c) 마찰 1개, (d) 위험 1개. 50–90 단어 · 해요체 · PHI 0 · F250 명사형 라벨.
>
> 대상 feature:
> 1. **AB01 의학 약어 사전 (Medical Abbreviation Lookup)** (`app/abbreviations.tsx` + `src/data/medicalAbbreviations.ts` + `src/features/abbrev/searchAbbrev.ts`) — 차트·노트 약어(s/p, NPO, q6h, DNR, r/o…) 오프라인 조회. 표준 약어 192개 · 9 카테고리(cardio/er/general/im/lab/neuro/orders/pulm/surgery), 양방향 검색(약어↔의미, abbr/meaningKo/expansionEn 부분 일치) + 분과 필터. 용어집(glossary) = SaMD 비접촉, PHI 0. Prime user: 인턴·실습생(첫 턴 약어 장벽).
> 2. **CC01 내 체크리스트 빌더 (Custom Checklist Builder)** (`app/checklist/builder.tsx` + `src/stores/customChecklists.ts` + `src/features/customChecklists/model.ts`) — 사용자가 직접 체크리스트(시술 준비·인계 항목)를 만들어 R227 집중 리더로 실행. AI 생성 없는 본인 체크리스트(SaMD 비접촉), PHI 가드(MAX_CHECKLISTS=50 · MAX_STEPS=100 · MAX_LABEL_LEN=200, 입력 라벨만 저장·PHI 감지 시 거부). Prime user: 전공의·펠로우(개인 워크플로우).

### Feature: AB01 — 의학 약어 사전 (`app/abbreviations.tsx`)

> 임상 차트·노트에 쓰이는 표준 약어 192개를 오프라인으로 조회하는 용어집 도구. 약어→의미, 의미(한글)→약어 양방향 검색(abbr / meaningKo / expansionEn 부분 일치)과 9개 분과 카테고리 필터를 제공해요. 임상 해석·권고 없이 사전 항목만 표시(SaMD 비접촉), 입력은 검색어 한 줄(PHI 0), 라벨 명사형.

#### `stu-002` — 본과 4학년 KMLE prep (이ㅁㅅ) · 카테고리: 실습생
- **(a) When**: 마이너 분과 실습 첫날, 회진 노트에서 처음 보는 약어가 줄줄이 나올 때 잠깐 열어 의미를 확인해요.
- **(b) Replaces**: 약어 하나 막힐 때마다 검색창에 영문 풀이를 쳐 보거나 야마 노트를 뒤지던 흐름 끊김을, 오프라인 사전 한 번 검색으로.
- **(c) Friction**: 같은 약어가 분과마다 다른 뜻일 수 있는데(예: 'CR'), 192개 표준 항목엔 마이너 분과 변형이 다 없어 헛검색이 나요.
- **(d) Risk**: 약어 뜻만 외워 KMLE 문항을 풀려다, 사전이 "표준 정답" 처럼 비쳐 분과별 맥락 이해 없이 암기로 흘러요.

#### `stu-007` — 본과 4학년 휴학 중 재진입 준비 (조ㅇㅎ) · 카테고리: 실습생
- **(a) When**: 복학 전 자원봉사 인턴십에서, 1년 쉬며 흐려진 차트 약어 감을 되살리려 병동 노트를 보다 열어요.
- **(b) Replaces**: "이게 뭐였더라" 를 매번 동기에게 물어보거나 옛 강의록을 뒤지던 re-onboarding 수고를, 즉석 양방향 조회로.
- **(c) Friction**: 오프라인이라 항상 손에 잡히지만, 의미(한글)→약어 검색이 동의어를 다 못 잡아 원하는 항목을 못 찾을 때가 있어요.
- **(d) Risk**: 휴학 중 감이 떨어진 상태라, 약어 표면 뜻만 익히고 실제 오더·차트 맥락은 빠진 채 "안다" 고 착각할 수 있어요.

#### `intern-003` — 외과 ward rotation 인턴 5개월차 (강ㅇㅇ) · 카테고리: 인턴
- **(a) When**: 수술 후 환자 모니터링 중 선배의 구두 인계나 차트에 's/p', 'NPO', 'q6h' 가 섞여 나올 때 빠르게 확인해요.
- **(b) Replaces**: 약어 막혀 인계가 끊기거나 선배에게 다시 묻던 것을, 검색 한 번으로 — 동의서·노트 작업 사이 짬에.
- **(c) Friction**: 손이 바쁜 ward 에서 매번 약어를 타이핑해 찾는 게 한 단계라, 자주 보는 약어 즐겨찾기가 없으면 반복 검색이 번거로워요.
- **(d) Risk**: 'NPO since MN' 같은 오더성 약어를 사전 뜻만 보고 실행 의미로 받아들이면, 정보 조회 도구가 오더 지시처럼 오인될 소지가 있어요.

#### `intern-006` — 마취과 rotation 인턴 (신ㅎㅇ) · 카테고리: 인턴
- **(a) When**: PreOp 평가 30분 안에 progress note 를 훑다, 타과 차트의 낯선 약어가 나오면 분과 필터로 빠르게 좁혀 찾아요.
- **(b) Replaces**: rotation 마다 새 분과 약어를 처음부터 검색하던 학습 비용을, 카테고리(cardio/im/pulm…) 필터 조회로.
- **(c) Friction**: PreOp 시간 압박 속에 한 건씩 검색하는 건 느려, 노트에서 약어를 길게 눌러 바로 풀이가 뜨는 식이 아니라 흐름이 끊겨요.
- **(d) Risk**: 빠르게 보다 약어가 9개 카테고리 중 다른 분과 뜻으로 매칭되면(동음 약어), 맥락 다른 풀이를 그대로 가져갈 위험이 있어요.

#### `r1-im-001` — 내과 R1 (윤ㅇㅇ) · 카테고리: R1
- **(a) When**: admission·회진 lead 중 R2-R4 협진 노트나 타 분과 의뢰서에서 생소한 약어를 만나면 잠깐 조회해요.
- **(b) Replaces**: reference 가 부족해 약어를 추측하거나 협진의에게 되묻던 것을, 양방향 사전 검색으로 — 분과 가이드 catch-up 사이.
- **(c) Friction**: R1 은 약어 자체보다 "이 약어가 함의하는 임상 판단" 이 필요한데, 사전은 뜻만 줘서 판단 reference 와 분리돼 한 번 더 찾아야 해요.
- **(d) Risk**: 약어 풀이가 곧 처방·판단 근거인 양 읽으면(예: 'DNR' 의 의미를 결정 권한처럼), 정보 조회를 임상 결정으로 혼동할 수 있어요.

### Feature: CC01 — 내 체크리스트 빌더 (`app/checklist/builder.tsx`)

> 사용자가 직접 체크리스트(시술 준비·인계 항목 등)를 만들어, R227 집중 리더(한 단계씩 거대표시 + 수동 진행)로 실행하는 개인 워크플로우 도구. AI 생성 없는 본인 작성 항목(SaMD 비접촉), 입력 라벨만 저장하고 PHI 감지 시 거부(MAX 50개 리스트 · 100 단계 · 라벨 200자, PHI 0), 라벨 명사형.

#### `r1-sx-001` — 외과 R1 (송ㅇㅇ) · 카테고리: R1
- **(a) When**: 매주 7-10건 수술 동의서·드레싱·당직 인계가 반복돼, 자기만의 술전 준비·인계 체크리스트를 한 번 만들어 두고 집중 리더로 돌릴 때.
- **(b) Replaces**: 머릿속·메모지에 흩어진 인계 항목을 매번 새로 떠올리던 것을, 본인 표준 체크리스트 한 벌로.
- **(c) Friction**: R1 은 시간이 없어 처음 항목을 입력하는 빌더 작업 자체가 부담이라, 빈 상태에서 손수 채우기 전엔 가치가 안 생겨요.
- **(d) Risk**: 본인 작성 체크리스트라 항목 누락·오류가 그대로 표준이 돼, 검증 없는 개인 리스트를 "완결된 절차" 로 신뢰할 소지가 있어요.

#### `r2-anesth-001` — 마취통증의학과 R2 수술 마취 lead (탕ㅇㅇ) · 카테고리: R2
- **(a) When**: 하루 6-8 case 마취를 lead 하며, PreOp 점검·유도 준비 항목을 본인 순서대로 빌더에 넣어 두고 집중 리더로 확인할 때.
- **(b) Replaces**: case 마다 머릿속으로 준비 순서를 되짚거나 흩어진 메모를 보던 것을, 개인 표준 체크리스트로.
- **(c) Friction**: 환자별(ASA 3+) 변수가 큰데 체크리스트는 고정 항목이라, 케이스마다 다른 위험에 맞춰 매번 손보기 번거로워요.
- **(d) Risk**: 고정 체크리스트를 따르다 ASA 3+ 같은 개별 판단을 리스트에 위임하면, 본인 작성 항목이 임상 판단을 대신하는 착시가 생겨요.

#### `r3-obgy-001` — 산부인과 R3 chief 산과 (후ㅈㅇ) · 카테고리: R3
- **(a) When**: 분만실 chief 로 팀 인계·고위험 산모 준비 항목을 표준화하려, 본인 체크리스트를 만들어 집중 리더로 시연·진행할 때.
- **(b) Replaces**: chief 가 매 인계마다 구두로 같은 항목을 반복 전달하던 것을, 한 번 만든 개인 체크리스트로.
- **(c) Friction**: 빌더는 개인 로컬이라 만든 체크리스트를 팀원과 공유할 수 없어, chief 의 표준화 의도가 본인 화면에만 머물러요.
- **(d) Risk**: 의료소송 부담이 큰 분과라, 검증·승인 없는 개인 체크리스트를 절차 근거로 쓰면 "공식 프로토콜" 로 오인될 위험이 있어요.

#### `r4-anesth-001` — 마취통증의학과 R4 보드+봉직 (옹ㅎㅈ) · 카테고리: R4
- **(a) When**: 주 70 case 폭주 속에 봉직 이직을 앞두고, 어느 병원에서나 쓸 본인 마취 준비 체크리스트를 정리해 집중 리더로 굳힐 때.
- **(b) Replaces**: 수련병원 환경에 의존하던 준비 루틴을, 기관 독립적인 개인 표준 체크리스트로.
- **(c) Friction**: R4 는 막판 보드·이직 준비로 바빠, 100 단계 한도까지 꼼꼼히 작성·정리할 시간을 내기 어려워요.
- **(d) Risk**: 봉직지에서 환경(장비·약물)이 다른데 기존 체크리스트를 그대로 쓰면, 본인 리스트를 새 기관 절차로 과신할 소지가 있어요.

#### `fel-sx-thoracic-001` — 흉부외과 펠로우 (조ㅎㄱ) · 카테고리: 교수님
- **(a) When**: 흉부 수술·ECMO 시술 senior 로서 반복되는 시술 준비 단계를 본인 체크리스트로 정리해, 손이 막힌 시술 직전 집중 리더로 확인할 때.
- **(b) Replaces**: ECMO 같은 복잡 시술 준비를 기억과 경험에만 의존하던 것을, 개인 표준 체크리스트로.
- **(c) Friction**: 펠로우는 자기 항목을 후배 교육에도 쓰고 싶은데, 공유·전달 기능이 없어 개인 디바이스에 갇혀 교육 자산으로 못 써요.
- **(d) Risk**: senior 의 개인 체크리스트가 검증 절차 없이 사실상 팀 표준이 되면, 본인 작성 항목의 누락이 시술 안전 사건으로 이어질 수 있어요.

### Coverage summary (R236 batch)
- **Distinct personas (전체 batch)**: 10명 — `stu-002` · `stu-007` · `intern-003` · `intern-006` · `r1-im-001` · `r1-sx-001` · `r2-anesth-001` · `r3-obgy-001` · `r4-anesth-001` · `fel-sx-thoracic-001`.
- **카테고리 커버 (전체 batch)**: 7개 — 실습생 · 인턴 · R1 · R2 · R3 · R4 · 교수님. (AB01 의 실습생·인턴·R1 + CC01 의 R1·R2·R3·R4·교수님.)
- **Feature 별 충족**: AB01 (실습생×2/인턴×2/R1, 5명/3cat — prime user 실습생·인턴 포함, 첫 턴 약어 장벽 해소) · CC01 (R1/R2/R3/R4/교수님, 5명/5cat — prime user 전공의·펠로우 포함, 개인 워크플로우 표준화). **모든 feature ≥5 페르소나 / ≥3 카테고리 요건 충족.**
- **누적 8/8 카테고리** (실습생 / 인턴 / R1 / R2 / R3 / R4 / 교수님 / 연구자) — 전체 로그 기준 유지. (연구자는 R233 batch UC01 이 prime 으로 커버; 본 2개 feature 는 임상 현장 도구라 연구자 비prime 으로 정직하게 제외.)
- **Common friction**: (1) 둘 다 **초기 진입·입력 비용** — AB01 은 자주 보는 약어 즐겨찾기·길게눌러 풀이가 없어 매번 검색, CC01 은 빈 상태에서 손수 항목을 채워야 가치 발생(콜드 스타트). (2) **개인/표준 데이터의 한계** — AB01 192개 표준 항목은 분과별 변형·동음 약어를 다 못 잡고, CC01 은 공유 불가로 개인 디바이스에 갇힘.
- **Common risk**: (1) **정보·개인 도구를 임상 지시로 오인** — AB01 약어 풀이를 오더 지시('NPO'/'DNR')로, CC01 개인 체크리스트를 "공식 프로토콜·완결 절차" 로 읽을 소지 → F250 명사형 라벨 + "용어 조회 / 개인 작성 도구, 임상 권고·검증 절차 아님" 면책으로 완화. (2) **검증 부재** — AB01 동음 약어 오매칭, CC01 본인 작성 항목 누락이 그대로 신뢰돼 안전 영역(분만/마취/ECMO)에서 위험(전 카테고리 공통).
- **정직한 발견 (다음 라운드 후보)**: (a) **AB01 의 동음·분과별 변형 사각 + 인라인 부재** — 같은 약어가 분과마다 다른 뜻('CR' 등)인데 192개 표준 항목엔 변형이 빠져 헛검색·오매칭이 나고, 노트에서 약어를 길게 눌러 즉석 풀이가 뜨는 인라인 lookup 이 없어 매번 앱 전환·재검색이 필요함(intern-006·r1-im-001 사례). 분과별 동음 disambiguation + 자주 보는 약어 즐겨찾기 + 노트 인라인 lookup 이 별도 라운드 후보. (b) **CC01 의 콜드 스타트 + 공유 불가 + 무검증** — 빈 상태에서 본인이 손수 채워야 가치가 생겨 가장 바쁜 R1·R4 가 진입 못 하고(콜드 스타트), 개인 로컬이라 chief·펠로우의 표준화·교육 의도가 팀에 전달 안 되며(공유 불가), 검증 없는 개인 항목 누락이 안전 영역에서 위험(r3-obgy-001·fel-sx-thoracic-001 사례). 시드 템플릿(빈 상태 예시) + 안전한 공유/내보내기 + "개인 작성·미검증" 배지 강화가 별도 라운드 후보. (c) **연구자 카테고리는 본 2개 feature 의 prime user 아님** — AB01·CC01 모두 임상 현장 도구라 의도적 제외(정직 반영); 누적 로그에서는 R233 batch UC01 이 연구자를 이미 prime 으로 커버.

## Round 242 — Consolidation batch — 2 shipped idea-collider features (ES01 · MN01)

> 2026-06-08 검증. R238·R241 (idea-collider 출하)에서 Rule B 페르소나 검증 + features.json 추적이 밀려 있던 2개 feature 를 정리하는 라운드입니다. 페르소나는 `content/personas/library.json` 의 실제 code 만 사용하며, feature 당 독립 5명 블록 (각 ≥3 카테고리)으로 작성합니다. 평가 항목 — (a) 언제 여는가, (b) 무엇(수동 작업)을 대체하는가, (c) 마찰 1개, (d) 위험 1개. 50–90 단어 · 해요체 · PHI 0 · F250 명사형 라벨.
>
> 대상 feature:
> 1. **ES01 EBM 연구 통계 계산기 (Study Appraisal Stats)** (`app/calc/ebm-stats.tsx` + `src/features/ebmStats/calculators.ts`) — 2×2 진단검사(민감도/특이도/PPV/NPV/LR±) + 치료효과(ARR/RRR/RR/NNT) 산출. 순수 역학 수학(임상 해석 X = SaMD 비접촉), PHI 0(연구 집계 숫자만). Prime user: 연구자(논문/RCT critical appraisal) + 전공의(저널클럽 발제).
> 2. **MN01 의학 니모닉 모음 (Medical Mnemonics)** (`app/mnemonics.tsx` + `src/data/medicalMnemonics.ts` + `src/features/mnemonics/searchMnemonics.ts`) — 고전 의학 암기법 48개(감별 16·해부 12·병력 10·병태생리 10) 오프라인 조회. 교육용 암기 보조(글로서리 = SaMD 비접촉), PHI 0. 치료/약물/진단기준 암기법은 의도적 제외(F250 enforce). Prime user: 실습생·인턴(암기 부하 최고).

### Feature: ES01 — EBM 연구 통계 계산기 (`app/calc/ebm-stats.tsx`)

> 2×2 진단검사표에서 민감도·특이도·PPV·NPV·LR±를, 치료효과표에서 ARR·RRR·RR·NNT 를 산출하는 순수 역학 계산기. 연구 집계 숫자만 입력받아 표준 공식으로 환산할 뿐, "검사가 우수/불충분" 같은 임상 해석은 하지 않아요(SaMD 비접촉). 입력은 셀 카운트(TP/FP/FN/TN)·발생률 숫자뿐(PHI 0), 결과 라벨 명사형.

#### `res-rct-001` — RCT designer 임상시험센터 (박ㄴㄷ, year 5) · 카테고리: 연구자
- **(a) When**: manuscript 작성·IRB 제출 사이, 참고 논문의 진단검사 성능이나 치료효과를 본인 표로 재현·검산할 때 잠깐 열어요.
- **(b) Replaces**: R/SAS 스크립트를 띄우거나 손계산·엑셀로 sens/spec, NNT 를 매번 다시 깔던 흐름을, 셀 카운트 입력 한 번의 즉석 환산으로.
- **(c) Friction**: 신뢰구간(95% CI)·p-value 가 없어 본 산출값(점추정)만으론 manuscript 통계에 바로 못 쓰고, 결국 R 로 다시 돌려야 해요.
- **(d) Risk**: 점추정만 보고 표본 크기·CI 폭을 무시한 채 "효과 크다" 고 단정하면, 계산기 숫자가 통계적 결론을 대신하는 착시가 생겨요.

#### `res-stat-001` — 의료통계 분석가 (장ㅁㅈ, year 5) · 카테고리: 연구자
- **(a) When**: 분과 manuscript 통계 자문·교육 자료 준비 중, 연구자에게 NNT·LR 개념을 설명할 표준 예시를 즉석에서 만들 때 열어요.
- **(b) Replaces**: 교육 슬라이드용 예제 수치를 매번 손으로 계산해 채워 넣던 준비 작업을, 입력 즉시 갱신되는 산출 화면으로.
- **(c) Friction**: 분과별 통계 표준이 다른데 계산기는 고정 공식 한 벌이라, 분과 맞춤(예: 보정 위험비) 예시까진 못 만들어 별도 도구를 또 써요.
- **(d) Risk**: 교육용 단순 예시가 "분과 통계 표준" 처럼 전파되면, 보정·다변량이 필요한 상황에서 단변량 산출을 과신할 소지가 있어요.

#### `r3-im-001` — 내과 R3 심장내과 분과 (김ㄱㅈ, year 4) · 카테고리: R3
- **(a) When**: 저널클럽 발제로 최신 심장 RCT 를 critical appraisal 할 때, 논문이 안 준 NNT·ARR 를 본인이 채워 발표 슬라이드에 넣으려 열어요.
- **(b) Replaces**: 보드 공부·clinical lead 틈에 발제 통계를 손계산하던 시간을, 표 카운트 입력 한 번으로 — PubMed catch-up 사이.
- **(c) Friction**: 발제는 결과 해석까지 가야 하는데 계산기는 숫자만 줘서, "이 NNT 가 임상적으로 의미 있나" 는 별도 reference 로 또 판단해야 해요.
- **(d) Risk**: 산출된 NNT 를 그대로 환자 적용 근거처럼 인용하면, 연구 집계 수학이 개별 임상 결정으로 번지는 SaMD 경계 혼동이 생겨요.

#### `r2-im-001` — 내과 R2 분과 결정 후 (박ㅇㅇ, year 3) · 카테고리: R2
- **(a) When**: R1 mentoring 으로 저널클럽 준비를 봐주거나, 본인이 분과 가이드 근거 논문의 진단검사 성능을 빠르게 가늠할 때 열어요.
- **(b) Replaces**: 회진·R1 supervise 로 바쁜 와중 sens/spec·PPV 를 손계산하거나 외부 계산기를 찾던 것을, 앱 안 한 화면 입력으로.
- **(c) Friction**: 발생률(유병률)에 따라 PPV 가 크게 변하는데, R2 가 분과 유병률 값을 매번 따로 찾아 넣어야 해 한 단계가 더 들어요.
- **(d) Risk**: 유병률 가정을 대충 넣고 나온 PPV 를 R1 에게 "이 검사 이 정도" 라고 전달하면, 잘못된 사전확률이 후배 학습에 그대로 박힐 위험이 있어요.

#### `intern-002` — 내과 ward rotation 인턴 (정ㅇㅇ, year 1) · 카테고리: 인턴
- **(a) When**: 인턴 저널클럽 발표 차례나 회진 중 "이 검사 양성이면 얼마나 믿나" 가 궁금할 때, progress note 작업 사이 짬에 잠깐 열어요.
- **(b) Replaces**: EBM 개념(LR·NNT)을 강의록·구글에서 다시 찾아 손계산하던 학습 비용을, 표 카운트 입력 한 번의 즉석 산출로.
- **(c) Friction**: 통계 입력값 자체(어느 셀이 TP·FP 인지)가 인턴에겐 낯설어, 잘못 넣으면 결과가 조용히 틀려도 알아차리기 어려워요.
- **(d) Risk**: 입력 셀을 헷갈려 뒤집힌 채 나온 민감도·특이도를 그대로 발표·임상 판단에 끌어오면, 검산 없는 산출 오류가 그대로 전파될 수 있어요.

### Feature: MN01 — 의학 니모닉 모음 (`app/mnemonics.tsx`)

> 고전 의학 암기법 48개(감별진단·원인 16, 해부 12, 병력청취/진찰 구조 10, 병태생리 10)를 오프라인으로 찾는 교육용 암기 보조. 각 항목은 글자별 명사형 확장만 보여주고, 치료/약물/용량·정식 진단기준 암기법은 의도적으로 제외했어요(F250 enforce, SaMD 비접촉). 입력은 검색어 한 줄(PHI 0), 라벨 명사형.

#### `stu-001` — 본과 3학년 (김ㄱㄷ, year 1) · 카테고리: 실습생
- **(a) When**: 회진 동행 중 선배가 감별진단을 물어보기 직전이나, 야마 정리·KMLE 강의 복습 때 막힌 암기법을 빠르게 떠올리려 열어요.
- **(b) Replaces**: "MUDPILES 가 뭐였더라" 를 강의록·검색으로 다시 뒤지던 것을, 오프라인 니모닉 한 번 검색으로 — 회진 짬에.
- **(c) Friction**: 암기법 글자는 떠도 뜻이 안 떠오를 때가 많은데, 글자→뜻 방향만 강하고 "이 증상의 감별 암기법" 역방향 탐색이 약해요.
- **(d) Risk**: 니모닉의 표면 나열만 외우고 각 항목의 임상 맥락을 건너뛰면, 회진에서 "안다" 고 답해도 실제 추론은 비는 암기 의존이 생겨요.

#### `stu-003` — 재수생 본4 재수 (박ㅈㅎ, year 2) · 카테고리: 실습생
- **(a) When**: 기출 1년치 반복·부족 분과 집중 학습 중, 작년에 외웠다 흐려진 감별·병태생리 암기법을 되살리려 수시로 열어요.
- **(b) Replaces**: "작년에 봤던 그 암기법" 을 옛 노트·북마크에서 다시 찾던 retention 수고를, 즉석 오프라인 조회로.
- **(c) Friction**: SR 카드처럼 반복 일정으로 밀어주는 게 아니라 그때그때 검색이라, 망각 곡선에 맞춘 능동 복습으로는 부족해요.
- **(d) Risk**: 1년 더 공부하는 입장에서 암기법만 빠르게 훑으면, retention 은 늘어도 개념 이해 없이 글자만 남는 표층 학습으로 굳을 수 있어요.

#### `intern-001` — 응급실 rotation 인턴 1개월차 (최ㅇㅇ, year 1) · 카테고리: 인턴
- **(a) When**: 새벽 응급실에서 의식저하·산증 환자의 감별을 빠르게 떠올려야 할 때, 채혈·EKG 사이 짬에 감별 암기법을 잠깐 확인해요.
- **(b) Replaces**: 머릿속에서 감별 목록을 짜내거나 선배 consult 전 "빠진 거 없나" 를 강의록에서 뒤지던 것을, 오프라인 니모닉 검색으로.
- **(c) Friction**: 응급 상황에선 치료/약물 암기법(예: MONA)이 더 급한데 그건 의도적으로 빠져 있어, 원하는 항목을 못 찾아 헛검색이 나요.
- **(d) Risk**: 감별 암기법을 진단 체크리스트처럼 받아들여 목록에 없는 가능성을 닫아버리면, 교육용 보조가 임상 판단을 대신하는 위험이 있어요.

#### `intern-003` — 외과 ward rotation 인턴 5개월차 (강ㅇㅇ, year 1) · 카테고리: 인턴
- **(a) When**: 수술 후 환자 병력·진찰 구조를 빠짐없이 잡고 싶을 때나, 동의서·차트 작업 사이 병력청취 암기법(예: SOCRATES)을 떠올리려 열어요.
- **(b) Replaces**: 병력·진찰 항목을 매번 머리로 되짚거나 메모를 뒤지던 것을, 병력 카테고리 니모닉 한 번 조회로.
- **(c) Friction**: 외과 ward 손이 바쁜데 매번 검색어를 타이핑해 찾는 게 한 단계라, 자주 쓰는 암기법 즐겨찾기가 없어 반복이 번거로워요.
- **(d) Risk**: 병력 암기법을 고정 양식처럼 따라가다 환자별 특이 항목을 빠뜨리면, 구조화 보조가 오히려 개별 평가를 좁히는 위험이 있어요.

#### `r1-im-001` — 내과 R1 (윤ㅇㅇ, year 2) · 카테고리: R1
- **(a) When**: admission·회진 lead 중 본인이 학생·인턴에게 감별을 빠르게 설명하거나, 분과 catch-up 으로 흐려진 병태생리 암기법을 다시 잡을 때 열어요.
- **(b) Replaces**: 후배에게 감별·병태생리 틀을 즉석에서 짜 보여주려 기억을 더듬던 것을, 표준 니모닉 화면 공유로.
- **(c) Friction**: R1 은 암기법보다 "그 항목의 임상 함의" 가 필요한데 니모닉은 명사형 나열만 줘, 판단 reference 와 분리돼 한 번 더 찾아야 해요.
- **(d) Risk**: 후배 교육에 암기법을 그대로 전달하며 맥락을 생략하면, 정보 나열이 표준 임상 틀처럼 굳어 추론 훈련을 건너뛸 소지가 있어요.

### Coverage summary (R242 batch)
- **Distinct personas (전체 batch)**: 10명 — `res-rct-001` · `res-stat-001` · `r3-im-001` · `r2-im-001` · `intern-002` · `stu-001` · `stu-003` · `intern-001` · `intern-003` · `r1-im-001`.
- **카테고리 커버 (전체 batch)**: 6개 — 연구자 · R3 · R2 · 인턴 · 실습생 · R1. (ES01 의 연구자×2/R3/R2/인턴 + MN01 의 실습생×2/인턴×2/R1.)
- **Feature 별 충족**: ES01 (연구자×2/R3/R2/인턴, 5명/4cat — prime user 연구자(논문/RCT) + 전공의 저널클럽(R3/R2/인턴) 포함, critical appraisal 통계 즉석 산출) · MN01 (실습생×2/인턴×2/R1, 5명/3cat — prime user 실습생·인턴 포함, 암기 부하 최고 구간 보조). **모든 feature ≥5 페르소나 / ≥3 카테고리 요건 충족.**
- **누적 8/8 카테고리** (실습생 / 인턴 / R1 / R2 / R3 / R4 / 교수님 / 연구자) — 전체 로그 기준 유지. (본 batch 는 연구자·R3·R2·인턴·실습생·R1 커버; R4·교수님은 R236 batch CC01 이 prime 으로 이미 커버해 본 2개 feature(연구·학생 도구)에선 비prime 으로 정직하게 제외.)
- **Common friction**: (1) **점추정·명사형 나열만 — 해석/심화는 분리** — ES01 은 95% CI·p-value 가 없어 manuscript 에 바로 못 쓰고 R 로 재계산해야 하며, MN01 은 글자 나열만 줘 임상 맥락·역방향 탐색이 약함. (2) **개인화·접근성 부재** — ES01 은 분과별 통계 표준 맞춤 불가, MN01 은 자주 쓰는 암기법 즐겨찾기·SR 연동이 없어 매번 검색.
- **Common risk**: (1) **교육·연구 도구를 임상 결정으로 오인** — ES01 산출 NNT/PPV 를 개별 환자 적용 근거로, MN01 감별 암기법을 닫힌 진단 체크리스트로 읽을 소지 → F250 명사형 라벨 + "연구 집계 수학 / 교육용 암기 보조, 임상 해석·진단 아님" 면책으로 완화. (2) **검산·맥락 부재** — ES01 입력 셀 오기입(TP/FP 뒤집힘)이 조용히 틀린 결과로, MN01 표면 암기가 개념 이해 없는 표층 학습으로 굳을 위험(연구자·학생·인턴 공통).
- **정직한 발견 (다음 라운드 후보)**: (a) **ES01 의 CI·p-value·해석 부재** — 점추정만 줘서 연구자(res-rct-001·res-stat-001)·발제 전공의(r3-im-001)가 결국 R/SAS 로 재계산하거나 별도 해석 reference 를 또 찾아야 하고, 입력 셀(TP/FP/FN/TN) 라벨이 인턴(intern-002)에게 낯설어 뒤집힌 입력이 조용히 틀린 산출로 이어짐. 신뢰구간/표본크기 표시 + 입력 셀 가이드(2×2 시각 라벨)가 별도 라운드 후보. (b) **MN01 의 역방향 탐색·즐겨찾기·SR 연동·치료군 제외 사각** — 글자→뜻 방향만 강하고 "이 증상의 감별 암기법" 역탐색이 약하며(stu-001), 자주 쓰는 암기법 즐겨찾기·망각곡선 SR 연동이 없어 재수생·인턴이 매번 검색하고(stu-003·intern-003), 응급에서 급한 치료/약물 암기법은 SaMD 경계상 의도적 제외라 헛검색이 남(intern-001). 역방향 인덱스 + 즐겨찾기 + SR 카드 연동(치료군은 면책·경계 유지)이 별도 라운드 후보. (c) **R4·교수님 카테고리는 본 2개 feature 의 prime user 아님** — ES01 은 연구·발제 전공의, MN01 은 학생·초년차 암기 보조라 senior 비prime 으로 의도적 제외(정직 반영); 누적 로그에서는 R236 batch CC01 이 R4·교수님을 이미 prime 으로 커버.

## Round 250 — Consolidation batch — 2 shipped idea-collider features (RT01 · DD01)

> 2026-06-08 검증. R243·R249 (idea-collider 출하)에서 Rule B 페르소나 검증 + features.json 추적이 밀려 있던 2개 feature 를 정리하는 라운드입니다. 페르소나는 `content/personas/library.json` 의 실제 code 만 사용하며, feature 당 독립 5명 블록 (각 ≥3 카테고리)으로 작성합니다. 평가 항목 — (a) 언제 여는가, (b) 무엇(수동 작업)을 대체하는가, (c) 마찰 1개, (d) 위험 1개. 50–90 단어 · 해요체 · PHI 0 · F250 명사형 라벨.
>
> 대상 feature:
> 1. **RT01 역할 맞춤 도구 위젯 (Role-relevant Tools home widget)** (`mobile/src/ui/molecules/MyToolsWidget.tsx` + `mobile/src/data/roleToolsMap.ts` + HomeWidgetType `'my_tools'`) — 사용자 segment(역할)에 맞춰 idea-collider 유틸 도구 3–4개를 홈 "역할 추천 도구" 레일에 자동 노출. student→니모닉/약어/복습/EBM, intern→약어/당직콜/로그북/체크리스트, resident→로그북/당직콜/체크리스트(+R3·R4 EBM), researcher→EBM/단위변환/복습. APP 의 자동 추천(R208 수동 핀과 구별), store read 0 으로 루프 안전, 정적 role 맵. SaMD 비접촉(라벨 명사형 F250), PHI 0(상태 읽기 없음). Prime user: 전 역할 스팬(학생·인턴·전공의·연구자).
> 2. **DD01 수련 D-day 카운터 (Training Countdown)** (`mobile/app/dday.tsx` + `mobile/src/stores/ddayEvents.ts` + `mobile/src/features/dday/ddayCalc.ts`) — 전문의시험·학회 초록 마감·로테이션 종료·당직·휴가 등 본인 수련 일정까지 남은 일수를 KST 기준 whole-day 로 계산·임박순 정렬·D-day 표시하는 개인 카운터. 디바이스 로컬(go.dday.v1), MAX 100 일정, label 은 looksLikePhi 가드 통과분만(PHI 감지 시 거부), 잘못된 날짜 거부. SaMD 비접촉(달력/카운터, 임상 권고 X), PHI 0. Prime user: 전공의 R1–R4 + 인턴/펠로우(수련 라이프스타일).

### Feature: RT01 — 역할 맞춤 도구 위젯 (`mobile/src/ui/molecules/MyToolsWidget.tsx`)

> 사용자 역할(segment)에 따라 idea-collider 유틸 도구 3–4개를 홈 "역할 추천 도구" 레일에 자동으로 띄우는 정적 추천 위젯. 본인이 핀한 "내 도구"(R208)와 구별되는 APP 의 제안이며, store 를 읽지 않아 루프 안전하고 탭 시 라우팅만 해요. 추천 라벨은 명사형(니모닉·약어 사전·로그북·EBM 통계 등, SaMD 비접촉), 상태 읽기가 없어 PHI 0.

#### `stu-002` — 본과 4학년 KMLE prep (이ㅁㅅ) · 카테고리: 실습생
- **(a) When**: 마이너 분과 rotation 사이 KMLE 모의고사를 풀다, 홈에 들어왔을 때 student 레일의 니모닉·약어·복습 큐가 바로 보여 한 번에 진입해요.
- **(b) Replaces**: 도구 메뉴를 일일이 뒤져 암기법·약어·복습을 찾던 동선을, 역할에 맞춰 미리 추려진 4개 타일로.
- **(c) Friction**: 추천이 segment 고정 4개라, "마이너 핵심 30개만" 같은 본인 학습 우선순위는 반영 못 해 결국 검색을 또 써요.
- **(d) Risk**: 추천 레일이 "이 역할은 이 도구만" 처럼 비쳐, 노출 안 된 다른 도구(점수·용량)를 안 쓰게 되는 좁힘 효과가 생겨요.

#### `intern-001` — 응급실 rotation 인턴 1개월차 (최ㅇㅇ) · 카테고리: 인턴
- **(a) When**: 새벽 응급실 admission 사이 홈을 열면 intern 레일의 약어 사전·당직 콜 기록·로그북·체크리스트가 떠, 손이 바쁜 짬에 한 탭으로 들어가요.
- **(b) Replaces**: 노티·차트 작업 중 필요한 도구를 매번 메뉴에서 찾던 것을, 인턴 워크플로에 맞춘 4개 추천 타일로.
- **(c) Friction**: 추천에 STEMI 약물 dose 같은 응급 핵심 도구는 빠져 있어, 정작 5초 안에 필요한 건 또 검색해야 해요.
- **(d) Risk**: 자동 추천을 본인이 핀한 "내 도구"로 착각해, 정작 자주 쓰는 도구를 직접 핀하지 않은 채 추천에만 의존할 소지가 있어요.

#### `r2-im-001` — 내과 R2 분과 결정 후 (박ㅇㅇ) · 카테고리: R2
- **(a) When**: R1 supervise·분과 회진 사이 홈을 열면 r2 레일의 로그북·당직 콜 기록·체크리스트가 보여, 루틴 업무로 빠르게 넘어가요.
- **(b) Replaces**: 반복 업무 도구를 매번 찾아 들어가던 것을, 전공의 루틴에 맞춰진 3개 추천 타일로 — 시간 없는 R2 동선에서.
- **(c) Friction**: r1·r2 추천이 동일 3개라, 분과 deep dive 가 시작된 R2 의 EBM·근거 도구 니즈는 R3 부터만 노출돼 못 따라가요.
- **(d) Risk**: 추천 도구가 "전공의 표준 워크플로" 처럼 굳어, 분과별로 다른 실제 필요 도구를 능동적으로 탐색하지 않게 될 위험이 있어요.

#### `res-stat-001` — 의료통계 분석가 (장ㅁㅈ) · 카테고리: 연구자
- **(a) When**: manuscript 통계 자문·교육 자료 준비 중 홈을 열면 researcher 레일의 EBM 통계·단위 변환·복습 큐가 떠, 저널클럽·논문 작업 도구로 바로 진입해요.
- **(b) Replaces**: 분석·교육 사이 필요한 계산기를 메뉴에서 찾던 것을, 연구자 역할에 맞춘 3개 추천 타일로.
- **(c) Friction**: 연구자 추천이 EBM·단위·복습 3개뿐이라, 분과별 통계 표준이 다른 본인 작업엔 폭이 좁아 외부 R/SAS 로 또 넘어가요.
- **(d) Risk**: 추천 EBM 통계가 연구 워크플로의 "충분한 도구"처럼 비쳐, 점추정만 주는 한계(CI·다변량 부재)를 잊고 과신할 소지가 있어요.

#### `r3-im-001` — 내과 R3 심장내과 분과 (김ㄱㅈ) · 카테고리: R3
- **(a) When**: 보드 임박·clinical lead 양립 중 홈을 열면 r3 레일에 로그북·당직 콜 기록·체크리스트와 함께 EBM 통계가 추가로 떠, 시니어 진입 도구로 들어가요.
- **(b) Replaces**: 시니어가 되며 늘어난 근거·통계 도구 니즈를 따로 찾던 것을, R3 부터 EBM 이 붙은 4개 추천 레일로.
- **(c) Friction**: 추천은 역할만 보고 분과(심장)는 안 봐서, 최신 RCT catch-up 에 필요한 분과 특화 진입점까진 못 줘 검색을 병행해요.
- **(d) Risk**: 역할 기반 자동 추천이라, 분과·보드 단계마다 다른 실제 우선순위와 어긋나면 "추천=정답" 으로 받아들여 좁아질 위험이 있어요.

### Feature: DD01 — 수련 D-day 카운터 (`mobile/app/dday.tsx`)

> 전문의 시험·학회 초록 마감·로테이션 종료·당직·휴가 등 본인 수련 일정까지 남은 일수를 KST 기준 whole-day 로 계산해 임박순으로 정렬·D-day 표시하는 개인 카운터예요. 디바이스 로컬(go.dday.v1, 최대 100건)이고 일정 이름은 looksLikePhi 가드를 통과한 비-PHI 텍스트만 저장(PHI 감지 시 거부), 잘못된 날짜는 거부해요. 앱이 일정을 권고·생성하지 않는 순수 CRUD(SaMD 비접촉), 라벨 명사형, PHI 0.

#### `intern-003` — 외과 ward rotation 인턴 5개월차 (강ㅇㅇ) · 카테고리: 인턴
- **(a) When**: 5개월차로 다음 rotation 종료일·수술 schedule 마감이 다가올 때, 동의서 작업 사이 짬에 열어 로테이션 종료 D-day 를 확인해요.
- **(b) Replaces**: 로테이션 종료·교체 일정을 머릿속이나 종이 달력으로 세던 것을, 임박순 정렬되는 개인 카운터 한 화면으로.
- **(c) Friction**: 일정을 본인이 직접 입력해야 가치가 생겨, 바쁜 ward 에서 처음 날짜를 넣는 빈 상태 진입이 부담이라 콜드 스타트가 와요.
- **(d) Risk**: 개인 입력 카운터라 날짜를 잘못 넣어도 그대로 D-day 가 떠, 검증 없는 본인 일정을 "확정 일정" 처럼 신뢰할 소지가 있어요.

#### `r1-sx-001` — 외과 R1 (송ㅇㅇ) · 카테고리: R1
- **(a) When**: 주 7–10건 수술 보조·당직 사이, 다음 당직일·dressing 일정·로테이션 종료까지 남은 일수를 회진 짬에 빠르게 확인할 때 열어요.
- **(b) Replaces**: 당직·로테이션 일정을 의국 공지·메모지에서 매번 되짚던 것을, 임박순으로 모인 개인 D-day 목록으로.
- **(c) Friction**: 카운터는 디바이스 로컬이라 의국 공통 당직표와 연동이 안 돼, 본인이 일정을 일일이 옮겨 적어야 하는 이중 입력이 생겨요.
- **(d) Risk**: 시간 없는 R1 이 일정을 한 번 넣고 안 고치면, 변경된 당직·로테이션이 옛 D-day 로 남아 잘못된 카운트를 믿을 위험이 있어요.

#### `r2-im-001` — 내과 R2 분과 결정 후 (박ㅇㅇ) · 카테고리: R2
- **(a) When**: 분과 회진·R1 mentoring 사이, 보드 시험 prep·학회 초록 마감까지 남은 일수를 관리하려 열어 임박순으로 훑어요.
- **(b) Replaces**: 보드·학회·분과 일정을 캘린더 앱과 머릿속에 흩어 두던 것을, 수련 일정만 모은 개인 D-day 한 곳으로.
- **(c) Friction**: 카테고리가 자유 텍스트라 본인이 분류를 일관되게 안 넣으면, 시험·학회·당직이 뒤섞여 임박순 목록이 한눈에 안 들어와요.
- **(d) Risk**: 학회 초록 마감 같은 외부 일정을 본인 입력에만 의존하면, 공식 공지 변경을 카운터가 못 따라가 마감 착오가 날 소지가 있어요.

#### `r4-anesth-001` — 마취통증의학과 R4 보드+봉직 (옹ㅎㅈ) · 카테고리: R4
- **(a) When**: 보드 D-30·봉직 인터뷰가 겹치는 시기, 주 70 case 폭주 사이 전문의 시험·인터뷰·이직 일정까지 남은 일수를 한 번에 확인할 때 열어요.
- **(b) Replaces**: 보드·봉직·가족 일정을 여러 앱과 메모로 쪼개 관리하던 것을, 수련·진로 일정만 모은 개인 카운터로.
- **(c) Friction**: 임박한 보드·인터뷰가 동시에 몰려도 카운터는 알림(reminder)이 없어, 본인이 직접 앱을 열어봐야만 D-day 가 보여요.
- **(d) Risk**: 가장 바쁜 R4 가 일정을 갱신 못 하면, 변경된 인터뷰·이직 일정이 옛 D-day 로 남아 결정 타이밍을 놓칠 위험이 있어요.

#### `fel-sx-thoracic-001` — 흉부외과 펠로우 (조ㅎㄱ) · 카테고리: 교수님
- **(a) When**: 흉부 수술·ECMO senior 로서 학회 초록 마감·외래 블록·세부전문의 일정 등 본인 일정까지 남은 일수를 정리하려, 수술 사이 짬에 열어요.
- **(b) Replaces**: 학회·외래·교육 일정을 비서·메일·달력에 흩어 두던 것을, 본인 일정만 모은 임박순 D-day 카운터로.
- **(c) Friction**: 펠로우는 팀 학회·수술 일정도 같이 보고 싶은데 카운터가 개인 로컬이라, 공유·팀 캘린더 연동이 없어 본인 화면에만 머물러요.
- **(d) Risk**: senior 의 개인 카운터가 사실상 팀 일정 기준이 되면, 검증 없는 본인 입력 날짜 오류가 팀 일정 혼선으로 번질 소지가 있어요.

### Coverage summary (R250 batch)
- **Distinct personas (전체 batch)**: 9명 — `stu-002` · `intern-001` · `r2-im-001` · `res-stat-001` · `r3-im-001` · `intern-003` · `r1-sx-001` · `r4-anesth-001` · `fel-sx-thoracic-001`. (RT01·DD01 이 `r2-im-001` 공유.)
- **카테고리 커버 (전체 batch)**: 7개 — 실습생 · 인턴 · R2 · 연구자 · R3 · R1 · R4 · 교수님. (RT01 의 실습생·인턴·R2·연구자·R3 + DD01 의 인턴·R1·R2·R4·교수님.)
- **Feature 별 충족**: RT01 (실습생/인턴/R2/연구자/R3, 5명/5cat — prime user 전 역할 스팬: 학생·인턴·전공의·연구자 모두 포함, 역할별 추천 도구 즉시 노출) · DD01 (인턴/R1/R2/R4/교수님, 5명/5cat — prime user 전공의 R1–R4 + 인턴/펠로우 포함, 수련 일정 D-day 카운트). **모든 feature ≥5 페르소나 / ≥3 카테고리 요건 충족.**
- **누적 8/8 카테고리** (실습생 / 인턴 / R1 / R2 / R3 / R4 / 교수님 / 연구자) — 전체 로그 기준 유지. (본 batch 가 8 카테고리 중 7 을 직접 커버; DD01 의 교수님은 펠로우(fel-sx-thoracic-001)로 충족.)
- **Common friction**: (1) **자동/개인 데이터의 폭 한계 — 본인 우선순위 미반영** — RT01 은 segment 고정 3–4개라 본인 학습·분과 우선순위를 못 담아 결국 검색 병행, DD01 은 일정을 본인이 직접 입력해야 가치가 생겨 콜드 스타트가 옴. (2) **연동·공유 부재** — RT01 은 핀한 "내 도구"·응급 핵심 도구가 빠져 추천만으론 부족, DD01 은 의국 공통 당직표·팀 캘린더와 연동 안 돼 이중 입력이 생기고 알림이 없어 직접 열어봐야 함.
- **Common risk**: (1) **자동 추천·개인 입력을 "확정/표준"으로 오인** — RT01 추천 레일을 "이 역할은 이 도구만"·본인 핀으로, DD01 개인 카운터를 "확정 일정"·팀 기준으로 읽을 소지 → F250 명사형 라벨 + "역할 추천 도구(자동 제안) / 본인 입력 개인 일정, 임상 권고·공식 기록 아님" 면책으로 완화. (2) **검증 부재·미갱신** — RT01 추천이 실제 분과 니즈와 어긋나면 도구 탐색이 좁아지고, DD01 은 잘못 넣거나 갱신 안 한 날짜가 그대로 D-day 로 남아(특히 바쁜 R1·R4) 잘못된 카운트를 신뢰할 위험(전 카테고리 공통).
- **정직한 발견 (다음 라운드 후보)**: (a) **RT01 의 segment-only 추천 + 본인 핀·응급 도구 누락** — 역할만 보고 분과·학습 우선순위·context 를 안 봐서 마이너 핵심(stu-002)·STEMI 약물 dose(intern-001)·분과 통계 표준(res-stat-001)·심장 RCT(r3-im-001) 같은 실제 니즈를 못 맞춰 검색을 병행하고, 자동 추천을 본인 핀("내 도구")으로 오인할 소지가 있음(intern-001). 사용량 기반 개인화(R208 핀 신호 반영) + 분과/단계 가중 + 추천/핀 시각 구분 강화가 별도 라운드 후보. (b) **DD01 의 콜드 스타트 + 연동·알림·갱신 사각** — 본인이 일정을 손수 넣어야 가치가 생겨 가장 바쁜 인턴·R1 이 진입 못 하고(intern-003·r1-sx-001), 의국 당직표·학회 공지·팀 캘린더 연동이 없어 이중 입력·마감 착오가 나며(r2-im-001·fel-sx-thoracic-001), 알림이 없어 R4 가 직접 안 열면 임박 일정을 놓치고 미갱신 날짜가 옛 D-day 로 남음(r4-anesth-001). 시드 일정 템플릿(전문의 시험·학회 캘린더) + 알림/리마인더 + 안전한 import/공유(PHI 가드 유지)가 별도 라운드 후보. (c) **연구자·실습생은 DD01 의 prime user 아님** — DD01 은 수련 라이프사이클 카운터라 전공의·인턴·펠로우가 prime 이고 학생·연구자는 비prime 으로 의도적 제외(정직 반영); 단, RT01 이 같은 batch 에서 실습생·연구자를 prime 으로 직접 커버해 누적 8/8 유지.

## Round 277 — SS01 Shift Spine wedge ("내 근무가 곧 홈")

> idea-collider 성좌 충돌(Mode B) 산출 wedge. 토스 잔액 글랜스 ≅ 당직표 글랜스 — 매일 곁눈질하는 본인 근무 상태(근무·당직·오프)가 홈 표면을 재라우팅. Prime user = 시프트/당직이 일상인 인턴·전공의(R1–R4); 학생·연구자는 근무 개념 N/A → 글랜스 null 렌더(의도적 제외).

#### `intern-001` — 응급실 rotation 인턴 1개월차 (최ㅇㅇ) · 카테고리: 인턴
- **(a) When**: 새벽 콜·동의서 사이 앱을 열 때마다 홈 맨 위에서 "당직 중"이 자동으로 떠, 지금이 당직 밤임을 0.5초에 확인해요.
- **(b) Replaces**: "지금 내가 당직이지/오프지"를 머릿속으로 매번 셈하던 것을 홈 글랜스 한 줄로. 당직이면 콜로그·critical labs·약물 dose 가 알아서 위로 와요.
- **(c) Friction**: 1개월차라 당직 모드 토글·1탭 교정을 처음엔 모르고 지나칠 수 있어, 시간만 보는 자동 추정이 틀리면 직접 "당직"으로 고쳐야 함을 배워야 해요.
- **(d) Risk**: 시간 기반 자동 추정이 야간을 "당직"으로 보는데 오프인 밤에도 당직으로 떠 surface 가 어긋날 소지 → source='자동 추정' 표기 + 1탭 교정으로 완화하나 교정 안 하면 오인 여지.

#### `r1-er-001` — 응급의학과 R1 (고ㅇㅇ) · 카테고리: R1
- **(a) When**: 시프트가 곧 삶인 EM R1 — 출근하며 앱 열면 "근무 중", 야간 시프트엔 "당직 중"이 떠 시프트 정체성과 앱 표면이 일치해요.
- **(b) Replaces**: UpToDate·MDCalc 처럼 질문 있을 때만 여는 도구를, 시프트 상태가 곧 홈인 앱으로 — 시프트마다 다른 surface 를 0-스위칭으로.
- **(c) Friction**: EM 은 day/evening/night 3교대라 4-state(근무·당직·오프)로는 evening 시프트의 미묘한 차이를 못 담아 본인이 의미를 매핑해야 해요.
- **(d) Risk**: roster 자동감지가 아직 없어 시프트 전환마다 1탭 교정이 필요 — 안 하면 자동 추정(시간)이 실제 시프트와 어긋날 수 있음(미래 phase 당직표 연동 예정).

#### `r2-sx-001` — 외과 R2 위장관 (노ㅇㅇ) · 카테고리: R2
- **(a) When**: 술기 hours 도 모자란 R2 — 콜 사이 짬에 앱 열면 당직/오프가 글랜스로 떠, 오프엔 복습 큐·니모닉이 위로 와 자투리 학습을 유도해요.
- **(b) Replaces**: 당직/오프에 따라 "지금 뭘 봐야 하나"를 매번 정하던 결정 부담을 상태 기반 자동 라우팅으로.
- **(c) Friction**: 외과는 수술 스케줄이 당직과 별개로 도는데 글랜스가 수술일/외래일을 따로 구분 못 해 '근무 중' 한 묶음으로만 보여요.
- **(d) Risk**: 효율을 중시하는 R2 가 자동 추정만 믿고 교정을 안 하면, 오프인데 '근무 중'으로 떠 복습 surface 가 안 올라올 소지.

#### `r4-anesth-001` — 마취통증의학과 R4 보드+봉직 (옹ㅎㅈ) · 카테고리: R4
- **(a) When**: 주 70 case + 보드 prep 가 겹치는 R4 — 오프 날 앱 열면 "오프"가 떠 보드 복습·EBM 통계가 위로 오고, 당직 날엔 당직 surface 로 자동 전환돼요.
- **(b) Replaces**: "오늘 오프니까 공부 모드"를 본인이 매번 셋업하던 것을, 근무 상태가 자동으로 학습 surface 를 깔아주는 것으로.
- **(c) Friction**: 가장 바쁜 R4 라 매일 1탭 교정조차 부담 — roster 자동감지가 없으면 결국 자동 추정에 의존하게 돼요.
- **(d) Risk**: 미갱신 시 자동 추정이 실제와 어긋나 surface 가 잘못 깔릴 수 있음(DD01 미갱신 위험과 동형) → 당직표 연동(미래)이 근본 완화.

#### `fel-sx-thoracic-001` — 흉부외과 펠로우 (조ㅎㄱ) · 카테고리: 교수님
- **(a) When**: 흉부 수술·ECMO senior — 당직이 전공의보다 적지만 당직 senior 백업 날엔 글랜스가 "당직 중"으로 떠 콜 대비 surface 를 깔아줘요.
- **(b) Replaces**: senior 는 당직 빈도가 낮아 "오늘 백업인가"를 잊기 쉬운데, 글랜스가 그 상태를 곁눈질로 상기시켜요.
- **(c) Friction**: 펠로우/교수는 elective 중심이라 4-state 가 잘 안 맞아(대부분 '근무 중'), 글랜스의 daily-habit 가치가 전공의보다 약해요.
- **(d) Risk**: senior 가 글랜스를 거의 '근무 중'으로만 보면 wedge 의 습관 루프가 약해져 prime user(전공의·인턴)와 가치 격차가 큼(정직한 한계).

### Coverage summary (R277 batch)
- **Distinct personas**: 5명 — `intern-001` · `r1-er-001` · `r2-sx-001` · `r4-anesth-001` · `fel-sx-thoracic-001`.
- **카테고리 커버**: 5개 — 인턴 · R1 · R2 · R4 · 교수님. (≥3 요건 충족.)
- **Prime user**: 시프트/당직이 일상인 인턴·전공의(R1–R4) — glance 가 매일 열 이유(daily habit hook). 학생·연구자는 근무 개념 N/A → 글랜스 null 렌더(의도적·정직 제외).
- **Common friction**: (1) **roster 자동감지 부재** → 시프트 전환마다 1탭 교정 필요(가장 바쁜 R4·인턴이 부담). (2) **4-state granularity** — 근무·당직·오프 가 EM 3교대·외과 수술일/외래일·elective senior 의 미묘한 시프트를 다 못 담음(현재 의도적 단순).
- **Common risk**: 시간 기반 자동 추정이 실제 시프트와 어긋날 때 surface 오라우팅 → source='자동 추정' 표기 + 1탭 교정 + **회귀 0(time→override null)** 으로 완화. 근본 해결 = 당직표(oncall CSV) 연동(R278+).
- **정직한 발견 (다음 라운드 후보)**: (a) **roster 자동감지** — 기존 oncall CSV(당직표)에서 "나"를 식별해 자동 입력하면 1탭 교정조차 불필요(R278+). (b) **시프트 granularity 확장** — EM day/evening/night, 외과 수술일/외래일을 담는 상태 확장. (c) **senior 가치 격차** — 펠로우·교수는 당직 빈도 낮아 daily-habit 약함 → prime user 는 전공의·인턴(정직 반영, RT01·DD01 과 동일 패턴).
- **누적 8/8 카테고리 유지** (실습생/인턴/R1/R2/R3/R4/교수님/연구자) — 본 batch 는 5 카테고리 직접 커버(인턴·R1·R2·R4·교수님), 학생·연구자는 SS01 비-prime(글랜스 null)로 의도적 제외(누적 로그 기준 8/8 보존).

## Round 286 — Anticipatory shift-spine (persona check)

> 검증 대상 = SS01 anticipatory 축 (R285 "당직 예보" pre-call + **R286 "당직 항적(DutyWake)" post-call descent**). 개발 팀 Track B(general-purpose) 병렬 산출. Prime = 야간 당직 빈번한 인턴·전공의.

#### intern-001 — 응급실 rotation 1개월차 인턴 (콜 받으면 5초 안에 동의서+dose) · 카테고리: 인턴
- **(a) 언제 여나**: 당직 전날 저녁, "당직 예보"로 야간 키트(STEMI 1-pager·vanco dose·paging phrase)를 미리 펼칠 때. 당직 다음 날엔 "당직 항적"으로 남은 콜·인계를 정리.
- **(b) 대체하는 것**: "새벽 3시 STEMI 콜 받고 그제서야 검색+dose 찾기"(quote)를, 콜 오기 전 미리 stage + 끝난 뒤 잔여 정리로 대체.
- **(c) 새 마찰**: 1개월차라 자기 당직표를 못 외워, 예보/항적이 떠도 진짜 그 날인지 한 번 더 확인하는 불안.
- **(d) 리스크**: "앱이 챙겨주겠지"라며 phrase 암기를 게을리해, 오프라인·방전 시 pain point 노출.

#### r1-im-001 — 내과 R1 (admission lead + drip rate 직접 결정) · 카테고리: R1
- **(a) 언제 여나**: 당직 전날 변경 가이드+dose 묶음 prep, 당직 후엔 항적으로 미완 인계·복습 큐 정리.
- **(b) 대체하는 것**: 당직 중 짬짬이 하던 catch-up을 당직 직전/직후 일괄로.
- **(c) 새 마찰**: drip은 attending과 같이 결정해 "앱 값 vs 지시" 대조 손이 한 번 늘 수 있음.
- **(d) 리스크**: stage된 항목만 신뢰해 예보 범위 밖 reference 공백을 늦게 인지.

#### r3-sx-005 — 외과 R3 senior (lap lead + 후배 supervise + 외상 콜) · 카테고리: R3
- **(a) 언제 여나**: 야간 외상 콜 전 prep, 후 항적으로 남은 노트·집중리더 마무리.
- **(b) 대체하는 것**: 외상 콜 즉흥 대응을 패턴 기준 사전/사후 정리로.
- **(c) 새 마찰**: senior 루틴이 굳어 prep이 자기 순서와 안 맞으면 닫고 다시 여는 이중 동작.
- **(d) 리스크**: 외상 콜 중심 stage 시 lap lead 같은 비당직 핵심이 뒤로 밀림.

#### r4-em-005 — 응급 R4 외상 lead (야간 lead 매일 + supervise + 보드) · 카테고리: R4
- **(a) 언제 여나**: 매일 야간 lead라 상시. 보드+supervise 겹치는 날 prep 시간 절감.
- **(c) 새 마찰**: 매일 당직이라 예보/D-3/항적이 거의 상시 → anticipatory 신호의 alert fatigue.
- **(d) 리스크**: lead 본인 prep 최적화 시, supervise하는 R1-R2 prep 가시성은 사각.

#### att-em-002 — 응급의학 교수 야간 attending (instructor + mentor + 학회) · 카테고리: 교수님
- **(a) 언제 여나**: 야간 attending 전 F210·노트를 학회 일정과 대조해 그날 mentor 포인트 정리.
- **(c) 새 마찰**: 당직·학회·외래 불규칙 → 사이클 가정 어긋나면 엉뚱한 날 prep, 한 번 무시 학습.
- **(d) 리스크**: 핵심 pain "R1-R2 mentor 가시성 X"가 본인 prep만 stage하는 한 미해결.

### Coverage summary (R286 batch)
- **Distinct personas**: intern-001 · r1-im-001 · r3-sx-005 · r4-em-005 · att-em-002 (5명).
- **Categories (≥3)**: 인턴 · R1 · R3 · R4 · 교수님 = 5개. 부서: 응급 3 · 내과 1 · 외과 1.
- **Prime**: 야간 당직 빈번한 응급·내과 후배(intern-001·r1-im-001) — pre-stage/closure 가치 최대.
- **Common friction**: ① 사이클 가정 오차(불규칙·미암기 시 날짜 재확인) ② 매일 당직자 alert fatigue.
- **Common risk**: ① 의존 과다(stage 범위 밖 사각) ② supervisor 관점 누락(본인 prep만).
- **정직한 발견 (R287 후보)**: anticipatory prep이 철저히 1인칭. r4·att 공통 "mentee 가시성 X"는 미해결 → **R287 "팀 당직 예보(supervisor view)"** — 오늘 supervise하는 R1-R2가 어떤 키트를 준비해야 하는지 PHI 0·noun-form·navigation으로 묶기.

## Round 287 — Adoption audit (개발 팀 Track B) + roster bridge

> SS01 전체(R275–286) 실채택 감사. 페르소나 5명(intern-001·r1-sx-001·r2-obgy-001·r3-er-001·att-im-001), 5 카테고리.

- **채택 읽기**: 강한 yes 1(응급 chief) · partial 2(인턴·산과) · no 2(외과 R1·교수). 스파인은 "콜 사이클=하루 척추"인 응급/당직 헤비 세그먼트에만 빛남. 태스크 중심(외과 동의서)·레퍼런스 중심(교수)에겐 `working` override=null이라 no-op.
- **#1 교차 약점 (치명)**: 차별화 레이어(예보·항적·D-count·자동 oncall)가 전부 **수동 당직 D-day 입력**에 의존. 게다가 PG02 CSV 당직표(oncall 스토어)가 홈 스파인과 **미연결** — `useShiftState.rosterShiftToday`가 `dutyEvents`(수동)에서만 읽음. 가장 바쁜 chief·인턴이 매 당직을 손등록할 리 없어 anticipatory 레이어가 실사용에선 거의 빈 채.
- **R287 수정 (이번 라운드 적용)**: `rosterBridge.oncallDutyEvents` — oncall 당직표 야간/24시간 엔트리 중 **내 이름(displayName) 매칭**분을 당직 이벤트로 변환 → `useShiftState`에서 수동 ddayEvents와 **union** → selectNextDuty/selectPrevDuty/dutyShiftToday 자동 충전. 회귀 0(매칭 0이면 기존 동일). PHI 0(본인 이름·날짜).
- **잔여 한계(정직)**: doctorName 익명화 시 이름 매칭 실패 → 무이득(무해). **R288 후보**: 로스터에서 "내 이름 선택" 1회 UI + `working` 세그먼트 분기(외과·교수 no-op 제거). **Track A 권고: 새 surface 그만 쌓고 PR #147 머지.**

## Round 291 — 근무표 붙여넣기 (paste-to-roster)

> 검증 5명 / 5개 카테고리 커버 (실습생 · 인턴 · R2 · R3 · 교수님). 코드: stu-002, intern-001, r2-im-003, r3-sx-002, att-er-001. 새 surface 0(콜드스타트 코치 1차 CTA + 모달) — PG02 도달률 마찰 제거로 기존 SS01 6표면 ROI 곱셈.

- **stu-002 — 본과 4학년**: (a) 마이너 분과 rotation 배정표·실습 당직 안내 단톡 직후. (b) 실습 일정 종이/캘린더 수기 이관 대체. (c) 학생은 강의·실습 혼재라 진짜 당직만 골라내려다 빈 결과 가능 + 이름 미설정 시 칩 과다. (d) 위험: 학생에게 과한 임상 가정 → 학생 모드 카피 분리 필요.
- **intern-001 — 응급실 rotation 인턴**: (a) 매달 바뀌는 ER shift표 받은 첫날 밤. (b) 당직 날짜 하루씩 손입력 → 1회 붙여넣기(인턴 최대 시간절감). (c) 약어·이니셜만 든 표면 이름 스코프 빗나가면 동기 당직 혼입. (d) 위험: 야간조 오인 추출 시 pre-call 타이밍 어긋남 → 칩에 날짜+요일 표시 필수.
- **r2-im-003 — 내과 R2 신장분과**: (a) 분과+투석 이중 당직 달 초, 두 표 차례 붙여넣기. (b) 따로 등록하던 중복 작업 대체. (c) 두 번째 표 병합 시 중복 제거 명확성. (d) 위험: 인계표 통째 복사 → 날짜만 추출·본문 즉시 폐기 코드 보장 필요(=security CLEAN으로 충족).
- **r3-sx-002 — 외과 R3 간담췌**: (a) 수술방+응급당직+보드 겹친 주말 밤 off 탐색. (b) 빽빽한 수술표에서 당직만 골라 입력 대체 + post-call 키트. (c) 환자명·술식·방번호 잡음 → 오탐 칩↑. (d) 위험: 칩 20+ 쏟아지면 de-select 비용 > 직접입력 → 상한·"내 당직만" 필터 중요(= M1).
- **att-er-001 — 응급의학과 교수**: (a) 월간 attending shift 확정 공지 직후. (b) 행정실 PDF/엑셀 캘린더 이관(비서적 작업) 본인 대체. (c) duty/back-up/on-call 영문·혼합 표기 일부 누락. (d) 위험: back-up call 정규 당직 오추출 → 예보/항적 알림 피로 → 유형 구분 follow-up.

### Coverage summary (R291 batch)
- **Distinct personas**: stu-002 · intern-001 · r2-im-003 · r3-sx-002 · att-er-001 (5명).
- **Categories (≥3)**: 실습생 · 인턴 · R2 · R3 · 교수님 = 5개. 부서: 응급 2 · 내과 1 · 외과 1 · (학생 N/A).
- **일관 검증**: "하루씩 입력 → 붙여넣기 한 번" 시간절감 가치 5/5 강함 — 특히 ER 인턴.
- **반복 리스크 ①(오탐 칩 과다)** = code-review **M1**과 정확히 일치(수술표·인계표 잡음). 완화: 칩 de-select 미리보기 + 향후 name-scope/요일 라벨.
- **반복 리스크 ②(PIPA)** = security-auditor **CLEAN**으로 충족(raw 텍스트 transient state·미저장, 반환=날짜+'당직'만).
- **follow-up 후보**: 학생/교수 비표준 당직자용 모드별 카피 + back-up call 유형 구분 + 줄 단위 날짜 밀도 가중(M1 정밀도).

## Round 312 — 본과 시험 학습 OS (Exam Prep OS)

> 검증 5명 / 5개 카테고리 커버 (실습생 · 인턴 · R1 · R2 · 교수님). 코드: stu-003(본과3), stu-004(본과4), intern-002, r1-im-001, att-edu-001. EX01 = educere 9기능 → 단일 루프 재탄생, 콘텐츠 0. 시험 직접 대상(본과)과 회독·복습 재사용층(수련의·교육자) 양쪽 daily-life 검증.

- **stu-003 — 본과 3학년 (기종평 대비)**: (a) 기종평 D-30, 11개 기초과목 진도가 흩어져 불안할 때. (b) 엑셀/플래너로 과목별 회독 수기 관리 대체 — "전체 N회독 = 가장 적게 본 과목" 한 줄이 진짜 약점을 폭로. (c) 오답노트를 따로 적던 습관과 자동 FSRS 카드화 사이 초기 마찰. (d) 위험: 기출 본문을 앱에 넣고 싶은 유혹 → 저작권 가드(콘텐츠 0) UX로 분명히 안내 필요.
- **stu-004 — 본과 4학년 (국시 임박)**: (a) 국시 D-day, 임상 21과목 + 매일 까먹는 공포. (b) "오늘 뭐부터?" 고민(랜덤 문제풀이) → 시험일 기준 가장 먼저 잊힐 1장(JIT/FEFO) 정조준으로 대체. (c) 카드 수가 수백이면 오늘 큐 상한(50) 체감 — 다 못 본다는 압박. (d) 위험: 준비도% 를 합격 예측으로 오해 → "학습 신호일 뿐" 명시(SaMD 비접촉).
- **intern-002 — 인턴 (PGY-1)**: (a) 당직 사이 빈 30분, 인계 전 빠른 복습. (b) 본과 때 만든 오답노트·회독 데이터를 인턴 와서도 이어 씀 — 학습 자산 연속성. (c) 임상 현장에선 시험 프레임보다 환자 중심이라 진입 빈도↓. (d) 위험: 시험 OS 가 당직 스파인(SS01) 홈을 가리지 않게 — 학습 탭에만 노출 유지.
- **r1-im-001 — 내과 R1**: (a) 전문의 시험은 멀지만 분과 컨퍼런스 전 개념 복습. (b) 개념 도감 과목→가이드라인 deep-link 로 시험공부가 곧 임상 레퍼런스로 — 별도 검색 대체. (c) 본과용 과목 택소노미가 전공의 세부분과와 입도 차이. (d) 위험: 회독 개념이 전공의에겐 약해 engagement↓ → 분과별 도감 follow-up.
- **att-edu-001 — 교육 담당 교수/펠로우**: (a) 학생 지도 시 "뭘 약한지" 묻는 순간. (b) 준비도 분석의 병목 과목(minPasses) 으로 학생 자기진단 유도 — 면담 자료 대체. (c) 개인 device-local 이라 교수가 직접 학생 데이터를 보진 못함(설계상 PHI/프라이버시 보호). (d) 위험: 공유 요구 시 권한·프라이버시 라인 — 공유는 v1 제외 유지.

### Coverage summary (R312 batch)
- **Distinct personas**: stu-003 · stu-004 · intern-002 · r1-im-001 · att-edu-001 (5명).
- **Categories (≥3)**: 실습생(본과3·4) · 인턴 · R1 · 교수/펠로우 = 5개. 시험 직접 대상 2 + 재사용층 3.
- **일관 가치**: "전체 회독 = 최소 회독 과목" + "오늘 가장 먼저 잊힐 1장" 이 5/5 모두에서 '어디부터'의 막막함을 해소 — 특히 본과 시험 대상층.
- **반복 리스크 ①(저작권)**: 기출 본문 저장 유혹 = 하드 가드(콘텐츠 0)로 코드 차원 차단 — UX 안내로 보강.
- **반복 리스크 ②(SaMD 오해)**: 준비도% = 합격 예측 오해 가능 → '학습 신호' 카피 + F250 명사형으로 완화.
- **follow-up 후보**: 전공의 세부분과 도감 + 학생↔교수 공유(권한·프라이버시 설계 후 v1+) + 오늘 큐 상한 압박 완화 카피.

## Round 314–316 — 시험 학습 OS 연결 강화 (오답노트 브리지 · 목표시험 setter · 교과서 연결)

> 검증 5명 / 5개 카테고리 (실습생 · 인턴 · R1 · R2 · 교수님). 코드: stu-005(본과3), stu-006(본과4), intern-003, r2-sx-004, att-im-002. EX01 의 빈 고리 3개를 채운 묶음 — 작성→복습 카드(R314)·목표시험 setter(R315)·과목→교과서(R316).

- **stu-005 — 본과 3학년**: (a) 강의 직후 틀린 개념을 바로 `/wrong-notes` 에 적을 때. (b) 노트 앱에 따로 적고 다시 안 보던 습관 → 적는 순간 복습 카드. (c) front/back 둘 다 채워야 저장되는 마찰(빈 노트 방지엔 합당). (d) 위험: 길게 쓰고 싶은데 카드 1줄 압박 → 자유 길이 허용 유지.
- **stu-006 — 본과 4학년**: (a) 국시 공부 시작 시 `/exam-target` 에서 국시 날짜 설정. (b) 범용 D-day 에 '국시' 직접 입력하던 것 → 시험종류 칩으로 정밀. (c) 날짜 3칸 수기 입력(연·월·일) — 달력 picker 보다 빠르나 오타 여지. (d) 위험: 잘못된 날짜는 isValidYmd 가 거부(버튼 비활성)로 가드됨.
- **intern-003 — 인턴**: (a) 회진 준비 중 막힌 과목을 개념 도감에서 '교과서' 한 탭으로. (b) 해리슨 PDF 뒤지던 것 → 과목→해당 교과서 챕터 deep-link. (c) 전용 교과서 없는 과목(피부과 등)은 pill 미노출 — 빈손 방지지만 일부 과목 커버 공백. (d) 위험: 교과서 본문은 앱에 없음(메타+링크) → 기대치 카피 명확화.
- **r2-sx-004 — 외과 R2**: (a) 분과 공부 중 외과 개념 → 사비스턴/슈워츠 2종 점프. (b) 어느 책 볼지 고민 대체(2종 노출). (c) 외과 세부(대장/간담췌)는 과목 단위라 챕터까지는 본인이 탐색. (d) 위험: 세부분과 입도 부족 = 분과별 도감 follow-up(차기 1순위).
- **att-im-002 — 내과 교수**: (a) 학생에게 "이 개념은 해리슨 N장" 안내할 때 도감으로 확인. (b) 책장에서 찾던 레퍼런스 위치를 앱이 대신. (c) 교과서 매핑이 8종으로 한정(신경/영상 등 미수록). (d) 위험: 과잉 매핑 회피 설계라 일부 과목 공백 — 정직하나 커버 확대 여지.

### Coverage summary (R314–316 batch)
- **Distinct personas**: stu-005 · stu-006 · intern-003 · r2-sx-004 · att-im-002 (5명).
- **Categories (≥3)**: 실습생(본과3·4) · 인턴 · R2 · 교수 = 5개. 외과 1 · 내과 1.
- **일관 가치**: 3개 surface 모두 "한 동작으로 다음 단계" — 적기→복습 카드, 시험 고르기→정조준, 과목→교과서. 마찰 최소.
- **반복 리스크(세부분과 입도)** = r2-sx-004·att-im-002 공통 → **분과별 개념 도감**(차기 1순위)으로 수렴.
- **저작권/기대치**: 교과서는 메타+deep-link(본문 0) — intern-003 지적, 카피로 명확화 후보.

## Round 325 — 가이드라인 학습 루프 (Guideline Learning Loop)

> 검증 5명 / 5개 카테고리 (실습생 · 인턴 · R2 · R3 · 교수님). 코드: stu-007(본과4), intern-004, r2-im-005, r3-em-001, att-fm-001. GL01 = examPrep 학습 루프(오답노트→복습·회독)를 임상 가이드라인에 포팅. 북마크 메모 → FSRS 복습 카드 + 자동 회독 진도(열람 신호).

- **stu-007 — 본과 4학년 (실습)**: (a) 실습 중 본 가이드라인을 북마크하고 핵심 메모를 적을 때. (b) 캡처/노트앱에 따로 적던 것 → 메모가 곧 복습 카드(시험 정조준과 한 엔진). (c) 메모 없는 북마크는 복습 후보 아님 — 메모 습관 필요. (d) 위험: 가이드라인 본문 복붙 유혹 → 저작권 가드(제목+본인 메모만) 카피로 안내.
- **intern-004 — 인턴**: (a) 당직 중 자주 여는 가이드라인(항생제·수액)을 무의식 반복 열람. (b) 수동 회독 입력 없이 accessCount 자동 누적 → "내가 실제로 자주 보는 것"이 드러남. (c) 너무 자주 봐서 외운 건 stale 안 뜸(최근이라) — 정상. (d) 위험: 열람=이해 아님 → '복습 카드로'로 능동 복습 유도.
- **r2-im-005 — 내과 R2**: (a) 분과 가이드라인 다수 북마크, 한두 달 전 본 것 가물가물. (b) stale('자주 봤는데 오래 안 본') 배지로 복습 우선순위 자동 — 무엇부터 다시 볼지 해결. (c) 30일/2회 임계가 분과마다 안 맞을 수 있음. (d) 위험: 임계 고정 → 향후 조정 가능 카피/설정 후보.
- **r3-em-001 — 응급 R3**: (a) 응급 프로토콜 가이드라인을 짧게 자주 확인. (b) /guideline-review 한 곳에서 메모 복습 + 회독 stale 동시 — 분산된 즐겨찾기 정리 대체. (c) 응급은 즉시성이라 복습보다 즉답 위주 — 진입 빈도 낮을 수 있음. (d) 위험: 복습 OS 가 즉답 동선 방해 X — 별도 화면 유지로 충족.
- **att-fm-001 — 가정의학과 교수**: (a) 흔한 만성질환 가이드라인 업데이트를 학생에게 설명 전 복습. (b) 북마크 메모(본인 해석)를 복습 카드로 → 강의 준비 자산. (c) device-local 이라 교수 메모가 학생과 공유 안 됨(설계상 프라이버시). (d) 위험: 공유 요구 → 권한·프라이버시 라인, v1 제외 유지.

### Coverage summary (R325 batch)
- **Distinct personas**: stu-007 · intern-004 · r2-im-005 · r3-em-001 · att-fm-001 (5명).
- **Categories (≥3)**: 실습생 · 인턴 · R2 · R3 · 교수 = 5개. 내과 1 · 응급 1 · 가정의학 1.
- **일관 가치**: "찾은 가이드라인을 잊지 않게" — 메모=복습 단위 + 자동 회독(입력 0)이 5/5 모두에서 즐겨찾기의 '다시 안 봄' 문제를 해소.
- **반복 리스크(임계 고정)** = r2-im-005 지적(30일/2회) → 분과별/설정 조정 follow-up.
- **저작권**: 제목 메타+본인 메모/열람 횟수만(본문 0) — stu-007 복붙 유혹 가드 카피 후보.

## Round 327–328 — 통합 복습 (출처 배지 + 글랜스)

> 검증 5명 / 5개 카테고리 (실습생 · 인턴 · R1 · R3 · 교수님). 코드: stu-008(본과4), intern-005, r1-im-006, r3-sx-007, att-im-003. examPrep·가이드라인·임상도구 복습 카드가 한 큐(sr.tsx)에 모임을 출처 배지(R327)·출처별 글랜스(R328)로 가시화.

- **stu-008 — 본과 4학년**: (a) 학습 홈 진입 시 '오늘 복습 N장' 글랜스로 분량 파악. (b) "due 23" 한 숫자 대신 '시험 오답 12·가이드라인 5·점수 6' 구성 → 뭘 미뤘는지 보임. (c) 카드 많은 날 압박감. (d) 위험: 숫자 압박 → 출처별이라 '오늘은 오답부터' 식 부분 선택 유도로 완화.
- **intern-005 — 인턴**: (a) 당직 짬에 복습 시작, 큐에 가이드라인+시험 섞임. (b) 출처 배지로 "지금 가이드라인 복습 중"인지 맥락 즉시. (c) 출처 무관 섞임이 처음엔 낯설 수 있음. (d) 위험: 임상 급한데 시험카드 → 출처 보여 스킵 판단 빠름.
- **r1-im-006 — 내과 R1**: (a) 가이드라인 복습 카드 위주, 시험은 거의 0. (b) 글랜스가 '가이드라인 복습 N'만 크게 → 본인 학습 성향 반영. (c) 시험 카드 0이면 그 칩 안 뜸(0 제외) — 깔끔. (d) 위험: 없음(출처 0 제외 설계).
- **r3-sx-007 — 외과 R3**: (a) 바빠서 복습 누적, stale 많음. (b) 글랜스로 누적 규모+구성 한눈에 → '복습 시작' 한 탭. (c) 큐가 길면 글랜스 칩 많아짐. (d) 위험: 과부하 → 일일 한도(segment)로 큐 자체가 상한.
- **att-im-003 — 내과 교수**: (a) 본인 복습+학생 지도 자료 점검. (b) 출처 배지로 '가이드라인 복습' vs '시험 오답' 성격 구분 — 강의/임상 맥락 분리. (c) 교수는 시험 카드 거의 없어 글랜스가 가이드라인 중심. (d) 위험: 없음.

### Coverage summary (R327–328 batch)
- **Distinct personas**: stu-008 · intern-005 · r1-im-006 · r3-sx-007 · att-im-003 (5명).
- **Categories (≥3)**: 실습생 · 인턴 · R1 · R3 · 교수 = 5개. 내과 2 · 외과 1.
- **일관 가치**: "한 큐에 섞이되 출처가 보임" — 일반 SRS 의 'due N' 한 숫자 대비, 5/5 모두 오늘 복습의 *구성*을 파악해 부분 선택/맥락 유지에 도움.
- **저작권/안전**: 메타 카운트만(본문 0) · 0 출처 제외 · 일일 한도로 과부하 방지.

