# 학회 outreach 트래킹 로그

각 발송 건의 상태 추적. 발송 직후 한 줄씩 추가하고, 회신 받으면 상태 + 결론 update.

## 발송 현황

| # | 발송일 | 학회 | 받는 사람 | 발신자 | 첨부 | 상태 | 회신일 | 결론 | 다음 액션 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | YYYY-MM-DD | 대한신장학회 (KSN) | ksn@ksn.or.kr | bokeumi03@gmail.com | 스크린샷 3장 | sent | — | — | 2주 후 follow-up |
| 2 | YYYY-MM-DD | 대한이식학회 (KST) | mykst@mykst.org | bokeumi03@gmail.com | 스크린샷 3장 | sent | — | — | 2주 후 follow-up |
| 3 | YYYY-MM-DD | 대한고혈압학회 (KSH) | ksh@koreanhypertension.org | bokeumi03@gmail.com | 스크린샷 3장 | sent | — | — | 2주 후 follow-up |
| 4 | | 대한당뇨병학회 (KDA) | diabetes@kams.or.kr | | | not_sent | | | Day 3 발송 예정 |
| 5 | | 한국지질·동맥경화학회 (KSoLA) | ksla@lipid.or.kr | | | not_sent | | | Day 3 발송 예정 |
| 6 | | 대한내과학회 (KAIM) | kaim4364@kaim.or.kr | | | not_sent | | | Day 4 발송 예정 (베타 모집 변형) |
| 7 | | 대한투석혈관학회 (KSDA) | ksda@aone-a.com | | | not_sent | | | Week 2 발송 예정 |
| 8 | | 대한투석협회 (KSDT) | office@e-kda.org | | | not_sent | | | Week 2 발송 예정 |
| 9 | | 대한소아신장학회 (KSPN) | daonics@naver.com | | | not_sent | | | Week 2 발송 예정 |
| 10 | | KDIGO (international) | melissa.thompson@kdigo.org | | | not_sent | | | 한국 학회 회신 1-2건 후 발송 |

## 상태 값

- `not_sent` — 아직 발송 안 함
- `sent` — 발송 완료, 회신 대기
- `replied_positive` — 긍정 회신 (허락 + 베타 협조 등)
- `replied_negative` — 거절 또는 보류 (`license_type` 을 `PROPRIETARY` 또는 `Tier 3 link-out only` 로 유지)
- `replied_questions` — 학회가 추가 정보 요구 (예: 시연 영상, 라이선스 문구 등)
- `no_reply_2wk` — 2주 무응답, follow-up 발송함
- `no_reply_4wk` — 4주 무응답, archive (재시도 6개월 후)

## Follow-up 룰

- 2주 무응답: 한 줄짜리 짧은 follow-up 메일 ("지난번 메일 검토 부탁드린 적이 있어 다시 한번 정중히 여쭙고자 합니다")
- 4주 무응답: archive — `features.json` 에서 해당 학회 가이드라인 license_type = `PROPRIETARY` 유지 (Tier 3 link-out 만)
- 6개월 후 재시도: 베타 사용자 피드백 + 회원 수 증가 등 새로운 정보 첨부해서 재발송

## 긍정 회신 시 표준 follow-up

1. 즉시 감사 회신 (24시간 내)
2. 학회 라이선스/이용약관 정확히 확인 요청
3. GuideOne 앱 내 해당 학회 페이지에 라이선스 명시 (코드 commit)
4. `features.json` 에서 해당 가이드라인 `license_type` update
5. 가능 시 영상 통화 / 직접 미팅 약속

## 부정 회신 시 표준 follow-up

1. 정중한 감사 + 학회 결정 존중
2. GuideOne 색인에서 해당 학회 자료를 Tier 3 (link-out only) 로 유지 (메타데이터만)
3. 향후 정책 변경 시 재문의 양해 구함
4. 학회 사이트 deep link 는 그대로 유지 (사용자 referral)

## 베타 테스터 모집 트래킹 (학회 외 채널)

학회 회신과 별개로 진행하는 베타 사용자 모집:

| 채널 | 컨택 시작일 | 응답자 수 | 베타 등록 | 메모 |
|---|---|---|---|---|
| 충남대병원 신장내과 직접 컨택 | | | | |
| 서울대병원 신장내과 | | | | |
| 연세대병원 신장내과 | | | | |
| 가톨릭대 서울성모 신장내과 | | | | |
| R1-R4 단톡방 (개인 네트워크) | | | | |
| 의대생/전공의 SNS (인스타) | | | | |

베타 사용자는 30-50명 목표 (4주 사용 + 피드백 1회). 50명 넘으면 noise 증가 + 분석 비용 커짐.
