/**
 * useTubeTrail — "내 관(My Tube)" 동선 수집 훅 (round-203).
 *
 * usePathname() 변화를 트레일로 누적하고, 탭 루트 복귀 등 경계에서 끊긴
 * 시퀀스(≥2)를 store.recordSequence 로 흘려보낸다. 이게 쌓이면 store.getSuggestion
 * 이 "이 동선을 관으로?" 제안을 만든다.
 *
 * 트레일 상태는 ref 로 보관(렌더 유발 X). 순수 분절 로직은 @/lib/routeTrail.
 * PHI 없음 — 경로 키만 기록(환자 데이터 무관).
 */

import { usePathname } from 'expo-router';
import { useEffect, useRef } from 'react';

import { labelForRoute } from '@/lib/routeLabels';
import { EMPTY_TRAIL, appendStep, type TrailState } from '@/lib/routeTrail';
import { useMyTubesStore } from '@/stores/myTubes';

export function useTubeTrail(): void {
  const pathname = usePathname();
  const trailRef = useRef<TrailState>(EMPTY_TRAIL);
  const recordSequence = useMyTubesStore((s) => s.recordSequence);

  useEffect(() => {
    if (!pathname) return;
    const step = { key: pathname, label: labelForRoute(pathname) };
    const { state, completed } = appendStep(trailRef.current, step);
    trailRef.current = state;
    if (completed) recordSequence(completed);
  }, [pathname, recordSequence]);
}
