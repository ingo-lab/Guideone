"""
Request body size guard — Round 332.

Starlette/FastAPI do not cap request body size natively: an unbounded POST
body is fully buffered and handed to Pydantic (and, for the AI search
endpoints, on toward Claude) before anything rejects it.
`services/search_service.py` has carried a `_MAX_BODY_BYTES = 8192`
constant since before the Round M1 service-layer extraction, but nothing
ever read it. This module is where that limit finally lives and is
enforced.

Enforcement sits at the HTTP boundary on purpose — `services/` must stay
free of FastAPI/Starlette types (docs/SPEC_MCP_API.md §1: logic in
services/, routers are thin adapters). Body size is a transport concern,
so the constant moved here rather than staying in the service module.

Implementation is pure ASGI rather than `BaseHTTPMiddleware` because:
  - it counts bytes as they stream, so an oversized upload is rejected
    mid-flight instead of after full buffering;
  - `BaseHTTPMiddleware` cannot read the body without consuming the
    receive channel that the downstream route still needs;
  - a `Content-Length`-header check alone is bypassed by chunked
    transfer-encoding, so the streamed count is the real gate (the header
    is still checked first as a cheap fast path).

Rejection payload follows the project error envelope used by
routers/protocols.py — `{"detail": {"error": ..., "message": ...}}`.
"""
from __future__ import annotations

import json
import logging
from collections.abc import Awaitable, Callable, Iterable
from typing import Any

from fastapi import HTTPException

logger = logging.getLogger(__name__)

# Body size guard for the AI-assisted search endpoints. Their Pydantic
# schemas already cap individual fields (query ≤ 2000 chars, arrays ≤ 20
# items); this is the outer bound on the whole envelope.
MAX_SEARCH_BODY_BYTES: int = 8192

Scope = dict[str, Any]
Message = dict[str, Any]
Receive = Callable[[], Awaitable[Message]]
Send = Callable[[Message], Awaitable[None]]
ASGIApp = Callable[[Scope, Receive, Send], Awaitable[None]]

_ERROR_CODE = "payload_too_large"


class _BodyTooLarge(HTTPException):
    """Signal raised from the wrapped receive channel when the count trips.

    Subclasses HTTPException deliberately. FastAPI wraps body parsing in
    `except HTTPException: raise` / `except Exception: -> 400 "There was an
    error parsing the body"`, so a plain exception raised mid-stream would
    be laundered into a 400. As an HTTPException it passes through and
    Starlette's ExceptionMiddleware renders it as 413 with the same
    `{"detail": {...}}` envelope the raw sender below produces.
    """

    def __init__(self, received_bytes: int, max_bytes: int) -> None:
        self.received_bytes = received_bytes
        super().__init__(status_code=413, detail=_detail(received_bytes, max_bytes))


def _declared_length(scope: Scope) -> int | None:
    """Content-Length from the raw ASGI headers, or None if absent/malformed."""
    for raw_name, raw_value in scope.get("headers", []):
        if raw_name.lower() != b"content-length":
            continue
        try:
            return int(raw_value)
        except ValueError:
            return None
    return None


def _detail(received_bytes: int | None, max_bytes: int) -> dict[str, Any]:
    """Inner envelope — the value of the `detail` key."""
    return {
        "error": _ERROR_CODE,
        "message": f"요청 본문이 너무 큽니다. 최대 {max_bytes} 바이트까지 허용됩니다.",
        "max_bytes": max_bytes,
        "received_bytes": received_bytes,
    }


def _payload(received_bytes: int | None, max_bytes: int) -> dict[str, Any]:
    return {"detail": _detail(received_bytes, max_bytes)}


async def _send_413(send: Send, received_bytes: int | None, max_bytes: int) -> None:
    body = json.dumps(_payload(received_bytes, max_bytes), ensure_ascii=False).encode()
    await send(
        {
            "type": "http.response.start",
            "status": 413,
            "headers": [
                (b"content-type", b"application/json"),
                (b"content-length", str(len(body)).encode()),
            ],
        }
    )
    await send({"type": "http.response.body", "body": body})


class BodySizeLimitMiddleware:
    """Reject requests to `paths` whose body exceeds `max_bytes` with 413.

    Scoped to explicit paths rather than applied app-wide: only the AI
    search endpoints carry this budget, and other routes (protocol
    uploads, note bodies) would need their own, larger limits.
    """

    def __init__(
        self,
        app: ASGIApp,
        *,
        paths: Iterable[str],
        max_bytes: int = MAX_SEARCH_BODY_BYTES,
    ) -> None:
        self.app = app
        self.paths = frozenset(paths)
        self.max_bytes = max_bytes

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope.get("type") != "http" or scope.get("path") not in self.paths:
            await self.app(scope, receive, send)
            return

        # Fast path — trust Content-Length to reject before reading anything.
        declared = _declared_length(scope)
        if declared is not None and declared > self.max_bytes:
            logger.info(
                "413 %s — declared %d bytes over %d limit",
                scope.get("path"),
                declared,
                self.max_bytes,
            )
            await _send_413(send, declared, self.max_bytes)
            return

        # Real gate — count bytes as the body streams in, so a chunked
        # request without a usable Content-Length cannot slip past.
        received = 0

        async def counting_receive() -> Message:
            nonlocal received
            message = await receive()
            if message.get("type") == "http.request":
                received += len(message.get("body", b""))
                if received > self.max_bytes:
                    raise _BodyTooLarge(received, self.max_bytes)
            return message

        try:
            await self.app(scope, counting_receive, send)
        except _BodyTooLarge as exc:
            # Fallback only. Normally ExceptionMiddleware (inside us) has
            # already rendered the 413; this catches paths that read the
            # stream outside FastAPI's exception handling.
            logger.info(
                "413 %s — streamed %d bytes over %d limit",
                scope.get("path"),
                exc.received_bytes,
                self.max_bytes,
            )
            await _send_413(send, exc.received_bytes, self.max_bytes)
