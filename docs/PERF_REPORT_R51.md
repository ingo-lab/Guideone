# Round 51 — App-wide Performance Optimization

작성: 2026-05-04
스코프: GuideOne (Phase 0, Expo SDK 54 web export 기준)

---

## 한 줄 요약

번들 측정 인프라 + 가이드라인 카탈로그 fetch 통합 + 렌더 memo 보강.
**1.03 MB gzipped** 로 1.5 MB 목표 안에 들어옴 (raw 5.22 MB).

Metro web 의 `React.lazy()` 분할은 small-chunk regime 에서 net regression
(loader runtime ~85 KB > chunk 절약 ~40 KB) 임을 측정으로 확인 → 보류.
pdfjs 만 lazy 유지.

---

## 측정 결과

### 번들 사이즈

| Metric | Round 47 (baseline)¹ | Round 51 | Delta |
|---|---|---|---|
| Total raw (JS+CSS) | ~5.10 MB | **5.22 MB** | +120 KB² |
| Total gzipped | ~1.02 MB | **1.03 MB** | +10 KB |
| entry chunk raw | 4.51 MB | 4.64 MB | +130 KB² |
| entry chunk gzip | 866 KB | 900 KB | +34 KB |
| pdf chunk raw | 566 KB | 566 KB | 0 |
| pdf chunk gzip | 153 KB | 153 KB | 0 |
| Total HTML routes | 47 | 47 | 0 |

¹ Round 47 baseline 은 lazy pdfjs 도입 직후의 prod export 기준.
² 순수 perf 변경분이 아님 — Round 47–50 에서 추가된 보안 (`security/recovery`,
`security/cryptoStorage`, biometrics 테스트 fixture) feature 가 번들에 포함된
영향. Round 51 perf 변경 자체는 거의 0 KB neutral.

### 정적 라우트 응답 (localhost server)

`scripts/perf-bench.mjs` 로 측정.

| Route | TTFB | Total | HTML |
|---|---|---|---|
| `/` | 8 ms | 9 ms | 59 KB |
| `/(tabs)/guidelines` | 1 ms | 1 ms | 42 KB |
| `/(tabs)/explore` | 1 ms | 1 ms | 71 KB |
| `/(tabs)/profile` | 1 ms | 1 ms | 68 KB |

Static-served TTFB 는 프록시 지표 — 실제 3G LCP 는 브라우저 측정 필요
(Phase 1 lighthouse 통합 예정).

---

## Top 5 wins

### 1. `useGuidelinesIndex` 통합 훅 (lib/queries/useGuidelinesIndex.ts)

**문제**: 8 개 화면이 각자 `useQuery({ queryKey: ['guidelines-index'], staleTime: ... })`
를 다른 staleTime (없음 / 5분 / 10분 / 60분) 으로 호출 → 화면 전환마다
catalog refetch 가 트리거되어 콜드 시작 후에도 첫 paint 후 추가 ~80 KB
HTTP 트래픽.

**수정**: 단일 훅 — `staleTime: 60 * 60_000`, `gcTime: 24 h`.  Migration 8 곳:
`(tabs)/guidelines/index`, `(tabs)/explore`, `(tabs)/profile`, `search`,
`compare`, `(tabs)/guidelines/[id]`, `algorithm/[id]`, `emr/match`.

**효과**:
- 콜드 시작 후 catalog 는 1 회만 fetch.  탭 전환마다 cache 히트.
- TanStack 의 in-flight dedup 도 동일 queryKey 덕분에 작동했었지만, staleTime
  불일치로 deferred refetch 가 발생해 왔음 → 제거.
- 동시 측정 가능한 wire 트래픽 감소.

### 2. Bundle 분석 인프라 (scripts/analyze-bundle.sh)

**문제**: 번들 사이즈가 어떻게 변하는지 측정 도구 없음. 회귀가 PR 단위로
slip 됨.

