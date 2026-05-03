/**
 * pinGuard — Layer 6 보안 설정 변경 PIN 재인증 TTL guard.
 *
 * 보안 설정 변경(PIN 변경, 생체인증 on/off, 화면 마스킹 등)은
 * 최근 5분 이내에 PIN/biometric 인증을 통과한 세션에서만 허용.
 *
 * DevTools state mutation 차단:
 *   - setter 안에 guard 호출 → TTL 만료 시 throw → UI 는 catch 후 re-auth 요청.
 *   - DevTools 로 Zustand 상태를 직접 patch 해도 setter 경로를 우회해야 하므로
 *     실제 보안 설정은 변경되지 않음 (throw 이후 set() 미실행).
 *
 * 사용법:
 *   import { markRecentPinVerified, assertRecentPinVerified } from '@/lib/security/pinGuard';
 *
 *   // PIN 확인 성공 직후:
 *   markRecentPinVerified();
 *
 *   // 보안 설정 setter 안:
 *   assertRecentPinVerified(); // throws if TTL expired
 */

const TTL_MS = 5 * 60 * 1000; // 5분

let _verifiedAt: number | null = null;

/** PIN/biometric 인증 성공 시 호출 — TTL 리셋. */
export function markRecentPinVerified(): void {
  _verifiedAt = Date.now();
}

/** Returns true if within TTL window. */
export function isRecentPinVerified(): boolean {
  if (_verifiedAt === null) return false;
  return Date.now() - _verifiedAt < TTL_MS;
}

/**
 * Throws if not recently verified.
 * Insert at the top of any security-settings setter.
 */
export function assertRecentPinVerified(): void {
  if (!isRecentPinVerified()) {
    throw new Error('[security] 보안 설정 변경을 위해 PIN 또는 생체 인증이 필요합니다.');
  }
}

/** For testing — reset state. */
export function _resetPinGuard(): void {
  _verifiedAt = null;
}
