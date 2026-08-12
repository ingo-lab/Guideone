/**
 * persistMigrate — zustand persist 마이그레이션 표준 헬퍼 (MASTER_HARDENING_PLAN E2b)
 *
 * 이전 상태: persist 스토어 59개 중 version 없음 25 / version-only 29 / migrate 보유 5.
 * → 스키마 변경 시 zustand 가 상태를 통째로 폐기 → 앱 업데이트 한 번에 사용자
 *   임상 콘텐츠(logbook 최대 2000건·caseNotes·customChecklists 등) 소실.
 *   (구조 감사 2026-07-09, CRITICAL C2)
 *
 * 이 헬퍼는 두 가지를 표준화한다:
 *   1) createMigrator — 버전별 단계 마이그레이션을 순차 적용(누락 버전 = no-op passthrough).
 *   2) createSafeRehydrate — hydration 파싱 실패를 무음 크래시 대신 안전 로깅.
 *
 * 원칙: 데이터는 절대 폐기하지 않고 병합/보강한다. 알 수 없는 형태면 원본 그대로 통과시켜
 *   다음 앱 버전이 다시 시도할 수 있게 한다(실패해도 유실 X).
 */

/** 한 버전 → 다음 버전으로 상태를 변형하는 순수 함수. 입력 불명확 시 그대로 반환. */
export type MigrationStep = (state: unknown) => unknown;

/**
 * 버전별 마이그레이션 스텝 맵.
 * 키 N = "저장된 버전이 (N-1)일 때 실행해 버전 N 형태로 만드는 스텝".
 * 예: { 2: v1ToV2, 3: v2ToV3 }
 */
export type MigrationMap = Record<number, MigrationStep>;

/**
 * zustand persist 의 `migrate` 에 그대로 넣는 함수를 만든다.
 * 저장된 version 부터 currentVersion 까지 스텝을 순차 적용한다.
 *
 * @param currentVersion 스토어의 현재 version (persist config 의 version 과 동일해야 함)
 * @param migrations     버전별 스텝 맵(없는 버전은 passthrough)
 * @param label          로깅용 스토어 이름(예: 'go.logbook')
 */
export function createMigrator<T = unknown>(
  currentVersion: number,
  migrations: MigrationMap = {},
  label = 'unknown',
): (persisted: unknown, version: number) => T {
  return (persisted: unknown, version: number): T => {
    // 이미 최신이거나 미래 버전(다운그레이드) → 손대지 않음(데이터 보존 우선).
    if (version >= currentVersion) {
      return persisted as T;
    }

    let state = persisted;
    for (let target = version + 1; target <= currentVersion; target += 1) {
      const step = migrations[target];
      if (!step) {
        // 스텝 미정의 = 형태 동일 가정, passthrough. (필드 추가는 컴포넌트 기본값이 흡수)
        continue;
      }
      try {
        state = step(state);
      } catch (error) {
        // 한 스텝 실패가 전체 상태를 날리지 않게 — 원본 유지 + 로깅 후 중단.
        logMigrationIssue(label, version, target, error);
        return persisted as T;
      }
    }
    return state as T;
  };
}

/**
 * persist 의 `onRehydrateStorage` 에 넣는 안전 핸들러를 만든다.
 * hydration 중 에러가 나면 무음 크래시 대신 securityLog 에 기록한다.
 * (해당 스토어만 초기값으로 남고 나머지 스토어·앱은 계속 동작 — C1 ErrorBoundary 와 상보.)
 */
export function createSafeRehydrate<T = unknown>(
  label: string,
): (state?: T) => (state?: T, error?: unknown) => void {
  return () => (_state?: T, error?: unknown) => {
    if (error) {
      logRehydrateIssue(label, error);
    }
  };
}

// ---------------------------------------------------------------------------
// 내부 로깅 (PHI 0 — 스토어 이름·버전·에러 요약만)
// ---------------------------------------------------------------------------

function summarize(error: unknown): string {
  if (error instanceof Error) {
    return `${error.name}: ${(error.message ?? '').slice(0, 100)}`;
  }
  return String(error).slice(0, 100);
}

// 주의: 이 경로는 hydration(웹 SSR/프리렌더 포함) 중에 실행된다.
// 여기서 persist 스토어(securityLog)에 쓰면 AsyncStorage.setItem 이 Node 컨텍스트에서
// unhandled rejection 을 던져 웹 정적 export 를 크래시시킨다(2026-07 발견).
// → 하드닝 로깅은 절대 다른 persist 스토어를 건드리지 않는다. __DEV__ 콘솔만.
function devWarn(message: string): void {
  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    // eslint-disable-next-line no-console
    console.warn(`[persistMigrate] ${message}`);
  }
}

function logMigrationIssue(
  label: string,
  from: number,
  to: number,
  error: unknown,
): void {
  devWarn(`migrate ${label} v${from}->v${to}: ${summarize(error)}`);
}

function logRehydrateIssue(label: string, error: unknown): void {
  devWarn(`rehydrate ${label}: ${summarize(error)}`);
}
