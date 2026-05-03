# PDF License Gate

> **상태**: v0.1. 2026-05-03. Round 46. Resolves `docs/SPEC_PDF_VIEWER.md` §7 OQ-1.
>
> 핵심 한 줄: **Phase 0 = 개인 사용 전부 통과 / Phase 1 = 재배포 안전 라이선스만 통과.**

---

## 1. 왜 게이트가 필요한가

GuideOne 의 `/static/assets/<id>/*.pdf` 는 학회 사이트에서 직접 다운로드한 원본 PDF 다. Phase 0 (개인 사용) 단계에서는 사용자 1인 디바이스에 그치므로 저작권 노출이 작다. 하지만 Phase 1 (베타 → 일반 배포) 부터는 학회 PDF 를 우리 백엔드가 *재배포* 하는 셈이므로:

- **DMCA takedown / 학회 cease-and-desist**: 출판물 ToS 위반 시 학회가 서비스 차단 요청 가능.
- **CLAUDE.md §저작권 회피 핵심 전략 위반**: "가이드라인 본문은 절대 DB·코드·시드에 저장 X". PDF 도 본문의 한 형태.
- **민형사 책임**: 영리 사용 (구독 출시 후) 시 손해배상 청구 위험.

게이트는 *Phase 1 진입 전에* 활성화되어야 하며, Phase 0 사용자 (= 현재 시점) 에는 영향이 없어야 한다.

---

## 2. Phase 별 동작 표

| 조건 | Phase 0 (`PDF_GATE_PHASE=0`, 기본값) | Phase 1 (`PDF_GATE_PHASE=1`) |
|---|---|---|
| `license_type ∈` allowlist | 200 + `pdf_url`, `gated=false` | 200 + `pdf_url`, `gated=true` |
| `license_type = UNKNOWN` | 200 + `pdf_url`, `gated=false` | **403 + `reason: license-unknown`** |
| `license_type = PROPRIETARY` 등 | 200 + `pdf_url`, `gated=false` | **403 + `reason: license-proprietary`** |
| 자산 없음 | 404 (manifest missing) | 404 (gate 통과 후 manifest missing) |
| 응답 헤더 | `X-PDF-License: <type>` | 동일 |

**Allowlist** (`backend/main.py` `PDF_LICENSE_ALLOWED`):

```
cc-by, cc-by-nd, kogl, public-domain,
PUBLIC_NURI, PUBLIC_NURI_CANDIDATE
```

`cc-by-nc` / `cc-by-nc-nd` 는 비영리 조항 때문에 베타 전용 제한이 필요하므로 *기본 allowlist 에 포함하지 않는다*. 향후 비영리 베타 채널을 분리할 때 별도 변수로 확장.

---

## 3. 응답 모양

### 3.1 200 (게이트 통과)

```json
{
  "guideline_id": "C01",
  "pdf_url": "http://api.example.com/static/assets/C01/file.pdf",
  "filename": "file.pdf",
  "license_type": "PUBLIC_NURI_CANDIDATE",
  "phase": 1,
  "gated": true
}
```

### 3.2 403 (Phase 1 차단)

```json
{
  "reason": "license-unknown",
  "message": "본 PDF 의 재배포 라이선스 검토 중입니다. 학회 공식 페이지에서 열람하세요.",
  "official_url": "https://www.koreanhypertension.org/...",
  "license_type": "UNKNOWN",
  "phase": 1
}
```

`reason` 두 가지: `license-unknown` (검토 미완료), `license-proprietary` (명시적 비공개).

응답 헤더에는 항상 `X-PDF-License: <license_type>` 가 붙는다. CDN 캐시 키 분기, 디버깅, opt-in 헤더 기반 클라이언트 분기에 사용 가능.

---

## 4. 모바일 클라이언트 동작

`mobile/src/lib/api.ts → fetchGuidelinePdfUrl()` 가 결과를 3-state discriminated union 으로 반환한다:

- `kind: 'ok'`     → `<PdfViewer>` 정상 렌더
- `kind: 'blocked'` → `<PdfLicenseBlocked>` empty state + "공식 페이지 열기" CTA
- `kind: 'missing'` → 토글 자체 미노출 (자산 없음)

`GuidelineReader.tsx → BodyShell` 은 `pdfUrl` 이 있을 때만 게이트를 probe (TanStack Query, 10분 staleTime). Phase 0 default 에선 항상 `kind:'ok'` 이므로 기존 동작과 100% 동일.

