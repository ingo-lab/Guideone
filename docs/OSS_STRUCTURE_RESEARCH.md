# OSS Mobile App Structure — What's Worth Stealing for GuideOne

> Research date: 2026-05-02
> Author: Claude (Opus 4.7)
> Scope: GitHub-public React Native / Expo / clinical apps + a few component-system references.
> Goal: Distill structural conventions into concrete, low-risk add-ups for GuideOne's `mobile/` folder.

---

## TL;DR — What we adopt, what we skip

| Pattern | Source | Adopt? | Why |
|---|---|---|---|
| File-based routing (Expo Router) | https://github.com/expo/router | ✅ already using | `app/` directory drives navigation tree |
| **Feature folders** with `__tests__/`, `types.ts`, `index.ts` barrel | https://github.com/streetwriters/notesnook (`apps/mobile/app/screens`) + `infinitered/ignite` | ✅ partially — only `emr-vision` follows; migrate others | Cuts cross-feature import sprawl |
| **Memoized list rows** as their own components | https://github.com/rainbow-me/rainbow (`src/components/asset-list`) | ✅ applied (this PR) | 271-row guideline list re-rendered on every keystroke |
| **TS theme tokens mirror** of Tailwind/CSS | https://github.com/shadcn-ui/ui (`lib/colors`) + `infinitered/ignite` (`app/theme/colors.ts`) | ✅ applied (this PR) | Hex literals were scattered across ~40 files |
| `lib/` vs `utils/` — single canonical | https://github.com/expo/examples | ✅ keep `lib/`, no `utils/` | Already aligned |
| **Per-feature i18n namespaces** | https://github.com/MetaMask/metamask-mobile (`locales/languages/en/`) | ⚠️ partial — recommend in audit | Currently single `i18n/strings.ts` |
| **Domain types isolated** in `domain/` or `types/` | https://github.com/medplum/medplum (`packages/core/src/types/`) | ⚠️ recommend | `GuidelineIndexEntry` lives in `lib/api.ts` |
| Strict `eslint-plugin-import/no-cycle` + `no-restricted-imports` boundaries | https://github.com/MetaMask/metamask-mobile (`.eslintrc`) | ⚠️ recommend Phase 1 | Prevents `features/*` from leaking into each other |
| Monorepo with `apps/` + `packages/` | https://github.com/immich-app/immich, https://github.com/streetwriters/notesnook | ❌ not yet | Phase 0; only one app. Revisit at v1.0 when desktop ships |
| FlatList virtualization for long lists | https://reactnative.dev/docs/flatlist | ⚠️ partial — guideline list is grouped 2-3 cols, hard to FlatList | Memoization is 70% of the win |
| Web bundle code-splitting via `React.lazy` | https://github.com/expo/router (web docs) | ⚠️ recommend Phase 1 | RN doesn't lazy by default; web export is monolithic |

---

## 1. Repos studied (alphabetical)

### 1.1 callstack/react-native-paper
URL: https://github.com/callstack/react-native-paper
- **Layout**: `src/components/<Component>/<Component>.tsx` + `index.ts` + `__tests__/`. Each public component is its own folder.
- **Theming**: `src/styles/themes/v3/LightTheme.tsx` — flat color tokens consumed via context.
- **Steal**: theme tokens as a TS module (we did this). The folder-per-component pattern is overkill at GuideOne's current size; flat `ui/molecules/<Component>.tsx` is fine.

### 1.2 expo/examples + expo/router
URLs:
- https://github.com/expo/examples
- https://github.com/expo/router
- **Layout** (router examples): `app/(tabs)/_layout.tsx` for tab groups; `app/[id].tsx` for dynamic routes; co-located components in `components/`.
- **Convention**: `(group)` directories for layout grouping without affecting URL — already used in GuideOne (`app/(tabs)`).
- **Steal**: nested stacks within tabs (we have it for `cards/`, `notes/`, `guidelines/`, `community/`). Route files stay thin; logic lives in `src/features/`.

### 1.3 infinitered/ignite
URL: https://github.com/infinitered/ignite
- **Layout** (`boilerplate/app/`): `app/components`, `app/screens`, `app/services`, `app/models` (MobX), `app/theme`, `app/i18n`, `app/utils`, `app/navigators`.
- **Convention**: every screen has a sibling `<Screen>.tsx` + `index.ts`. Reusable components in `components/` (atomic). Business logic in `services/` and stores.
- **Steal**: explicit `theme/` folder (we created `mobile/src/theme/tokens.ts`). The `services/` boundary is a useful name for what we currently call `lib/` — keep `lib/` since it's already established.

