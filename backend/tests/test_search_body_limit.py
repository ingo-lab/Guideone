"""
Request body size guard tests — Round 332.

Covers lib/body_size_limit.BodySizeLimitMiddleware as wired in main.py for
the two AI search endpoints.

Verifies:
  1.  Under-limit clinical search succeeds.
  2.  Under-limit differential search succeeds.
  3.  Body exactly at the limit is accepted (boundary inclusive).
  4.  One byte over the limit → 413 (boundary exact).
  5.  Over-limit clinical search → 413.
  6.  Over-limit differential search → 413.
  7.  413 uses the project error envelope: detail.error == "payload_too_large".
  8.  413 reports max_bytes and received_bytes.
  9.  Oversized body pre-empts Pydantic (413, not 422).
  10. Oversized chunked request (no Content-Length) is still rejected.
  11. Unguarded POST routes are unaffected by the 8 KiB budget.
  12. GET routes are unaffected.

Bodies are encoded here rather than via TestClient's `json=` kwarg: the
byte-exact boundary assertions must not depend on which JSON separators
or ensure_ascii setting the installed httpx happens to use.

Pattern follows test_clinref_smoke.py.
"""
from __future__ import annotations

import json
import os
import sys

_BACKEND_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if _BACKEND_ROOT not in sys.path:
    sys.path.insert(0, _BACKEND_ROOT)

# Unset Anthropic key so the search routes run in dev-mode stub (no network).
os.environ.pop("ANTHROPIC_API_KEY", None)

from fastapi.testclient import TestClient

from lib.body_size_limit import MAX_SEARCH_BODY_BYTES
from main import app

client = TestClient(app)

CLINICAL = "/api/v1/search/clinical"
DIFFERENTIAL = "/api/v1/search/differential"
_JSON_HEADERS = {"content-type": "application/json"}


def _encode(payload: dict) -> bytes:
    return json.dumps(payload).encode()


def _post(path: str, payload: dict):
    """POST a payload we encoded ourselves, so byte counts are exact."""
    return client.post(path, content=_encode(payload), headers=_JSON_HEADERS)


def _differential_body(padding: int = 0) -> dict:
    """Schema-valid differential payload, padded to an arbitrary size.

    Padding goes into `demographics`, which is an unconstrained
    `dict[str, Any]` — so a payload can be grown to any byte size and stay
    schema-valid. That lets the boundary tests distinguish "accepted by the
    guard" from "rejected by Pydantic for an unrelated reason".
    """
    body: dict = {"findings": ["흉통"], "demographics": {}}
    if padding:
        body["demographics"] = {"pad": "d" * padding}
    return body


def _differential_of_size(target_bytes: int) -> dict:
    """Differential payload whose encoded form is exactly target_bytes."""
    base = len(_encode(_differential_body(padding=1))) - 1
    padding = target_bytes - base
    assert padding > 0, "target smaller than the minimum payload"
    return _differential_body(padding=padding)


# ── Under-limit requests pass through ──────────────────────────────────────


class TestUnderLimitPasses:
    def test_clinical_search_under_limit_succeeds(self):
        resp = _post(CLINICAL, {"query": "흉통 환자 초기 평가", "max_results": 3})
        assert resp.status_code == 200, resp.text

    def test_differential_search_under_limit_succeeds(self):
        resp = _post(
            DIFFERENTIAL, {"findings": ["흉통", "발한"], "context": "응급실 초진"}
        )
        assert resp.status_code == 200, resp.text

    def test_body_exactly_at_limit_is_accepted(self):
        payload = _differential_of_size(MAX_SEARCH_BODY_BYTES)
        assert len(_encode(payload)) == MAX_SEARCH_BODY_BYTES
        resp = _post(DIFFERENTIAL, payload)
        assert resp.status_code == 200, resp.text


# ── Over-limit requests are rejected ───────────────────────────────────────


class TestOverLimitRejected:
    def test_one_byte_over_limit_returns_413(self):
        payload = _differential_of_size(MAX_SEARCH_BODY_BYTES + 1)
        assert len(_encode(payload)) == MAX_SEARCH_BODY_BYTES + 1
        resp = _post(DIFFERENTIAL, payload)
        assert resp.status_code == 413, resp.text

    def test_differential_search_over_limit_returns_413(self):
        resp = _post(DIFFERENTIAL, _differential_of_size(MAX_SEARCH_BODY_BYTES + 2048))
        assert resp.status_code == 413, resp.text

    def test_clinical_search_over_limit_returns_413(self):
        payload = {
            "query": "흉통 환자 초기 평가",
            "hospital_specialty": "c" * (MAX_SEARCH_BODY_BYTES + 1),
            "max_results": 3,
        }
        resp = _post(CLINICAL, payload)
        assert resp.status_code == 413, resp.text

    def test_oversized_body_pre_empts_pydantic_validation(self):
        """A payload that is both oversized and schema-invalid returns 413,
        not 422 — proving the guard runs before the body reaches Pydantic
        (and therefore before it could reach Claude)."""
        payload = _differential_of_size(MAX_SEARCH_BODY_BYTES + 512)
        payload["findings"] = []  # violates min_length=1
        resp = _post(DIFFERENTIAL, payload)
        assert resp.status_code == 413, resp.text


# ── Error envelope shape ───────────────────────────────────────────────────


class TestErrorEnvelope:
    def test_413_uses_project_error_envelope(self):
        resp = _post(DIFFERENTIAL, _differential_of_size(MAX_SEARCH_BODY_BYTES + 64))
        detail = resp.json()["detail"]
        assert detail["error"] == "payload_too_large"
        assert isinstance(detail["message"], str) and detail["message"]

    def test_413_reports_limit_and_received_size(self):
        payload = _differential_of_size(MAX_SEARCH_BODY_BYTES + 64)
        resp = _post(DIFFERENTIAL, payload)
        detail = resp.json()["detail"]
        assert detail["max_bytes"] == MAX_SEARCH_BODY_BYTES
        assert detail["received_bytes"] == len(_encode(payload))


# ── Chunked transfer-encoding cannot bypass the guard ──────────────────────


class TestChunkedBypass:
    def test_oversized_chunked_request_returns_413(self):
        """No Content-Length header — the streamed byte count is the gate."""
        raw = _encode(_differential_of_size(MAX_SEARCH_BODY_BYTES + 2048))

        def chunks():
            for i in range(0, len(raw), 1024):
                yield raw[i : i + 1024]

        resp = client.post(DIFFERENTIAL, content=chunks(), headers=_JSON_HEADERS)
        assert resp.status_code == 413, resp.text


# ── Scope: other routes are untouched ──────────────────────────────────────


class TestScopedToSearchEndpoints:
    def test_unguarded_post_route_accepts_larger_body(self):
        """Clinical notes are not under the 8 KiB search budget — their own
        schema cap is 10,000 chars."""
        payload = {"user_id": "u_test_body_limit", "content": "a" * 9000}
        assert len(_encode(payload)) > MAX_SEARCH_BODY_BYTES
        resp = client.post(
            "/api/v1/notes/", content=_encode(payload), headers=_JSON_HEADERS
        )
        assert resp.status_code != 413, resp.text

    def test_get_route_is_unaffected(self):
        resp = client.get("/api/v1/health")
        assert resp.status_code == 200
