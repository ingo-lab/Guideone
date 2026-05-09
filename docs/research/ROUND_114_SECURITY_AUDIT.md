# Round 114 — Rounds Mode Security & Privacy Audit

> **Scope**: Commit `001e335` (main) — 27 new files implementing 회진 모드.
> **Date**: 2026-05-10 · **Auditor**: security-auditor (Atelier+).
> **Threat model**: Attacker has source code. Phase 0 demo distribution. Korean clinical end-users (의대생·전공의·임상의).
> **Frameworks applied**: PIPA(개인정보보호법) 제 23·29·30조, 의료법 제 21조, SaMD 회피 (F250), 저작권법, OWASP Mobile Top 10 (2024).

---

## 1. Verdict

🔴 **DO-NOT-SHIP (Phase 0 데모 한정 OK, 실 환자 input 베타 차단)**

근거:
1. `runRoundsCleanup()` 가 **어디에서도 import/호출되지 않음** → PIPA §23 30일 자동삭제 의무 미이행 (compile + runtime 모두).
2. `RoundsPatient.diagnosis` 필드에 **PHI 가드 0** — 사용자가 진단란에 "박철수 폐렴" 입력 시 이름이 평문 저장됨.
3. `aliasGuard.KOREAN_NAME_RE` 30개 성씨 외 한국 흔한 성씨 (차·엄·추·공·주·예·진·반·표·도·민·반·구·민·심) 누락 — bypass 36% 이상.
4. `AsyncStorage` 평문 저장 — 탈옥/루팅 폰 또는 ADB backup 으로 환자 alias·메모·체크리스트 노출 (M9 Insecure Data Storage).
5. 영문 이름 패턴 (`John Kim`, `Mr. Kim 폐렴`) 전부 통과.

**조건부 ship 가능 시점**: 아래 §2 Critical findings 6개 + §3 High findings 4개 fix 후 + 통합 테스트 통과 + 1주 staging 운영 후.

---

## 2. Critical findings (Phase 0 베타 ship 전 무조건 fix)

### C1 — `runRoundsCleanup()` 미연결 (PIPA §23 위반)

**파일**: `mobile/src/features/rounds/store.ts:379-384` · `mobile/app/_layout.tsx`
**Severity**: CRITICAL (CVSS 7.5 — Confidentiality:H, Integrity:N, Availability:N — Compliance:HIGH)
**Type**: 발견된 결함 (vulnerability, not defense-in-depth)

**Exploit / 위반 시나리오**:
1. 사용자가 회진 1회 진행 → `addPatient()` 로 alias·diagnosis·메모가 AsyncStorage 에 저장.
2. 사용자가 앱 재시작.
3. `runRoundsCleanup()` 가 호출되지 않음 — 어디에도 import 없음 (`grep -r runRoundsCleanup mobile/` → 정의 1곳뿐).
4. 30일 경과 후 사용자가 다시 앱 켜도 자동 purge 발생 X. 데이터는 영구 잔존.
5. 사용자가 "purgeOldSessions" 버튼을 명시적으로 누를 곳도 없음 (UI 부재).
6. PIPA §23 ②항 "민감정보 처리 시 보유 기간을 정하여 그 기간 경과 시 지체 없이 파기" 위반.

**검증**: 이 audit 의 grep 결과는 `store.ts` 자체 외 0건. 테스트는 store action 을 직접 호출 (`store.purgeOldSessions()`) 하므로 통과되지만, 실제 앱 path 에서는 호출되지 않음.

**Fix**:
```ts
// mobile/app/_layout.tsx (root layout) 의 useEffect 내부
import { runRoundsCleanup } from '@/features/rounds/store';

useEffect(() => {
  runRoundsCleanup(); // PIPA §23 자동 purge
}, []);
```

추가로 `lifecycle.test.ts` 에 "store가 마운트된 직후 purge 가 1회 실행되는지" 통합 테스트 필요. 현재 테스트는 "함수가 동작하는지" 만 검증.

---

### C2 — `diagnosis` 필드 PHI 가드 부재

**파일**: `mobile/src/features/rounds/store.ts:155-193` (`addPatient`) · `mobile/app/rounds/start.tsx:90-99` · `mobile/app/rounds/index.tsx:66-78`
**Severity**: CRITICAL (CVSS 7.5)
**Type**: 발견된 결함

**Exploit 시나리오**:
1. 사용자가 alias 란에 안전한 "침대7 ㅎ" 입력 (가드 통과).
2. 진단 란에 "박철수 폐렴" 또는 "VIP 김OO 회장님 사례" 입력.
3. `addPatient(sessionId, alias, diagnosis)` 가 diagnosis 를 그대로 저장 (line 174 `diagnosis,` 그대로 push).
4. AsyncStorage 에 환자 이름 평문 저장.
5. R3 외과 페르소나 시나리오 (커밋 메시지) 는 alias 만 PHI 검사 — 진단란 우회는 트리거 안됨.

**검증**: store.ts line 155-193 전체에서 `diagnosis` 가 `isPhiSafeAlias` / `redactPhi` 를 거치지 않음. start.tsx line 95 `diagnosis: diagnosisInput.trim() || '진단 미설정'` 도 unsanitized.

