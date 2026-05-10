"""
HM04 — Multi-tenant scaffolding tests.

Covers:
  1. get_hospital_id dependency: valid code → returned as-is
  2. get_hospital_id: no header → 'default'
  3. get_hospital_id: invalid code → 400
  4. get_hospital_id: header is case-insensitive ('AMC' → 'amc')
  5. get_hospital_id: empty string header → 'default'
  6. VALID_HOSPITAL_CODES contains exactly the 6 expected codes
  7. TENANT_TABLES / GLOBAL_TABLES non-empty and disjoint
  8. RLS_POLICY_SQL template contains {table} placeholder
  9. GET /api/v1/workspace/channels → hospital_id matches X-Hospital-Code header
  10. Different X-Hospital-Code headers produce differently-named channels
  11. Default (no header) → hospital_id == 'default' in response
  12. Invalid X-Hospital-Code → 400
  13. GET /api/v1/workspace/channels/{id} valid → 200
  14. GET /api/v1/workspace/channels/{id} wrong hospital → 404
"""

import sys
import os

# Ensure backend root is on sys.path when running from repo root or backend/.
_BACKEND_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if _BACKEND_ROOT not in sys.path:
    sys.path.insert(0, _BACKEND_ROOT)

import pytest
from fastapi.testclient import TestClient

from main import app
from lib.deps import get_hospital_id
from db.multi_tenant import (
    VALID_HOSPITAL_CODES,
    TENANT_TABLES,
    GLOBAL_TABLES,
    RLS_POLICY_SQL,
)

# ---------------------------------------------------------------------------
# FastAPI test client
# ---------------------------------------------------------------------------

client = TestClient(app)

# ---------------------------------------------------------------------------
# 1–5: get_hospital_id unit tests (call the dependency directly)
# ---------------------------------------------------------------------------


class TestGetHospitalIdDependency:
    """Unit-test get_hospital_id() without going through HTTP."""

    def test_valid_code_returned(self):
        """Valid code in header is returned unchanged."""
        assert get_hospital_id("amc") == "amc"

    def test_all_valid_codes_accepted(self):
        """All 6 valid codes pass through."""
        for code in VALID_HOSPITAL_CODES:
            assert get_hospital_id(code) == code

    def test_no_header_returns_default(self):
        """None header (absent) → 'default'."""
        assert get_hospital_id(None) == "default"

    def test_empty_string_returns_default(self):
        """Empty string header → 'default'."""
        assert get_hospital_id("") == "default"

    def test_case_insensitive(self):
        """Header is lowercased before matching ('AMC' → 'amc')."""
        assert get_hospital_id("AMC") == "amc"
        assert get_hospital_id("SNUH") == "snuh"
        assert get_hospital_id("CMCSeoul") == "cmcseoul"

    def test_invalid_code_raises_400(self):
        """Unknown code raises HTTPException with 400."""
        from fastapi import HTTPException

        with pytest.raises(HTTPException) as exc_info:
            get_hospital_id("unknown_hospital_xyz")
        assert exc_info.value.status_code == 400

    def test_invalid_code_error_body(self):
        """400 detail includes the bad code in the message."""
        from fastapi import HTTPException

        with pytest.raises(HTTPException) as exc_info:
            get_hospital_id("hackers_hospital")
        detail = exc_info.value.detail
        assert "hackers_hospital" in str(detail)

    def test_whitespace_stripped(self):
        """Leading/trailing whitespace in header is stripped."""
        assert get_hospital_id("  amc  ") == "amc"


# ---------------------------------------------------------------------------
# 6–8: multi_tenant module constants
# ---------------------------------------------------------------------------


class TestMultiTenantConstants:
    """Verify the constant data in db/multi_tenant.py."""

    EXPECTED_CODES = {"default", "amc", "snuh", "smc", "severance", "cmcseoul"}

    def test_valid_hospital_codes_has_exactly_6(self):
        assert len(VALID_HOSPITAL_CODES) == 6

    def test_valid_hospital_codes_contains_all_expected(self):
        assert self.EXPECTED_CODES == set(VALID_HOSPITAL_CODES)

    def test_tenant_tables_non_empty(self):
        assert len(TENANT_TABLES) > 0

    def test_global_tables_non_empty(self):
        assert len(GLOBAL_TABLES) > 0

    def test_tenant_and_global_tables_disjoint(self):
        """No table should appear in both lists."""
        overlap = set(TENANT_TABLES) & set(GLOBAL_TABLES)
        assert overlap == set(), f"Tables in both lists: {overlap}"

    def test_rls_policy_sql_has_table_placeholder(self):
        """`{table}` placeholder must appear in the SQL template."""
        assert "{table}" in RLS_POLICY_SQL

    def test_rls_policy_sql_enables_rls(self):
        assert "ENABLE ROW LEVEL SECURITY" in RLS_POLICY_SQL

    def test_rls_policy_sql_creates_policy(self):
        assert "CREATE POLICY" in RLS_POLICY_SQL

    def test_rls_policy_sql_uses_current_setting(self):
        assert "current_setting" in RLS_POLICY_SQL


