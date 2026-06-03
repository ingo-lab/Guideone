import { useRouter } from 'expo-router';
import { useCallback } from 'react';

/**
 * useSafeBack — a back handler that never leaves the user stuck.
 *
 * Quick-access ("빠른 진입") destination screens (search / calc / scores /
 * match / prepare / updates / research / checklist / protocols …) are reached
 * via `router.push()`, so a bare `router.back()` normally works. But when one
 * of these screens is entered with an EMPTY navigation stack — a deep link, a
 * notification tap, a cold-start into a non-root route — `router.back()` is a
 * no-op and the user has no way out (the reported "뒤로 가기 없음 → 갇힘" bug).
 *
 * This hook guards against that: if the router can go back it does, otherwise
 * it routes to the tab root so there is always an escape hatch.
 *
 * @param fallback - route to land on when there is no back stack. Defaults to
 *                   the tabs root (home).
 */
export function useSafeBack(fallback: string = '/(tabs)'): () => void {
  const router = useRouter();
  return useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(fallback as never);
  }, [router, fallback]);
}