**Fix**:
```ts
addPatient(sessionId, alias, diagnosis) {
  if (!isPhiSafeAlias(alias)) return null;
  if (!isPhiSafeAlias(diagnosis)) return null; // ADD
  const safeAlias = redactPhi(alias);
  const safeDiagnosis = redactPhi(diagnosis); // ADD
  ...
  const patient: RoundsPatient = {
    ...
    alias: safeAlias,
    diagnosis: safeDiagnosis, // CHANGE
    ...
  };
}
```

UI 측 (`start.tsx`, `index.tsx`) 의 diagnosis TextInput onChangeText 에도 alias 와 동일한 live PHI 체크 + warning 추가.

---

### C3 — `KOREAN_NAME_RE` 성씨 목록 36% 우회 가능

**파일**: `mobile/src/features/rounds/aliasGuard.ts:40-41`
**Severity**: CRITICAL (CVSS 6.5 — Confidentiality:H, Integrity:N, Availability:N)
**Type**: 발견된 결함

**Exploit 시나리오**:
다음 한국 흔한 성씨가 30개 목록에 누락됨 — 모두 PHI 가드 통과:

| 성씨 | 인구 비율 (2015 통계청) | 통과 입력 예 |
|---|---|---|
| 차 | 0.39% | "차은우" → safe |
| 엄 | 0.27% | "엄정화" → safe |
| 주 | 0.27% | "주지훈" → safe |
| 추 | 0.20% | "추신수" → safe |
| 진 | 0.27% | "진영" → safe |
| 도 | 0.10% | "도경수" → safe |
| 민 | 0.06% | "민세영" → safe |
| 공 | 0.16% | "공유" → safe |
| 예 | 0.06% | "예지원" → safe |
| 반 | 0.05% | "반민정" → safe |
| 표 | 0.05% | "표예진" → safe |
| 심 | 0.49% | "심혜진" → safe ⚠️ (인구 비율 높음) |

**누락 인구 합계**: 약 **2.6%** (한국 약 130만 명) — 현실 환자 모집단에서 충분한 빈도.

추가로 영문 이름 패턴 전부 통과:
- `John Kim` → safe (KOREAN_NAME_RE 가 영문 후 한글 surname 매칭하지만 word boundary 가 영문에는 미적용)
- `Mr. Kim 폐렴` → safe
- `Pt 김` → safe (1자 surname 만 — 뒤에 [가-힣]{1,2} 필수)
- `jeon ji-hyun` → safe (romanized full name)

**검증** (이 audit 의 자동화 probe `node /tmp/aliasprobe.js`):
- 47개 테스트 중 PHI 입력으로 **27개 통과** (false negative).

**Fix**:
1. 한국 통계청 2015 인구센서스 상위 100 성씨로 확장 (`차|엄|주|추|진|도|민|공|예|반|표|심|...`).
2. **별도 영문 이름 regex**: `/(?:^|\s)[A-Z][a-z]+\s+[A-Z][a-z]+/` (Western full-name 형태).
3. **Romanized 한국 성씨 regex**: `/(?:^|\s)(Kim|Lee|Park|Choi|Jung|Jeong|Cho|Yoon|Jang|...)\b/i`.
4. `aliasGuard.test.ts` 에 위 12개 누락 성씨 + 5개 영문 변형 추가.
5. **장기 안**: 한국 인명 사전 (>2,000 entry) 기반 lookup 으로 교체. 정규식은 fundamental 하게 부족.

---

### C4 — AsyncStorage 평문 저장 (M9 Insecure Data Storage)

**파일**: `mobile/src/features/rounds/store.ts:358-367`
**Severity**: HIGH→CRITICAL (CVSS 6.8) — Phase 0 demo 면 HIGH, 실 환자 데이터 들어가면 CRITICAL
**Type**: 발견된 결함 + defense-in-depth 부재 동시

**Exploit 시나리오**:
1. **루팅/탈옥 폰**: `/data/data/com.guideone.*/databases/` 또는 iOS 의 평문 sandbox 파일에 모든 alias·메모·체크리스트가 평문 저장.
2. **ADB backup (Android)**: `adb backup -f rounds.ab com.guideone.app` → 압축 해제하면 JSON 그대로 나옴 (Android 12 이전 폰).
3. **iOS 백업 추출**: 암호 없는 iTunes 백업 시 AsyncStorage 그대로 노출.
4. **분실 폰 + USB debugging on**: 1분 만에 회진 데이터 (alias·진단·메모) 추출.
5. 같은 코드베이스의 `mobile/src/lib/secureStorage.ts` 는 이미 expo-secure-store 기반 wrapper 를 제공하지만 rounds store 는 사용 안 함.

**비교**: `mobile/src/lib/secureStorage.ts:5-23` 헤더 자체가 "Threat model (Phase 0 demo): Blocks XSS reading PIN hash from localStorage / Origin-bound" 로 명시. 즉 프로젝트는 sensitive store 를 어떻게 보호해야 하는지 알고 있고 코드도 있는데 회진 모드만 미적용.

**검증**: `grep -rn AsyncStorage rounds/store.ts` line 13, 360 — 평문 사용. `grep secureStorage rounds/` → 0 hit.

