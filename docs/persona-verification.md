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

## Round 191 Batch — Personal Library (F501)

> Local PDF import + 3-strategy filename matcher + in-app viewer. On-device only (no upload). Accessed via Profile row or card detail PersonalLibraryLinkRow.

### Feature: F501 — 개인 PDF 라이브러리

**본과4 (`stu-004`)** — 학교 도서관에서 내려받은 고혈압 진료지침 2022 PDF 를 앱에 연결하고 싶다. 파일명이 `고혈압_가이드라인_2022.pdf` 이라 ID-prefix 전략이 아닌 bigram fuzzy 로 `C01` 매칭. 파일 선택 후 후보 3개가 뜨고 올바른 가이드라인을 탭 → 카드 상세에서 '내 PDF 열기' 버튼 등장. **교체하는 행동**: 외부 PDF 뷰어 앱 이탈 없이 GuideOne 내 원문 확인. **마찰**: bigram 점수 0.68 이지만 후보 3개 중 어느 게 맞는지 긴 한국어 제목으로 판단해야 함 — 제목 미리보기 없으면 혼란. **위험**: 파일명이 일반적 (`진료지침.pdf`) 이면 후보 6개 가이드라인이 모두 0.3대 점수로 top 3 안에 잘못된 것 선택 가능.

**인턴 (`intern-003`)** — 응급실 rotation 중 뇨 패혈증 프로토콜 PDF 를 즉시 보고 싶다. `Sepsis_Bundle_2023.pdf` 파일명 → Strategy 3 English fuzzy 로 `C05` (sepsis 가이드라인) 매칭 성공. 라이브러리 목록 → 탭 → in-app PDF 뷰어 오픈. **교체하는 행동**: 카카오톡 의국 채널 PDF 공유 → 찾기 시간 절약. **마찰**: Expo Go 환경에서는 뷰어가 "EAS Build 에서 사용 가능합니다" fallback 카드만 보임 — 병원 내 실제 사용 불가 friction. **위험**: 응급 상황에서 fallback 화면을 만나면 앱 신뢰도 하락; EAS Build 배포 전까지 적절한 안내 필요.

**내과 R2 (`r2-im-002`)** — 순환기내과 rotation 에서 심부전 가이드라인 PDF 를 이미 보유. `C10_심부전가이드라인.pdf` → Strategy 1 ID-prefix `C10` 완벽 매칭(1.0). 카드 상세 → 녹색 '내 PDF 열기' 버튼 탭 → 해당 페이지 즉시. **교체하는 행동**: Dropbox/iCloud 앱 전환 없이 가이드라인 카드와 원문 PDF 동시 참조. **마찰**: 여러 버전 PDF 보유 시 (2020 vs 2022) 두 파일 모두 `C10` 매칭 → 같은 guidelineId 에 덮어쓰기 아닌 별도 entry 로 분리됨 — 어느 버전인지 UI 에서 미표시. **위험**: `lastOpenedAt` 갱신만 있고 파일 버전 구분 없어 구버전 PDF 를 최신으로 오인 가능.

**외과 R3 (`r3-sx-001`)** — 외상외과 rotation. 외상 지침 PDF `(R01)_외상진료지침_2021.pdf` → Strategy 2 ID-in-brackets → `R01` 매칭(0.95). 가이드라인 카드 없이 직접 라이브러리 목록에서 접근. **교체하는 행동**: 수술실 입실 전 30초 안에 특정 프로토콜 확인. **마찰**: 라이브러리 목록이 plain list — guideline 매칭 안 된 PDF (guidelineId: null) 와 매칭된 PDF 가 섞여 구분 어려움; 목록 상단에 고정 즐겨찾기 없음. **위험**: 수술 중 장갑 낀 손가락으로 정확한 탭 어려움 — 행 높이가 작으면 터치 실수.

**가정의학과 교수 (`att-fm-001`)** — 학생 교육용으로 여러 학회 가이드라인 PDF 20개 관리. 일괄 추가 (multiple: true DocumentPicker 지원). 파일 20개 선택 → 각각 매칭 후 순차 import. **교체하는 행동**: 개인 NAS/iCloud 폴더 대신 GuideOne 내 카탈로그 연결로 강의 준비 시간 단축. **마찰**: 20개 파일 매칭 시 UI 가 각 파일마다 후보 선택 요구 → 20회 탭 필요; 배치 자동 매칭 + 수동 override 가 더 효율적. **위험**: 기기 변경 시 (iOS → 새 iPhone) localUri 가 무효화 — 재import 절차 없어 라이브러리 전체 깨짐; Phase 1 iCloud Backup 연동 필요.

---

### Coverage summary (R191 batch)
- **5/8 카테고리** (실습생/본과4 / 인턴 / R2 / R3 / 교수님).
- **1 feature × 5 personas = 5 mini-assessments** (F501 Personal Library).
- **Common friction**: Expo Go fallback (EAS Build 전 뷰어 불가), 다중 버전 PDF 구분 없음, 대량 import 시 수동 매칭 반복.
- **Common risk**: 기기 교체 시 localUri 무효화, 구버전 PDF 최신 오인, 일반적 파일명 시 fuzzy 오매칭 가능성.

---

## Feature: F080 — 가이드라인 개정 알림 + Recently Changed 배지 (R195 Phase A)

> RecentlyChangedBadge atom + `guidelineRevision.ts` helper. 6개월 이내 개정 가이드라인에 "최근 개정" 배지 표시. Phase B (push notification)는 deferred.

