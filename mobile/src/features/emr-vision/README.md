# emr-vision (feature module)

User photographs an EMR/PACS/외래 screen → device extracts structured clinical
fields → app suggests guidelines / scores / calculators. **No image is ever
persisted or uploaded raw.**

## Data flow (target architecture)

```
shutter (expo-camera)
  │  CapturedImage { uri, base64, width, height }
  ▼
on-device OCR (react-native-mlkit-text-recognition)
  │  rawText
  ▼
maskPHI(rawText)                    ← pure, tested
  │  { masked, redactedFields }
  ▼
draw black overlays on image at redactedFields bounding boxes
  │  maskedImageUri
  ▼
user confirm step ("PHI 모두 가려졌나요?")
  │
  ▼
Claude Sonnet + Vision (zero-retention)
  │  structured JSON
  ▼
EMRField[] → suggested guidelines / scores
  │
  ▼
discard image bytes (set base64=undefined, no fs write)
```

## Hard rules

1. **Never persist images.** No AsyncStorage, no expo-sqlite, no Sentry
   attachment. Bytes live only in JS heap during one extraction.
2. **Mask before egress.** Every string crossing process or network boundary
   must pass through `maskPHI()` first — including Sentry breadcrumbs and
   analytics events.
3. **Feature-flag gated.** `useSettingsStore.emrVisionEnabled` defaults to
   `false`. Only enabled for opt-in beta testers.
4. **License boundary.** Captured screens are user-owned medical records; we
   extract structured fields only and never redistribute screen images.
5. **No diagnosis output.** Field is `suggested_*` only; final clinical
   judgment stays with the user (see `docs/LEGAL.md` §SaMD).

## Files

- `types.ts` — public types
- `phiMask.ts` — regex masker (RRN, phone, email, patient_id)
- `extractEMR.ts` — Phase 0 mock, Phase 1 Claude Vision
- `useEmrCapture.ts` — camera permission + capture hook
- `__tests__/phiMask.test.ts` — Jest coverage of masker

## Phase 1 swap-in checklist

- [ ] `npx expo install expo-camera expo-image-manipulator`
- [ ] `npm i @anthropic-ai/sdk react-native-mlkit-text-recognition`
- [ ] Replace stub bodies in `useEmrCapture.ts` and `extractEMR.ts`
- [ ] Add Anthropic key handling via `expo-secure-store` (user-supplied key
      OR app-scoped key — see SPEC §"미해결 결정")
- [ ] Wire `app/emr/capture.tsx` confirm-step UI for manual mask additions
- [ ] Sentry beforeSend hook: drop any event whose `message` regex-matches
      a PHI pattern; verify via integration test