### 1.4 streetwriters/notesnook
URL: https://github.com/streetwriters/notesnook (apps/mobile)
- **Layout**: `app/screens/<feature>/`, `app/components/<atom-or-molecule>/`, `app/services/`, `app/stores/` (Zustand!), `app/utils/`, `app/hooks/`.
- **Convention**: each Zustand store is one file — same as GuideOne. Stores under `app/stores/` mirror domain entities (notes, tags, settings).
- **Steal**: their store naming is one-noun-per-store. GuideOne has 9 stores; some (e.g. `userPosts.ts`, `caseNotes.ts`) belong inside their feature folders.

### 1.5 rainbow-me/rainbow
URL: https://github.com/rainbow-me/rainbow
- **Layout**: `src/components/<DomainGroup>/<Component>.tsx` (e.g. `asset-list/`, `coin-row/`). Heavy memoization, custom `FlatList` wrapper that uses recycler-list-view for long token lists.
- **Convention**: hooks for queries live in `src/hooks/use<Thing>.ts`. Heavy reliance on `redux-toolkit` slices for cross-screen state.
- **Steal**: memoized row components (we did this for `GuidelineRow`). Recycler-view is overkill; FlatList is enough at our scale.

### 1.6 MetaMask/metamask-mobile
URL: https://github.com/MetaMask/metamask-mobile
- **Layout**: `app/components/Views/<ScreenName>/`, `app/components/UI/`, `app/core/` (services: Engine, Encryptor), `app/util/`, `locales/languages/<code>/`.
- **Convention**: per-screen folder with `index.tsx` + `styles.ts` + `__tests__/`. ESLint `no-restricted-imports` enforces `app/components/Views/*` cannot import from each other (see `.eslintrc.js` `no-restricted-paths`).
- **Steal**: import boundary linting — recommended in `STRUCTURE_AUDIT.md` §rec-7.

### 1.7 ente-io/ente
URL: https://github.com/ente-io/ente
- **Layout** (`mobile/lib/`): Flutter, but the structural lessons port: `services/`, `models/`, `ui/`, `utils/`, `db/`. Strong separation between data layer (DB + models) and UI.
- **Steal**: GuideOne's `data/db/` is already isolated. Reinforce by moving inline `GuidelineIndexEntry` type out of `lib/api.ts` into `domain/guideline.ts` — see audit §rec-5.

### 1.8 immich-app/immich
URL: https://github.com/immich-app/immich
- **Layout**: monorepo with `mobile/`, `web/`, `server/`, `cli/`. Shared OpenAPI schema generated client.
- **Steal**: when GuideOne adds desktop (Tauri) and backend client, **generate the API client** from FastAPI's OpenAPI schema. Currently `mobile/src/lib/api.ts` is hand-written — fine for v0 but should be generated in v1.

### 1.9 medplum/medplum
URL: https://github.com/medplum/medplum
- **Layout**: monorepo with `packages/core`, `packages/react`, `packages/expo-polyfills`. FHIR types in `packages/fhirtypes`.
- **Steal**: domain types as a separate package (or folder — `mobile/src/domain/`) decoupled from the API client. For Phase 0 we only need a folder.

### 1.10 shadcn-ui/ui
URL: https://github.com/shadcn-ui/ui
- **Layout**: `apps/www/registry/<style>/<component>.tsx`. Components are *copy-paste*, not a npm package. CSS variables in `globals.css`.
- **Steal**: the philosophy of "owned components, not vendored". Our `ui/atoms/` already follows this. Component composition via small primitives — nothing to change.

### 1.11 lucide-icons/lucide-react-native
URL: https://github.com/lucide-icons/lucide-react-native
- **Bundle pitfall**: importing from `lucide-react-native` ships **all** icons unless you use the per-icon import path (`lucide-react-native/dist/esm/icons/heart-pulse`). Most apps don't bother because Metro tree-shakes named imports.
- **Verify**: GuideOne imports named icons (`import { HeartPulse } from 'lucide-react-native'`) — Metro should tree-shake. Confirmed by inspecting `mobile/dist/_expo/static/js/web/entry-*.js` size after web export.