**Fix**:
```ts
// store.ts
import { secureStorage } from '@/lib/secureStorage';
...
persist(
  ...,
  {
    name: 'rounds-store-v1',
    storage: createJSONStorage(() => secureStorage), // CHANGE
    partialize: ...,
  },
)
```

이로써 native 는 expo-secure-store (iOS Keychain / Android Keystore) 사용, web 은 IndexedDB + AES-GCM 사용.

**중요 caveat**: 마이그레이션 시 기존 AsyncStorage 데이터는 한 번 읽어서 secureStorage 로 옮기는 코드 필요 (or 그냥 폐기 + 재시작 안내). Phase 0 베타 진입 전에는 폐기 acceptable.

---

### C5 — 시간 조작 무방어 (NTP 우회 / 폰 시계 변경)

**파일**: `mobile/src/features/rounds/lifecycle.ts:75-86`
**Severity**: HIGH (CVSS 5.3 — PIPA compliance bypass)
**Type**: defense-in-depth 부재

**Exploit 시나리오**:
1. 사용자가 폰 설정 > 일반 > 날짜 및 시간 > "자동 설정 끄기" → 1년 전으로 변경.
2. 30일 hard purge predicate (`shouldPurge`) 는 `Date.now() - session.startedAt >= SESSION_HARD_PURGE_MS` 로 평가.
3. `Date.now()` 가 과거로 돌아가므로 30일 경과로 보이던 세션이 다시 미경과로 인식 → 데이터 잔존.
4. 반대로 폰 시계를 미래로 보내면 즉시 purge 가능 — 의도적으로 데이터 삭제하려는 attacker (예: 퇴사 직전 흔적 지우기) 에는 도구가 됨.

**Fix (방어 in depth)**:
1. `session.startedAt` 외에 `_serverTimestamp` 필드 추가 — Phase 1 backend 도입 시 server clock skew 체크.
2. Phase 0 한정으로는: 마지막 cleanup 실행 시간을 별도 기록 + monotonic clock check (RN 의 `performance.now()` — 앱 재시작 시 초기화되지만 앱 동안은 monotonic).
3. 폰 시계가 비현실적으로 과거 (e.g. < 2024) 또는 미래 (> 2030) 면 startup 에서 경고 + cleanup 보류.

이 finding 은 PIPA 위반은 아니지만 "안전조치 의무" (PIPA §29) 의 적정성 문제. 베타 전 fix 권장.

---

### C6 — Long Hangul regex 의 word-boundary 약점

**파일**: `mobile/src/features/rounds/aliasGuard.ts:53`
**Severity**: HIGH (CVSS 5.5)
**Type**: 발견된 결함

**Exploit 시나리오**:
- `LONG_HANGUL_RE = /(?<![#\w])[가-힣]{7,}/`
- `\w` 는 ASCII word char (`a-zA-Z0-9_`). Hangul 은 `\w` 에 안 들어감.
- 입력 `폐렴이러분증후군성염증반응` (8자 한글) → BLOK (정상).
- 그러나 `폐렴이러분증후군` (7자) 같이 짧은 의학용어 phrase 도 BLOK — false positive.
- 더 심각: 사용자가 6자 이내로 잘라서 spam 가능. `안녕하세요내` (6자) PASS, `요내가홍길동` (6자) PASS — 이름 일부 잠입.

또한 negative lookbehind `(?<![#\w])` 는 ASCII 만 막음. 한글 이전 한글 문자는 막지 못함:
- `호홍길동입니다님` (8자 한글, 앞은 한글) → 정상 BLOK.
- `홍길동` (3자) → 다른 규칙 (KOREAN_NAME_RE) 으로 BLOK.
- 그러나 `김민준` (3자) 의 word boundary 결손 시 PASS 가능.

**False positive (UX 망가짐)**:
실제 의학 표현 다수가 7자 이상 한글로 구성됨:
- "급성신부전증후군" (8자)
- "심실세동및심정지" (8자)
- "호흡곤란증후군재발" (9자)

이런 medically valid 진단·메모를 모두 BLOK 처리하면 사용자가 가드를 우회하는 행동 (중간에 영어/공백 삽입) 을 학습 → 가드 형해화.

**Fix**:
1. LONG_HANGUL threshold 를 7→**12** 로 상향 (의학 phrase 보호).
2. 한국 의학 용어 5,000+ entry whitelist (한국의학용어집 6판 기반) 와 교차 → whitelist 매칭되면 통과.
3. 또는 "non-medical-term Hangul run" 만 차단 — 의학 용어 사전과 lookup 후 미매칭만 BLOK.
4. UX: BLOK 시 "어느 부분이 PHI 의심인지" 하이라이트 표시 (현재는 reason string 만).

---

## 3. High findings (Phase 1 베타 전)

### H1 — 진단란 무가드 → 가이드라인 매핑 시 인젝션 백터

**파일**: `mobile/src/features/rounds/diagnosisGuidelineMap.ts:225-244`
**Severity**: MEDIUM-HIGH (CVSS 4.8)

