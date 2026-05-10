"""
ClinRef smoke tests — pure-function routes (no Anthropic API key required).

Verifies:
  1. All 5 ClinRef routers are registered and reachable.
  2. Every clinical response includes the F120 disclaimer field.
  3. Differential response uses "considerations" key, never "diagnosis".
  4. Calculator math: CHA2DS2-VASc and eGFR with known inputs → known outputs.
  5. Calculator list returns exactly 5 calculators.
  6. Dosing lookup returns warfarin data with regulatory phrasing.
  7. Notes followup queue returns empty list in fresh state.
  8. Input aliases work (htn, creatinine_mg_dl, sex="F").
"""
from __future__ import annotations

import os
import sys

# Ensure the backend root is on sys.path regardless of where pytest is invoked.
_BACKEND_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if _BACKEND_ROOT not in sys.path:
    sys.path.insert(0, _BACKEND_ROOT)

# Unset Anthropic key so all Claude-dependent routes run in dev-mode stub.
os.environ.pop("ANTHROPIC_API_KEY", None)

import pytest
from fastapi.testclient import TestClient

from main import app

client = TestClient(app)

DISCLAIMER_TEXT = (
    "본 정보는 의학 교육 및 참고용입니다. "
    "진단·치료 결정은 반드시 담당 의료진의 임상 판단을 따르세요."
)


# ---------------------------------------------------------------------------
# Helper
# ---------------------------------------------------------------------------


def assert_disclaimer(data: dict) -> None:
    """Assert the F120 disclaimer is present and correct."""
    assert "disclaimer" in data, (
        f"F120 disclaimer MISSING in response. Keys present: {sorted(data.keys())}"
    )
    assert data["disclaimer"] == DISCLAIMER_TEXT, (
        f"Disclaimer text mismatch: {data['disclaimer']!r}"
    )


# ---------------------------------------------------------------------------
# 1. Router registration smoke tests
# ---------------------------------------------------------------------------


class TestRouterRegistration:
    """All 5 ClinRef routers must be mounted and respond."""

    def test_search_differential_registered(self):
        resp = client.post(
            "/api/v1/search/differential",
            json={"findings": ["chest pain"]},
        )
        assert resp.status_code == 200, resp.text

    def test_education_tutor_registered(self):
        resp = client.post(
            "/api/v1/education/tutor/ask",
            json={"question": "What is STEMI?"},
        )
        assert resp.status_code == 200, resp.text

    def test_calculators_list_registered(self):
        resp = client.get("/api/v1/calculators/")
        assert resp.status_code == 200, resp.text

    def test_dosing_lookup_registered(self):
        resp = client.get("/api/v1/dosing/lookup?drug=warfarin")
        assert resp.status_code == 200, resp.text

    def test_notes_followups_registered(self):
        resp = client.get("/api/v1/notes/followups?status=pending")
        assert resp.status_code == 200, resp.text


# ---------------------------------------------------------------------------
# 2. Disclaimer presence (F120 compliance)
# ---------------------------------------------------------------------------


class TestDisclaimerPresence:
    """Every clinical endpoint MUST include disclaimer in response (F120)."""

    def test_search_differential_has_disclaimer(self):
        resp = client.post(
            "/api/v1/search/differential",
            json={"findings": ["chest pain", "ST elevation"]},
        )
        assert resp.status_code == 200
        assert_disclaimer(resp.json())

    def test_calculators_list_has_disclaimer(self):
        resp = client.get("/api/v1/calculators/")
        assert resp.status_code == 200
        assert_disclaimer(resp.json())

    def test_calculator_compute_has_disclaimer(self):
        resp = client.post(
            "/api/v1/calculators/cha2ds2vasc/compute",
            json={"inputs": {"chf": True, "hypertension": False}},
        )
        assert resp.status_code == 200
        assert_disclaimer(resp.json())

    def test_dosing_lookup_has_disclaimer(self):
        resp = client.get("/api/v1/dosing/lookup?drug=warfarin")
        assert resp.status_code == 200
        assert_disclaimer(resp.json())

    def test_notes_followup_queue_has_disclaimer(self):
        resp = client.get("/api/v1/notes/followups?status=pending")
        assert resp.status_code == 200
        assert_disclaimer(resp.json())

    def test_note_create_has_disclaimer(self):
        resp = client.post(
            "/api/v1/notes/",
            json={"user_id": "smoke_test_user", "content": "Test note for smoke test"},
        )
        assert resp.status_code == 201
        assert_disclaimer(resp.json())

    def test_education_tutor_has_disclaimer(self):
        resp = client.post(
            "/api/v1/education/tutor/ask",
            json={"question": "Explain STEMI pathophysiology briefly."},
        )
        assert resp.status_code == 200
        assert_disclaimer(resp.json())

    def test_search_clinical_has_disclaimer(self):
        resp = client.post(
            "/api/v1/search/clinical",
            json={"query": "STEMI management"},
        )
        assert resp.status_code == 200
        assert_disclaimer(resp.json())


