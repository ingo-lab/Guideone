/**
 * useGuestGuard — hook for write-gated actions in guest mode.
 *
 * Returns a `guardWrite` function that, when called before a write operation
 * (new note, community post, etc.), checks whether the current session is in
 * guest mode. If it is, the function:
 *   1. Shows an Alert with a "가입하기" option.
 *   2. If the user confirms, calls exitGuestMode() and navigates to /onboarding.
 *   3. Returns `true` (blocked) so the caller can abort the write.
 *
 * If the user is NOT in guest mode, guardWrite returns `false` immediately and
 * the caller proceeds normally.
 *
 * Usage:
 *   const { guardWrite } = useGuestGuard();
 *
 *   function handleNewNote() {
 *     if (guardWrite()) return; // blocked — user is a guest
 *     // ... proceed with write
 *   }
 */

import { useRouter } from 'expo-router';
import { Alert } from 'react-native';

import { useOnboardingStore } from '@/stores/onboarding';

export interface GuestGuard {
  /** Returns true if the action was blocked (guest mode active). */
  guardWrite: (featureLabel?: string) => boolean;
  isGuest: boolean;
}

export function useGuestGuard(): GuestGuard {
  const router = useRouter();
  const isGuest = useOnboardingStore((s) => s.isGuest);
  const exitGuestMode = useOnboardingStore((s) => s.exitGuestMode);

  function guardWrite(featureLabel = '이 기능'): boolean {
    if (!isGuest) return false;

    Alert.alert(
      '가입 후 이용 가능합니다',
      `${featureLabel}은 가입 후 이용하실 수 있습니다.\n지금 가입하시겠어요?`,
      [
        { text: '나중에', style: 'cancel' },
        {
          text: '가입하기',
          onPress: () => {
            exitGuestMode();
            router.push('/onboarding');
          },
        },
      ],
    );

    return true; // blocked
  }

  return { guardWrite, isGuest };
}