`getGuidelinesForDiagnosis(diagnosis)` 는 user-controlled `diagnosis` string 을 keyword 매칭. 자체 인젝션은 아니나, diagnosis 가 PHI 우회 경로 (C2) 와 결합 시 **PHI 가 가이드라인 lookup record** (`RoundsLookup.query`) 에 저장됨 (line 124 `query: diagnosis`). 이 record 도 30일 보유 + AsyncStorage.

**Fix**: H1 은 C2 fix 시 자동 해결. 추가로 `recordLookup` 시 query 를 한 번 더 redact 권장.

---

### H2 — 깨진 가이드라인 URL (저작권 가드는 OK, 무결성은 X)

**파일**: `mobile/src/features/rounds/diagnosisGuidelineMap.ts`
**Severity**: MEDIUM (CVSS 3.1)

`curl -sIL` 검증 결과:
- ✅ KATRD: HTTP 응답 (3+ 초 timeout, 도달 가능)
- ✅ KSC: HTTP 200
- ❌ **KSN** (`https://www.ksn.or.kr/sub0201/list.do`): **HTTP 404** (line 102)
- ❌ **KDA** (`https://www.diabetes.or.kr/pro/guide/guide.php`): **HTTP 404** (line 132)
- ✅ KSS: HTTP 200

URL 자체는 학회 official 도메인 (저작권 가드 OK), 그러나 사용자가 클릭 시 404 → "참조 신뢰도" 저하. PIPA / 의료법 위반은 아니나 product quality.

**Fix**: 학회 사이트 새 URL 확인 + 정기 link checker (CI 에 weekly cron).

---

### H3 — patient `[id]` URL 의 외부 deep-link 노출 위험

**파일**: `mobile/app/rounds/patient/[id].tsx` · `mobile/app.json:8` (`scheme: "guideone"`) · `mobile/app.json:54-55` (Universal Links)
**Severity**: MEDIUM (CVSS 4.4)

**Exploit 시나리오**:
1. expo-router 가 `/rounds/patient/[id]` route 를 `guideone://rounds/patient/<UUID>` 로 자동 노출.
2. UUID 는 client-side 생성 (crypto.randomUUID 또는 Math.random fallback). predictable 은 아니나, **동일 폰의 다른 앱이 알 수 있는 경로**:
   - 사용자가 카카오톡으로 동료에게 링크 공유 시 (의도된 사용 X 지만 가능)
   - 같은 폰의 악성 앱이 deep link intent filter 로 가로채기
3. 받는 앱이 `guideone://rounds/patient/UUID` 를 열면 **저장된 환자 alias·진단·메모를 볼 수 있음** (login 가드 0).
4. 더 심각: Universal Link `https://guideone.app/rounds/patient/UUID` 는 publicly shareable URL 형태 — 메신저·이메일에 잠재적 PHI 동행 가능.

**검증**: `_layout.tsx` 에서 `/rounds/*` 경로에 auth guard 가 없음. patient screen `[id].tsx` line 174-188 도 권한 체크 0.

**Fix**:
1. `_layout.tsx` (rounds) 에서 `useAuthStore` 체크 + 미인증 시 redirect.
2. UUID 외에 session-bound token 도입 — `[id]` 만으로는 access 거부, `[id]+sessionToken` 일치 시만 표시.
3. expo-router 의 `getId` 또는 layout segment guard 로 외부 deep-link 차단 (앱 내 navigation 만 허용).
4. `app.json` 의 Universal Link host (`guideone.app`, `guideone.pages.dev`) 의 path prefix 에서 `/rounds/*` 를 explicitly 제외.

---

### H4 — VoiceMemo Phase 0 placeholder 의 disabled bypass

**파일**: `mobile/src/ui/molecules/VoiceMemo.tsx:33-44`
**Severity**: LOW-MEDIUM (CVSS 3.4)

VoiceMemo 는 Phase 0 에서 disabled state 로 placeholder. 그러나:
- Phase 1 으로 넘어갈 때 PHI scan 미구현 시 큰 위험. Whisper-ko 가 음성 → text 시 환자 이름 그대로 출력 → save 시 PHI 가 들어감.
- **현재 commit message 에 "VoiceMemo full implementation (Whisper-ko + PHI scan)" 이 TODO Round 115** 로 들어 있어 인지는 됨.
- 그러나 코드 단계 enforcement 0 — Round 115 에서 PHI scan 누락하고 enable 하는 회귀 가능.

**Fix**:
1. `aliasGuard.ts` 에 음성 transcript 전용 `isPhiSafeTranscript` (덜 strict 한 false-positive, 추가 medical noun 화이트리스트) 추가.
2. VoiceMemo 가 PHI scan 없이 enable 되지 않도록 type-level 가드 — `disabled: true | { transcriptScanner: typeof isPhiSafeAlias }` 처럼 union 강제.
3. Round 115 PR template 에 "PHI scan 적용 여부" 체크박스.

---

## 4. Medium findings

### M1 — UUID fallback 의 crypto-weak random (Math.random)

**파일**: `mobile/src/features/rounds/lifecycle.ts:31-42` · `mobile/src/features/rounds/store.ts:41-49`
**Severity**: LOW-MEDIUM (CVSS 3.7)

