# SPEC: 외부 지식 소스 통합 (Radiopaedia 외)

> v1 · 2026-08-02 · 상위 문서: [PRD_K_UPTODATE.md](./PRD_K_UPTODATE.md) §3 Layer 1
> 원칙: 가이드라인과 동일한 **라이선스 티어 정책**을 적용한다 — 오픈 라이선스로 확인된 소스만 본문 저장·표시, 나머지는 메타데이터 + deep link. 소스가 늘어도 이 판정 구조는 불변.
> (가이드라인 티어 = [GUIDELINE_LICENSE_TIERS.md](./GUIDELINE_LICENSE_TIERS.md), 논문 티어 = [SPEC_PUBMED_PIPELINE.md](./SPEC_PUBMED_PIPELINE.md) §3)

---

## 1. 목표

검색·가이드라인 상세·회진 글랜스에서 "국내 지침 + 외부 참고자료"가 **한 결과 화면**에 나오게 한다. 예: "기흉" 검색 → 대한결핵및호흡기학회 지침 § + Radiopaedia 영상 케이스 링크 + PubMed 최신 리뷰 링크가 같은 리스트에.

## 2. 소스 라이선스 매트릭스 (통합 전 필수 확인)

| 소스 | 콘텐츠 | 라이선스/접근 | 우리의 접근 방식 | 리스크 |
|---|---|---|---|---|
| **Radiopaedia** | 영상의학 아티클 + 증례 (CT/MRI/X-ray) | 대부분 CC BY-NC-**SA** (비상업 조건). 공식 공개 API 없음 | **딥링크 + 자체 작성 메타만** (제목·모달리티·부위 태그). 이미지·본문 복제 절대 금지 — NC 조항이 상업 앱과 충돌 | 중 — 상업 제휴/허가 문의는 **사용자 액션** (partnership-coordinator). 허가 전까지 링크만 |
| **PubMed** | 서지 메타 + 초록 | NLM E-utilities 공개 API (무료, rate limit) | API 로 서지 메타 검색·표시 + 링크. 초록 전문 표시는 출판사 저작권 고려 — 제목·저자·저널·연도만 | 낮 — 이미 PP01 논문 피드 기반 |
| **KoreaMed / KMbase** | 국내 의학 서지 | KoreaMed 공개 검색 (KAMJE) | 서지 메타 + 링크. 크롤 대신 공식 인터페이스 우선 확인 | 낮 |
| **KDCA (질병관리청)** | 감염병 지침·법정감염병 | 공공저작물 (KOGL 유형 확인 필요) | 지침 = 기존 가이드라인 인덱스에 편입 (society="KDCA") | 낮 — KOGL 1유형이면 가장 자유로움 |
| **HIRA/심평원 공공데이터** | 급여 기준·수가 | 공공데이터포털 OpenAPI | 이미 OQ-1. F040/41·DR07 데이터의 공식 소스로 승격 | 낮 |
| **ClinicalTrials.gov / CRIS** | 임상시험 | 공개 API | 연구자 페르소나용 — research 탭에 메타 검색 | 낮 |
| **MSD 매뉴얼 (한국어)** | 일반 의학 요약 | 무료 열람이나 저작권 보유 | 딥링크만 (인덱스 후순위) | 낮 |

> ⚠️ 통합 착수 전 각 소스의 ToS 재확인이 게이트다 (라이선스는 변한다). 특히 Radiopaedia 는 "링크만이라도 명시 허가를 받아두는 것"이 안전 — LEGAL.md §5 체크리스트에 소스 추가 시 항목 신설.

## 3. 아키텍처 — Source Adapter 패턴

기존 검색이 이미 다형 소스(가이드라인·계산기·보험)를 합치므로, **어댑터 1개 = 소스 1개**로 일반화한다.

```typescript
// mobile/src/features/externalSources/types.ts
interface ExternalSourceAdapter {
  id: SourceId;                        // 'radiopaedia' | 'pubmed' | 'koreamed' | ...
  search(q: NormalizedQuery): Promise<ExternalRef[]>;  // 메타만
  attribution: SourceAttribution;      // 라이선스 고지·로고 규정 (화면 표기용)
  reachability: 'api' | 'metaIndex' | 'deepLinkOnly';
}

interface ExternalRef {
  sourceId: SourceId;
  title: string;
  url: string;              // 공식 딥링크 (dead-link 게이트 대상)
  meta: {                   // 소스별 얇은 메타 — 본문·이미지 절대 포함 금지 (타입 수준에서 body 필드 없음)
    modality?: string;      // radiopaedia: 'CT' | 'MRI' | ...
    journal?: string;       // pubmed
    year?: number;
    lang?: 'ko' | 'en';
  };
}
```

- **API 소스** (PubMed·HIRA·CRIS): backend `services/external/` 에서 프록시 + 캐시 (Upstash, TTL 24h) → 모바일은 backend 경유 (API key 은닉, rate limit 통합).
- **metaIndex 소스** (Radiopaedia·KoreaMed): 자체 작성 메타 인덱스 JSON (가이드라인 665 인덱스와 동일 파이프라인) — 번들 포함, 3-level fallback 그대로.
- **deepLinkOnly**: 검색어 → 소스 검색 URL 템플릿 ("Radiopaedia에서 검색" 행).

## 4. 노출 지점 (신규 화면 0 — 기존 표면에만)

1. **통합 검색**: 결과 리스트에 소스 뱃지 섹션 ("외부 참고자료"). 기존 F012 필터에 source 축 추가.
2. **가이드라인 상세**: related 레일 — 같은 주제 태그의 ExternalRef 3개 (CD01 캐디와 같은 위치 문법).
3. **회진 글랜스** (ROADMAP_GUIDELINE_SURFACING A3): 과별 top 가이드라인 옆에 영상 소견 확인용 Radiopaedia 링크 칩 (영상의학 로테이션·인턴 페르소나 직접 수혜).
4. **research 탭**: PubMed/CRIS 메타 검색 (PP01 확장).

## 5. 구현 순서 (라운드 단위 — ROADMAP_V2 트랙 C)

| 라운드 | 산출 | 게이트 |
|---|---|---|
| **X1** Adapter 스켈레톤 | types + registry + 검색 통합 지점 1곳 (통합 검색) + deepLinkOnly 모드 (전 소스 즉시 동작) | tsc 0 · 검색 회귀 0 |
| **X2** PubMed API | backend `services/external/pubmed.py` + 캐시 + 모바일 배선 | 계약 테스트 · rate limit 준수 |
| **X3** Radiopaedia 메타 인덱스 | 빈출 주제 100건 메타 수작업+스크립트 인덱스 (본문 0) + attribution 표기 | dead-link HEAD 체크 · LEGAL §5 체크리스트 |
| **X4** KDCA 편입 | 가이드라인 인덱스에 society="KDCA" 추가 (기존 파이프라인 재사용) | 기존 가이드라인 게이트 그대로 |
| **X5** 상세·글랜스 related 레일 | 노출 지점 2·3 배선 | 페르소나 5 검증 (user-facing) |

X1 이후 X2/X3/X4 는 상호 독립 — 병렬 트랙 가능 (Rule D).

## 6. 하지 않을 것

- 외부 소스 본문·이미지의 저장·캐시·썸네일 생성 (썸네일도 복제다).
- 소스 콘텐츠의 AI 요약 표시 (저작권 2차적저작물 + SaMD 이중 리스크).
- 비공식 스크레이핑 — reachability 는 공식 API·공개 검색 URL·자체 메타만.
