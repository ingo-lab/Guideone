# R196 Wave 2 Synthesis — Research × Persona × Polish

> **3개 독립 입력 (R196 cycle)**:
> 1. `docs/research-wave2-2026.md` (NEW research, underserved segments + 2026 latest)
> 2. `docs/persona-wave2-r196.md` (잔존 54 detail + segment underserved)
> 3. `docs/validation-r4-final.md` + R196 polish commit (200/248 = 80.6%)

## Cross-validated Phase E 우선순위

3 input 모두 합의되는 feature 만 우선:

### 1. **NICU dose v2 + GA-corrected calculator 모듈** ⭐⭐⭐
- **Research L1** (NICU 한국 nomogram 부재 — 인턴/R1 안전 critical)
- **Persona top 1** (+15 personas → 84.2%, 안전 critical: 23주 600g 0.5mL 오차)
- **Persona cluster C** (NICU GA-corrected 4명 진성 + 신생아과 펠로우)
- **Cost**: moderate (Phase C 인프라 reuse) — 60-90분
- **Persona impact**: 10+ direct + spillover 5

### 2. **2025 한국 CPR Diff cards + date seed (Phase A.6 hotfix)** ⭐⭐⭐
- **Research L2** (CPR 1/29 5년만 전면 개정 — 모든 임상의 재학습)
- **Phase A "Recently Changed"** 인프라 이미 있음 (잘 맞음)
- **Cost**: light (~30분, schema 1줄 + date seed)
- **Persona impact**: viral — 거의 모든 페르소나가 CPR 영향

### 3. **Multi-Guideline View (β10)** ⭐⭐
- **Research L3** (다과병합 260만 다약제 65세+, multimorbidity 37.9-73.0%)
- **Persona cluster D** (multi-cond 12 진성 미해결)
- **Cost**: heavy (new paradigm — content + UI + interaction model)
- **Persona impact**: 12 direct + spillover (가정/내과 외래 60-95% compound)
- → **Phase F deferred** (별도 라운드)

### Tier 2 (R196+ secondary)

- **L4 임상연구자 통계 부담** + persona cluster B (연구자 13) — PubMed alert + 통계 cheat sheet + BibTeX export. Cost: heavy. Persona impact: 13. → **Phase G**
- **L5 메디게이트 백색공간** — 마케팅/포지셔닝 인사이트 (feature 아님)
- **β17+ emergent** (KMLE deck / PBL int'l xref / 발표 export / NICU GA / multi-cond flag) — small surgical 패치 (R196 polish 이미 부분 해결)

## R196 라운드 — 구현 순서

### Phase A.6 (light — 30분)
**2025 CPR 가이드라인 date seed + 자동 Recently Changed 배지 활성**
- `content/samples/guidelines-index.json` 의 CPR/심정지/소생술 entry 들 (~5-10개) 에 `published_date: 2026-01-29` + `last_revised_date: 2026-01-29` 추가
- 자동으로 "Recently Changed" 배지 노출 — 코드 변경 X
- R196 polish 와 묶음 commit 가능했지만 별도 commit 가독성 ↑

### Phase E (moderate — 60-90분)
**NICU dose v2 + GA helper**
- 새 calculator: Bili-Light cutoff (Bhutani nomogram), TPN starting, fluid daily, 발열 시 dose adjust
- `mobile/src/features/calc/nicu*.ts` 신규
- 신생아 GA-corrected age helper (post-menstrual age = GA + chronological)
- 23주 미숙아 ~ 40주 만삭 dose range table
- F250: "참고 용량", "참고 nomogram" 표현. Action verb X
- KSN / KSPN (대한신생아과학회) 추후 사인오프 — 일단 academic textbook 출처 (Nelson Pediatrics, Korean Pediatric textbook citations)
- New tests ~30

### Phase F (deferred — 별도 라운드)
**Multi-Guideline View (β10)**
- HTN+DM+CKD 같은 다과병합 compound 환자 외래 카드
- 약물 cross-check (DUR 와 별도) + dose collision 경고
- Cost: heavy → 별도 라운드

## 정확한 진행 plan

1. **Phase A.6 light hotfix**: CPR 가이드라인 date seed (직접 또는 작은 agent)
2. **Phase E NICU dose v2**: mobile-dev agent dispatch
3. 두 phase 완료 후 **Validation Round 5** — cumulative measure (200 + 15 + viral CPR impact)
4. 80.6% → ~88% 도달 예상 (Phase E +15, CPR badge widely visible)
5. Phase F (multi-guideline) deferred — saturation tail 도달

## SaMD / 저작권 가드

- NICU calculator: F250 통과 — "참고 용량", "참고 nomogram", "주의 모니터링" 만
- CPR date seed: 메타데이터만 — 본문 X
- 모든 phase F120 disclaimer 유지

## 본 R196 cycle 결론

```
R196 cycle = polish (200/248 80.6%) → A.6 CPR seed → E NICU → validation R5

예상 종착: ~88% friction reduction
잔존 ~30 = mostly OOC (연구자) + 시즌 carry + niche edge
→ Phase F (multi-guideline) 또는 Phase G (연구자 도구) 1개 더 후 saturation hard ceiling ~93%
→ 그 시점에 베타 출시 + real doctor feedback 수집
```