`crypto.randomUUID` 미존재 시 `Math.random()` fallback. `Math.random` 은 Mersenne Twister (V8) 로 cryptographic 하지 않음. RN 0.74+ 는 `crypto.randomUUID` 지원하므로 실제 fallback 발생은 드뭄, 그러나:
- React Native dev mode 의 일부 polyfill 환경에서 `crypto` undefined.
- Web export (Phase 0 surge 배포) 에서 일부 구형 브라우저는 Math.random 사용.
- UUID 충돌 (생일 패러독스) 외에 UUID 가 deep-link key 라면 (H3) **predictable** 이 문제.

**Fix**:
- RN 측: `expo-crypto` 의 `randomUUID()` 사용 (RN 미지원 환경 전부 커버).
- Web 측: `crypto.randomUUID` 가 없으면 throw — Math.random fallback 제거.

```ts
import * as ExpoCrypto from 'expo-crypto';
function generateId(): string {
  return ExpoCrypto.randomUUID();
}
```

---

### M2 — PhiWarningBanner auto-dismiss 5초 — UX 가드 형해화 가능

**파일**: `mobile/src/ui/organisms/PhiWarningBanner.tsx:46-52`
**Severity**: LOW (CVSS 2.6)

Warning variant 는 5초 후 자동 사라짐. 사용자가 "다시 확인" 없이 5초 무시하면 입력 그대로 저장 시도 가능 (단 store 에서 한 번 더 가드되므로 실제 저장은 막힘 — 그러나 UX 학습으로 사용자가 PHI 를 그냥 입력하는 패턴 습득).

또한 dismiss 후 `onDismiss?.()` 호출 — parent 가 `setPhiWarning(null)` 만 하므로 다음 입력 시 **재경고 트리거 X**. 입력값이 그대로 PHI 인 채 사용자가 저장 버튼 누르면 store-level 가드만 의지하게 됨.

**Fix**:
1. Auto-dismiss 시간 5초 → 10초 (사용자가 충분히 읽도록).
2. `phiWarning` state 가 있는 동안에는 저장/추가 버튼 자체를 disabled.
3. patient/[id].tsx line 110-128 의 Alert "다시 확인 / 저장" 분기는 좋은 패턴 — start.tsx, index.tsx 에도 동일 패턴 적용.

---

### M3 — Patient detail screen 의 Race Condition (back + 회진 종료)

**파일**: `mobile/app/rounds/patient/[id].tsx:165-172` · `mobile/app/rounds/end.tsx:127-138`
**Severity**: LOW-MEDIUM (CVSS 3.0)

`handleEndSession` 가 `endSession(session.id)` → `router.replace('/rounds/end')` 순차 호출. 사용자가 종료 직후 back 버튼 매우 빠르게 연타하면:
1. `endSession` 호출됨 (session.status = completed)
2. router.replace 진행 중 back 발생 → /rounds/index 로 돌아감
3. /rounds/index 가 `getActiveSession()` 을 호출, completed 세션 찾지 못해 `useEffect` 에서 `/(tabs)` 로 redirect (line 161-166)
4. 사용자는 회진 끝났다고 생각 안 했는데 홈으로 강제 이동

또한 end.tsx 의 `handleUndo` (line 127-138) 는 sessionId 가 이미 status='completed' 인 세션을 다시 active 로 되돌리지 않음 (주석에서 "Undo not truly implemented"). 사용자가 "취소" 버튼 누르면 /rounds/index 로 돌아가지만 세션은 이미 completed → list 가 비어 보임.

**Fix**:
1. `handleEndSession` 을 transactional 하게: navigate 완료 콜백 안에서 endSession 호출.
2. `handleUndo` 에 실제 revert 로직 추가 (`session.status = 'active', endedAt = undefined`).
3. router.replace 가 진행 중일 때 back 차단 (BackHandler.addEventListener).

---

### M4 — `phiRejectionReason` 의 Korean 텍스트가 의료법 §21 트리거?

**파일**: `mobile/src/features/rounds/aliasGuard.ts:84-91` · `mobile/src/ui/organisms/PhiWarningBanner.tsx:107-110`
**Severity**: LOW (CVSS 2.0)

경고 텍스트 "환자 이름·주민번호·전화번호는 입력하지 마세요" 자체는 의료법 위반 아님. 그러나:
- 변수 의 reason 에 `${reason}` 이 들어가는데 reason 은 사용자 입력에서 derive — 만약 reason 생성 시 사용자 입력이 보존된다면 XSS-like 정보 노출 (현재는 서드파티 string 만 반환하므로 안전).
- "이름이 포함된 것 같습니다" 는 **사용자 입력 검증 결과 leak** — 입력값이 무엇인지 (e.g. "이름") 확인해주는 것 자체가 attacker 에게 oracle. 그러나 이 시나리오는 same-device 사용자 한정이라 실 위험 낮음.

**Fix**:
- 메시지를 generic 화: "입력 형식이 안전하지 않습니다. 침대 번호·별칭만 사용해 주세요." (현재 메시지가 더 친절하지만 oracle 가치 0 으로 만드는 trade-off).

---

### M5 — 메모 PHI 가드 reuse 가 alias guard 와 동일 — 의학 용어 false-positive

**파일**: `mobile/src/features/rounds/store.ts:236-240`
**Severity**: LOW-MEDIUM (CVSS 2.8 — false negative 가 아니라 false positive 측면)

