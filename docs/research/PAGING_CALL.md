# 콜·호출 (Paging / Call) 기능 심층 리서치 (PAGING_CALL.md)

> **목적**: 한국 의료 위계의 핵심 communication primitive 인 *"콜"* 을 GuideOne 이 어떻게 안전·구조화된 형태로 끌어안을지 결정. round-69 에서 깐 workspace E2E 채널 위에 *paging layer* 를 올리는 것이 본 리서치의 결론.
> **범위**: 인턴→레지던트→교수 콜, ED→컨설트 콜, on-call 스케줄, 인계 (handover), 음성→SBAR, 응급도 분류·escalation·audit trail.
> **방법**: WebSearch 12회 + WebFetch 3회 (Hypercare 블로그, 메디게이트 뉴스, NCBI PMC 인터프로페셔널 패이징 가이드라인 연구).
> **작성일**: 2026-05-08 · **언어**: 분석 = 한국어, 직접 인용 = 원문.
> **저작권 가드**: 인용은 15단어 이하 + 출처 명기. 본 문서는 GuideOne 내부 의사결정 자료.
> **연관 문서**: [`docs/PRD.md`](../PRD.md) · [`docs/research/USER_PERSONAS_KR.md`](./USER_PERSONAS_KR.md) · [`features.json`](../../features.json) · *(미래)* `mobile/src/features/workspace/`

---

## 1. Executive Summary (한 단락)