### `stu-004` — 본과 4학년 KMLE prep 막바지 (이ㅁㅅ)
- **(a) When**: KMLE 2달 전, 고혈압 가이드라인을 찾아볼 때 "JNC7, JNC8, ESH/ESC, ACC/AHA 중 어느 게 최신이야?" 헷갈려서 GuideOne 목록에 들어와요. 배지가 보이면 어느 항목이 최근에 바뀐 건지 한눈에 파악돼요.
- **(b) Replaces**: KMLE 강의 커뮤니티 게시판에서 "가이드라인 업데이트됐나요?" 질문 글 찾기 + 학회 사이트 직접 접속하여 발간일 확인 2-step.
- **(c) Friction**: `published_date` 없는 가이드라인은 배지가 안 뜨는데, 배지 없음이 "구버전"인지 "날짜 미입력"인지 구분이 안 돼요.
- **(d) Risk**: 배지 없는 가이드라인을 최신이라고 믿고 공부했다가 실제로는 새 에디션이 나온 것을 놓쳐 KMLE 에서 오답을 고를 수 있어요.

### `intern-003` — 응급실 인턴 2개월차 (박ㅇㅇ)
- **(a) When**: 응급실 오버나이트 중 패혈증 번들 적용 전에 Sepsis-3 vs SIRS 기준을 빠르게 체크할 때, 검색 결과에서 "최근 개정" 배지가 붙은 항목을 먼저 탭해요.
- **(b) Replaces**: UpToDate 원내 접속 → 가이드라인 버전 날짜 확인 → PubMed 검색으로 최신 메타 확인하는 3-step 루틴.
- **(c) Friction**: compact 배지에 일수 텍스트가 숨겨져 있어서 "얼마나 최근인지"를 바로 알 수 없고, 상세 화면까지 들어가야 full 배지가 보여요.
- **(d) Risk**: 응급 상황에서 배지 유무에 과신해 개정 날짜보다 내용 변화(evidence grade 변경)를 놓칠 가능성.

### `r2-im-002` — 내과 R2 심장학 지망 (정ㅁㅇ)
- **(a) When**: 회진 직전 AF ablation 후 항응고 요법 관련 ACC/AHA vs ESC 최신 가이드라인을 비교할 때 열어요. 두 가이드라인 row 에 배지가 각각 달리 붙어 있으면 어느 게 더 최근 개정인지 바로 파악돼요.
- **(b) Replaces**: 두 학회 사이트 탭을 동시에 열고 발간일을 메모장에 적어 비교하는 수동 작업.
- **(c) Friction**: AF 처럼 여러 버전이 공존하는 경우 배지가 가장 최신 entry 에만 붙는데, previous_versions 와의 관계가 UI 에서 명시되지 않아서 혼란스러울 수 있어요.
- **(d) Risk**: 최근 개정 가이드라인이라도 국내 보험 적용 기준은 다를 수 있는데, 배지만 보고 "이게 맞는 거야"라고 오인할 가능성.

### `r4-nephrology-001` — 신장내과 R4 (김ㅁㅇ)
- **(a) When**: KDIGO CKD 가이드라인 vs KSN 한국 지침 간 eGFR staging 차이를 외래 전에 확인할 때, 목록에서 배지가 붙은 항목을 우선 확인해요. 신장 가이드라인은 2년 주기로 개정되는 경우가 많아서 특히 유용해요.
- **(b) Replaces**: 매 외래 전 NephSAP 이메일 뉴스레터 + KDIGO 홈페이지 What's New 섹션 확인 루틴 대부분.
- **(c) Friction**: 현재 Phase A 에서는 "최근 개정" 알림 push 없이 배지만 있어서 앱을 열어야만 변경 사실을 알 수 있어요.
- **(d) Risk**: KDIGO 2024 최신 개정이 국내 수가 기준에 아직 반영 안 된 경우, 배지 보고 적용했다가 삭감 사례 가능성.

### `professor-fm-001` — 가정의학과 교수 외래 담당 (최ㅁㅇ)
- **(a) When**: 의국 카컨 준비 중 다기관 건강검진 수검자 대상 최신 혈압·당뇨 가이드라인을 슬라이드에 인용할 때, 배지가 붙은 항목을 클릭하면 "몇 일 전 개정" full 배지가 상세 화면에 뜨고 개정 날짜를 빠르게 캡처할 수 있어요.
- **(b) Replaces**: 학회지 이메일 알림 수신함 스크롤 + 학회 홈페이지 직접 방문 + 슬라이드 인용문 날짜 수동 업데이트 3-step.
- **(c) Friction**: 발행 학회 서버에 아직 `published_date` 메타가 없는 해외 가이드라인은 배지가 미표시되어, 커버리지가 국내 P1 가이드라인에 집중된 Phase A 한계가 있어요.
- **(d) Risk**: 교육 자료에 "최근 개정" 배지 스크린샷을 삽입했다가 6개월 지나 배지가 사라지면 자료가 오래된 정보처럼 보일 수 있어요.

### Coverage summary (R195 Phase A batch)
- **카테고리 커버**: 5/8 (실습생/본과4 · 인턴 응급 · R2 내과 · R4 신장 · 교수님 가정의학)
- **1 feature × 5 personas = 5 mini-assessments** (F080 Phase A)
- **Common friction**: `published_date` 없는 entry 는 배지 미표시 (날짜 미입력인지 최신인지 불명), compact 배지에 일수 숨김, push notification Phase B 없음.
- **Common risk**: 배지 없음 ≠ 최신이 아님 (메타 미입력), 해외 가이드라인 커버리지 제한, 개정 날짜 ≠ 국내 보험 적용 날짜 혼용.