---

## 5. 마이그레이션 플랜 (Phase 0 → Phase 1)

`/api/v1/guidelines` catalog 의 `license_type` 분포 (2026-05-03 기준):

- `UNKNOWN`: 651개 (98%)
- `PUBLIC_NURI_CANDIDATE`: 14개 (2%)
- 나머지 (`cc-by`, `kogl` 등): 0개 — 미입력

**즉시 Phase 1 활성화 시** 99% 의 PDF 가 막힌다. 단계적 인입이 필수.

### 5.1 우선 작업 (Phase 1 활성화 전)

1. **Tier 1 100개 audit**: `priority >= 3` 인 가이드라인부터 학회 ToS / 저작권 표기 확인 → `license_type` 정정.
   - 한국 학회 다수 = `kogl` (공공누리) 또는 `cc-by-nc` 표기. ToS 페이지 직접 확인 필요.
   - 국제 (AHA/ACC, ESC, IDSA, KDIGO 등) = 대부분 `PROPRIETARY` (open access 제한적). NEJM/JAMA 게재된 본문은 명시적으로 제외.
   - PMC 논문 본문 또는 WHO/CDC 자료 = `public-domain`.
2. **`legal-counsel` 사인오프**: 변경 license_type 의 100개 중 무작위 10개 샘플 검토.
3. **카탈로그 빌더 검증**: `scripts/build-guidelines-index.mjs` 가 `license_type` 추출을 자동화하도록 갱신 — 수동 입력 의존도 ↓.

### 5.2 점진 인입

```bash
# Stage A: Phase 0 유지 (시험 환경에 게이트 코드만 배포, 외부 영향 없음)
# Stage B: 100개 Tier 1 audit 완료 → Phase 1 활성화 (UNKNOWN/PROPRIETARY 차단)
# Stage C: 200+ 가이드라인 audit 완료 → 차단 비율 < 30% 목표
```

`PDF_GATE_PHASE=1` 활성화는 학회 1차 audit 완료 후 dev → staging → prod 단계로 롤아웃. staging 에서 1주 모니터링 → 사용자 신고 0건 시 prod.

### 5.3 게이트 활성화 체크리스트

- [ ] Tier 1 100개 license_type 정정 완료 (audit log 보관)
- [ ] `legal-counsel` 사인오프 (10개 샘플)
- [ ] staging 에서 1주 모니터링 (403 비율 < 30%)
- [ ] `PdfLicenseBlocked` UX 카피 final review (Korean copy linguist 검토)
- [ ] CloudFront 응답 캐시 키에 `X-PDF-License` 포함 (CDN 다양성 대응)
- [ ] `docs/LEGAL.md` 에 게이트 활성화 일자 기록

---

## 6. 차단 미설정 리스크

게이트 없이 Phase 1 (베타 출시) 로 진입하면:

- **단기 (≤ 1개월)**: 학회 1~2곳 cease-and-desist. 즉시 PDF 전체 takedown 필요.
- **중기 (1~6개월)**: 트래픽 증가 → 학회 신고 증가 → DMCA 1회당 takedown 24~72시간 소요. 사용자 신뢰도 하락.
- **장기 (1년+)**: 영리 구독 출시 시 손해배상 청구 (저작권법 §125 → 권리자 청구액 추정). 보험사가 면책을 거부할 수 있음 (의도적 위반).

따라서 `PDF_GATE_PHASE=1` 기본값 변경은 **이 체크리스트 완료 후에만** 진행한다.

---

## 7. 확장 — 향후 작업

- **`license-review`** state: 403 대신 사용자 안내 + "검토 요청" 버튼 (학회 자료 제출 양식 링크).
- **Watermark overlay**: Phase 1 통과한 PDF 에도 "교육·참고용 — 저작권은 [학회] 에 있습니다" 반투명 배너 (UQ-PDF-2 와 통합).
- **Per-society opt-out**: 학회별 명시적 거부 시 catalog flag (`license_revoked: true`) 우선 차단.
- **Time-limited URLs**: PDF 직링크에 짧은 만료 토큰 (`?token=...&exp=...`) 부여하여 외부 인덱싱 방지.

`docs/SPEC_PDF_VIEWER.md` §7 OQ-1, OQ-2 와 함께 update.