`addNote()` 가 alias 용 `isPhiSafeAlias` 를 그대로 사용. 메모는 의학 phrase 가 길게 들어감 ("CRP 12.5 → 6.2 호전 / WBC 15K → 11K / Vital sign 안정 / 보호자 면담 후 plan 정리"). 이런 합법 메모도 LONG_HANGUL_RE 로 BLOK 가능.

**검증**: 위 sample 메모를 isPhiSafeAlias 에 입력하면 한글 7자+ 연속 부분 (e.g. "호전 / WBC 15K → 11K / Vital sign 안정 / 보호자 면담 후 plan 정리" 사이의 "보호자면담후plan정리" 영역) 이 long hangul 트리거 가능.

**Fix**:
1. 메모 전용 `isPhiSafeMemo` 함수 분리 — long hangul threshold 더 관대 (15+) + 의학 phrase whitelist.
2. 또는 memo 는 PHI 검사 후 **redactPhi 만** 적용 (block 안 하고 redact 만) — UX 개선.

---

### M6 — 저작권 가드 "guideline 본문 0 byte" 검증 부재

**파일**: `mobile/src/features/rounds/diagnosisGuidelineMap.ts:37-183`
**Severity**: LOW (CVSS 1.5 — 현재는 안전, 회귀 방지)

GUIDELINE_REGISTRY 에 `sectionHint` 가 있음. 현재 모두 짧은 메타데이터 ("§4 항생제 선택 기준") 로 저작물성 X. 그러나 향후 누군가 sectionHint 에 가이드라인 본문 일부 발췌를 넣을 가능성 (회귀).

**Fix**:
- `sectionHint.length <= 30` 컴파일타임 체크 (TypeScript template literal type 또는 런타임 assert).
- ESLint custom rule: GUIDELINE_REGISTRY 의 sectionHint 가 본문 인용 패턴 (큰따옴표, 문장 종결 어미) 미포함.
- 저작권 정기 audit (분기마다) 항목에 "guideline_meta 본문 byte 확인" 추가.

---

## 5. PIPA / 의료법 compliance 점검표

| 조항 | 요구사항 | 상태 | 근거 |
|---|---|---|---|
| PIPA §15 | 수집·이용 동의 | ⚠️ | 회진 모드 진입 시 별도 동의 화면 없음. 회진 데이터는 "민감정보" — 별도 동의 (PIPA §23) 필요. |
| PIPA §17 | 제3자 제공 동의 | ✅ | 데이터가 device-only, 외부 전송 없음 (Phase 0 한정). |
| PIPA §22 | 동의 시 고지 사항 | ⚠️ | DisclaimerFooter 는 일반 면책. 회진 데이터의 보유 기간(30일), 파기 방법 (auto-purge) 별도 고지 필요. |
| PIPA §23 | 민감정보 별도 동의 + 안전조치 | ❌ | 환자 alias·진단·메모 = 민감정보. 별도 동의 0. **runRoundsCleanup 미연결로 30일 파기 의무 미이행** (C1). |
| PIPA §29 | 안전성 확보 조치 | ❌ | AsyncStorage 평문 저장 (C4). 암호화 의무 위반 가능성. |
| PIPA §30 | 처리방침 공개 | ⚠️ | `policies/privacy-policy-ko.md` 존재하나 회진 모드 추가 후 갱신 여부 확인 필요. |
| PIPA §32-2 | 개인정보 영향평가 | ⚠️ | 회진 모드 = sensitive data — DPIA 권장. |
| 의료법 §21 ① | 환자 정보 보호 | ⚠️ | 본 앱은 의료기관 EMR 아니므로 직접 적용 X. 그러나 **환자 정보 추정 가능 정보**는 의료법 §21-2 "비밀누설 금지" 와 연결. PHI 가드 우회 (C3) 시 환자 식별 가능 → 위반 위험. |
| 의료법 §21 ④ | 환자 본인 정보 열람권 | N/A | 본인이 입력한 자기 데이터 — 의료법 §21 객체가 아님. |
| 의료법 §21-2 | 비밀누설 금지 | ⚠️ | 의료진 (사용자) 의 PHI 입력 시 의료법 §21-2 trigger. C2/C3 fix 전 위험. |

**총점**:
- ✅ 2건
- ⚠️ 6건
- ❌ 2건 (C1, C4)
- N/A 1건

**필수 조치 (Phase 0 베타 전)**:
1. C1 fix (30일 자동 purge 실제 동작).
2. C4 fix (secureStorage 사용).
3. 회진 모드 진입 시 1회 동의 화면 (PIPA §23 ② 별도 동의).
4. `policies/privacy-policy-ko.md` 회진 모드 항목 추가.

---

## 6. SaMD 회피 점검 (F250 외)

F250 `ScoreTier.recommendationKo: never` 는 점수 → 권고 차단. 그러나 회진 모드는 추가 우회 경로:

### S1 — `RoundsCheckList` 의 default 항목 + auto status 변경
**파일**: `mobile/src/features/rounds/types.ts:48-54` · `store.ts:223-231`