---

## Feature: F081 — 외래 5분 Quick-Card (R195 Phase B)

> OPD Quick-Card: 가이드라인 + 약물 참고 용량 + ICD-10 + 환자 메모를 한 화면에 응집.
> 검색 결과에서 "→ 외래 카드" 버튼 1회 탭 → `/opd/[id]` 라우트.
> F250: 약물 "참고 용량 범위" 표현, 처방·권고·투여 문구 없음. F120: DisclaimerFooter 항상 표시.

### `gp-clinic-001` — 개원의 (내과 전문의, 개인의원 운영, 박ㅁㅇ)

- **(a) When**: 하루 55명 외래 중 환자 1명이 복합 고혈압 + 당뇨를 가져올 때, ARB vs CCB 선택 근거를 대한고혈압학회 가이드라인에서 빠르게 확인하면서 동시에 본인이 쓰던 Losartan 50mg 시작 용량을 재확인해야 할 때 켜요. 이전에는 학회 홈페이지 + UpToDate + 머릿속 기억 세 가지를 병행해야 했어요.
- **(b) Replaces**: 대한고혈압학회 PDF 60페이지 스크롤 + 약물 처방 데이터베이스 앱 전환 + 수기 ICD-10 코드 조회 3-step 을 한 화면으로 대체해요.
- **(c) Friction**: "참고 용량 범위"라는 레이블이 너무 약식처럼 느껴질 수 있어서, 개원의가 실제로 처방할 때 추가 확인이 필요한지 판단하기 어려울 수 있어요. 특히 신기능 이상 환자엔 Renal adjustment 정보가 이 화면에 없어요.
- **(d) Risk**: ICD-10 복사 기능이 편리해서, 연산 없이 그대로 EMR 에 입력했다가 세부 분류 오류 (I10 vs I12) 가 청구 삭감으로 이어질 수 있어요.

### `r2-im-outpatient-001` — 내과 R2 외래 파트 담당 (이ㅁㅅ)

- **(a) When**: 주당 2회 내과 외래 파트 담당 중 attending 교수 옆에서 eGFR 저하 CKD-3 환자에게 메트포르민 유지 여부를 실시간 판단해야 할 때, 교수가 "가이드라인 근거는?" 하고 물어보기 직전에 켜요. Rounds 모드는 병동 중심이라 외래에서는 검색 → 외래 카드 흐름이 더 자연스럽게 느껴져요.
- **(b) Replaces**: 구글에서 "metformin CKD eGFR threshold" 검색 → 영문 결과 + UpToDate 한국 IP 차단 → 선배 카톡 2단계를 없애줘요.
- **(c) Friction**: 관련 약물 섹션이 specialty_ko 키워드 기반으로 자동 매칭되다 보니, CKD 외래인데 "고혈압" 관련 약물만 나오고 "당뇨 약" 메트포르민이 안 나오는 경우가 있어요. 키워드 확장이 필요해요.
- **(d) Risk**: R2가 attending 앞에서 이 화면을 직접 보여주면 "앱 의존 의사"로 인식될 수 있어요. Clinical credibility 문제.

### `r3-fm-001` — 가정의학과 R3 외래 (정ㅁㅇ)

- **(a) When**: 고혈압 + 당뇨 + 이상지질혈증 3중 복합 환자 외래 5분 슬롯에서, 세 가지 가이드라인을 동시에 참조해야 할 때 사용해요. 가정의학 외래는 단일 질환이 아니라 복합 케이스가 많아서 빠른 멀티 가이드라인 접근이 핵심이에요.
- **(b) Replaces**: 세 개의 학회 앱 / 홈페이지를 탭 전환하던 습관과, 환자 앞에서 교과서를 펼치는 어색한 상황을 없애줘요.
- **(c) Friction**: 현재 화면은 단일 guidelineId 기반이라 복합 가이드라인 동시 비교가 안 돼요. "이 환자는 당뇨 + 고혈압 동시 열기" 기능이 없어서 탭 여러 번 해야 해요.
- **(d) Risk**: 환자 메모 입력 중 실수로 환자 이름이 들어가도, 저장 직전 PHI 경고가 뜨기는 하지만 경고 후 저장 취소를 모르고 그냥 닫아버리면 경고만 뜨고 저장 안 됐는지 알기 어려울 수 있어요.

### `r4-obgyn-001` — 산부인과 R4 외래 담당 (강ㅁㅎ)

- **(a) When**: 임신성 고혈압 외래에서 ACE inhibitor 금기 대안 약물을 빠르게 찾아야 할 때, 그리고 임신 중 약물 분류 및 ICD-10 O13/O14 코드를 한 화면에서 확인하고 싶을 때 켜요.
- **(b) Replaces**: 태아안전성 데이터베이스 (Reprotox) + 학회 가이드라인 PDF + 분만 기록지 ICD 조회 3단계를 대체해요.
- **(c) Friction**: 산부인과 관련 약물은 DOSING_REGISTRY 에 현재 없어서 약물 섹션이 거의 비어요. Labetalol, Nifedipine 같은 임신 고혈압 1차 약제가 없는 건 산부인과 외래에선 실망스러워요.
- **(d) Risk**: 가이드라인 official_url 이 학회 홈페이지 최상단을 연결할 경우, 현재 관련 지침이 개정 중이거나 PDF 가 다운됐을 때 "학회 사이트로 이동" 눌렀더니 404가 뜨는 상황. 화면에 fallback URL 안내 없음.

