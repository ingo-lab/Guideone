/**
 * useTimeout — R188 Tier 1 #5
 *
 * Returns true when `active` has been truthy for longer than `ms` milliseconds.
 * Resets automatically when `active` goes false.
 *
 * Usage:
 *   const timedOut = useTimeout(isLoading, 5000);
 *   if (timedOut) { // show retry overlay }
 *
 * No external deps — uses a single ref + state to avoid loop risk.
 */

import { useEffect, useRef, useState } from 'react';

/**
 * @param active  Whether the "waiting" state is currently active.
 * @param ms      Duration in milliseconds before timeout fires. Default 5000.
 * @returns       true when `active` has been true for >= `ms` ms without reset.
 */
export function useTimeout(active: boolean, ms = 5000): boolean {
  const [timedOut, setTimedOut] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!active) {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setTimedOut(false);
      return;
    }

    timerRef.current = setTimeout(() => {
      setTimedOut(true);
    }, ms);

    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [active, ms]);

  return timedOut;
}