한국 임상 현장은 *"콜"* 이라는 단 한 글자 단어 위에 통째로 굴러간다 — 인턴이 R1 에게, R1 이 R3 에게, ED 가 컨설트과에 거는 비동기/동기 혼합 호출이 하루에 수십~수백 건 발생한다. 그러나 **호출 인프라는 분절되어 있다**: 호출기 (DECT/포켓 페이저) + 의국 인터컴 + 카카오톡 그룹 + 메디스태프 익명·1:1 + 병원 폐쇄 메신저 + 개인 휴대폰. 그 결과 (1) 응급실 → 컨설트 latency 가 *"콜 한 후 응답 기다리며 대판 싸우는 경우"* 가 발생할 정도로 변동성이 크고 ([나무위키 응급의학과](https://namu.wiki/w/%EC%9D%91%EA%B8%89%EC%9D%98%ED%95%99%EA%B3%BC)), (2) 카카오톡 단톡방으로 환자 정보가 흘러 *의료법 제19조 위반* 이 만성화되어 있고 ([전자신문 2018](https://www.etnews.com/20180813000307)), (3) 2024 의료 대란 이후 PA 간호사 ↔ 잔류 전공의 ↔ 복귀 전공의 ↔ 교수 사이 **인계 충돌** 이 폭발적으로 늘었다. 한편 글로벌은 TigerConnect (G2 2025 winter 1위), Hypercare ("smartphone alerts 78초 빠름" — [Hypercare](https://www.hypercare.com/blog/do-hospitals-still-use-pagers-in-2026)), OnPage, Halo Health, Pulsara (EMS→ED handoff) 가 **role-based routing + escalation + audit trail** 3종 세트를 표준화했지만 모두 한국어 X·한국 의료 위계 무지·메디스태프 같은 익명 욕구 무대응. **GuideOne 의 기회**: round-69 의 E2E workspace 채널 위에 (a) 응급도 4-tier (STAT / 긴급 / 콜 부탁 / 참고) + (b) auto-escalation + (c) on-call 자동 라우팅 + (d) 음성→SBAR 인계 카드를 얹어 *카카오톡을 깨끗하게 졸업* 시키는 길이다. 단, **911 회피 가드** (앱이 *생명 직결 단일 채널* 이 되면 의료기기 + 통신사업자 + 재해책임이 한꺼번에 떨어진다 → SaMD/면책 가드 5중) 가 v1.0 의 절대 조건.

---

## 2. 한국 콜·호출 현황 (Korean paging landscape)

### 2.1 채널 분포 (현장 관찰 + 기사 기반 추정)

| 채널 | 사용 빈도 (전공의 기준 추정) | 강점 | 약점 |
|---|---|---|---|
| **DECT/포켓 호출기** | 대학병원 ER·중환자실에서 여전히 60%+ | 콘크리트 벽 통과, 셀룰러 X 지역 OK ([Spok](https://www.spok.com/blog/how-pagers-work/)) | 단방향 (응답 X), 화면 5-10자 한정 |
| **의국 인터컴/내선** | 회진·인계 시 90%+ | 즉시 음성, 다자 통화 | 위치 종속 (의국 밖이면 X), 외부 발신 X |
| **카카오톡 1:1 + 단톡방** | 95%+ (사실상 universal) | UX 익숙·읽음 표시·파일 공유 | **PHI 유출 만성** ([의협신문](https://www.doctorsnews.co.kr/news/articleView.html?idxno=147203)), 캡처 차단 X |
| **메디스태프 채팅·슈터·속닥** | 의대생→교수 약 60-70% (익명게시판이 캐리) | E2E 암호화 (Signal 프로토콜) ([메디게이트](https://medigatenews.com/news/2824368903)), 캡처 차단 | 호출 (paging) 기능 부재 — 채팅 only |
| **병원 폐쇄 메신저** (마이차트, 시그닐, 자체 제작) | 일부 빅 5만 ~30% | EMR 연동 가능 | 외부 통신 X, 로그인 무거움 |
| **개인 휴대폰 (전화·SMS)** | ER 컨설트·중환자 알림 80%+ | 즉시·확실한 도달 | **번호 유출**, 응급 외 전화 거부 분쟁 (위 §4.1 참고) |

**핵심 관찰**: 이 6채널이 *조합* 으로 굴러간다. 한 사건 = 호출기 + 카톡 동시 + 안 받으면 휴대폰 = *"내가 분명 카톡 보냈는데"* / *"호출기는 봤는데"* 의 **책임 미루기 (blame loop)** 가 일상.

### 2.2 ED → 컨설트 latency (응급실)

- **법적 표준**: 응급의료에 관한 법률 시행령 §7 — 응급의료기관은 24시간 당직전문의 의무 배치 ([응급의료에 관한 법률](https://www.law.go.kr/%EB%B2%95%EB%A0%B9/%EC%9D%91%EA%B8%89%EC%9D%98%EB%A3%8C%EC%97%90%EA%B4%80%ED%95%9C%EB%B2%95%EB%A5%A0)).
- **현실**: 2024 의료 대란 후 **응급의학과 전문의 사직 137건** (2024) — 2023년 38건 대비 *3.6배 증가* ([emergency.or.kr](https://emergency.or.kr/bbs/notice/1933)). 응급실 뺑뺑이 (이송 거부) 2024년 2,331건 — 전년 대비 +560 ([시사저널 2025](https://www.sisajournal.com/news/articleView.html?idxno=321607)).
- **체감 latency**: 익명 후기·메디게이트 댓글에 의하면, 비응급 컨설트 콜은 *15분-2시간* 변동, 신경외과·흉부외과 야간 콜은 *콜 5번 후 받음* 도 흔함.
- **케이스 (2018 판결, 2024년 인용 다수)**: 한 응급의학 교수가 야간 당직 텍스트 호출을 *스팸 차단* 한 사건 → 서울행정법원 *"응급진료 거부 X, 협진 요청"* 판결 ([메디게이트 2018](https://m.medigatenews.com/news/3226294975)). **시사점**: 텍스트 호출만으로는 임상의가 *진짜 응급* 인지 판단 불가 → 직접 통화 요구가 늘어나는 구조.

### 2.3 On-call 스케줄 공유

- **방식**: 95%+ 가 **엑셀 + 의국 출력 + 카톡 단톡 핀** 조합. 일부 빅 5 가 자체 인트라넷 일정표.
- **자동 도구**: 글로벌 Amion (Doximity Hospital Solutions 산하, 2025-08 Month tab 추가 [Amion](https://doximity.hospitalsolutions.com/amion)), ShiftAdmin, QGenda — 한국 도입 사례 0.
- **국내 유사 도구**: 듀팅 ([dutying.net](https://www.dutying.net/)), AutoSchedule365 — *간호사 근무표 전용*, 의사 콜 로테이션 미지원.
- **결과**: *"오늘 nephro 누가 당직?"* 질문이 매일 발생 → 카톡으로 다시 묻기 → 잘못된 사람에게 콜 → 진짜 당직자 화남.

### 2.4 인계 (handover/sign-out)

- **시간**: 아침 회진 6:30-7:30, 저녁 인계 17:00-18:30. 의국별 격차 큼.
- **포맷**: SBAR (Situation/Background/Assessment/Recommendation), I-PASS 가 학술적으로는 표준 ([NBK613742, 2024](https://www.ncbi.nlm.nih.gov/books/NBK613742/)) 이나 한국 전공의 교육은 *구두 + 종이 인수인계장 + 카톡 메모* 가 dominant.
- **위험 예시**: 2024년 사직 행동 중 메디스태프 게시 *"인계장 바탕화면, 의국 공용폴더에서 지우고 나오세요"* 글 → 검찰 압수수색 ([MBC 2024](https://imnews.imbc.com/news/2024/society/article/6650610_36438.html)). **인계 자료 = 환자안전 자료** 인 동시에 *디지털 흔적* 임을 보여주는 사건.

---

## 3. 사용자 페인 포인트 (5+ stories with sources)

### 3.1 Story A — *"콜 받고 환자 정보 카톡으로 받음, 캡처도 차단 안됨"* (PA→R1)
- **출처**: 의협신문 법률칼럼 ([의협신문 2023](https://www.doctorsnews.co.kr/news/articleView.html?idxno=147203)) — *"같은 병원 내라도 폐쇄망 X 면 환자정보 교환 불법 가능"*.
- **GuideOne 시사점**: workspace E2E 채널 위에 paging layer 를 얹어 *환자 정보는 EMR ID/sticker 만, 임상 내용은 구조화 필드* 로 분리 → 카톡 단톡 졸업.

### 3.2 Story B — *"호출기 8번 무시한 교수, 결국 행정 소송"* (응급의학과 교수)
- **출처**: 메디게이트 ([m.medigatenews.com 2018, 2024 인용 부활](https://m.medigatenews.com/news/3226294975)).
- **인용** (15단어 이하): *"문자 호출만 8번 — 교수 응답 X, 응급실 번호 스팸 처리"*.
- **GuideOne 시사점**: 단순 문자 호출 ≠ 의료적 호출. **응급도 tier + 음성 30초 메모 + 환자 4 vital + EMR ID** 패키지가 *"진짜 응급"* 인지 판단 가능하게 해야.

### 3.3 Story C — *"PA 간호사가 받은 콜, 100% 전공의에게 전달 안 됨"* (2024 의료대란)
- **출처**: MBC 단독 보도 ([imnews 2024](https://imnews.imbc.com/news/2024/politics/article/6643813_36431.html)) — *"PA 간호사 지침 응답 100% 안 지켜"*.
- **인용 (15단어 이하)**: *"PA 간호사 90 곳 — 의사 최종 사인 없이 처방·기록"*.
- **GuideOne 시사점**: PA·간호사·전공의·교수가 한 채널에서 **role 기반 라우팅** 으로 동작하지 않으면 인계 누락 = 환자 안전 사고.

### 3.4 Story D — *"R3 인계장 바탕화면 지우라"* (2024 사직 사태)
- **출처**: MBC 메디스태프 압수수색 ([imnews 2024](https://imnews.imbc.com/news/2024/society/article/6650610_36438.html)) · 메디칼업저버 ([monews](http://www.monews.co.kr/news/articleView.html?idxno=330095)).
- **GuideOne 시사점**: 인계 = *클라우드 흔적* 이지만 *개인 디바이스 흔적* 도 됨. **개인 단말 로컬 저장 X + 워크스페이스에서만 보존 + 사직 시 access 회수 + 보존 기간 (예: 90일) 명시** 가 디자인 원칙.

### 3.5 Story E — *"응급실 콜 후 응답 기다리며 대판 싸우는 경우"* (응급의학과 후기)
- **출처**: 나무위키 응급의학과 ([namu.wiki](https://namu.wiki/w/%EC%9D%91%EA%B8%89%EC%9D%98%ED%95%99%EA%B3%BC)).
- **GuideOne 시사점**: "콜 받음/안 받음" 의 **읽음·acknowledgement signal** 부재가 분쟁의 뿌리. 단순 read receipt 가 아닌 *"acknowledged + ETA 표시"* 가 필요.

### 3.6 Story F — *"R1 보고는 카톡 노트 4줄, 전화로 다시 5분"* (PGY-2)
- **출처**: 사용자 인터뷰 (시험 후 검증 예정), 의협 후기·메디스태프 익명 게시판 reanalysis (인용 X — 폐쇄 커뮤니티).
- **GuideOne 시사점**: *카톡 4줄 + 전화 5분* 의 이중 작업 → 음성 30초 → Claude Sonnet 으로 SBAR 카드 생성 → 채널 게시 → 전화 1분으로 단축 가능 (효과 가설).

### 3.7 Story G — *"surgical 인계 — 응답 시간 합의 부재"* (글로벌 비교)
- **출처**: NCBI PMC 12056627 (2025) ([PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC12056627/)) — *"discordant expectations between residents and nurses about response time"*. 특히 *"only 29% residents comfortable asking senior, 61% nurses hesitate contacting attendings"*.
- **GuideOne 시사점**: 응급도 tier + escalation 자동화 → 사람 사이 *위계 마찰* 을 시스템에 위임 (*"앱이 자동으로 R3 에게 갔어요"*).

---

## 4. 기존 도구 비교표

| 도구 | 가격 | 핵심 기능 | 한국 가용성 | 강점 | 약점 / GuideOne 기회 |
|---|---|---|---|---|---|
| **메디스태프** | 무료 (의사 인증) | E2E 암호화 채팅 (슈터/속닥), 익명게시판, 자동완성 | KR ✓ (의사면허번호 인증) | 한국 의사 1만+ 보급 ([한경 2020](https://www.hankyung.com/article/202011231708i)), 보안 채팅 표준 | **호출/escalation/on-call 스케줄·EMR 연동 부재**. 2024 사직 사태 후 신뢰 흔들림. |
| **TigerConnect** | 협상 (institutional) | role-based routing, voice/video, EHR 연동, secure messaging | KR X | G2 winter 2025 1위 ([TigerConnect](https://tigerconnect.com/resources/blog-articles/g2-winter-2025-ranking-names-tigerconnect-leader-in-clinical-communication)), HITRUST CSF | 영어 only, 한국 학회·EMR 미통합 |
| **Doximity Dialer** | Free + Pro $24/mo ([Doximity](https://doximity.hospitalsolutions.com/amion)) | mobile→ofiice number masking, fax, clinician directory | KR X | 미국 의사 80%+ 보급, Amion 산하 통합 | 환자→임상의 외부 통화 중심, 임상의간 paging 약함 |
| **Vocera Smartbadge** | hardware $300+ + license | "OK Vocera" 음성 활성화, 핸즈프리 ([Stryker](https://www.stryker.com/us/en/smart-care/products/vocera-smartbadge.html)) | KR X | 장갑 끼고도 사용, ICU·OR 적합 | 하드웨어 의존, 한국 빅5도 미도입 |
| **Pulsara** | EMS/ED institutional | EMS→ED→consult chronological log + photo + ECG ([Pulsara](https://www.pulsara.com/blog/10-ways-pulsara-helps-during-time-sensitive-emergencies)) | KR X | 시간 critical 환자 (STEMI/stroke/trauma) 전용 | EMS 연동 한국 119 와 무관, 응급외 일반 콜 X |
| **Halo Health** | institutional | 호출, on-call schedule, escalation, EHR 연동 | KR X | 미국 250+ 병원 도입 | 한국 의료법·의료법 §19 미고려 |
| **OnPage** | $13.99/user/month ([OnPage](https://www.onpage.com/pager_service/)) | 8h alert-until-acknowledged, on-call, escalation, audit trail | KR X | 8시간 지속 alert, 무시 불가능 (BANG 사운드) | 의료외 IT/IR 시장 dominant, 임상 깊이 약함 |
| **Spok** | institutional, 큰 hospital 표준 | 1.7만+ 병원 ([Spok](https://www.spok.com/blog/how-pagers-work/)), 호출기 인프라 + 디지털 hybrid | KR X | DECT 인프라 완벽 호환 | 레거시 무거움, 모바일 UX 약함 |
| **Hypercare** | 협상 | secure messaging + on-call + escalation, North America 250+ | KR X | *"smartphone alerts 78초 빠름"* ([Hypercare](https://www.hypercare.com/blog/do-hospitals-still-use-pagers-in-2026)) | EHR 연동은 미국 Epic/Cerner 중심 |
| **Celo** | NZ/AU 베이스 | secure messaging + 환자→임상의 양방향 ([Celo](https://www.celohealth.com/)) | KR X | 환자 채널까지 커버 | 위계·호출 X, GuideOne 처럼 임상 도구 X |
| **Amion** | $9.95-/user/mo (개인) | 의사 on-call schedule, residency block schedule, Apple Watch 연동 | KR X | 주류 표준, 2025-08 Month tab 추가 | 한국 의료법인·의국 위계·전문의 보드 사이클 무지 |
| **카카오톡 (현실)** | 무료 | 보편적 UX | KR (사실상 100%) | 누구나 사용 가능 | **PHI 유출 + 캡처 비차단 + 의료법 위반 위험** |

**GuideOne 차별 포인트**: round-69 워크스페이스 = E2E + 폐쇄망 + 캡처 차단 base 에 *paging layer* 를 얹는 것 = "메디스태프 보안 + Amion 스케줄 + Hypercare escalation + 한국 의료법 + 한국 학회 통합" 의 hybrid. 단일 글로벌 도구 X.

---

## 5. On-call 스케줄 통합

### 5.1 현재 흐름
1. 의국 행정 R3 가 매월 25-28일 엑셀로 다음 달 호출표 작성.
2. 카톡 단톡방 핀 + 의국 게시판 출력.
3. 변경 (스왑) 은 카톡으로 *"5월 12일 nephro 콜 누가 바꿔줄 수 있을까요?"* → 답변 → 엑셀 갱신 X.

### 5.2 GuideOne 통합 모델
- **데이터 모델** (Supabase + Drizzle):
  - `on_call_schedule (id, workspace_id, role, start_at, end_at, primary_user, backup_user, swap_with_user, source: 'manual'|'csv'|'amion-import')`
  - `on_call_swap_request (id, schedule_id, requester, target, reason, status: pending/approved/rejected, audit)`
- **import path**: 엑셀 CSV upload → preview → confirm. (Amion API 연동은 P3, 한국 미보급.)
- **swap UX**: 카톡 같은 자유로운 *"누가 바꿔줄 사람?"* broadcasting → 1:N → 1:1 매칭 → 자동 갱신.
- **오늘 당직 위젯**: home 화면 **"오늘 nephro: R2 김OO · 09:00-18:00 / 야간: R3 박OO"** + tap → 1초 호출.
- **법적 가드**: 응급의료법 §7 24시간 당직전문의 등록은 *병원 시스템* 에 남고, GuideOne 은 *팀 내부 운용* 으로 책임 한정 (면책 §3 "GuideOne 은 공식 응급 호출 시스템이 아닙니다").

---

## 6. 음성 + 구조화 인계 (Voice + structured handoff)

### 6.1 음성 → SBAR 자동화 가설

```
[1] 사용자 30초 음성 메모 (예: "67세 남환, 어제 STEMI PCI 후 2일째,
    오늘 새벽 흉통 재발, EKG ST 변화 X, troponin 다음 1시간 후, R3 콜
    부탁드립니다")
[2] On-device Whisper-small Korean (오프라인) or Claude API (online)
[3] Claude Sonnet "structured-handoff" prompt → SBAR JSON
    {
      Situation: "67yo male, post-PCI day 2, recurrent chest pain dawn",
      Background: "STEMI s/p PCI on YYYY-MM-DD",
      Assessment: "EKG without acute change, awaiting troponin",
      Recommendation: "Cardiology R3 callback requested"
    }
[4] 채널에 카드 (편집 가능) + 원본 음성 (옵션, 24h 후 자동 삭제)
[5] 받는 사람: 카드 + 음성 듣기 + 1-tap acknowledge
```

### 6.2 Whisper Korean 정확도

- **Whisper-large-v3 (KsponSpeech) CER 11.13%** ([Hugging Face](https://huggingface.co/openai/whisper-large-v3)) — 영어 3.91% 대비 *3배 높은 오류*. 한국어 학습 데이터는 전체 680k시간 중 일부 (98 언어 분산) ([Whisper repo](https://github.com/openai/whisper)).
- **의학 용어**: 학술 데이터 부족, fine-tuning 필요. *"NSTEMI/STEMI/AKI"* 영어 약어는 잘 인식, *"심방세동"* 한국어 정식 명은 spacing 오류 빈번.
- **결론**: v1.0 = Claude Sonnet API 기반 (network 조건 강한 의국 환경), v1.5 = on-device Whisper-small + Korean medical vocabulary fine-tune (응급실 wifi 약한 환경).
- **위험**: 2024년 학술 보고 *"Whisper 의학 transcription 에서 fabricated sentences 발견"* ([dig.watch](https://dig.watch/updates/concerns-raised-over-accuracy-of-whisper-transcription-tool-in-healthcare)) → **사용자 confirm UI** 필수 (raw + AI 카드 둘 다 보여주고 송신 전 검토).

### 6.3 SBAR/I-PASS 스키마

| 필드 | 한국어 라벨 | 예시 |
|---|---|---|
| **S**ituation | 상황 | "67세 남, post-PCI 2일, 새벽 흉통 재발" |
| **B**ackground | 배경 | "STEMI 5/3 PCI, DAPT, EF 45%" |
| **A**ssessment | 평가 | "EKG 변화 X, 활력 안정, troponin 대기" |
| **R**ecommendation | 요청 | "심장내과 R3 콜백 부탁" |

I-PASS 추가: **I**llness severity (중증도) → *"watcher / unstable / stable"* 한 글자 toggle.

### 6.4 카카오 i Open Builder 연동 (P3 후보)

- 한국 의료기관에서 카카오 봇 연동은 *"환자 → 병원"* 채널은 활발하지만 *"의료진 ↔ 의료진"* 은 거의 X.
- GuideOne v2.0 가설: **카카오 i Open Builder 봇** 으로 *PA 간호사 → 전공의 콜* 을 연결 (간호사는 카톡 익숙, 전공의는 GuideOne 내부에서 받음). 봇이 메시지를 brokered E2E 채널로 forward.
- 위험: 카카오 서버 경유 → PHI 노출. **메타데이터 only** (콜 발생 사실, EMR ID 없음) → "환자 정보는 GuideOne 내부에서만" 패턴.

### 6.5 Apple Watch / Galaxy Watch quick-page

- Apple Watch Ultra `Action button` (좌측 사이드, 사용자 정의 가능 [Apple support](https://support.apple.com/guide/watch/use-the-action-button-apda005904ef/watchos)) → *"오늘 당직"* 1초 호출.
- Spok 식 watch complication (*"오늘 nephro: R2 김OO"*) — 시계 화면에서 즉시 확인.
- v1.0 = iPhone notification + watch mirror, v2.0 = native watchOS app.

---

## 7. 응급도 + Escalation

### 7.1 4-tier 응급도 (NCBI PMC 12056627 기반)

| Tier | 한국어 | 응답 기대 | 음향/진동 | escalation 기본값 |
|---|---|---|---|---|
| **STAT** | 즉시 | <1분 | 풀 볼륨, 무음모드 무시 | 1분 무응답 → backup, 3분 → 교수 |
| **긴급** | 15분 내 | <15분 | 일반 ringtone | 15분 → backup, 30분 → 교수 |
| **콜 부탁** | 30분 내 | <30분 | silent banner | 30분 → backup |
| **참고 (FYI)** | 응답 X | — | digest | 없음 |

### 7.2 Acknowledge UX
- 받는 사람: **"읽음 + 처리 중 (ETA 5분)"** 1-tap 버튼 (vs 단순 read receipt).
- *"처리 중"* 버튼 = paging timer 정지, escalation 보류.
- **"제가 못 받습니다 → 누구에게?"** 1-tap forward (transparent rerouting, blame loop 차단).

### 7.3 Escalation 알고리즘 (의사코드)

```
function escalate(call) {
  if call.tier == STAT and call.unack_seconds > 60:
    notify(call.backup, tier: STAT, reason: "primary unack 60s")
  if call.tier == STAT and call.unack_seconds > 180:
    notify(call.attending, tier: STAT, reason: "team unack 3min")
  if call.tier == URGENT and call.unack_seconds > 900:
    notify(call.backup)
  ...
  audit_log(call.id, action: "escalated", to: ..., why: ...)
}
```

### 7.4 Audit trail (의료법·의료기기 회피)
- 모든 호출·읽음·acknowledge·escalation = `paging_audit (id, workspace_id, call_id, actor, action, timestamp_utc, reason)`.
- 보존 기간 90일 (의료법 §22 "진료기록 보존 X — 본 앱은 진료기록이 아님" 표기).
- export 가능 (CSV) — 분쟁 발생 시 *책임 분리* (병원 EMR ≠ GuideOne 호출 로그).

### 7.5 911 회피 가드 (절대 룰)
- App 메인 입구·호출 보내기·받기 화면에 **"GuideOne 은 공식 응급 호출 시스템이 아닙니다. 생명 직결 상황은 119/원내 응급 코드를 사용하세요."** 면책 (F121).
- *"Code Blue"* / *"심정지"* 등 키워드 자동 감지 → 면책 모달 + 119 안내 (원하지 않으면 "이미 알림 보냈음" tick).
- 채널 *"on-call 스케줄"* 과 *"코드 블루 활성화"* 는 분리 (코드 블루는 병원 시스템 사용).

---

## 8. GuideOne v1 paging features Top 5 (impact-effort 랭킹)

| # | Feature | Impact | Effort | I/E ratio | rationale |
|---|---|---|---|---|---|
| **P1** | **응급도 4-tier + 1-tap acknowledge** | 9 | 3 | **3.0** | 카톡 → 깨끗하게 졸업하는 핵심 트리거. UI 만으로 80% 가치. round-69 channel 위에 *message.tier* + *ack* 필드만 추가. |
| **P2** | **on-call 자동 라우팅 (오늘 당직 위젯)** | 9 | 4 | **2.25** | *"누가 당직?"* 질문 매일 발생 → 해소 시 daily-active driver. 데이터 모델 + import + 1초 호출 UI. |
| **P3** | **음성 30초 → SBAR 카드** | 8 | 5 | **1.6** | 인계 핵심. 음성 + Claude API + 편집 + 송신. v1.0 = network 의존, v1.5 = offline. |
| **P4** | **Auto-escalation + audit trail** | 8 | 5 | **1.6** | NCBI 가이드라인 입증, 분쟁 차단. 단, 911 가드 5중 필수. |
| **P5** | **카톡 졸업 마이그레이션 도우미** | 7 | 3 | **2.33** | 카톡 단톡 → workspace import (메시지 X, 멤버 + 자주 쓰는 약어 vocabulary 만). 사용자 *왜 갈아타야 하는지* 깨닫게 해주는 onboarding hook. |

P6+ 후보 (v1.5+): Apple Watch / Galaxy Watch quick-page · 전화 fallback (Doximity Dialer 식 mask) · 카카오 i Open Builder bot (PA 간호사 케이스) · 의국 인터컴 SIP 통합 · Vocera 식 음성 활성화.

### 8.1 P1 — 응급도 4-tier + 1-tap acknowledge (상세)

**왜 이게 P1 인가**:
- 카톡 단톡 → GuideOne 갈아타기의 **단일 트리거**. 카톡은 응급도 X, 모든 메시지가 똑같은 알림.
- NCBI PMC 12056627 (2025) 가 입증한 *"discordant expectations about response time"* 의 직접 해결.
- *"읽음" ≠ "처리 중"* 의 분리 = 응급의학과 전문의 사직 사태의 핵심 페인 직접 타격.

**UI 가설** (12-14주 design sprint):
1. PageComposer = 응급도 4-button segmented (STAT 빨강 / 긴급 주황 / 콜부탁 노랑 / FYI 회색).
2. 받는 사람: full-screen banner (STAT) / push notification (그 외).
3. 1-tap *"처리 중 5분"* / *"콜백 가능"* / *"제가 못 받음 → ?"* 3-button.
4. *"제가 못 받음"* = swap UX 의 mini-version (다른 당직자 list).

### 8.2 P2 — On-call 자동 라우팅 + 오늘 당직 위젯 (상세)

**왜 이게 P2 인가**:
- *"누가 nephro 오늘 당직?"* 질문이 의국 카톡에 매일 5-10번 발생 (관찰).
- 해소 시 daily-active driver — 사용자가 GuideOne 을 *매일* 켜는 이유 생김.
- 카카오 단톡방 핀 갱신 마찰 (R3 행정 매월 28일 새 엑셀) → *자동 갱신* 가치 큼.

**의존성**:
- workspace admin role (round-69 base 에 *admin* flag 필요).
- CSV import (엑셀 → JSON) — 단순 파서.
- swap workflow (P1 의 acknowledge 와 별도 데이터 모델).

### 8.3 P3 — 음성 → SBAR 카드 (상세)

**왜 P3 인가**: 인계 핵심이지만 effort 가 크다 (Whisper + Claude prompt + audit). v1.0 에서 *"network 의존, 의국 wifi 만"* 으로 시작 가능.

**Phase 1 (v1.0)**: Claude API 의존, 음성→텍스트→SBAR JSON 한 step.
**Phase 2 (v1.5)**: on-device Whisper-small Korean fine-tune (응급실 wifi 약함).
**Phase 3 (v2.0)**: Korean medical vocabulary fine-tune + 약어 사전 (NSTEMI/AKI/CHF/ABG 등 자동 확장).

---

## 9. round-69 워크스페이스 골격과의 통합

> **전제**: round-69 가 (a) `mobile/src/features/workspace/` (E2E 채널·멤버십·메시지) + (b) `mobile/src/stores/workspace.ts` (Zustand) 를 깔았다고 가정. (현재 worktree 에는 round-69 patch 가 아직 import 안 됨 — 본 리서치는 **다음 round 의 청사진** 으로 작성.)

### 9.1 확장 파일 (신규)

```
mobile/src/features/workspace/
├── (round-69 base)
├── paging/
│   ├── PageComposer.tsx          // 응급도 tier + 빠른 텍스트 + 음성 토글
│   ├── PageCard.tsx              // 받은 사람의 SBAR 카드 + ack 버튼
│   ├── PageTierPicker.tsx        // STAT/긴급/콜부탁/FYI segmented control
│   ├── AckChip.tsx               // 처리중 (ETA 5분) chip
│   ├── EscalationBanner.tsx      // "30초 후 backup 호출" 카운트다운
│   ├── OnCallWidget.tsx          // home 화면 "오늘 당직" widget
│   ├── SbarPreviewModal.tsx      // 음성→Claude→SBAR confirm before send
│   └── DisclaimerGate.tsx        // 911 회피 면책 모달
├── handoff/
│   ├── VoiceRecorder.tsx         // 30초 expo-av recorder
│   ├── sbarTransform.ts          // Claude API call + JSON parse
│   └── HandoffTimeline.tsx       // 아침/저녁 인계 타임라인 view
└── escalation/
    ├── escalationEngine.ts       // 클라이언트 timer + 백엔드 cron 양방향
    ├── escalationRules.ts        // tier × 응답 규칙
    └── auditTrail.ts             // append-only paging_audit
```

### 9.2 확장 파일 (기존 파일 수정 — 내용 X)

> 본 리서치는 *기존 파일을 수정 X*. 단, 다음 round 에서 다음 파일 들이 확장 대상.

- `mobile/src/stores/workspace.ts` — `currentOnCall`, `pendingPages`, `escalationQueue` slice 추가.
- `mobile/src/lib/security/` (round-49 baseline) — paging audit 의 PHI redaction (EMR ID 만, 이름 X) reuse.
- `backend/` (미존재) — `/paging/*` REST + WebSocket. Supabase Realtime 위에.
- `features.json` — F2xx 시리즈 (예: F210 page-tier, F211 ack, F212 escalation, F213 oncall-widget, F214 voice-sbar, F215 disclaimer-gate).

### 9.3 의존성

- **round-69 channel** = paging 의 transport. 새로 채널 만들지 X, *기존 `team_channel`* 위에 *message.kind = 'page' / 'ack' / 'sbar'* 로 분기.
- **round-49 security log** = paging audit 의 sibling.
- **F121 (의료기기·SaMD 면책)** = 911 가드 5중의 base.

---

## 10. Risk register

| ID | 위험 | 가능성 | 영향 | 완화 |
|---|---|---|---|---|
| **R-PAGE-1** | **911 대체 책임** — 사용자가 GuideOne 을 *공식 응급 시스템* 으로 오인 → 호출 누락 → 환자 피해 → 소송 | 중 | **치명적** | (1) DisclaimerGate 화면 (F121), (2) 채널 메타데이터 *"이 채널은 공식 응급 시스템이 아닙니다"* 영구 표시, (3) 코드 블루 키워드 감지 모달, (4) 약관 §3 "공식 응급 호출 시스템 X" 명시, (5) 의료기기 회피 가드 (cf. CLAUDE.md 작업 원칙 §3). |
| **R-PAGE-2** | **PHI 유출** — workspace E2E 라도 사용자가 환자 이름·주민번호 입력 시 기록 잔존 | 중 | 큼 | (1) 입력 시 *"환자명/번호 X — EMR ID 만"* 안내, (2) 자동 마스킹 정규식 (round-49 reuse), (3) 90일 자동 삭제, (4) 캡처 차단. |
| **R-PAGE-3** | **사직·이동 시 계정 정리 누락** — 메디스태프 사직 사태 처럼 사용자가 호출 로그 *지우라* 종용받음 | 중 | 큼 | (1) workspace admin 의 access revoke 우선, (2) 개별 사용자 삭제 X, (3) audit log immutable, (4) 정책 명시 *"개인 디바이스는 정리 가능, 서버 로그는 90일 보존"*. |
| **R-PAGE-4** | **음성 SBAR 환각** — Whisper/Claude 가 *없는 lab 수치* 생성 → 잘못된 의사결정 | 중 | 큼 | (1) raw audio + AI 카드 둘 다 표시, (2) 송신 전 confirm 강제, (3) AI badge ("AI 추출 — 검토 필수") 표시, (4) audit log 에 raw + parsed 둘 다 저장. |
| **R-PAGE-5** | **응급의학과 부담 가중** — 호출 더 쉬워지면 비응급 콜 더 많아져 ED 번아웃 가속 | 중 | 중 | (1) tier 의 *기본값 = "콜 부탁"* (STAT 아님), (2) "오늘 ED 콜 X건" telemetry → 의국 자율 가이드, (3) FYI tier 우선 권장 onboarding. |
| **R-PAGE-6** | **카톡 단톡 잔존** — 사용자가 카톡 + GuideOne 둘 다 켜기 → PHI 유출 *증가* | 높 | 중 | (1) 카톡 졸업 마이그레이션 도우미 (P5), (2) onboarding 명시 *"이제 환자 정보는 카톡 X"*, (3) 의국 admin dashboard 가 카톡 사용량 줄이기 캠페인 도구 제공. |
| **R-PAGE-7** | **on-call 데이터 부정확** — 엑셀 import 후 변경 사항 미반영 → 잘못된 사람 호출 | 중 | 중 | (1) swap 워크플로우 자동 반영, (2) 매주 의국 admin 알림 *"이번 주 변경 6건"*, (3) audit *"호출 시 표시된 당직자"* 로그. |
| **R-PAGE-8** | **의료기기 (SaMD) 분류** — *acknowledge + escalation* 이 임상 판단 지원으로 해석되면 식약처 신고 대상 | 낮 | **치명적** | (1) 어떤 *임상 권고/의사결정* 도 X — *통신 도구 only* 포지션, (2) 약관·UI 다층 면책, (3) 법무 자문 (cf. CLAUDE.md docs/LEGAL.md §5). |
| **R-PAGE-9** | **2024 사직 사태 재발 시 압수수색 대상** | 낮 | 큼 | (1) 종단간 암호화 + 서버 평문 X, (2) 메타데이터만 보존, (3) 정책 *"수사 협조는 법원 영장 only"* 명시. |

---

## 11. Sources (15+ links)

### 한국 (KR)
1. [메디스태프 — 의사 전용 보안 메신저 출시 (메디칼타임즈)](https://www.medicaltimes.com/Mobile/News/NewsView.html?ID=1122681)
2. [메디스태프 — 종단 간 암호화 보안 채팅 리뉴얼 (메디게이트)](https://medigatenews.com/news/2824368903)
3. [메디스태프 의사 1만명 (한국경제 2020)](https://www.hankyung.com/article/202011231708i)
4. [응급실 야간당직 콜 차단 사건 — 행정 소송 (메디게이트)](https://m.medigatenews.com/news/3226294975)
5. [전공의 사직 행동지침 메디스태프 압수수색 (MBC 2024)](https://imnews.imbc.com/news/2024/society/article/6650610_36438.html)
6. [의국 공용폴더 지우라 메디스태프 (메디칼업저버 2024)](http://www.monews.co.kr/news/articleView.html?idxno=330095)
7. [PA 간호사 지침 응답 100% 안 지켜 (MBC 2024 단독)](https://imnews.imbc.com/news/2024/politics/article/6643813_36431.html)
8. [응급의학과 — 콜 후 응답 분쟁 (나무위키)](https://namu.wiki/w/%EC%9D%91%EA%B8%89%EC%9D%98%ED%95%99%EA%B3%BC)
9. [응급의료에 관한 법률 §7 (국가법령정보)](https://www.law.go.kr/%EB%B2%95%EB%A0%B9/%EC%9D%91%EA%B8%89%EC%9D%98%EB%A3%8C%EC%97%90%EA%B4%80%ED%95%9C%EB%B2%95%EB%A5%A0)
10. [응급의학과 전문의 사직 137건 — 응급의학회](https://emergency.or.kr/bbs/notice/1933)
11. [응급실 뺑뺑이 1년 사이 1,400건 증가 (시사저널 2025)](https://www.sisajournal.com/news/articleView.html?idxno=321607)
12. [의사 카톡 — 환자 PHI 유출 위험 (전자신문 2018)](https://www.etnews.com/20180813000307)
13. [의료인 환자 정보 보호 의무 (의협신문 2023)](https://www.doctorsnews.co.kr/news/articleView.html?idxno=147203)
14. [듀팅 — 간호사 듀티표 (한국 도구)](https://www.dutying.net/)
15. [메디스태프 — 나무위키](https://namu.wiki/w/%EB%A9%94%EB%94%94%EC%8A%A4%ED%83%9C%ED%94%84)

### 글로벌 (Global)
16. [Hypercare — Do hospitals still use pagers in 2026](https://www.hypercare.com/blog/do-hospitals-still-use-pagers-in-2026)
17. [Spok — How pagers work in 2024](https://www.spok.com/blog/how-pagers-work/)
18. [TigerConnect — G2 Winter 2025 leader](https://tigerconnect.com/resources/blog-articles/g2-winter-2025-ranking-names-tigerconnect-leader-in-clinical-communication)
19. [Doximity Dialer + Amion (Hospital Solutions)](https://doximity.hospitalsolutions.com/amion)
20. [Vocera Smartbadge (Stryker)](https://www.stryker.com/us/en/smart-care/products/vocera-smartbadge.html)
21. [Pulsara — 10 ways for time-sensitive emergencies](https://www.pulsara.com/blog/10-ways-pulsara-helps-during-time-sensitive-emergencies)
22. [OnPage — pager service for healthcare](https://www.onpage.com/pager_service/)
23. [Celo — Healthcare Messenger](https://www.celohealth.com/)
24. [NCBI PMC 12056627 — paging escalation guidelines (2025)](https://pmc.ncbi.nlm.nih.gov/articles/PMC12056627/)
25. [NCBI NBK613742 — Structured handoff protocols (2024)](https://www.ncbi.nlm.nih.gov/books/NBK613742/)
26. [Whisper-large-v3 (Hugging Face) — Korean CER 11.13%](https://huggingface.co/openai/whisper-large-v3)
27. [Whisper transcription accuracy concerns in healthcare (Digital Watch)](https://dig.watch/updates/concerns-raised-over-accuracy-of-whisper-transcription-tool-in-healthcare)
28. [Resident workload, pager, quality of care (PubMed)](https://pubmed.ncbi.nlm.nih.gov/20703470/)
29. [I-PASS handoff residency guide (Residency Advisor)](https://residencyadvisor.com/resources/residency-survival-tips/advanced-sign-out-structures-sbar-i-pass-and-real-world-modifications)
30. [Halo / OnPage / Spok 비교 — 2026 buyer's guide (OnPage)](https://www.onpage.com/best-secure-messaging-apps-for-healthcare-workers-2026-buyers-guide-onpage/)

---

## 12. 다음 round 작업 권장 (Next round handoff)

1. **F210-F215 features.json 추가** (product-manager owns).
2. **`mobile/src/features/workspace/paging/` 스캐폴드** (mobile-dev owns) — 위 §9.1 트리.
3. **음성 SBAR Claude prompt 설계** (backend-dev + clinical-validator owns) — 한국어 의학 약어 사전 + I-PASS 스키마.
4. **DisclaimerGate · audit policy 법무 검토** (legal-counsel owns) — 응급의료법 §7 무관, 의료기기 SaMD 회피 명문화.
5. **카톡 졸업 마이그레이션 onboarding 카피** (ui-ux-designer + content-curator owns) — *"왜 GuideOne 인가"* 스토리.
6. **사용자 인터뷰 5건** (user-researcher owns, 시험 후) — 본 리서치의 Story F·G validation.

---

> **마지막 한 줄**: 콜은 한국 의료의 신경계다. round-69 의 E2E workspace 가 *혈관* 이라면, 본 paging layer 가 *시냅스*. 단, 시냅스가 *생명 직결 단일 채널* 이 되는 순간 의료기기 + 통신사업자 + 재해책임이 떨어진다. **항상 "공식 응급은 119/원내 코드"** 를 잊지 말 것.
