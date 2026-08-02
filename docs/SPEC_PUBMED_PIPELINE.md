# SPEC: PubMed 연동 파이프라인 + 요약본 정책

> v1 · 2026-08-02 · 상위: [SPEC_EXTERNAL_SOURCES.md](./SPEC_EXTERNAL_SOURCES.md) §2 · [IA_AND_FLOW_V3.md](./IA_AND_FLOW_V3.md) §5
> 목적: 분과별 최신 논문을 자동 수집해 지침 옆에 붙이고, **합법적인 요약본**을 함께 제공한다.

---

## 1. 먼저: "요약본"을 어떻게 합법적으로 주는가

발주 요청은 "논문을 요약본과 함께"다. 그런데 **PubMed 초록의 저작권은 대개 출판사에 있다.** NLM E-utilities가 초록을 내려주는 것은 검색·조회 편의를 위한 것이지 재배포권을 주는 것이 아니다. 앱에 초록 전문을 그대로 싣는 것은 출판사에 따라 침해가 된다.

그래서 논문마다 라이선스를 판정해 **3단계로 나눈다.** 가이드라인의 Tier 1/2/3 정책([GUIDELINE_LICENSE_TIERS.md](./GUIDELINE_LICENSE_TIERS.md))과 같은 구조다.

| 단계 | 조건 | 표시 가능 범위 | 요약본 |
|---|---|---|---|
| **P1 오픈** | PMC Open Access 서브셋 · CC BY / CC BY-NC / CC0 · 저자 원고 공개 | 초록 전문 + 라이선스·출처 표기 | **원문 초록 그대로** 표시 가능 |
| **P2 메타** | 일반 저널 (라이선스 불명·상용) | 제목·저자·저널·연도·PMID·DOI·MeSH 태그 | **우리가 쓴 원저작 요약** 만 |
| **P3 제한** | 출판사가 메타 사용도 제한 (드묾) | 제목 + 링크 | 없음 |

**핵심**: P2가 대부분이고, 거기서 보여줄 요약본은 **우리가 직접 쓴 원저작물**이다. 이건 회피책이 아니라 오히려 제품의 본체다 — [PRD_K_UPTODATE.md](./PRD_K_UPTODATE.md) Layer 2(전문의 사인오프 요약)와 같은 물건이고, UpToDate가 30년간 쌓은 자산이 정확히 이것이다.

### 요약본 생성 규율 (비타협)

```
소스 논문 → AI 초안 생성 → status='draft' (사용자 노출 0)
                              ↓
                        전문의 리뷰어 검토·수정
                              ↓
                    사인오프 → status='published' (리뷰어 실명·소속·검토일 표기)
```

- **AI 산출물이 사용자에게 직접 노출되는 경로는 존재하지 않는다.** 작업 원칙 #1(모든 카드는 reviewer 사인오프 후 published)을 그대로 적용.
- 요약은 **원문의 축약이 아니라 재서술**이어야 한다 (2차적저작물 회피). "이 논문은 X를 보고했다"는 사실 서술은 저작권 대상이 아니다. 원문 표현을 옮기면 대상이 된다.
- 인용은 F350 린터 한도 내(15단어 미만, 따옴표 + 출처).
- **액션 동사 금지** (F250) — "이 논문에 따르면 투여해야" 같은 문장은 컴파일 단계에서 거부.
- 요약본에는 항상 원문 링크와 "요약은 GuideOne 작성물이며 원저자 견해와 다를 수 있음" 고지.

---

## 2. 수집 파이프라인

```
[스케줄러]  주 1회 (분과별 시차 실행)
    ↓
[검색]      E-utilities esearch — 분과별 쿼리 세트 + 최근 N일 필터
    ↓
[상세]      esummary / efetch — 서지 메타 + MeSH + 라이선스 힌트
    ↓
[라이선스]  P1/P2/P3 판정 (§3)
    ↓
[중복제거]  PMID 기준 upsert. DOI 보조키
    ↓
[매핑]      MeSH·키워드 → 우리 지침 주제 태그 (지침 상세의 "관련 논문" 레일 소스)
    ↓
[저장]      content/papers/<pmid>.json  (P1은 초록 포함, P2/P3는 메타만)
    ↓
[요약 큐]   P2 중 "지침 연결 + 최근 + 저널 영향력" 상위만 AI 초안 → 리뷰어 큐
```

### 분과별 쿼리 세트
`content/papers/queries.json`에 분과 → PubMed 쿼리 매핑을 둔다. 손으로 튜닝 가능해야 한다(자동 생성 금지 — 쿼리 품질이 곧 피드 품질).

```jsonc
// 합성 예시
{
  "cardiology": {
    "query": "(atrial fibrillation[MeSH] OR heart failure[MeSH]) AND (guideline[pt] OR review[pt])",
    "recency_days": 90,
    "max_results": 40
  }
}
```

### 저장 스키마 (합성 예시 — 실제 논문 데이터 아님)