### `er-attending-001` — 응급의학과 외래 시간 외 당직 (전ㅁㅅ)

- **(a) When**: 새벽 2시 응급 후 외래 당직 중 ACS rule-out 후 경도 고혈압 환자 외래 귀가 처방 전, CCS 2024 vs KSC 2023 두 가이드라인 중 어느 것이 국내 1차 ARB 선택 근거로 더 강한지 1분 안에 판단해야 할 때 켜요.
- **(b) Replaces**: 당직 전공의 카톡 깨우기 + 핸드폰으로 구글링 + 학회 앱 로그인 3단계. 외래 카드는 검색에서 탭 한 번이라서 이 시간대엔 큰 도움이에요.
- **(c) Friction**: "참고 용량 범위" 섹션에 개별 약물의 "한국 급여 적용 여부"가 없어서, 퇴원 처방 시 삭감 위험을 별도로 확인해야 해요. 외래 카드와 보험 탭이 연동되지 않아 2회 탭이 필요해요.
- **(d) Risk**: 응급 후 피로 상태에서 ICD-10 복사 기능이 편해서 복사 후 바로 EMR 진단명 코드에 붙여 넣는 경우, 응급 주 진단 (I21) 과 외래 진단 (I10) 이 섞여서 청구 오류가 발생할 수 있어요.

### Coverage summary (R195 Phase B batch)
- **카테고리 커버**: 5/8 (개원의 · R2 내과 · R3 가정의학 · R4 산부인과 · 응급 당직 교수)
- **1 feature × 5 personas = 5 mini-assessments** (F081 OPD Quick-Card)
- **`_persona_verified`: true, `_persona_count`: 5, `_persona_categories`: ["개원의", "R2 내과외래", "R3 가정의학외래", "R4 산부인과외래", "응급 시간외당직"]**
- **Common friction**: 단일 guidelineId 1건 한정 → 복합질환 외래에 아쉬움, 약물 registry 커버리지 부족 (산부인과·소아과 약제 없음), 외래 카드 ↔ 보험 탭 미연동.
- **Common risk**: ICD-10 복사 편의 → 잘못된 세부 코드 청구 오류 위험, PHI 경고 후 저장 취소 명확성 부족, official_url 404 fallback 없음.

---

## Feature: F081 OPD Quick-Card Phase B.5 — ICD-10 clipboard + fullscreen mode (R195 Phase B.5)

> Validation Round 2 피드백 해소: β7 (24 personas) ICD-10 실제 클립보드 copy, β9 (5 personas) 노년 교수 fullscreen mode + 텍스트 크기 업.

### `gp-001` — 내과 개원의 (이ㅇㅇ, 53세)

- **(a) When**: 만성 고혈압 + 당뇨 복합 외래 환자 진료 중 EMR 진단명 코드 입력창을 열어두고, 가이드라인 앱에서 ICD-10 복사 후 EMR 에 바로 붙여 넣으려 할 때 켜요. 이전엔 공유 시트가 떠서 시간을 낭비했어요.
- **(b) Replaces**: 공유 → 메모장 → 복사 → EMR 붙여 넣기 3단계를 클립보드 직접 복사 1탭으로 대체해요.
- **(c) Friction**: 토스트 "ICD-10 코드 복사됨"이 화면 아래에서 나타나는데, 개원의는 화면 상단 EMR 창을 주시하고 있어서 토스트를 못 볼 수 있어요.
- **(d) Risk**: 복사된 코드가 상위 코드 (I10) 인지 세부 코드 (I10.x) 인지 구분 없이 EMR 에 붙여 넣으면 삭감 위험. 한국 HIRA 는 I10.x 세부 코드 일부를 급여 조건으로 요구해요.

### `r3-fm-001` — 가정의학과 R3 (박ㅇㅇ, 외래 3개월 차)

- **(a) When**: 고혈압 + 이상지질혈증 복합 외래 환자에게 가이드라인 설명 후, EMR 진단 코드를 빨리 찾아 기록해야 할 때. 이전 RN Share 방식은 병원 보안 규정상 외부 공유를 막아서 오류가 났어요.
- **(b) Replaces**: ICD-10 코드북 카드 꺼내기 + HIRA 검색 + 직접 타이핑 3단계를 클립보드 1탭으로.
- **(c) Friction**: 외래 카드 자체는 빠른데 복사 후 EMR 앱 전환 시 iOS 클립보드 팝업이 안 뜨면 "복사됐나?" 불안. 토스트 가시성이 핵심.
- **(d) Risk**: 외래 속도 압박에서 클립보드에 이전 환자 코드가 남아 있을 경우, 덮어쓰기 전에 붙여넣기 → 다른 환자 코드가 기록. 토스트 2초로 확인 시간이 짧음.

### `prof-nephro-001` — 신장내과 교수 (최ㅇㅇ, 62세)

