"""
test_guideline_license_gate.py — Round 307 licence gate tests.

Background
----------
Round 24 ingested full PDF text for ACC/AHA guidelines (`INT_ACC01..04`).
`docs/GUIDELINE_LICENSE_TIERS.md` names ACC/AHA as Tier 3 — "link-only 영구".
Nothing in the ingest path had ever consulted `license_type`, so there was no
mechanism to stop it. Round 307 added `scripts/lib/license_gate.py` as the
single choke point and purged those four bodies.

Coverage
--------
  allowlist semantics      (9):  which tokens unlock fulltext, closed-by-default.
  assert/raise behaviour   (3):  hard failure carries an actionable message.
  fulltext detection       (5):  telling real prose from a metadata stub.
  catalog lookup           (3):  id → licence, unknown ids denied.
  repo invariants          (4):  the purged four stay purged; no NEW violations.

The repo-invariant tests are the ones that actually prevent recurrence — the
unit tests only prove the helper is right, not that the repo obeys it.
"""
from __future__ import annotations

import importlib.util
import json
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent.parent


def _load_license_gate():
    """Load scripts/lib/license_gate.py under a unique module name.

    Deliberately NOT `sys.path.insert(ROOT/"scripts")` + `from lib.license_gate
    import ...`: the backend has its own `backend/lib` package (auth, phi_guard,
    role_ranking), so putting `scripts/` on the path makes the name `lib`
    ambiguous and can shadow those modules for every other test in the suite.
    Spec-loading under a private name keeps this test hermetic.
    """
    path = ROOT / "scripts" / "lib" / "license_gate.py"
    spec = importlib.util.spec_from_file_location("_r307_license_gate", path)
    assert spec is not None and spec.loader is not None
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


_GATE = _load_license_gate()

FULLTEXT_ALLOWED_LICENSES = _GATE.FULLTEXT_ALLOWED_LICENSES
LicenseGateError = _GATE.LicenseGateError
assert_fulltext_allowed = _GATE.assert_fulltext_allowed
body_holds_fulltext = _GATE.body_holds_fulltext
is_fulltext_allowed = _GATE.is_fulltext_allowed
is_fulltext_allowed_for_id = _GATE.is_fulltext_allowed_for_id
load_license_index = _GATE.load_license_index
looks_like_tier3_publisher = _GATE.looks_like_tier3_publisher

CATALOG = ROOT / "content" / "samples" / "guidelines-index.json"
BODIES_DIR = ROOT / "content" / "bodies"
BASELINE = ROOT / "content" / "known-license-violations.json"

#: Purged in Round 307. These must never regain full text.
PURGED_IDS = ("INT_ACC01", "INT_ACC02", "INT_ACC03", "INT_ACC04")


# --------------------------------------------------------------------------
# Allowlist semantics
# --------------------------------------------------------------------------


@pytest.mark.parametrize(
    "token",
    ["PUBLIC_NURI", "CC_BY", "CC_BY_ND", "PUBLIC_DOMAIN_US_GOV"],
)
def test_tier1_tokens_allow_fulltext(token):
    assert is_fulltext_allowed(token) is True


@pytest.mark.parametrize(
    "token",
    [
        "UNKNOWN",
        "PROPRIETARY",
        "CC_BY_NC",
        "CC_BY_NC_ND",
        # "Candidate" is not consent — policy §Tier 1 requires promotion to
        # PUBLIC_NURI after clinical-validator + legal-counsel review first.
        "PUBLIC_NURI_CANDIDATE",
    ],
)
def test_non_tier1_tokens_block_fulltext(token):
    assert is_fulltext_allowed(token) is False


@pytest.mark.parametrize("missing", [None, "", "NOT_A_REAL_TOKEN"])
def test_missing_or_unrecognised_licence_is_closed_by_default(missing):
    """Unassessed content is unassessed risk. Never fail open."""
    assert is_fulltext_allowed(missing) is False


def test_allowlist_matches_policy_doc():
    """Guards against someone widening the allowlist without touching policy.

    If this fails, `docs/GUIDELINE_LICENSE_TIERS.md` Tier 1 and the code have
    drifted apart — update both, with legal-counsel sign-off.
    """
    assert FULLTEXT_ALLOWED_LICENSES == frozenset(
        {"PUBLIC_NURI", "CC_BY", "CC_BY_ND", "PUBLIC_DOMAIN_US_GOV"}
    )


# --------------------------------------------------------------------------
# Hard-failure behaviour
# --------------------------------------------------------------------------


def test_assert_passes_for_tier1():
    assert_fulltext_allowed("KR_KAMS01", "PUBLIC_NURI")  # must not raise


def test_assert_raises_for_tier3():
    with pytest.raises(LicenseGateError):
        assert_fulltext_allowed("INT_ACC01", "UNKNOWN")