# ---------------------------------------------------------------------------
# 9–14: HTTP-level tests via TestClient
# ---------------------------------------------------------------------------


class TestWorkspaceChannelsEndpoint:
    """Integration tests for GET /api/v1/workspace/channels."""

    def test_default_tenant_no_header(self):
        """No X-Hospital-Code header → hospital_id == 'default' in response."""
        res = client.get("/api/v1/workspace/channels")
        assert res.status_code == 200
        data = res.json()
        assert data["hospital_id"] == "default"

    def test_amc_header_returns_amc_channels(self):
        """X-Hospital-Code: amc → hospital_id == 'amc', channels named 'amc-*'."""
        res = client.get("/api/v1/workspace/channels", headers={"X-Hospital-Code": "amc"})
        assert res.status_code == 200
        data = res.json()
        assert data["hospital_id"] == "amc"
        assert all(ch["hospital_id"] == "amc" for ch in data["channels"])
        assert all("amc" in ch["name"] for ch in data["channels"])

    def test_different_hospitals_return_different_channel_names(self):
        """amc and snuh channels are named differently."""
        amc = client.get("/api/v1/workspace/channels", headers={"X-Hospital-Code": "amc"}).json()
        snuh = client.get("/api/v1/workspace/channels", headers={"X-Hospital-Code": "snuh"}).json()
        amc_names = {ch["name"] for ch in amc["channels"]}
        snuh_names = {ch["name"] for ch in snuh["channels"]}
        assert amc_names != snuh_names

    def test_hospital_id_in_channels(self):
        """Every channel in the response carries the correct hospital_id."""
        for code in ["default", "amc", "snuh", "smc", "severance", "cmcseoul"]:
            res = client.get(
                "/api/v1/workspace/channels",
                headers={"X-Hospital-Code": code},
            )
            data = res.json()
            assert all(ch["hospital_id"] == code for ch in data["channels"])

    def test_invalid_hospital_code_returns_400(self):
        """Unknown X-Hospital-Code → 400."""
        res = client.get(
            "/api/v1/workspace/channels",
            headers={"X-Hospital-Code": "nonexistent_hospital"},
        )
        assert res.status_code == 400

    def test_channels_list_non_empty(self):
        """Response contains at least one channel."""
        res = client.get("/api/v1/workspace/channels")
        data = res.json()
        assert len(data["channels"]) > 0

    def test_each_channel_has_required_fields(self):
        """Each channel object has id, name, channel_type, hospital_id."""
        res = client.get("/api/v1/workspace/channels")
        for ch in res.json()["channels"]:
            assert "id" in ch
            assert "name" in ch
            assert "channel_type" in ch
            assert "hospital_id" in ch


class TestWorkspaceChannelByIdEndpoint:
    """Integration tests for GET /api/v1/workspace/channels/{id}."""

    def _get_first_channel_id(self, hospital_id: str) -> str:
        res = client.get(
            "/api/v1/workspace/channels",
            headers={"X-Hospital-Code": hospital_id},
        )
        return res.json()["channels"][0]["id"]

    def test_valid_channel_id_returns_200(self):
        channel_id = self._get_first_channel_id("amc")
        res = client.get(
            f"/api/v1/workspace/channels/{channel_id}",
            headers={"X-Hospital-Code": "amc"},
        )
        assert res.status_code == 200
        data = res.json()
        assert data["channel"]["id"] == channel_id

    def test_cross_tenant_id_returns_404(self):
        """A channel ID from amc is not visible to snuh (tenant isolation)."""
        amc_channel_id = self._get_first_channel_id("amc")
        res = client.get(
            f"/api/v1/workspace/channels/{amc_channel_id}",
            headers={"X-Hospital-Code": "snuh"},
        )
        assert res.status_code == 404

    def test_nonexistent_channel_id_returns_404(self):
        res = client.get(
            "/api/v1/workspace/channels/does-not-exist",
            headers={"X-Hospital-Code": "amc"},
        )
        assert res.status_code == 404