# ---------------------------------------------------------------------------
# 3. SaMD compliance: differential must use "considerations", not "diagnosis"
# ---------------------------------------------------------------------------


class TestDifferentialSaMDCompliance:
    """Differential response MUST use 'considerations' key, never 'diagnosis'."""

    def test_considerations_key_present(self):
        resp = client.post(
            "/api/v1/search/differential",
            json={"findings": ["chest pain", "ST elevation"]},
        )
        assert resp.status_code == 200
        data = resp.json()
        assert "considerations" in data, (
            f"'considerations' key missing. Top-level keys: {sorted(data.keys())}"
        )

    def test_diagnosis_key_absent_at_top_level(self):
        resp = client.post(
            "/api/v1/search/differential",
            json={"findings": ["fever", "cough", "dyspnea"]},
        )
        assert resp.status_code == 200
        data = resp.json()
        assert "diagnosis" not in data, (
            "P0 SaMD violation: 'diagnosis' key found at top level of differential response"
        )
        assert "diagnoses" not in data, (
            "P0 SaMD violation: 'diagnoses' key found at top level of differential response"
        )

    def test_consideration_items_use_to_consider_key(self):
        resp = client.post(
            "/api/v1/search/differential",
            json={"findings": ["chest pain", "ST elevation"]},
        )
        data = resp.json()
        items = data.get("considerations", [])
        assert len(items) > 0, "Expected at least one consideration item in stub mode"
        for item in items:
            assert "to_consider" in item, (
                f"Item missing 'to_consider' key. Item keys: {sorted(item.keys())}"
            )
            assert "diagnosis" not in item, (
                f"P0 SaMD violation: 'diagnosis' key found inside consideration item: {item}"
            )

    def test_important_note_field_present(self):
        """The important_note field signals non-ranked ordering."""
        resp = client.post(
            "/api/v1/search/differential",
            json={"findings": ["headache"]},
        )
        data = resp.json()
        assert "important_note" in data

    def test_differential_findings_required(self):
        """Empty findings list must return 422."""
        resp = client.post(
            "/api/v1/search/differential",
            json={"findings": []},
        )
        assert resp.status_code == 422


# ---------------------------------------------------------------------------
# 4. Calculator math: known inputs → known outputs
# ---------------------------------------------------------------------------


