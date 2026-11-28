# SPEC: GuideOne 공개 API + MCP 서버 (LLM 생태계 연동)

> v1 · 2026-08-02 · 상위 문서: [PRD_K_UPTODATE.md](./PRD_K_UPTODATE.md) §4
> 목표: 다른 LLM·연구 도구·병원 시스템이 GuideOne의 인덱스·계산기·급여 데이터를 **안전하게** 도구로 소비.

---

## 1. 아키텍처 — 서비스 레이어 1개, 표면 3개

```
                    ┌─ REST API v1  (/api/v1/public/*)   ← API key
mobile 앱 ──┐       ├─ MCP server   (stdio + streamable HTTP) ← OAuth/token
            ├──► services/ (공유 비즈니스 로직) ◄──┘
backend 내부 ┘       └─ 기존 내부 API (/api/v1/*)     ← 앱 전용 (변경 없음)
```

**원칙: 로직은 `backend/services/` 한 곳에만.** REST 라우터와 MCP tool 은 같은 서비스 함수를 부르는 얇은 어댑터다. F250/면책/rate-limit 가드도 서비스 레이어에서 1회 구현 → 양 표면 자동 적용.

기술 선택:
- REST: 기존 FastAPI (Python 3.12) 에 `routers/public.py` 추가 — 신규 인프라 0.
- MCP: 공식 `mcp` Python SDK (FastMCP). 배포 2모드: ① 로컬 stdio (연구자 개인) ② Cloud Run 상의 streamable HTTP (원격 소비자).
- 스키마 공유: Pydantic 모델을 서비스 레이어에 정의, REST response_model 과 MCP tool 반환에 동일 사용.

## 2. 공개 도구/엔드포인트 스키마 (v1 — 8종)

모든 응답은 공통 envelope (기존 patterns 룰 준수):

```python
class PublicEnvelope(BaseModel, Generic[T]):
    success: bool
    data: T | None
    error: str | None
    disclaimer: str          # 필수, 비워질 수 없음 — validator 로 강제
    citation: list[Citation] # 출처 (society, title, year, official_url)
    # ⚠️ recommendation / advice 류 필드는 이 타입 계층 전체에 존재하지 않는다 (F250 구조 가드)
```

| # | MCP tool / REST | 입력 | 출력 (data) | 근거 기능 |
|---|---|---|---|---|
| 1 | `search_guidelines` / `GET /public/guidelines` | query, specialty?, society?, year?, lang? | 메타 목록: id·제목·학회·연도·official_url·§ anchors. **본문 없음** | F210, 665 인덱스 |
| 2 | `get_guideline` / `GET /public/guidelines/{id}` | id | 단건 메타 + 버전 diff 메타 (DR10) + 관련 계산기 id | F020 메타부 |
| 3 | `list_calculators` / `GET /public/calculators` | specialty? | 계산기 목록: id·이름·입력 스키마(JSON Schema) | F030 |
| 4 | `run_calculator` / `POST /public/calculators/{id}` | 계산기별 inputs (숫자·선택지만 — 자유 텍스트 입력 없음) | score·interpretationKo(분류 라벨만)·구성 항목별 기여 | F031 + F250 |
| 5 | `search_insurance` / `GET /public/insurance` | query, type(drug\|procedure) | 급여 카드 메타 + 갱신일 (F042 stale 배지 포함) | F040/41, DR07 |
| 6 | `check_drug_interactions` / `POST /public/drug-interactions` | drug_ids[] (코드만, 자유 텍스트 X) | 상호작용 참고 정보 목록 + 근거 출처 | DR06 |
| 7 | `convert_units` / `POST /public/units` | analyte, value, from, to | 변환 값 | UC01 |
| 8 | `lookup_abbreviation` / `GET /public/abbreviations` | term | 약어 정의 | AB01 |

v1 에서 **제외** (의도적): Layer 2 Topic 카드 (앱 전용 — PRD §8), 사용자 데이터 일체 (북마크·로그북 — PHI 인접), 검색 role-aware 개인화 (segment 는 앱 전용).

## 3. 안전 가드 (구현 필수 사항)