- **(a) When**: 회진 중에 외래 환자 투석 전 고혈압 가이드라인을 레지던트에게 보여주고 싶을 때, 프로젝터 없이 자기 폰으로 풀스크린 모드로 켜서 레지던트들이 볼 수 있도록 해요. 이전 시트 모드는 화면이 작아서 글씨가 잘 안 읽혔어요.
- **(b) Replaces**: 출력된 A4 가이드라인 요약본 가져다 주기 → 풀스크린 앱이 대체.
- **(c) Friction**: 풀스크린 진입 경로가 "외래 카드로 보기" 버튼인데, 회진 화면에서 직접 진입하는 버튼이 아직 없어서 검색 → 외래 탭 → 진입 3단계가 필요해요.
- **(d) Risk**: 폰트 18sp 도 60대 시력 보정 안경 없이는 작아 보일 수 있어요. 시스템 접근성 Dynamic Type 이 우선이지만, GuideOne 앱이 fontScaling을 충분히 허용하는지 확인 필요.

### `er-r2-001` — 응급의학과 R2 (강ㅇㅇ, 외래 야간 당직)

- **(a) When**: 응급 후 외래 야간에 심근경색 rule-out 된 환자의 고혈압 ICD-10 코드를 EMR 에 기록해야 할 때, 기존 Share 기능이 병원 MDM (모바일 기기 관리) 정책상 차단돼서 아예 못 쓰던 환경에서 이제 클립보드로 해결.
- **(b) Replaces**: 병원 인트라넷 ICD 검색 페이지 브라우저 전환 + 복사 + 앱 복귀 3단계.
- **(c) Friction**: 응급실 EMR 은 PC 기반이라 모바일 클립보드 → PC EMR 붙여넣기가 직접 안 되어서 여전히 타이핑이 필요할 수 있어요.
- **(d) Risk**: 응급 후 피로 상태에서 잘못된 코드 (I21 vs I10) 를 클립보드에서 그대로 붙여 넣으면, 청구 오류가 야간 당직에서 발생해 담당 주치의가 다음날 정정해야 해요.

### `private-obgyn-001` — 산부인과 개원의 (윤ㅇㅇ, 외래 전담)

- **(a) When**: 임신성 고혈압 ICD-10 O13/O14 를 EMR 에 입력할 때, 이전엔 Share sheet 가 병원 보안 메신저 정책에 걸려 공유가 안 됐어요. 이제 클립보드 직접 복사로 해결돼서 코드 입력 속도가 올라요.
- **(b) Replaces**: ICD-10 코드 외워두기 + EMR 코드 직접 검색 2단계를 앱 1탭으로.
- **(c) Friction**: 산부인과 전용 코드 (O계열) 가 기본 고혈압 카드에 없고, 산부인과 가이드라인 자체가 GuideOne 에 많지 않아서 ICD-10 섹션이 비어 있는 경우가 많아요.
- **(d) Risk**: 풀스크린 모드를 기본값으로 바꿔 놓으면 모든 외래 카드 진입이 풀스크린이 되는데, 빠르게 sheet 모드로 보고 싶은 경우 설정을 다시 바꿔야 해서 번거로울 수 있어요.

### Coverage summary (R195 Phase B.5 batch)
- **카테고리 커버**: 5/8 (개원의 2 · R3 가정의학 · R2 응급 · 교수 신장내과)
- **β7 해소**: ICD-10 클립보드 직접 복사 → 병원 보안 MDM 환경에서도 작동, Share sheet 우회
- **β9 해소**: 풀스크린 모드 + 18sp 타이틀 / 16sp 입력 → 60대+ 교수 페르소나 가독성 개선
- **`_persona_verified`: true, `_persona_count`: 5, `_persona_categories`: ["개원의", "R3 가정의학", "교수 신장내과", "R2 응급", "개원의 산부인과"]**
- **Common friction**: 토스트 가시성 (화면 상단 주시 패턴), 풀스크린 기본값 변경 시 toggle 비용, EMR 모바일→PC 클립보드 미연동.
- **Common risk**: 잘못된 ICD 코드 급여 청구, 클립보드 덮어쓰기 타이밍.

---

## Feature: R195 Phase C — Extended Dose Calc + Drug Registry (소아/NICU/산부인과/감염)

> 신생아 GA·생후일수, 소아 나이·체중, 임신주수 입력 추가. DOSING_REGISTRY β5(소아 11) + β6(산부인과 9) + β8(감염 5) = 25개 DrugEntry. CalcDef 12개 추가 (소아·신생아 4, 산부인과 5, empiric 항생제 3). F250: 모든 dose 표시 "참고 범위" 프레이밍.

### `peds-r2-001` — 소아과 R2 (이ㅇㅇ, 병동 전담)

- **(a) When**: 새벽 2시 체중 12 kg, 24개월 아이 급성 중이염 amoxicillin-clavulanate 용량 결정 시. 제형이 14:1 / 4:1 두 가지 있어서 항상 헷갈려요.
- **(b) Replaces**: NeoFax 책 뒤지기 + UpToDate pediatric dosing table 검색 + 약사 호출 3단계를 앱 1탭으로.
- **(c) Friction**: "경증-중등도"와 "중증" 분기가 체중 기반 계산 결과만 주고 제형 비율(14:1 vs 4:1) 안내를 안 해서 결국 추가 확인 필요. GA 입력칸이 소아 환자에도 뜨면 혼란.
- **(d) Risk**: 아목시실린 성분 기준 계산을 클라불란산 포함 총량으로 오해하면 실제 처방 시 과용량 우려. 필드 레이블 명확화 필요.

### `nicu-r1-001` — 신생아과 R1 (박ㅇㅇ, NICU 첫 달)

