# GuideOne Custom ESLint Rules (F350)

Four build-time linter rules enforcing F250 (SaMD avoidance) and F120 (disclaimer).

---

## Rules

### 1. `guideone/no-medical-action-verbs`

**목적 / Purpose:** Prevents Korean clinical action verbs from appearing in score/calc/app clinical components. Using verbs like 처방 or 권고 classifies the app as a Software Medical Device (SaMD) under Korean MFDS rules.

**Verbs detected:** `처방`, `권고`, `시행`, `투여`, `처치`

**Note:** `진단` is excluded — it functions as a noun ("diagnosis") too often to flag reliably without morphological analysis.

**Applied to:** `src/features/score/**`, `src/features/calc/**`, `app/scores/**`, `app/calc/**`

**Escape hatches:**
- String inside a `references` array — bibliographic citations are allowed
- String contains a negation phrase (`제공하지 않`, `아닙니다`, `의료인 책임`, etc.) — disclaimer text is allowed
- Add `// allowlist:` anywhere in the string literal to suppress one occurrence

**Error message:**
```
한국어 action verb '{verb}' 사용 — F250 SaMD 회피. references 인용 형태로 변경
Korean action verb forbidden in clinical decision components
```

---

### 2. `guideone/require-disclaimer-footer`

**목적 / Purpose:** Ensures every clinical app screen renders `<DisclaimerFooter />` (F120). Missing disclaimers are a compliance failure.

**Applied to:** `app/scores/**`, `app/calc/**`, `app/(tabs)/cards/**`, `app/notes/**`, `app/bookmarks.tsx`, `app/checklist/**`

**Skipped files:** `_layout`, `index`, `_sitemap`, `+not-found`, `modal`, `onboarding`, `prepare`, `lock`, and other utility screens.

**Detection:** Scans all `JSXOpeningElement` nodes; if any has name `DisclaimerFooter`, the file passes.

**Error message:**
```
F120 면책 footer 누락 — <DisclaimerFooter /> 추가
DisclaimerFooter required for clinical screens
```

---

### 3. `guideone/require-citation-source`

**목적 / Purpose:** When a string cites a Korean medical society guideline by year + society name, a URL must appear within 200 characters in the source file.

**Trigger pattern:** String contains `가이드라인` + a year (`\d{4}`) + a society keyword (`학회|협회|Society|KSC|KSN|KAFM|KAHFM`)

**Escape hatch:** Add a comment `allowlist: citation-source` anywhere in the file to suppress the entire file.

**Error message:**
```
학회 가이드라인 인용 시 URL 출처 필수
Society guideline citation requires source URL
```

---

### 4. `guideone/max-quote-length`

**목적 / Purpose:** Flags verbatim prose strings longer than 15 Korean words or 25 English words. Reproducing guideline text verbatim may infringe copyright.

**Exempt:**
- `references` arrays — academic bibliographic citations
- Formula strings containing clinical scoring notation (`(1)`, `≥`, `↑`, `+`)
- Strings containing `allowlist: max-quote`
- Strings under 120 characters (short labels, not quotes)

**Error message:**
```
직접 인용 15+ 단어 — 저작권 가드 (paraphrase 또는 deep-link)
Direct quote >15 words violates copyright safety
```

---

## Escape Hatch Summary

| Situation | What to do |
|---|---|
| Citation in `references` array | Already exempt automatically |
| Disclaimer text using `권고` | Negation phrases auto-detected |
| Clinical formula `formulaKo` | Formula symbols auto-detected |
| Single string exception | Add `// allowlist:` in the string |
| Whole file exception (rule 3) | Add `// allowlist: citation-source` comment |

## Running the rules

```bash
# Full lint (includes custom rules)
npm run lint

# Custom rules only
npm run lint:rules
```
