---
name: guideone-design
description: Use this skill to generate well-branded interfaces and assets for GuideOne, either for production or throwaway prototypes / mocks / etc. Contains essential design guidelines, colors, type, fonts, assets, and UI kit components for prototyping.
user-invocable: true
---

Read the `README.md` file within this skill, and explore the other available files (`ICONOGRAPHY.md`, `colors_and_type.css`, `assets/`, `preview/`, `ui_kits/`).

GuideOne is a Korean clinical-companion app — Toss-style minimalism applied to a clinical reference tool. The voice is calm and never barks orders; the app **shows** scores and criteria, **never** prescribes. Three color systems live in parallel and must not mix: brand teal (trust), accent emerald (action), and the encoded clinical/coverage palettes.

If creating visual artifacts (slides, mocks, throwaway prototypes, etc.), copy assets out of `assets/` and create static HTML files for the user to view — link `colors_and_type.css` and load Lucide via the CDN snippet shown in `ICONOGRAPHY.md`. The Korean disclaimer footer (`교육·참고용 · 진료 판단은 의료진의 책임입니다`) is required on any clinical screen.

If working on production code, copy assets and read the rules here to become an expert in designing with this brand. Pretendard Variable for type, JetBrains Mono for code/numerics, line-only Lucide icons at stroke-width 2 (2.6 when focused), corner radius 20 px on cards / 9999 px on pills, shadows `sm` or `md` (never both with a border). Never use decorative emoji. Numbers always use `font-variant-numeric: tabular-nums`.

If the user invokes this skill without any other guidance, ask them what they want to build or design, ask some questions (audience, surface, clinical vs marketing, Korean / English / bilingual), and act as an expert designer who outputs HTML artifacts _or_ production code, depending on the need.