class TestCalculatorMath:
    """Pure-function calculators: verify outputs against manually computed values."""

    # CHA2DS2-VASc
    # age=75 (age_gte75=2pts), sex=F / female=1pt, htn=1pt → total = 4 pts
    def test_cha2ds2vasc_canonical_field_names(self):
        resp = client.post(
            "/api/v1/calculators/cha2ds2vasc/compute",
            json={"inputs": {
                "age_gte75": True,
                "female": True,
                "hypertension": True,
                "chf": False,
                "diabetes": False,
                "stroke_tia": False,
                "vascular_disease": False,
                "age_65_74": False,
            }},
        )
        assert resp.status_code == 200
        result = resp.json()["result"]
        assert result["score"] == 4, f"Expected 4, got {result['score']}"
        assert result["risk_tier"] == "high"

    def test_cha2ds2vasc_alias_field_names(self):
        """Task's example payload: age=75, sex=F, htn=True — should score 4."""
        resp = client.post(
            "/api/v1/calculators/cha2ds2vasc/compute",
            json={"inputs": {
                "age": 75,
                "sex": "F",
                "htn": True,
                "chf": False,
                "diabetes": False,
                "stroke": False,
                "vascular": False,
            }},
        )
        assert resp.status_code == 200
        result = resp.json()["result"]
        assert result["score"] == 4, (
            f"Alias field names produced score {result['score']}, expected 4. "
            "Check _normalize_cha2ds2vasc()"
        )

    def test_cha2ds2vasc_zero_score(self):
        """Male, no risk factors → score 0, low risk."""
        resp = client.post(
            "/api/v1/calculators/cha2ds2vasc/compute",
            json={"inputs": {
                "chf": False, "hypertension": False, "age_gte75": False,
                "diabetes": False, "stroke_tia": False, "vascular_disease": False,
                "age_65_74": False, "female": False,
            }},
        )
        assert resp.status_code == 200
        result = resp.json()["result"]
        assert result["score"] == 0
        assert result["risk_tier"] == "low"

    def test_cha2ds2vasc_max_score(self):
        """CHA2DS2-VASc max = 9 pts.

        age_gte75 (2 pts) and age_65_74 (1 pt) are mutually exclusive —
        supplying both simultaneously over-counts. Use age_gte75=True only.
        Max breakdown: chf(1)+htn(1)+age_gte75(2)+dm(1)+stroke_tia(2)+vasc(1)+female(1)=9
        """
        resp = client.post(
            "/api/v1/calculators/cha2ds2vasc/compute",
            json={"inputs": {
                "chf": True, "hypertension": True, "age_gte75": True,
                "diabetes": True, "stroke_tia": True, "vascular_disease": True,
                "age_65_74": False,  # mutually exclusive with age_gte75
                "female": True,
            }},
        )
        assert resp.status_code == 200
        result = resp.json()["result"]
        assert result["score"] == 9, f"Expected max score 9, got {result['score']}"
        assert result["risk_tier"] == "high"

    # eGFR — CKD-EPI 2021
    # creatinine=1.2, age=65, male → expected ~67 mL/min/1.73m² (G2)
    def test_egfr_canonical_field_names(self):
        resp = client.post(
            "/api/v1/calculators/egfr_ckdepi/compute",
            json={"inputs": {"creatinine": 1.2, "age": 65, "female": False}},
        )
        assert resp.status_code == 200
        result = resp.json()["result"]
        assert 60 <= result["score"] <= 90, (
            f"eGFR out of expected range 60-90: {result['score']}"
        )
        assert result["risk_tier"] == "g2"

    def test_egfr_alias_creatinine_mg_dl(self):
        """creatinine_mg_dl alias must produce same result as creatinine."""
        resp_alias = client.post(
            "/api/v1/calculators/egfr_ckdepi/compute",
            json={"inputs": {"creatinine_mg_dl": 1.2, "age": 65, "sex": "M"}},
        )
        resp_canonical = client.post(
            "/api/v1/calculators/egfr_ckdepi/compute",
            json={"inputs": {"creatinine": 1.2, "age": 65, "female": False}},
        )
        assert resp_alias.status_code == 200
        assert resp_canonical.status_code == 200
        score_alias = resp_alias.json()["result"]["score"]
        score_canonical = resp_canonical.json()["result"]["score"]
        assert score_alias == score_canonical, (
            f"creatinine_mg_dl alias score {score_alias} != canonical {score_canonical}"
        )

    def test_egfr_female_vs_male(self):
        """Female eGFR should differ from male (sex_factor = 1.012 for female)."""
        resp_m = client.post(
            "/api/v1/calculators/egfr_ckdepi/compute",
            json={"inputs": {"creatinine": 1.0, "age": 50, "female": False}},
        )
        resp_f = client.post(
            "/api/v1/calculators/egfr_ckdepi/compute",
            json={"inputs": {"creatinine": 1.0, "age": 50, "female": True}},
        )
        score_m = resp_m.json()["result"]["score"]
        score_f = resp_f.json()["result"]["score"]
        assert score_m != score_f, "Female and male eGFR should differ"

    def test_egfr_severe_ckd_g5(self):
        """High creatinine → eGFR < 15 → G5."""
        resp = client.post(
            "/api/v1/calculators/egfr_ckdepi/compute",
            json={"inputs": {"creatinine": 8.0, "age": 60, "female": False}},
        )
        assert resp.status_code == 200
        result = resp.json()["result"]
        assert result["score"] < 15
        assert result["risk_tier"] == "g5"

    def test_calculator_not_found_returns_404(self):
        resp = client.post(
            "/api/v1/calculators/nonexistent_calculator/compute",
            json={"inputs": {}},
        )
        assert resp.status_code == 404


# ---------------------------------------------------------------------------
# 5. Calculators list
# ---------------------------------------------------------------------------


class TestCalculatorsList:
    """GET /api/v1/calculators/ must list exactly 5 calculators."""

    def test_returns_five_calculators(self):
        resp = client.get("/api/v1/calculators/")
        assert resp.status_code == 200
        data = resp.json()
        calcs = data.get("calculators", [])
        assert len(calcs) == 5, f"Expected 5 calculators, got {len(calcs)}"

    def test_expected_calculator_ids_present(self):
        resp = client.get("/api/v1/calculators/")
        ids = {c["id"] for c in resp.json()["calculators"]}
        expected = {"cha2ds2vasc", "meld", "egfr_ckdepi", "wells_dvt", "qsofa"}
        assert ids == expected, f"Calculator ID mismatch: {ids}"

    def test_each_calculator_has_required_fields(self):
        resp = client.get("/api/v1/calculators/")
        for calc in resp.json()["calculators"]:
            assert "id" in calc
            assert "name_ko" in calc
            assert "name_en" in calc
            assert "description_ko" in calc
            assert "specialty" in calc
            assert "parameters" in calc