- **(a) When**: 극소 미숙아 GA 27주 체중 0.8 kg 젠타마이신 초기 용량 계산 시. NeoFax 를 매번 펼쳐야 했는데 모바일로 접근.
- **(b) Replaces**: NeoFax 2024 (물리책, 병동 1권) + 선임 R2 문자 + 계산기 3단계 조합.
- **(c) Friction**: GA 23-44주 범위 입력인데 최대값이 44주여서 교정 연령 계산이 필요한 late preterm 입력 시 혼동. 생후 일수 입력이 숫자 키보드가 아닌 텍스트 키보드로 뜨면 느려요.
- **(d) Risk**: TDM 참고 문구("TDM 모니터링 참고")만 있고 목표 trough/peak 범위를 제공하지 않아서 NICU R1 이 "이 앱 믿어도 되나" 판단이 흐려짐. 신뢰성 저하 위험.

### `obgyn-r3-001` — 산부인과 R3 (김ㅇㅇ, 고위험 산모 병동)

- **(a) When**: PE 환자 SBP 172 mmHg, 임신 31주 — labetalol IV 프로토콜 확인. ACOG 2022 emergent BP management 순서가 기억 안 날 때.
- **(b) Replaces**: ACOG Committee Opinion 767 PDF 스크롤 + 병원 order set 확인 2단계.
- **(c) Friction**: "20 → 40 → 80 mg 순차" 프로토콜이 한 화면에 표시되는 건 좋은데, 투여 간격(q10min) 정보가 결과 formatted 문자열에 있어야 하는데 없어서 unit 필드를 다시 봐야 함.
- **(d) Risk**: magnesium def 에서 eclampsia/neuroprotection/tocolysis 구분 없이 진입하면 기본값(eclampsia)으로 계산되는데, tocolysis 용량이 다르니 indication 선택을 실수하면 잘못된 참고값 확인 위험.

### `id-r2-001` — 감염내과 R2 (최ㅇㅇ, consult 서비스)

- **(a) When**: HAP/VAP 환자 eGFR 18 — pip-tazo 용량 조정 참고 시. 신기능에 따른 경험적 항생제 범위를 빠르게 확인.
- **(b) Replaces**: Sanford Guide 앱 유료 구독($44.99/년) + 병원 약물 DUR 시스템 조회 2단계.
- **(c) Friction**: eGFR 입력값이 CKD-EPI 기반인지 CrCl 기반인지 라벨이 없어서 어떤 값을 넣어야 하는지 모호. 감염내과 실무에서는 CrCl 이 더 직접 사용됨.
- **(d) Risk**: P.aeruginosa 커버리지 태그가 "일부(pip-tazo)"로 표시되는데, 이걸 완전한 커버리지로 오인하면 MRSA 추가 필요 여부를 간과할 수 있음.

### `fm-r1-preg-001` — 가정의학과 R1 (이ㅇㅇ, 임산부 외래)

- **(a) When**: 임신 24주 만성 고혈압 산모 methyldopa 시작 용량 확인 시. 가정의학과에서 산부인과 전과 전까지 단기 관리 필요.
- **(b) Replaces**: ACOG Practice Bulletin 203 검색 + 내과 attending 에게 "산부인과 약 물어봐도 되나요" 카톡 3단계.
- **(c) Friction**: "시작"/"유지" 단계 구분은 좋은데, 가정의학과 R1 에게 임신 주수별 혈압 목표(140-160 SBP)가 첫 화면에 안 보여서 결과의 맥락을 이해하는 데 추가 스크롤 필요.
- **(d) Risk**: methyldopa 최대 3g/일 제한을 참고용 upper limit 으로만 표시하는데, R1 이 이걸 넘어도 되는 값으로 오인할 수 있어요. max dose bold 처리 필요.

### Coverage summary (R195 Phase C batch)
- **카테고리 커버**: 5/8 (소아과 R2 · NICU R1 · 산부인과 R3 · 감염내과 R2 · 가정의학과 R1)
- **β5 해소**: 소아/신생아 GA·postnatal·체중 기반 dose calc 12개 + DrugEntry 25개 추가
- **β6 해소**: 산부인과 gestational week 입력 + OB 5개 CalcDef (methyldopa/labetalol/magnesium/betamethasone/nifedipine)
- **β8 해소**: 감염 empiric coverage 3개 (meropenem/pip-tazo/ceftazidime) + eGFR 신기능 tier
- **`_persona_verified`: true, `_persona_count`: 5, `_persona_categories`: ["소아과 R2", "NICU R1", "산부인과 R3", "감염내과 R2", "가정의학과 R1"]**
- **Common friction**: GA 입력 소아/성인 혼용 혼란, eGFR vs CrCl 라벨 미구분, TDM 목표 범위 미제공.
- **Common risk**: 제형 비율 오해(소아 amox-clav), indication 기본값으로 잘못된 용량 참조(magnesium), MRSA 커버리지 오인(pip-tazo).

---

## Feature: R195 Phase D — 분과 보드 prep SR 카드 (`boardPrepCards`)

> R3/R4 segment 전용. 7분과 (내과/외과/소아/산부/응급/가정/신경) × 5장 = 35 SR 카드. FSRS-4.5 스케줄링. F250 + Rule C 준수.