```jsonc
// content/papers/40123456.json
{
  "pmid": "40123456",
  "doi": "10.1000/example.2025.0001",
  "title": "Severity scores in community-acquired pneumonia",
  "authors": ["Kim S", "Lee J"],          // 최대 6인 + et al
  "journal": "Example Respiratory Journal",
  "year": 2025,
  "pub_types": ["Review"],
  "mesh": ["Pneumonia", "Severity of Illness Index"],
  "license_tier": "P2",                    // P1 | P2 | P3
  "license_source": "no-oa-record",        // 판정 근거 (감사 추적용)
  "abstract": null,                        // P1 에서만 채워짐. P2/P3 는 항상 null
  "linked_guidelines": ["C01"],            // 지침 상세 "관련 논문" 레일 매핑
  "summary": {                             // 우리 원저작 요약 (P2 에서 유일한 요약 경로)
    "status": "draft",                     // draft | in_review | published
    "body_ko": null,                       // published 전까지 사용자 노출 0
    "reviewer": null,                      // { name, affiliation, signed_off_at }
    "generated_at": null
  },
  "fetched_at": "2026-08-02",              // ISO 8601 date (KST 기준일)
  "official_url": "https://pubmed.ncbi.nlm.nih.gov/40123456/"
}
```

**타입 수준 가드**: `abstract` 필드는 `license_tier === 'P1'`이 아니면 쓰기 자체를 거부하는 validator를 파이프라인 입구에 둔다. 코드 리뷰가 아니라 스키마가 막게 한다.

---

## 3. 라이선스 판정 (P1/P2/P3)

판정 순서 — 위에서 걸리면 아래는 보지 않는다.

1. **PMC OA 서브셋 조회** — `oa_package` / 라이선스 필드가 CC 계열이면 **P1**
2. **efetch의 `<CopyrightInformation>`** 에 CC 표기가 있으면 **P1**
3. 출판사 도메인이 사내 차단 목록에 있으면 **P3**
4. 그 외 전부 **P2** (기본값이 가장 보수적인 쪽)

- 판정 근거를 `license_source`에 기록 — 나중에 분쟁 시 감사 추적이 된다.
- **불확실하면 P2.** P1로 올리는 것은 명시적 근거가 있을 때만.
- 라이선스는 변한다 → 90일마다 P1 항목 재검증 (가이드라인 Tier 1의 30일 재검증과 같은 사상).

---

## 4. 앱 노출 (신규 화면 0 — 기존 표면에만)

[IA_AND_FLOW_V3.md](./IA_AND_FLOW_V3.md) §5의 4지점 그대로:

1. **통합 검색 결과** — 지침 § 과 나란히, 분류 스트라이프(ref) + "논문" 배지 + 저널·연도
2. **지침/Topic 상세 하단** — "이 주제의 최근 논문 3건" (linked_guidelines 매핑)
3. **레퍼런스 탭 논문 섹션** — 내 분과 추천 피드(PP01 확장) + PubMed 직접 검색
4. **논문 상세** (`app/paper/[pmid].tsx` 기존) — 메타 + (P1이면 초록) + (published면 우리 요약) + 원문 링크 + 저널클럽 체크리스트(CP02)·EBM 계산기(ES01) 1탭 연결

**표시 규칙**
- 우리 요약과 원문 초록은 **시각적으로 명확히 구분**한다. 요약 블록에는 "GuideOne 요약 · 검토: {리뷰어}" 헤더를, 초록 블록에는 "원문 초록 · {라이선스}" 헤더를 둔다. 사용자가 무엇을 읽고 있는지 혼동하면 안 된다.
- `summary.status !== 'published'`면 요약 블록 자체를 렌더하지 않는다 (빈 상태 표시도 하지 않음).

---

## 5. 구현 순서 (트랙 C 확장 — X2 세분화)

| 라운드 | 산출 | 게이트 |
|---|---|---|
| **X2a** | E-utilities 클라이언트 + 캐시 + rate limit 준수(NLM 권고 3 req/s, API key 시 10) | 계약 테스트, 429 재시도 |
| **X2b** | 라이선스 판정기 `services/external/pubmed_license.py` (순수 함수) | P1/P2/P3 판정 테이블 테스트 |
| **X2c** | 수집 잡 + `content/papers/` 스키마 + validator(abstract 쓰기 가드) | 가드 위반 시 파이프라인 실패 테스트 |
| **X2d** | 지침 ↔ 논문 매핑 (MeSH·키워드) | 매핑 정밀도 수동 검수 20건 |
| **X2e** | 앱 노출 4지점 배선 | 페르소나 5 검증 · dead-link 0 |
| **X2f** | 요약 초안 생성 + 리뷰어 큐 (E 트랙 리뷰어 플로우 재사용) | AI 산출물 직접 노출 0 검증 |

X2f는 **리뷰어 네트워크 확보 후**에만 의미가 있다 (PRD §8의 임계 경로).

## 6. 하지 않을 것

- P2/P3 논문의 초록 저장·표시 (썸네일·부분 인용 포함)
- 원문 PDF 다운로드·보관
- AI 요약의 사용자 직접 노출 (리뷰어 사인오프 없이)
- 원문 표현을 옮긴 요약 (재서술만)
- 논문 기반 임상 권고 생성 (F250 — 우리는 "무엇이 보고되었나"까지만)
