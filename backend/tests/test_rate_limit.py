"""rate_limit 테스트 (R297, E1a) — 결정적 clock 주입.

불변식:
  - 한도 내 허용 / 초과 즉시 거부
  - 윈도우 경과 후 회복
  - 키(IP) 간 격리
  - 키 수 hard cap (메모리 유계)
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from lib.rate_limit import MAX_TRACKED_KEYS, SlidingWindowLimiter  # noqa: E402


class FakeClock:
    def __init__(self) -> None:
        self.t = 1000.0

    def __call__(self) -> float:
        return self.t

    def advance(self, sec: float) -> None:
        self.t += sec


def make(max_requests: int = 3, window: float = 60.0):
    clock = FakeClock()
    lim = SlidingWindowLimiter(max_requests, window, clock=clock)
    return lim, clock


def test_allows_within_limit_and_rejects_over():
    lim, _ = make(max_requests=3)
    assert lim.allow("ip1") is True
    assert lim.allow("ip1") is True
    assert lim.allow("ip1") is True
    assert lim.allow("ip1") is False  # 4번째 = 거부


def test_window_expiry_recovers():
    lim, clock = make(max_requests=2, window=60.0)
    assert lim.allow("ip1")
    assert lim.allow("ip1")
    assert lim.allow("ip1") is False
    clock.advance(61.0)  # 윈도우 경과
    assert lim.allow("ip1") is True


def test_keys_are_isolated():
    lim, _ = make(max_requests=1)
    assert lim.allow("ip1") is True
    assert lim.allow("ip1") is False
    assert lim.allow("ip2") is True  # 다른 IP 는 독립 예산


def test_partial_window_slides():
    lim, clock = make(max_requests=2, window=60.0)
    assert lim.allow("ip1")
    clock.advance(30.0)
    assert lim.allow("ip1")
    assert lim.allow("ip1") is False
    clock.advance(31.0)  # 첫 히트만 윈도우 밖
    assert lim.allow("ip1") is True
    assert lim.allow("ip1") is False


def test_tracked_keys_bounded():
    lim, _ = make(max_requests=1)
    for i in range(MAX_TRACKED_KEYS + 50):
        lim.allow(f"ip{i}")
    assert len(lim._hits) <= MAX_TRACKED_KEYS


def test_invalid_config_rejected():
    import pytest

    with pytest.raises(ValueError):
        SlidingWindowLimiter(0, 60.0)
    with pytest.raises(ValueError):
        SlidingWindowLimiter(1, 0)


def test_reset_clears_state():
    lim, _ = make(max_requests=1)
    assert lim.allow("ip1")
    assert lim.allow("ip1") is False
    lim.reset()
    assert lim.allow("ip1") is True
