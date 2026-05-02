# EMR Memo → Guideline Auto-Match — Spec

> 작성: 2026-05-02 · Round 33 spec (Phase 1.5 of EMR Vision pipeline)
> Status: scaffold landed (Phase 0, pure JS) — LLM hint Phase 2.

## 한 줄

EMR 사진 → 디바이스 OCR → PHI 마스킹 → 구조화 추출 → **마스킹된 메모를 가이드라인 카탈로그(665건) 와 키워드/ICD-10 overlap 으로 매칭** → 상위 5건 deep-link.

## 왜 필요한가

EMR 포맷은 병원마다 다르고 (Hyper / OCS / EzCare / Asan / Samsung) 비정형. 사용자는 "이 환자에 어떤 가이드라인을 봐야 하지?" 를 즉시 알고 싶어함. PHI 노출 없이, 카탈로그 metadata 만으로 충분히 80% 매칭 가능 — 본문 RAG 는 Phase 2.

## 파이프라인

```
[capture.tsx]
   └→ extractEMR(image)                  // 디바이스 OCR + maskPHI
        └→ OCRResult { maskedText, fields, redactedFields }
              ├→ saveAsMemo(ocr) ─────→ { body, specialtyHint, icd10Hints }
              │                              └→ caseNotes.upsert (옵션)
              └→ matchGuidelines(memo, catalog)
                    └→ MatchResult[] (top-5)
                          └→ /(tabs)/guidelines/[id] (deep link)
```

**개인정보 경계**: `matchGuidelines` 입력은 *항상* 이미 마스킹된 텍스트. 원본 이미지 / 비마스킹 텍스트는 메모리 외 어떤 곳에도 흐르지 않음. 매처 자체는 순수 함수이므로 PHI 가 입력되더라도 외부 전송 0.

## 매칭 알고리즘 (Phase 0 — pure JS)

### 1. Tokenize 메모

- 한글: 2-gram + 단어 단위 (whitespace + 구두점)
- ASCII: lowercase, 단어 단위 (lab/drug 영문)
- ICD-like: `\b[A-Z]\d{2}(?:\.\d+)?\b` 직접 매칭 (E.g. `I10`, `E11.9`)

### 2. Stopword 제거

한국 의료 메모 빈출 비-매칭 단어 (병원·환자·확인·내원·NAD 등) 제거 — `STOPWORDS_KO` 상수.

### 3. 가이드라인별 점수

각 카탈로그 entry 에 대해:

| 신호 | 가중치 |
|---|---|
| `icd10_codes` exact match | **+5** per code |
| `keywords_ko` 토큰 overlap | **+3** per match |
| `title_ko` 토큰 substring | **+2** per match |
| `specialty_ko` 매칭 (specialtyHint 와) | **+1** |

소문자/유니코드 정규화. Title 매칭은 2글자 이상 토큰만.

### 4. Top 5 + score breakdown

`MatchResult { guideline, score, matchedTerms[] }` — `matchedTerms` 는 UI 에서 "왜 매칭됐는가" 를 보여주는 데 사용.

### Phase 2 (LLM hint, TODO)

`matchGuidelines` 호출 후 score < threshold 거나 동점 다수면 Anthropic Claude Haiku 에 마스킹 메모 + top-20 후보 title 만 보내 re-rank. zero-retention 헤더 필수. cost cap: 일 N 회.

## Failure modes

| Mode | Detection | Mitigation |
|---|---|---|
| OCR 빈 결과 | `maskedText.trim() === ''` | UI: "텍스트를 인식하지 못했어요. 다시 촬영해 주세요." |
| 매칭 0건 | `MatchResult[].length === 0` | UI: 빈 상태 카드 + 수동 검색 진입 |
| 모든 매칭 score < 3 | `top.score < 3` | UI: "낮은 신뢰도 — 참고만" 배지 |
| PHI 미마스킹 | `extractEMR` 단계 불변식 | 매처 단계에서 `looksLikePhi(memo)` 체크 후 dev warn |
| 카탈로그 비어있음 | `catalog.length === 0` | UI: 네트워크 에러 → 캐시된 guidelines fallback |

## Evaluation plan

1. **합성 sample** — 50 EMR-like 메모 (HTN / DM / CKD / pneumonia / sepsis / STEMI / asthma / stroke / GI bleed / depression 각 5건) — reviewer 정답 1-3 가이드라인 라벨링.
2. **Top-1 accuracy** ≥ 70%, **Top-5 recall** ≥ 90% 를 v1 release gate.
3. **False positive 비율** (관련 없는 가이드라인이 score > 3 으로 진입) ≤ 10%.
4. CI: `__tests__/matchGuidelines.test.ts` — HTN / DM / 혼합 / no-match 4 케이스 baseline.

## Privacy boundary 재확인

- 입력은 마스킹된 메모 only.
- 매처 = 디바이스 in-memory 순수 함수, 외부 전송 X.
- 카탈로그 fetch 만 네트워크 (`GET /api/v1/guidelines`) — 사용자 메모는 절대 backend 로 가지 않음.
- 결과 deep link click 시 official_url 외부 브라우저 진입 — 메모 텍스트 query string 으로 절대 보내지 않음.

## Open questions

- **OQ-M1** Tokenizer — 한국어 의학 용어 한글-영문 혼용 ("metformin 처방", "ARB 추가"). 현재 단순 split 으로 80%. mecab-ko 도입 시 정확도 +5% 예상 — Phase 1.5 후 측정.
- **OQ-M2** ICD-10 신뢰도 — EMR 화면에 진단코드 직접 노출되지 않는 케이스 (free text dx) 다수. ICD 매칭 자체가 sparse 신호. keywords_ko 가중치를 더 높여야 하나?
- **OQ-M3** Specialty hint 출처 — `extractEMR.fields` 의 `kind:'diagnosis'` 만으로 specialty 추정. 더 정확한 룰 필요 (icd10 prefix → specialty mapping table).
- **OQ-M4** Multi-condition 메모 — HTN+DM+CKD 동시 존재 시 top-5 가 한 specialty 에 편중. specialty diversity 보장 (specialty 당 최대 2건) 옵션 필요?

## v1 → v2

- v1 (현재): 마스킹된 메모 ↔ 카탈로그 metadata only. 본문 RAG X.
- v2 (M9+): pgvector 본문 chunk 임베딩 + 마스킹 메모 임베딩 cosine sim re-rank. zero-retention 옵션 활성.