def test_assert_message_is_actionable():
    """A refusal must say which entry, which licence, and where the policy is."""
    with pytest.raises(LicenseGateError) as exc:
        assert_fulltext_allowed("INT_ACC01", "PROPRIETARY")
    msg = str(exc.value)
    assert "INT_ACC01" in msg
    assert "PROPRIETARY" in msg
    assert "GUIDELINE_LICENSE_TIERS.md" in msg


# --------------------------------------------------------------------------
# Fulltext detection
# --------------------------------------------------------------------------


def test_ingested_pdf_status_counts_as_fulltext():
    assert body_holds_fulltext({"_status": "ingested-pdf"}) is True


def test_pdf_provenance_counts_as_fulltext_even_without_status():
    """Provenance is an independent signal — a stripped `_status` must not hide
    the fact that this body came out of a PDF."""
    assert body_holds_fulltext({"_source_pdf": "x.pdf"}) is True
    assert body_holds_fulltext({"_pages_extracted": 200}) is True


def test_metadata_stub_is_not_fulltext():
    assert body_holds_fulltext({"_status": "stub-auto"}) is False
    assert body_holds_fulltext({"_status": "stub-license-purged"}) is False


def test_empty_body_is_not_fulltext():
    assert body_holds_fulltext({}) is False


# --------------------------------------------------------------------------
# Catalog lookup
# --------------------------------------------------------------------------


def test_license_index_covers_catalog():
    index = load_license_index(CATALOG)
    assert len(index) > 600, "catalog should hold the full guideline set"
    assert index["INT_ACC01"] is not None


def test_acc_entries_are_not_fulltext_allowed():
    for gid in PURGED_IDS:
        assert is_fulltext_allowed_for_id(gid, CATALOG) is False


def test_unknown_id_is_denied():
    assert is_fulltext_allowed_for_id("NO_SUCH_ID_12345", CATALOG) is False


def test_acc_aha_is_recognised_as_tier3_publisher():
    assert looks_like_tier3_publisher("ACC / AHA") is True
    assert looks_like_tier3_publisher("대한고혈압학회") is False


# --------------------------------------------------------------------------
# Repo invariants — these are what actually prevent recurrence
# --------------------------------------------------------------------------


def _current_violations() -> set[str]:
    """Ids whose body holds full text under a non-Tier-1 licence."""
    index = load_license_index(CATALOG)
    found = set()
    for gid, license_type in index.items():
        path = BODIES_DIR / f"{gid}.json"
        if not path.exists():
            continue
        try:
            body = json.loads(path.read_text(encoding="utf-8"))
        except Exception:
            continue
        if body_holds_fulltext(body) and not is_fulltext_allowed(license_type):
            found.add(gid)
    return found


@pytest.mark.parametrize("gid", PURGED_IDS)
def test_purged_bodies_hold_no_fulltext(gid):
    """The Round 307 purge must not be silently undone by a re-ingest."""
    body = json.loads((BODIES_DIR / f"{gid}.json").read_text(encoding="utf-8"))
    assert body_holds_fulltext(body) is False, (
        f"{gid} holds full text again. An ingest script wrote it without "
        f"consulting license_gate — find the unguarded write path."
    )


@pytest.mark.parametrize("gid", PURGED_IDS)
def test_purged_bodies_still_exist_as_stubs(gid):
    """Deleting the file is NOT the fix — sibling scripts glob this directory."""
    path = BODIES_DIR / f"{gid}.json"
    assert path.exists(), f"{gid}.json must remain as a metadata-only stub"
    body = json.loads(path.read_text(encoding="utf-8"))
    assert body.get("title_ko"), "stub must keep catalog metadata"
    assert body.get("sections"), "stub must keep its placeholder sections"


def test_no_new_license_violations():
    """Fails when a body appears that holds full text under a non-Tier-1 licence.

    `content/known-license-violations.json` freezes the pre-existing backlog
    (95 entries as of Round 307) so this test blocks *regressions* without
    demanding the whole backlog be resolved in one round. Shrink the baseline
    as entries are purged or licensed; never grow it without sign-off.
    """
    baseline = set(json.loads(BASELINE.read_text(encoding="utf-8"))["ids"])
    new = _current_violations() - baseline
    assert not new, (
        f"New full-text bodies under a non-Tier-1 licence: {sorted(new)}. "
        f"Either the licence is wrong in the catalog, or an ingest path wrote "
        f"text it should have refused. See docs/GUIDELINE_LICENSE_TIERS.md."
    )


def test_baseline_does_not_list_already_purged_entries():
    """Keeps the baseline honest — resolved entries must be removed from it,
    otherwise the backlog looks permanently stuck at its original size."""
    baseline = set(json.loads(BASELINE.read_text(encoding="utf-8"))["ids"])
    assert baseline.isdisjoint(PURGED_IDS)
    stale = baseline - _current_violations()
    assert not stale, f"baseline lists entries that are no longer violations: {sorted(stale)}"
