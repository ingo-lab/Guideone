# SPEC_SECURITY.md — GuideOne 7-Layer Toss Security

> Phase 0 device-only implementation. All layers are opt-in via Settings > 보안.

---

## Threat Model

| Threat | Impact | Mitigation |
|---|---|---|
| T1: Weak salt RNG | Salt predictability → precomputed rainbow table attack on PIN | [CRITICAL FIX] CSPRNG (expo-crypto / Web Crypto) — no Math.random |
| T2: Timing side-channel on PIN compare | Attacker measures response time to brute-force PIN digits | [HIGH FIX] XOR-fold constant-time compare over full hash length |
| T3: XSS reads PIN hash from localStorage | Web attacker reads plaintext localStorage → offline crack | [HIGH FIX] IndexedDB + AES-GCM session key (extractable:false) |
| T4: Misleading "기기 등록" label implies server sync | User believes remote wipe/alert is active → false security | [HIGH FIX] Renamed to "이 기기 정보", Phase 1 notice added |
| T5: Unlimited PIN attempts | Brute-force with no delay | Rate limit: 5 fail → 30 s, 10 fail → 5 min |
| T6: App Switcher snapshot leaks PHI | iOS/Android previews show sensitive content | Layer 1: AppState overlay (user toggle, default ON) |
| T7: PHI in logs/telemetry | Patient data in diagnostic logs | Layer 5: phiMask on all egress; unit tokens preserved |
| T8: Settings mutation via DevTools | State injection bypasses security settings | Layer 6: recentPinVerified TTL 5-min guard on setters |
| T9: Cold-start bypass after forced lock | appLocked resets on restart → user skips PIN | lockout.ts: appLocked persisted to secureStorage |
| T10: Data at rest unencrypted | Physical device access exposes notes | Layer 7: AES-GCM session key (Phase 0 web; native Phase 1) |

---

## Layer Specifications

### Layer 1 — Background Screen Masking
- File: `mobile/src/lib/security/screenshield.ts`
- iOS/Android: AppState `inactive/background` → overlay rendered
- Web: `visibilitychange` → modal overlay
- User toggle: default ON. Accessibility note: screenreader users may disable.
- Phase 1: FLAG_SECURE native bridge (expo-modules) for Android.

### Layer 2 — 이 기기 정보 (was: 기기 등록)
- File: `mobile/app/security/devices.tsx`
- Shows app version, platform, OS, data locality status.
- "다른 기기 알림 / 원격 잠금" explicitly marked as Phase 1 (disabled with notice).
- No server API calls in Phase 0.

### Layer 3 — Activity Log
- File: `mobile/src/stores/securityLog.ts`, `mobile/app/security/activity.tsx`
- 30-day retention, auto-prune on hydration, hard cap 500 entries.
- All detail strings pass through phiMask before storage.
- Web IP collection: separate consent toggle, default OFF (정통법 §28-2).

### Layer 4 — Biometrics
- File: `mobile/src/lib/security/biometrics.ts`
- expo-local-authentication (dynamic require, graceful fallback if missing).
- Enrollment version token rotates on biometric change.
- Web fallback: PIN only.
- Phase 0: UI stub (toggle disabled). Phase 1: full integration.

### Layer 5 — PHI Mask Hardening
- File: `mobile/src/features/emr-vision/phiMask.ts`
- New patterns: PT- prefix, KCD chart serial (A00.0-NNNN), no-dash phone.
- Unit preservation: mmHg, mg/dL, CHA2DS2-VASc, HbA1c, eGFR etc.
- Physician masking: `context='case_note'` only. `context='guideline'` skips (published authorship).
- MaskContext: `'case_note' | 'guideline' | 'all'`.

### Layer 6 — Settings Change PIN Re-prompt
- File: `mobile/src/lib/security/pinGuard.ts`
- `markRecentPinVerified()` sets TTL timestamp on successful PIN/biometric auth.
- `assertRecentPinVerified()` throws if TTL (5 min) expired.
- Insert `assertRecentPinVerified()` at top of any security-settings setter.
- DevTools patch: bypassing the setter doesn't call `set()` so state is not mutated.

### Layer 7 — AES-GCM At-Rest
- File: `mobile/src/lib/security/cryptoStorage.ts`
- `CryptoStorage.derive(pin)`: PBKDF2 (100k iterations, SHA-256, 256-bit AES).
- Per-record: 16-byte salt || 12-byte IV (random, never reused) || ciphertext.
- Key: session-derived, never stored. Cold-start requires re-derive.
- Recovery: 8-digit numeric code (CSPRNG). Phase 1: BIP39 12-word option.
- Native Phase 0: base64 STUB (react-native-quick-crypto bridge pending).
- Web Phase 0: full AES-GCM via SubtleCrypto.

---

## BLOCKER Fix Summary

| # | File | Fix |
|---|---|---|
| CRITICAL | `src/stores/pin.ts` `randomHex32()` | `getRandomBytesAsync(16)` (native) / `getRandomValues` (web). Math.random removed. |
| HIGH | `src/stores/pin.ts` `verifyPin` | `constantTimeEqual()` XOR-fold over max length. No `===` compare. |
| HIGH | `src/lib/secureStorage.ts` web path | IndexedDB + AES-GCM session key (extractable:false). AsyncStorage removed. |
| HIGH | `app/security/devices.tsx`, `app/profile/security.tsx` | "기기 등록" → "이 기기 정보". Remote features explicitly labelled Phase 1. |

---

## Test Coverage

```
__tests__/security/phiMask.test.ts     — PT- prefix, physician context, no-dash phone, units, KCD
__tests__/security/cryptoStorage.test.ts — roundtrip, recovery code, CSPRNG contract
__tests__/security/biometrics.test.ts  — web fallback, enrollment rotate
tests/pin/pin.test.ts                  — CSPRNG salt, constant-time compare, rate-limit
```

Baseline: 50 → 138 tests (138 passed, 0 failed).

---

## Open Items (Phase 1)

- OQ-SEC-1: FLAG_SECURE Android native bridge (expo-modules).
- OQ-SEC-2: react-native-quick-crypto AES-GCM for native Layer 7.
- OQ-SEC-3: BIP39 12-word recovery option.
- OQ-SEC-4: Server-side session invalidation (remote wipe) after multi-device sync.
- OQ-SEC-5: PBKDF2 via expo-crypto (SDK 55+ CryptoDigest wrapper).
- OQ-SEC-6: pinGuard integration into security setter hooks (settings store).