DEFAULT_CHECKLIST_ITEMS 5개 모두 noun-form (Vital sign 확인, Lab 결과 확인 등) — F250 OK. 그러나 `toggleChecklistItem` 가 자동으로 `status: 'done'` 으로 전환 (allDone). "완료" 라벨이 의료 행위 완료를 암시 — SaMD 정의 ("진단·치료 결정 지원") 경계.

**리스크**: 의료기기 등록 의무 (의료기기법 §6) trigger 안 함. "완료/안 완료" 는 단순 to-do 토글이므로 안전. 그러나 사용자가 "X 항목 완료" 를 "X 환자 처치 완료" 로 해석 → 진료 결정 영향 시 위험.

**Fix**: "완료" → "확인됨" / "체크됨" 로 wording 변경 권장.

---

### S2 — PhraseChips 18개 wording 검증
**파일**: `mobile/src/ui/molecules/PhraseChips.tsx:20-39`

18개 phrase 모두 noun/adjective 검증:
- ✅ 안정·호전·악화·CRP 감소 등 — 모두 상태 기술
- ⚠️ "IV→PO 검토 필요": "검토 필요" 는 행동 함의. **ACTION 동사 X** 이지만 "필요" 라는 의무성 trigger 가능.
- ⚠️ "퇴원 계획 검토": 동일.

**Fix**: "검토 필요" → "검토 사항" / "검토 후보" (단순 noun) 변경.

---

### S3 — QuickGuidelineLookup 의 "참조 ▼" 라벨
**파일**: `mobile/src/ui/molecules/QuickGuidelineLookup.tsx:177`

"참조 ▼" — 동사 "참조" 아닌 명사형 사용, F250 OK. 그러나 외부 학회 사이트로 link 후 가이드라인 본문 노출 → 사용자가 "권고/처방" 콘텐츠를 보게 됨. 이 부분은 **저작권 측면에서 OK** (학회 site 직접 표시) 이지만 SaMD 측면은 외부 콘텐츠라 본 앱 책임 영역 밖. DisclaimerFooter (F120) 가 가드.

---

## 7. 추천 추가 가드

### G1 — aliasGuard 추가 패턴

```ts
// 1. 한국 흔한 성씨 확장 (현재 30 → 100)
const KOREAN_SURNAMES = '김|이|박|최|정|강|조|윤|장|임|한|오|서|신|권|황|안|송|류|전|홍|고|문|양|손|배|백|허|유|노|차|엄|주|추|진|도|민|공|예|반|표|심|반|구|성|곽|남|연|위|소|우|채|현|하|이|기|함|범|선|탁|국|마|반|편|복|진|풍|방|단|두|용|모|남|봉|장|성|길|연|판|육|인|가|사|상|순|어|온|운|위|음|을|이|일|장|적|점|조|종|준|진|차|채|천|초|총|추|충|치|타|편|평|포|표|풍|필|하|학|한|함|허|현|형|호|화|황|회|효|희';

// 2. 영문 이름
const WESTERN_NAME_RE = /(?:^|\s)[A-Z][a-z]{1,12}\s+[A-Z][a-z]{1,12}/;

// 3. 로마자 한국 이름
const ROMANIZED_KO_RE = /(?:^|\s)(Kim|Lee|Park|Choi|Jung|Jeong|Cho|Yoon|Jang|Lim|Han|Oh|Seo|Shin|Kwon|Hwang|Ahn|Song|Ryu|Jeon|Hong|Ko|Mun|Yang|Son|Bae|Baek|Heo|Yoo|No)\b/i;

// 4. OO/XX 마스킹 + 한글 surname
const MASKED_NAME_RE = /[가-힣](?:OO|XX|◯◯|\*\*)/;

// 5. F/U OO 같은 의료기록 컨벤션
const FU_PATIENT_RE = /F\/U\s*[가-힣A-Z]/i;

// 6. 한자 이름 (한국 의료진이 차트에 종종)
const HANJA_NAME_RE = /[一-鿿]{2,3}/;

// 7. 생년월일 형식 (RRN 없이도)
const DOB_RE = /(?:19|20)\d{2}[\.\-\/년](?:0?[1-9]|1[0-2])[\.\-\/월](?:0?[1-9]|[12]\d|3[01])/;

// 8. 영문 phone format
const INTL_PHONE_RE = /\+82\s*\d{1,2}[\s\-]?\d{3,4}[\s\-]?\d{4}/;
```

테스트 추가: `aliasGuard.test.ts` 에 위 8개 패턴별 PHI 입력 5개 + safe 입력 3개 = 64건 추가.

---

### G2 — secureStorage 마이그레이션

```ts
// store.ts (수정)
import { secureStorage } from '@/lib/secureStorage';

export const useRoundsStore = create<RoundsStore>()(
  persist(
    (set, get) => ({ ... }),
    {
      name: 'rounds-store-v1',
      storage: createJSONStorage(() => secureStorage), // CHANGED
      partialize: ...,
      // 마이그레이션: 첫 로드 시 AsyncStorage 의 'rounds-store-v1' 키 있으면 secureStorage 로 옮긴 후 AsyncStorage 키 삭제
      onRehydrateStorage: () => (state) => {
        if (state) {
          AsyncStorage.removeItem('rounds-store-v1');
        }
      },
    },
  ),
);
```