1. **F250 구조 가드**: 위 envelope 주석대로 — 권고 계열 필드가 타입에 없음. 추가로 서비스 레이어 출구에서 ban-word 스윕 (기존 141-test 목록 재사용, `services/guards/f250_sweep.py`).
2. **면책 강제**: `disclaimer` 빈 문자열이면 Pydantic validator 가 500 이전에 거부. MCP tool description 에도 면책 문구 포함 (LLM 소비자가 시스템 프롬프트에 반영하도록).
3. **PHI 비수집**: 공개 표면의 모든 입력은 코드·숫자·enum. 자유 텍스트는 검색 query 1곳뿐이며 **로그에 query 원문 저장 금지** (해시+길이만). 환자 식별 정보를 넣을 자리가 구조적으로 없음.
4. **인증·rate limit**: API key (Supabase 테이블 `api_keys`: key_hash·tier·created_at) — free tier 60 req/min, Upstash Redis 슬라이딩 윈도. MCP HTTP 모드는 같은 key 를 Bearer 로.
5. **ToS 게이트**: key 발급 시 "진단·치료 의사결정의 단독 근거 사용 금지" 동의 (PRD §5).
6. **버전 고정**: `/public/` 응답에 `schema_version`. 파괴적 변경은 v2 경로로만.

## 4. 코드 구조 (구현 대상 파일 트리)

```
backend/
├── services/                    # ← 신규: 공유 서비스 레이어 (라운드 M1)
│   ├── __init__.py
│   ├── guidelines_service.py    #   기존 routers/guidelines 로직 이동
│   ├── calculators_service.py   #   계산기 실행 (mobile 의 수식과 골든 테스트로 동치 검증)
│   ├── insurance_service.py
│   ├── interactions_service.py
│   ├── reference_service.py     #   units + abbreviations
│   └── guards/
│       ├── f250_sweep.py        #   ban-word 출구 스윕 (기존 목록 import)
│       └── envelope.py          #   PublicEnvelope + disclaimer validator
├── routers/
│   └── public.py                # ← 신규: REST v1 표면 (라운드 M2)
├── mcp_server/                  # ← 신규: MCP 표면 (라운드 M3)
│   ├── server.py                #   FastMCP 앱 — tools 등록, stdio/http 엔트리
│   ├── auth.py                  #   Bearer→api_keys 검증 (http 모드)
│   └── README.md                #   소비자용 설치·연결 가이드 (claude_desktop_config 예시)
└── tests/
    ├── test_public_api.py       #   표면별 계약 테스트
    ├── test_mcp_tools.py        #   tool 스키마·envelope 검증
    └── test_guards_public.py    #   F250 스윕·disclaimer 강제·rate limit
```

## 5. 구현 순서 (라운드 단위 — ROADMAP_V2 트랙 B)

| 라운드 | 산출 | 게이트 |
|---|---|---|
| **M1** 서비스 레이어 추출 | `services/` 6파일 — 기존 라우터 로직 이동 (동작 불변 리팩터) | 기존 backend 139 tests 회귀 0 |
| **M2** REST 공개 표면 | `routers/public.py` + envelope/가드 + api_keys 테이블 migration + rate limit | 신규 계약 테스트 ~40 · F250 스윕 테스트 |
| **M3** MCP 서버 | `mcp_server/` — 8 tools, stdio 우선 → http | MCP Inspector 로 8 tool 호출 검증 · Claude Desktop 연결 e2e 1회 |
| **M4** 골든 동치 | 계산기 서버 구현 vs mobile 구현 골든 케이스 교차 (MASTER_HARDENING E6b 의 calc-golden 재사용) | 골든 케이스 100% 일치 |
| **M5** 문서·배포 | Cloud Run 라우트 추가 + 소비자 quickstart + key 발급 플로우 | smoke: 외부에서 curl + MCP 연결 |

의존성: M1→M2→M3 순차 (같은 파일 계층), M4 는 M2 후 병렬 가능. 각 라운드 = 독립 PR, Rule D 정량 게이트 적용.

## 6. 테스트 전략

- **계약 테스트가 본체**: 표면(REST/MCP)별로 "envelope 에 disclaimer 있음 / recommendation 계열 키 부재 / citation ≥1" 을 모든 도구에 대해 파라미터라이즈.
- **골든 계산기**: mobile TS 구현이 SoT — 동일 입력 100 케이스 JSON 을 양쪽에서 실행·비교 (M4).
- **보안**: rate limit 초과 429 · 무효 key 401 · query 로깅 부재 (caplog 검사).

## 7. 열린 질문 (구현 라운드에서 결정)

- OQ-A: MCP http 모드 인증 — API key Bearer 로 시작하되, MCP 스펙의 OAuth 흐름 채택 시점.
- OQ-B: 검색 rate limit tier 세분화 (연구자 무료 tier 상향 여부) — 첫 소비자 피드백 후.
- OQ-C: 계산기 수식의 SoT 를 장기적으로 서버로 옮길지 (현재 mobile TS) — M4 골든 체계가 안정되면 재논의.
