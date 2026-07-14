"""IP 기반 sliding-window rate limiter — LLM 프록시 비용 폭탄 차단 (R297, E1a).

배경: /api/v1/search/clinical·differential, /api/v1/education/* 은 Anthropic API 를
직접 호출하는데 무인증·무제한이었다 (2026-07 컴플라이언스 감사 P0-1).
공개 배포 시 봇 한 대가 초당 수십 회 호출 → LLM 과금 폭주.

설계 원칙:
  - 외부 의존성 0 (slowapi/redis 불필요) — Cloud Run 단일 인스턴스 Phase 0 에 충분.
    멀티 인스턴스 확장 시 인스턴스당 한도로 동작 (여전히 상한 존재 = 안전).
  - 순수 로직 (clock 주입) → 결정적 테스트.
  - 메모리 유계: 키 수 hard cap + 빈 큐 정리 (감사 지적 '무제한 성장' 재발 방지).

사용: main.py 에서 LLM 라우터 include_router(dependencies=[Depends(llm_rate_limit)]).
"""
from __future__ import annotations

import os
import time
from collections import deque
from typing import Callable

from fastapi import HTTPException, Request

# 기본 한도: 분당 10회 / IP. 실사용(전공의 1명)은 분당 1-2회 수준이라 여유.
DEFAULT_LLM_MAX_PER_MIN = 10
# 추적 키(IP) hard cap — 초과 시 가장 오래된 키 제거 (메모리 유계).
MAX_TRACKED_KEYS = 10_000


class SlidingWindowLimiter:
    """키별 sliding window 카운터. allow(key) 가 False 면 한도 초과."""

    def __init__(
        self,
        max_requests: int,
        window_seconds: float,
        clock: Callable[[], float] = time.monotonic,
    ) -> None:
        if max_requests < 1:
            raise ValueError("max_requests must be >= 1")
        if window_seconds <= 0:
            raise ValueError("window_seconds must be > 0")
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._clock = clock
        self._hits: dict[str, deque[float]] = {}

    def allow(self, key: str) -> bool:
        now = self._clock()
        q = self._hits.get(key)
        if q is None:
            self._evict_if_full()
            q = deque()
            self._hits[key] = q
        # 윈도우 밖 기록 제거
        cutoff = now - self.window_seconds
        while q and q[0] <= cutoff:
            q.popleft()
        if len(q) >= self.max_requests:
            return False
        q.append(now)
        return True

    def _evict_if_full(self) -> None:
        if len(self._hits) < MAX_TRACKED_KEYS:
            return
        # 가장 오래 전에 만들어진 키부터 제거 (dict 삽입순 보존 이용)
        oldest = next(iter(self._hits))
        del self._hits[oldest]

    def reset(self) -> None:
        self._hits.clear()


def _client_key(request: Request) -> str:
    """클라이언트 식별 키. Cloud Run 은 X-Forwarded-For 첫 hop 이 원 IP."""
    fwd = request.headers.get("x-forwarded-for")
    if fwd:
        first = fwd.split(",")[0].strip()
        if first:
            return first
    if request.client and request.client.host:
        return request.client.host
    return "unknown"


def _llm_max_per_min() -> int:
    raw = os.environ.get("LLM_RATE_LIMIT_PER_MIN", "").strip()
    try:
        v = int(raw)
        return v if v >= 1 else DEFAULT_LLM_MAX_PER_MIN
    except ValueError:
        return DEFAULT_LLM_MAX_PER_MIN


# 프로세스 전역 리미터 (LLM 경유 라우터 공용 예산 — 엔드포인트 분산 우회 방지)
llm_limiter = SlidingWindowLimiter(
    max_requests=_llm_max_per_min(),
    window_seconds=60.0,
)


async def llm_rate_limit(request: Request) -> None:
    """FastAPI dependency — LLM 경유 엔드포인트 공용. 초과 시 429."""
    if not llm_limiter.allow(_client_key(request)):
        raise HTTPException(
            status_code=429,
            detail="요청이 너무 잦습니다. 잠시 후 다시 시도해주세요.",
        )