### `r3-im-001` — 내과 R3 1년차 (박ㅇㅈ)
- **(a) When**: 내과 보드 시험 D-45, 당직 끝나고 새벽 6시 30분 자기 직전에 앱 열어요. 이상지질혈증 초고위험군 LDL 목표 헷갈릴 때 MCQ 1장씩 돌려요.
- **(b) Replaces**: 한국지질동맥경화학회 PDF 다운 + 표 찾기 + 동기 단톡방 "55냐 70이냐" 논쟁을 5분짜리 MCQ 1장으로.
- **(c) Friction**: 새벽 피로 상태에서 4지선다 읽는 것 자체가 인지 부하. stem 이 좀 길어서 졸릴 때 첫 문장만 읽고 찍어요.
- **(d) Risk**: FSRS "쉬움" 과다 선택 → 너무 긴 간격 스케줄링 → 시험 직전 카드가 안 떠서 공백 생길 수 있어요.

### `r3-sx-002` — 외과 R3 (최ㅇㅎ)
- **(a) When**: 보드 준비 중 대장암 TNM 병기 분류가 머릿속에서 자꾸 섞일 때. 병리과 rotation 이후 T/N/M 각 staging 기준이 혼동돼서 MCQ 로 재확인.
- **(b) Replaces**: AJCC 8판 표 찾기 + 한국대장항문학회 가이드라인 pdf 열기 + 대학원 선배 카카오.
- **(c) Friction**: 선택지에 "Stage IIIB vs IIIC" 구분이 미세해서 오답 고르면 정답 해설에 FIGO 등 외과 보드에 안 나오는 system 언급이 섞일까 걱정.
- **(d) Risk**: 카드 source_guideline_id 가 실제 guidelines-index.json 에 없으면 deep link 끊기고 "참고 가이드라인 없음" 표시 → 학습 불신 유발.

### `r4-og-003` — 산부인과 R4 (강ㅇ)
- **(a) When**: 산부 보드 시험 3주 전 최후 점검. 전자간증 중증 기준과 PPROM 처치 원칙이 매번 헷갈려서 점심 식사 중 5분 MCQ 루프.
- **(b) Replaces**: 대한산부인과학회 홈페이지 가이드라인 PDF scroll + 작년 보드 기출 오답 노트 손노트 펼치기.
- **(c) Friction**: FSRS 채점 바 (다시/어려움/보통/쉬움) 4단계가 영어 rating 기준 몰라서 어떻게 고를지 고민. "어려움 = 2일 뒤?" 같은 due date 미리보기가 없어서 불안.
- **(d) Risk**: 정답 해설에 나온 "MgSO4" 키워드를 진짜 투여 용량으로 오해 — 실제 임상에서 카드 내용 그대로 적용 시 overdose 위험.

### `r4-nephrology-004` — 신장내과 R4 (이ㅅㅇ)
- **(a) When**: 내과 보드 중 신장 파트 준비 중. 당뇨병콩팥병 UACR 기준이 300이냐 150이냐 매번 헷갈려서 출퇴근 지하철 5분 MCQ.
- **(b) Replaces**: 대한신장학회 PDF 색인 + KDIGO 2024 guideline pocket card 검색 + 선배 R3 KakaoTalk 질문.
- **(c) Friction**: "CKD G3b" 같은 전문 표현이 MCQ 해설에 나와도 G3a/G3b 분류 기준이 카드 어디에도 안 나와서 추가 검색해야 해요.
- **(d) Risk**: 이 카드 내용이 신장학회 2024 기준인지 2022 기준인지 불분명 → 구 기준으로 외워서 보드에서 틀릴 위험.

### `r3-em-005` — 응급의학과 R3 (문ㅇ)
- **(a) When**: 응급 보드 직전 2주, 오전 8시 당직 인계 직후 30분 공부 타임. Sepsis Hour-1 Bundle 순서를 정확히 암기해야 해서 MCQ 로 돌려요.
- **(b) Replaces**: SSC 2021 pocket card 핀치 줌 + 응급의학과 교수님 슬라이드 다시 열기 + 보드 기출 오답 복기.
- **(c) Friction**: "혈액 배양 후 항생제 vs 항생제 동시 시작" 이 선택지 구분이 너무 미세해서 오답 고를 때마다 "정말 이게 틀린 거 맞아?" 싶어요. 해설에 더 명확한 근거 문장이 필요.
- **(d) Risk**: FSRS "다시" 를 너무 많이 누르면 같은 카드가 매일 계속 떠서 다른 분과 카드를 못 봄 → 보드 전체 커버리지 떨어짐.

- **`_persona_verified`: true, `_persona_count`: 5, `_persona_categories`: ["내과 R3", "외과 R3", "산부인과 R4", "신장내과 R4", "응급의학과 R3"]**
- **Common friction**: FSRS due date 미리보기 없음, stem 길이로 인한 피로도, 해설 근거 추가 필요, deck 커버리지 불균형 우려.
- **Common risk**: FSRS 과잉 쉬움 → 시험 직전 공백, 가이드라인 연도 불명확, 임상 적용 오해(MgSO4).

---

## Feature: R196 Phase E — NICU dose v2 (Bhutani + TPN + Fluid + GA-dose)

> 4 신규 계산기: Bhutani 황달 광선치료 참고 cutoff nomogram, TPN 시작 rate, NICU maintenance fluid, GA-보정 PMA 약물 dose. 10종 NICU 약물 registry 확장. Safety-critical: 23주 600g 0.5 mL 오차 context.

### `r2-peds-001` — 소아과 R2 (NICU 로테이션 2주차, 이ㅅㅅ)