# ---------------------------------------------------------------------------
# 6. Dosing lookup
# ---------------------------------------------------------------------------


class TestDosingLookup:
    """GET /api/v1/dosing/lookup returns correct data with regulatory phrasing."""

    def test_warfarin_returns_dosing_info(self):
        resp = client.get("/api/v1/dosing/lookup?drug=warfarin")
        assert resp.status_code == 200
        data = resp.json()
        assert len(data["dosing_info"]) >= 1
        info = data["dosing_info"][0]
        assert info["drug_name_en"].lower() == "warfarin"

    def test_dose_range_uses_guideline_phrasing(self):
        """Dose range must contain '가이드라인 기준' (regulatory requirement)."""
        resp = client.get("/api/v1/dosing/lookup?drug=warfarin")
        data = resp.json()
        for info in data["dosing_info"]:
            assert "가이드라인 기준" in info["dose_range"], (
                f"Dose range missing regulatory phrasing: {info['dose_range']!r}"
            )

    def test_phrasing_note_present(self):
        """Response must include phrasing_note (regulatory copy)."""
        resp = client.get("/api/v1/dosing/lookup?drug=warfarin")
        data = resp.json()
        assert "phrasing_note" in data
        assert "가이드라인 기준" in data["phrasing_note"]

    def test_alias_coumadin_resolves_to_warfarin(self):
        resp = client.get("/api/v1/dosing/lookup?drug=coumadin")
        assert resp.status_code == 200
        data = resp.json()
        assert data["dosing_info"][0]["drug_name_en"].lower() == "warfarin"

    def test_unknown_drug_returns_404(self):
        resp = client.get("/api/v1/dosing/lookup?drug=unknowndrugxyz")
        assert resp.status_code == 404

    def test_drug_name_too_short_returns_422(self):
        resp = client.get("/api/v1/dosing/lookup?drug=x")
        assert resp.status_code == 422


# ---------------------------------------------------------------------------
# 7. Notes follow-up queue
# ---------------------------------------------------------------------------


class TestNotesFollowups:
    """Notes endpoints: in-memory store, empty on fresh app start."""

    def test_followups_empty_on_fresh_store(self):
        # Use a fresh client to get a fresh in-memory store
        from fastapi.testclient import TestClient as _TC
        from main import app as _app
        with _TC(_app) as fresh_client:
            resp = fresh_client.get("/api/v1/notes/followups?status=pending")
            assert resp.status_code == 200
            data = resp.json()
            assert data["total"] == 0
            assert data["items"] == []

    def test_invalid_status_returns_422(self):
        resp = client.get("/api/v1/notes/followups?status=invalid_status")
        assert resp.status_code == 422

    def test_create_note_without_followup_has_no_status(self):
        resp = client.post(
            "/api/v1/notes/",
            json={"user_id": "u1", "content": "Basic note without followup"},
        )
        assert resp.status_code == 201
        data = resp.json()
        assert data["followup_status"] is None

    def test_create_note_with_followup_date_sets_pending(self):
        resp = client.post(
            "/api/v1/notes/",
            json={
                "user_id": "u1",
                "content": "Follow-up required note",
                "followup_due_at": "2026-06-01T09:00:00Z",
                "followup_type": "lab_review",
            },
        )
        assert resp.status_code == 201
        data = resp.json()
        assert data["followup_status"] == "pending"

    def test_note_phi_label_rejected(self):
        """Resident registration number in patient_label must be rejected."""
        resp = client.post(
            "/api/v1/notes/",
            json={
                "user_id": "u1",
                "content": "Test note",
                "patient_label": "홍길동 850101-1234567",
            },
        )
        assert resp.status_code == 422


# ---------------------------------------------------------------------------
# 8. Health endpoint sanity
# ---------------------------------------------------------------------------


class TestHealthEndpoint:
    def test_health_ok(self):
        resp = client.get("/api/v1/health")
        assert resp.status_code == 200
        data = resp.json()
        assert data["status"] == "ok"
        assert "seed" in data

    def test_openapi_json_accessible(self):
        resp = client.get("/openapi.json")
        assert resp.status_code == 200
        paths = resp.json().get("paths", {})
        # All 5 ClinRef router prefix groups must appear
        assert any("/search/" in p for p in paths)
        assert any("/education/" in p for p in paths)
        assert any("/calculators" in p for p in paths)
        assert any("/dosing/" in p for p in paths)
        assert any("/notes" in p for p in paths)