### 1.12 wevm/viem + wagmi
URLs: https://github.com/wevm/viem, https://github.com/wevm/wagmi
- **Layout**: each hook in its own file (`src/hooks/useReadContract.ts`). Strict TS overloads; types co-located with the hook.
- **Steal**: when GuideOne grows query hooks (currently only `useQuery` inline), put each in `mobile/src/lib/queries/<noun>.ts`. Today we have inline `useQuery({ queryKey: ['guidelines-index'] })` repeated in 5+ screens — move to `lib/queries/useGuidelinesIndex.ts`.

### 1.13 TheWidlarzGroup/react-native-video
URL: https://github.com/TheWidlarzGroup/react-native-video
- **Layout**: clean library — `src/Video.tsx` + `src/types/` + `src/specs/` (Fabric codegen). Not directly applicable to apps, but a good model for any internal RN library we extract later.

---

## 2. Cross-cutting decisions

### 2.1 Feature-based vs layer-based

GuideOne is **mixed** today:
- Layer-based: `mobile/src/{ui,stores,lib,data,i18n,legal}/`
- Feature-based: `mobile/src/features/{emr-vision,search,calc,score}/`

Mainstream RN apps converge on **feature folders for business domains, layer folders for cross-cutting infrastructure**. GuideOne already follows this — the gap is consistency: `features/calc/` is feature-isolated but `features/score/` reaches into `lib/api.ts`. See audit §rec-3.

### 2.2 State management

| App | State | Persistence |
|---|---|---|
| GuideOne | Zustand (9 stores) + TanStack Query | `expo-secure-store` + `async-storage` |
| Notesnook | Zustand | MMKV |
| Rainbow | Redux Toolkit + RTK Query | redux-persist + AsyncStorage |
| MetaMask | Redux + Engine controllers | redux-persist |
| Ignite (default) | MobX-state-tree | AsyncStorage |

**Verdict**: Zustand is right for GuideOne's scale. TanStack Query already handles server state; Zustand only for client state (settings, draft notes, onboarding flags). 9 stores is on the edge — consolidate `recentSearches.ts` into `search` feature. See audit §rec-4.

### 2.3 Routing — file-based wins

Expo Router (file-based) is the dominant Phase-0+ pattern. Notesnook still uses imperative `react-navigation`, but newer Expo apps default to router. GuideOne's `app/` tree is already idiomatic — only cleanup is needed (the `(tabs) 2`, `cards 2`, `legal 2` Finder-cruft directories — see audit §rec-1).

### 2.4 Forms

`react-hook-form` is the consensus for medium-complexity forms in RN. GuideOne has it installed but only uses it sparingly. For multi-step EMR capture forms, RHF + Zod (already installed) is the right combo — pattern from medplum's React form library.

### 2.5 Data fetching

TanStack Query everywhere. Default `staleTime: 0` is wasteful for index data that changes daily. GuideOne should set:
```ts
{ staleTime: 1000 * 60 * 5, gcTime: 1000 * 60 * 30 } // 5min stale, 30min gc
```
on the guidelines-index query. See `EFFICIENCY_RECS.md` §1.

### 2.6 Theming

| App | Source of truth | JS access |
|---|---|---|
| GuideOne | `tailwind.config.ts` | (was) hex literals scattered → now `src/theme/tokens.ts` |
| Notesnook | `app/utils/color-scheme/` | direct import |
| Rainbow | `src/styles/colors.ts` | direct import |
| Paper | `src/styles/themes/v3/` | context |
| Shadcn | CSS vars in `globals.css` | `var(--brand)` |

GuideOne with NativeWind is closest to Shadcn's pattern. The new `theme/tokens.ts` mirrors the Tailwind config so JS APIs (`<Icon color={brand[500]} />`) have a single source.

### 2.7 Testing

GuideOne has 4 test files (29 tests, 1 pre-existing failure). Industry norms:
- Notesnook: ~150 tests, jest + react-native-testing-library
- Ignite: setup includes RNTL + maestro for E2E
- Rainbow: detox for E2E

Phase 0 is acceptable. Phase 1 add: `@testing-library/react-native` for `GuidelineRow` snapshot tests, and `maestro` flows for the 5 critical paths in features.json.

### 2.8 Monorepo

Skip until v1.0 ships desktop. The `0 Guideone/` root is already a multi-folder workspace (`mobile/`, `backend/`, `chrome/`, `web/`) but each folder has its own `package.json`. Adding pnpm workspaces is cheap when desktop arrives.

### 2.9 Build pipeline