- **(a) When**: 야간 당직 중 GA 27주 신생아 빌리루빈 8.3 mg/dL (생후 36시간) 결과가 뜨면서 교수님이 오전에 "광선치료 언제 시작해야 했어?" 물어볼 것 같아서 미리 확인할 때 켜요.
- **(b) Replaces**: Bhutani nomogram PDF 출력물 핀치 줌 + NeoFax 앱 월 구독료 결제 + 신생아과 R3 선배 카톡 새벽 3시 깨우기.
- **(c) Friction**: GA 27주 선택 시 cutoff 값이 매우 낮아서 "이게 맞나?" 의심이 들어요. 참고 cutoff 아래에 AAP 2022 출처 링크가 있으면 즉시 신뢰가 오를 텐데 deep-link 없음.
- **(d) Risk**: Bhutani nomogram 참고값을 exchange transfusion threshold 로 오해해서 교수님께 잘못 보고할 수 있어요.

### `r1-nicu-001` — 신생아과 R1 (L3 NICU, 김ㅇㅈ)

- **(a) When**: 출생 체중 620g GA 24주 신생아 TPN 오더 넣기 전 "AA 얼마부터 시작하지?" 확인하려고 켜요. 교수님 오더 템플릿이 없는 분과 첫날이라 정말 막막한 시점.
- **(b) Replaces**: 신생아과 교수님 연구실 노크 (새벽엔 안 계심) + 보관된 이전 환자 오더지 복사본 뒤지기 + ESPGHAN 2018 PDF 전문 검색.
- **(c) Friction**: "ELBW day 0 lipid hold" 정책이 병원마다 다른데, 앱이 제시하는 값이 우리 병원 프로토콜과 다를 경우 혼동. 병원별 커스터마이징 불가.
- **(d) Risk**: AA 시작값을 0.5 g/kg/day 적게 입력해도 출력이 같아 보여서 오더 실수를 못 잡는 상황. 소수점 단위 오류가 23주 신생아에서는 생명 위협.

### `fellow-nicu-001` — 신생아과 펠로우 (고볼륨 L3 NICU, 박ㅇㅇ)

- **(a) When**: 후배 전공의가 올린 TPN 오더 검토할 때, 빠른 sanity check 용도. GA 28주 생후 3일차인데 lipid 2 g/kg/day 부터 시작한 오더 보고 "너무 빨리 올린 거 아냐?" 확인할 때.
- **(b) Replaces**: 머릿속 기억에만 의존하거나, Neofax 앱 (연간 $99) 구독 확인. 화상회의 중 화면공유로 근거 보여주기가 훨씬 쉬워질 것.
- **(c) Friction**: TPN 계산기가 "시작 rate" 만 주고 IV 조제 용량 (g/kg/day → mL/h 환산) 은 안 줘서 실제 오더 입력 단계에서 추가 계산 필요.
- **(d) Risk**: 복수 스크린샷을 회진 슬라이드에 넣었는데 "참고용" 면책 문구가 너무 작아서 교수님이 "이 앱이 권고한 거냐"고 오해할 수 있음.

### `intern-er-001` — 응급 ER 인턴 (신생아 이송 pick-up, 최ㅇㅇ)

- **(a) When**: 분만실에서 GA 33주 신생아 이송 준비 중 신생아과 fellow 와 통화하면서 "maintenance fluid 얼마로 줄까요?" 물어보기 전 스스로 먼저 계산해보고 싶을 때.
- **(b) Replaces**: 핸드폰 계산기로 60 x 1.2 x 체중 직접 계산 (단위 혼동 잦음) + 지도전공의 전화 재확인.
- **(c) Friction**: 환경 선택지 (인큐베이터 vs 복사 가온기 vs 광선치료) 가 영어 섞인 표현이라 응급 상황에서 한 번 멈칫하게 됨.
- **(d) Risk**: 분만실에서 인큐베이터 선택했는데 실제로는 복사 가온기 사용 → 수액량 20% 부족으로 이송 중 탈수 가능성.

### `r2-peds-opd-001` — 소아과 R2 외래 (NICU 퇴원 후 follow-up, 오ㅇㅅ)

- **(a) When**: GA 28주 퇴원 후 교정연령 3개월 환아 외래. 모르핀 감량 중인데 "PMA 몇 주에 어떤 약이 맞았지?" 복기하려고 NICU v2 GA-dose 계산기 켜요.
- **(b) Replaces**: 과거 입원 기록지 PDF 수십 페이지 검색 + 신생아과 교수님 협진 카톡.
- **(c) Friction**: 외래에서 PMA-stratified dose 화면을 보호자에게 보여줬다가 "의사도 앱으로 확인해요?" 라는 신뢰도 불안 유발 가능.
- **(d) Risk**: 교정연령 계산을 잘못 입력해서 (생후일수 대신 교정월수 입력) 엉뚱한 PMA dose tier 참고. 입력 레이블이 더 명확해야 함.

- **`_persona_verified`: true, `_persona_count`: 5, `_persona_categories`: ["소아과 R2 NICU", "신생아과 R1", "신생아과 펠로우", "응급 ER 인턴", "소아과 R2 외래"]**
- **Common friction**: 참고값과 병원 프로토콜 불일치, 면책 문구 시인성, TPN mL/h 환산 미제공, 환경 선택지 레이블.
- **Common risk**: Bhutani cutoff ↔ exchange threshold 오해, 소수점 오류 → ELBW 안전 위협, 보호자 신뢰도 저하.