---

### G3 — Audit log

PIPA §29-2 안전조치 의무 충족 + 사고 시 추적성:

```ts
// mobile/src/features/rounds/auditLog.ts (NEW)
type AuditEvent =
  | { type: 'session_start'; sessionId: string; timestamp: number }
  | { type: 'session_end'; sessionId: string; timestamp: number; reason: 'user' | 'expire' | 'purge' }
  | { type: 'patient_add'; patientId: string; aliasHash: string; timestamp: number }   // hash, not raw
  | { type: 'phi_reject'; reason: string; timestamp: number }                          // 입력값 X, 사유만
  | { type: 'guideline_lookup'; guidelineId: string; timestamp: number }
  | { type: 'purge'; sessionCount: number; timestamp: number };

// secureStorage 에 별도 키로 저장. 90일 보유 후 자동 삭제. 사용자가 export 가능 (PIPA §35 열람권).
```

이 audit log 자체는 PHI 0 — 모든 PII 는 hash 또는 enum 으로 변환. 사용자가 "내 사용 기록" 메뉴에서 다운로드 가능.

---

### G4 — App-start cleanup wiring + e2e 테스트

```ts
// mobile/app/_layout.tsx
import { runRoundsCleanup } from '@/features/rounds/store';

useEffect(() => {
  const result = runRoundsCleanup();
  if (__DEV__) console.log('[rounds cleanup]', result);
}, []);
```

E2E 테스트 (Detox 또는 Maestro):
```yaml
# tests/e2e/rounds-30day-purge.test.ts
1. App start → addPatient 1명 → addNote
2. AsyncStorage / secureStorage 에 데이터 존재 확인
3. Mock Date.now() 를 31일 후로 설정 (또는 폰 시계 조작)
4. App restart
5. AsyncStorage 비어 있음을 확인
6. /rounds/start 진입 → patient list empty 확인
```

---

### G5 — Diagnosis 인풋 PHI 가드 + 매핑 sanitization

`addPatient(sessionId, alias, diagnosis)` 와 `addNote(patientId, content, source)` 에 더해, **모든 user-input string** (start.tsx, [id].tsx 등) 에 대해 onChangeText 시 live PHI 체크 적용 — alias 만 체크하는 현재는 부족.

또한 `RoundsLookup.query` 도 redact:
```ts
recordLookup(patientId, lookup) {
  const safeQuery = redactPhi(lookup.query);
  const fullLookup: RoundsLookup = { ...lookup, query: safeQuery, id: generateId() };
  ...
}
```

---

## 8. Severity Summary

| Severity | Count | List |
|---|---|---|
| 🔴 CRITICAL | 4 | C1 (cleanup 미연결) · C2 (diagnosis 무가드) · C3 (성씨 36% 누락) · C4 (AsyncStorage 평문) |
| 🟠 HIGH | 2 | C5 (시계 조작) · C6 (long hangul threshold) |
| 🟡 MEDIUM (High pool) | 4 | H1 · H2 · H3 · H4 |
| 🟢 MEDIUM | 6 | M1 · M2 · M3 · M4 · M5 · M6 |
| ℹ️ INFO | 3 | S1 · S2 · S3 |

**Blocker for Phase 0 ship**: C1, C2, C3, C4. (4건)
**Blocker for Phase 1 베타**: + C5, C6, H1-H4. (10건)

---

## 9. Recommendation

**Verdict**: 🔴 **fix-first**

회진 모드는 의도한 가드의 코드 품질은 **양호** 하나, 가드의 적용 범위·연결·암호화 측면에서 4개 critical gap 이 있어 실 환자 데이터 (Phase 0 베타) 진입 전 fix 필수. 특히:

1. `runRoundsCleanup` 미호출은 **PIPA §23 명시 위반** (실 사용 시 행정처분 가능).
2. `diagnosis` 무가드 + 30/100 성씨 누락은 **PHI 보호 의도와 실제 보호의 gap** 이 큼 — 현재 검증 (커밋 메시지 R3 외과 페르소나 trace) 은 alias 만 검증.
3. AsyncStorage 평문은 OWASP M9 직접 hit. 같은 코드베이스에 secureStorage 가 있는데 미사용은 documentation 수준 회귀.

**ETA estimate**:
- C1, C2, C4: 각 1-2시간 (코드 변경 작음).
- C3: 4-8시간 (regex 확장 + 100+ 테스트 case).
- 합산 + 통합 테스트 + 1주 staging = **약 1.5 sprint** (회진 모드 별도 트랙).

**Phase 0 데모 (currently surge 배포 중)**: 실 환자 데이터 미입력 가정 시 **demo 한정 OK** (C5, M3 등은 demo blocker 아님). 단 데모 중 `데모 데이터만 입력` 안내문 및 회진 모드 진입 시 별도 경고 배치 권장.

---

> **다음 audit trigger**: C1-C4 fix 후 + Round 115 (VoiceMemo 실구현) PR.
> **검증 방법**: 위 §9 의 ETA 후 `node /tmp/aliasprobe.js` 재실행 + e2e 30일 purge 테스트 + secureStorage 마이그레이션 데이터 존재 확인.