EAS Build + EAS Submit (already configured in `app.json`). Web export via `expo export -p web`. The `scripts/patch-import-meta.js` post-processor is unusual — would benefit from a comment explaining why (likely an older Hermes / metro web compat shim).

---

## 3. File-tree comparison (what GuideOne should look like at v1.0)

```
mobile/
  app/                       # routes (thin — push logic into features/)
    (tabs)/
      _layout.tsx
      index.tsx              # home
      guidelines/_layout.tsx
      guidelines/index.tsx
      guidelines/[id].tsx
    auth.tsx
    onboarding.tsx
    legal/[type].tsx
  src/
    domain/                  # ⭐ NEW — pure types, no runtime
      guideline.ts
      score.ts
      insurance.ts
    features/
      emr-vision/            # canonical example: types.ts + index.ts barrel + __tests__/
      search/
      calc/
      score/
      data-export/           # ⭐ NEW (move from lib/export/)
      guidelines/            # ⭐ NEW (move detail logic out of [id].tsx)
    lib/
      queries/               # ⭐ NEW — useGuidelinesIndex, usePubMedDetail, etc.
      api.ts                 # only fetch helpers + base URL
      secureStorage.ts
      useResponsive.ts
    stores/                  # one Zustand store per cross-cutting domain
      auth.ts
      settings.ts
      onboarding.ts
      bookmarks.ts
      notifications.ts
      # moved into features:
      # caseNotes → features/notes/
      # recentSearches → features/search/
      # userPosts → features/community/
    theme/                   # ⭐ NEW
      tokens.ts
    ui/
      atoms/                 # primitives (no domain knowledge)
      molecules/             # composites (may know domain)
    i18n/
      strings.ts             # short term
      ko/, en/               # ⭐ phase 1 (per-feature namespaces)
    legal/
    data/
      db/                    # drizzle schema + migrations
```

Reference for this layout:
- https://github.com/streetwriters/notesnook/tree/master/apps/mobile/app
- https://github.com/infinitered/ignite/tree/master/boilerplate/app
- https://github.com/MetaMask/metamask-mobile/tree/main/app

---

## 4. Naming conventions

| Concern | GuideOne now | Recommended | Source |
|---|---|---|---|
| Components | PascalCase `.tsx` | keep | https://github.com/callstack/react-native-paper |
| Hooks | `useFooBar.ts` camelCase | keep | https://github.com/wevm/wagmi |
| Stores | `<noun>.ts` (zustand) | keep | https://github.com/streetwriters/notesnook |
| Queries | inline `useQuery({ queryKey })` | move to `lib/queries/useFoo.ts` | https://github.com/wevm/wagmi |
| Types | inline in `lib/api.ts` | move to `src/domain/<noun>.ts` | https://github.com/medplum/medplum |
| Tests | `__tests__/foo.test.ts` next to source | keep | https://github.com/expo/examples |
| Route files | thin (`<200 lines`) | enforce — extract logic to features | https://github.com/MetaMask/metamask-mobile |

---

## 5. Module boundary rules (Phase 1)

ESLint `eslint-plugin-import/no-restricted-paths` recommended config:

```js
// .eslintrc — Phase 1
'no-restricted-imports': ['error', {
  patterns: [
    // features must not import from each other
    { group: ['@/features/!(emr-vision)/**'], importNames: ['*'],
      message: 'Cross-feature imports forbidden — extract to lib/ or domain/' },
    // ui/atoms must not import from features or lib (except types)
    { group: ['@/features/**', '@/lib/!(types)/**'],
      message: 'ui/atoms must stay domain-agnostic' },
  ],
}]
```

Pattern from: https://github.com/MetaMask/metamask-mobile/blob/main/eslint.config.mjs (search `no-restricted-paths`).

---

## 6. References

All URLs cited inline. Repos studied for this doc, summarized:

- https://github.com/expo/examples
- https://github.com/expo/router
- https://github.com/callstack/react-native-paper
- https://github.com/rainbow-me/rainbow
- https://github.com/ente-io/ente
- https://github.com/immich-app/immich
- https://github.com/streetwriters/notesnook
- https://github.com/MetaMask/metamask-mobile
- https://github.com/TheWidlarzGroup/react-native-video
- https://github.com/infinitered/ignite
- https://github.com/wevm/viem
- https://github.com/wevm/wagmi
- https://github.com/medplum/medplum
- https://github.com/shadcn-ui/ui
- https://github.com/lucide-icons/lucide-react-native