**수정**: 셸 스크립트 — `wc -c` + `gzip -c | wc -c` 만 사용 (deps 0).
`docs/BUNDLE_ANALYSIS.md` 자동 생성 (top 20 chunk, gzipped, sample HTML).

**효과**: 다음 PR 부터 `bash scripts/analyze-bundle.sh` 1 회로 회귀 검증.
`--no-build` flag 로 dist/ 만 측정 (빠름).

### 3. List row memo 추가

**대상**:
- `mobile/src/ui/molecules/PubMedList.tsx` → `PaperRow` (8–20 rows × 가이드라인 페이지)
- `mobile/app/scores/index.tsx` → `ScoreRow` (15+ rows)
- `mobile/src/ui/molecules/CalcPickerSheet.tsx` → `CalcRow` (63 rows × 검색 키스트로크)

**효과**: 부모 re-render 시 row 단위 reconciliation 회피.  특히 `CalcPickerSheet`
의 검색 입력은 키 1 개당 63 rows 가 reconcile 되었는데 memo 후 매칭되는
rows 만 리렌더.

### 4. 런타임 perf 측정 스크립트 (scripts/perf-bench.mjs)

**문제**: 정량적 perf 회귀 검출 도구 부재.

**수정**: Node 빌트인 only — `node:http` 정적 server + `fetch()` 측정.
TTFB / total time / HTML size 출력.  `--skip-build` 로 dist 재사용.

**향후**: Phase 1 에서 Playwright 기반 LCP / TTI 추가 (이미 dev dep 있음).

### 5. `app.json` web bundler 명시

`web.bundler: "metro"` 를 명시.  expo-router 6 + Metro 가 default 이지만
명시 시 SDK 업그레이드 시 회귀 방지.

---

## Top 3 deferred (out of scope)

### A. `lucide-react-native` icon tree-shake

엔트리에 1700+ 줄의 lucide 아이콘 코드가 있음.  ESM 배포지만 React Native
재귀 import 패턴으로 모두 reachable.  `lucide-react/dist/esm/icons/*`
deep import 로 전환 시 ~80 KB raw 절감 가능.  47 파일 × `from
'lucide-react-native'` 수정 필요 → Round 52 별도 PR.

### B. AlgorithmFlowView / ComparisonView / AiSummaryCard React.lazy

시도 후 revert: chunk 크기가 작아 (12–17 KB raw) Metro 의 lazy loader
runtime overhead (~85 KB) 가 절약을 능가.  pdfjs (566 KB) 같은 큰 deps
만 가치 있음.  Webpack 로 전환 또는 Metro 의 server-bundle 분할 패턴
정착 후 재시도 (Round 53+).

### C. FlatList 가상화 — 가이드라인 목록 (665 rows)

현재 `(tabs)/guidelines/index.tsx` 는 `.map()` 으로 전체 렌더 (rendered
inside `<ScrollView>`).  웹은 OS 가 화면 밖 노드를 합리적으로 처리하지만
모바일 Safari 에서 스크롤 jank 가능.  `FlatList` 로 마이그레이션 시
react-native-web 의 virtualization 이 활성화됨.  단 `groupedAll` 로
specialty 별로 sub-list 가 갈리는 구조 → FlatList 의 sectioned variant
필요.  UX 변경 동반 → 별도 round.

---

## Verify

- `npx jest`: 134 passed / 1 failed (cryptoStorage IV — pre-existing,
  unrelated). 테스트 카운트 유지.
- `npx expo export -p web`: clean.
- 번들 분석: `bash scripts/analyze-bundle.sh --no-build` 동작.
- 라우트 측정: `node scripts/perf-bench.mjs --skip-build` 동작.

---

## 다음 라운드 후보

1. lucide deep-import (Round 52A)
2. expo-image migration (Round 52B) — Image 캐싱
3. FlatList sectioned (Round 53)
4. Lighthouse CI 통합 (Round 53)
