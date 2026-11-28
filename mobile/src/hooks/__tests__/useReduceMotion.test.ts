/**
 * R300 — useReduceMotion: OS "Reduce Motion" 설정 추적 훅(WCAG 2.3.3).
 *
 * 전역 jest.setup 이 이 훅을 `() => false` 로 목킹(컴포넌트 테스트의 비동기 act 경고 제거)하므로,
 * 여기서는 실제 구현을 jest.requireActual 로 가져와 직접 검증한다.
 */
import { renderHook, waitFor } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

const { useReduceMotion } =
  jest.requireActual<typeof import('../useReduceMotion')>('../useReduceMotion');

describe('useReduceMotion (real impl)', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('초기값 false → isReduceMotionEnabled 결과를 비동기 반영', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    jest
      .spyOn(AccessibilityInfo, 'addEventListener')
      .mockReturnValue({ remove: jest.fn() } as never);

    const { result } = renderHook(() => useReduceMotion());
    expect(result.current).toBe(false); // 동기 초기값
    await waitFor(() => expect(result.current).toBe(true)); // 비동기 해소 후
  });

  it('언마운트 시 구독 해제(remove 호출)', async () => {
    const remove = jest.fn();
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false);
    jest.spyOn(AccessibilityInfo, 'addEventListener').mockReturnValue({ remove } as never);

    const { unmount } = renderHook(() => useReduceMotion());
    await waitFor(() => expect(AccessibilityInfo.addEventListener).toHaveBeenCalled());
    unmount();
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it('reduceMotionChanged 이벤트 구독 등록', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false);
    const addSpy = jest
      .spyOn(AccessibilityInfo, 'addEventListener')
      .mockReturnValue({ remove: jest.fn() } as never);

    renderHook(() => useReduceMotion());
    await waitFor(() =>
      expect(addSpy).toHaveBeenCalledWith('reduceMotionChanged', expect.any(Function)),
    );
  });
});
