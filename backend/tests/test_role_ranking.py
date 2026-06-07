"""
test_role_ranking.py — Round 215 role-aware re-ranking unit tests (PURE).

These tests import ONLY `lib.role_ranking` (a dependency-free module) so they
run under Python 3.9 with nothing but pytest installed — no FastAPI / pydantic /
supabase required. The FastAPI app is NEVER imported here.

Coverage:
  - segment=None  -> unchanged order + new objects (no mutation).
  - unknown seg   -> unchanged order.
  - each segment boosts its expected content type.
  - keyword (category) boost surfaces matching items.
  - stable sort on ties (equal boost keeps original relevance order).
  - missing-field safety (items lacking type/tags/etc. never raise).
  - immutability (input list and input dicts are never mutated).
  - alias normalization (resident -> r1, 개원의 -> private, etc.).
"""
from __future__ import annotations

import copy
import sys
from pathlib import Path

import pytest

_BACKEND_ROOT = Path(__file__).resolve().parent.parent
if str(_BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(_BACKEND_ROOT))

from lib.role_ranking import (  # noqa: E402
    SEGMENT_WEIGHTS,
    rerank_by_segment,
)


# ---------------------------------------------------------------------------
# Fixtures / helpers
# ---------------------------------------------------------------------------


def _item(item_id, item_type, tags=None, subtitle=None, society=None,
          title_ko="", title_en=None):
    return {
        "id": item_id,
        "type": item_type,
        "tags": tags if tags is not None else [],
        "subtitle": subtitle,
        "society": society,
        "title_ko": title_ko,
        "title_en": title_en,
    }


def _ids(results):
    return [r["id"] for r in results]


# A mixed deck with one of each content type, in a fixed "relevance" order.
# NOTE: titles are deliberately keyword-FREE so these fixtures isolate the
# *type* boost from the *keyword* boost (keyword boost is tested separately).
def _mixed_deck():
    return [
        _item("g1", "guideline", title_ko="알파"),
        _item("s1", "score", title_ko="베타"),
        _item("d1", "drug", title_ko="감마"),
        _item("i1", "insurance", title_ko="델타"),
        _item("l1", "learning", title_ko="엡실론"),
    ]


# ---------------------------------------------------------------------------
# None / unknown -> unchanged
# ---------------------------------------------------------------------------


class TestUnchanged:
    def test_none_segment_unchanged_order(self):
        deck = _mixed_deck()
        out = rerank_by_segment(deck, None)
        assert _ids(out) == _ids(deck)

    def test_none_segment_returns_new_objects(self):
        deck = _mixed_deck()
        out = rerank_by_segment(deck, None)
        assert out is not deck
        for original, returned in zip(deck, out):
            assert returned is not original
            assert returned == original

    def test_unknown_segment_unchanged_order(self):
        deck = _mixed_deck()
        out = rerank_by_segment(deck, "wizard")
        assert _ids(out) == _ids(deck)

    def test_empty_string_segment_unchanged(self):
        deck = _mixed_deck()
        assert _ids(rerank_by_segment(deck, "")) == _ids(deck)
        assert _ids(rerank_by_segment(deck, "   ")) == _ids(deck)

    def test_empty_results_list(self):
        assert rerank_by_segment([], "student") == []
        assert rerank_by_segment([], None) == []


# ---------------------------------------------------------------------------
# Per-segment type boost
# ---------------------------------------------------------------------------


class TestSegmentTypeBoost:
    # (segment, preferred_type, non_preferred_type) — preferred is in the
    # segment's SEGMENT_WEIGHTS["types"], non-preferred is NOT. Titles in the
    # deck are keyword-free so only the *type* boost can move ordering.
    _CASES = [
        ("student", "learning", "score"),
        ("intern", "score", "insurance"),
        ("r1", "score", "insurance"),
        ("r2", "score", "insurance"),
        ("r3", "guideline", "insurance"),
        ("r4", "guideline", "insurance"),
        ("fellow", "guideline", "insurance"),
        ("attending", "guideline", "score"),
        ("researcher", "learning", "score"),
        ("private", "drug", "score"),
    ]

    @pytest.mark.parametrize("segment,preferred,non_preferred", _CASES)
    def test_preferred_type_outranks_non_preferred(
        self, segment, preferred, non_preferred
    ):
        # Non-preferred placed FIRST (better original relevance); only a type
        # boost can lift the preferred item above it.
        deck = [
            _item("np", non_preferred, title_ko="중립단어"),
            _item("pref", preferred, title_ko="중립단어"),
        ]
        out = rerank_by_segment(deck, segment)
        assert out[0]["id"] == "pref", (
            f"{segment}: preferred type {preferred!r} should outrank "
            f"{non_preferred!r}; got {_ids(out)}"
        )

    @pytest.mark.parametrize("segment,preferred,non_preferred", _CASES)
    def test_preferred_type_is_in_weights(self, segment, preferred, non_preferred):
        types = SEGMENT_WEIGHTS[segment]["types"]
        assert preferred in types
        assert non_preferred not in types

    def test_every_segment_has_weights(self):
        for seg, prefs in SEGMENT_WEIGHTS.items():
            assert prefs["types"], f"{seg} has no preferred types"
            assert prefs["keywords"], f"{seg} has no keywords"


# ---------------------------------------------------------------------------
# Keyword / category boost
# ---------------------------------------------------------------------------


class TestKeywordBoost:
    def test_researcher_boosts_research_keyword_in_tags(self):
        # Two guidelines: same type, one tagged research -> should rise.
        deck = [
            _item("g_plain", "guideline", tags=["cardiology"], title_ko="심장"),
            _item("g_research", "guideline", tags=["research", "pubmed"],
                  title_ko="연구 메타분석"),
        ]
        out = rerank_by_segment(deck, "researcher")
        assert out[0]["id"] == "g_research"

    def test_private_boosts_insurance_keyword_in_subtitle(self):
        deck = [
            _item("a", "drug", subtitle="응급 처치", title_ko="응급약"),
            _item("b", "drug", subtitle="외래 만성질환 처방", title_ko="만성약"),
        ]
        out = rerank_by_segment(deck, "private")
        assert out[0]["id"] == "b"

    def test_student_boosts_exam_keyword(self):
        deck = [
            _item("a", "guideline", tags=["관리"], title_ko="관리 지침"),
            _item("b", "guideline", tags=["시험", "기초"], title_ko="기초 개요"),
        ]
        out = rerank_by_segment(deck, "student")
        assert out[0]["id"] == "b"


# ---------------------------------------------------------------------------
# Stable sort on ties
# ---------------------------------------------------------------------------


class TestStableSort:
    def test_equal_boost_preserves_original_order(self):
        # All five learning items get the SAME boost for a researcher -> order
        # must be identical to input.
        deck = [_item(f"l{i}", "learning", title_ko=f"학습 {i}") for i in range(5)]
        out = rerank_by_segment(deck, "researcher")
        assert _ids(out) == _ids(deck)

    def test_ties_among_zero_boost_preserved(self):
        # For a 'student', score/drug/insurance get no type boost -> among
        # themselves they keep relative order, behind the boosted learning item.
        deck = [
            _item("s1", "score", title_ko="점수"),
            _item("d1", "drug", title_ko="약물"),
            _item("i1", "insurance", title_ko="보험"),
            _item("l1", "learning", title_ko="학습"),
        ]
        out = rerank_by_segment(deck, "student")
        assert out[0]["id"] == "l1"  # boosted to front
        # The three zero-boost items keep their original relative order.
        assert _ids(out)[1:] == ["s1", "d1", "i1"]


# ---------------------------------------------------------------------------
# Missing-field safety
# ---------------------------------------------------------------------------


class TestMissingFieldSafety:
    def test_items_missing_all_keyed_fields(self):
        deck = [{"id": "x"}, {"id": "y"}, {"id": "z"}]
        out = rerank_by_segment(deck, "attending")
        # No fields to boost -> all zero -> unchanged order, no raise.
        assert _ids(out) == ["x", "y", "z"]

    def test_item_with_none_fields(self):
        deck = [
            {"id": "a", "type": None, "tags": None, "subtitle": None,
             "society": None, "title_ko": None, "title_en": None},
            {"id": "b", "type": "learning", "tags": ["education"]},
        ]
        out = rerank_by_segment(deck, "student")
        assert out[0]["id"] == "b"  # b boosted; a is safe (no raise)

    def test_tags_as_scalar_not_list(self):
        # Defensive: tags accidentally a string instead of a list.
        deck = [
            _item("a", "guideline", title_ko="기타"),
            {"id": "b", "type": "guideline", "tags": "research", "title_ko": "연구"},
        ]
        out = rerank_by_segment(deck, "researcher")
        assert out[0]["id"] == "b"

    def test_non_dict_items_survive(self):
        # Mixed junk in the list must not crash; non-dicts get zero boost.
        deck = [_item("real", "learning", tags=["education"]), "junk", 42, None]
        out = rerank_by_segment(deck, "student")
        assert out[0]["id"] == "real"
        assert "junk" in out and 42 in out and None in out

    def test_non_list_input_returned_as_is(self):
        assert rerank_by_segment("not-a-list", "student") == "not-a-list"
        assert rerank_by_segment(None, "student") is None


# ---------------------------------------------------------------------------
# Immutability
# ---------------------------------------------------------------------------


class TestImmutability:
    def test_input_list_not_mutated(self):
        deck = _mixed_deck()
        snapshot = copy.deepcopy(deck)
        rerank_by_segment(deck, "researcher")
        assert deck == snapshot  # original list unchanged in content
        assert _ids(deck) == _ids(snapshot)  # original order unchanged

    def test_input_dicts_not_mutated(self):
        deck = _mixed_deck()
        original_first = deck[0]
        snapshot = copy.deepcopy(original_first)
        out = rerank_by_segment(deck, "researcher")
        # Original dict object untouched.
        assert original_first == snapshot
        # Returned dicts are new objects (not aliases of the inputs).
        for r in out:
            assert all(r is not d for d in deck)

    def test_mutating_output_does_not_affect_input(self):
        deck = _mixed_deck()
        out = rerank_by_segment(deck, "student")
        out[0]["title_ko"] = "MUTATED"
        assert all(d["title_ko"] != "MUTATED" for d in deck)


# ---------------------------------------------------------------------------
# Alias normalization
# ---------------------------------------------------------------------------


class TestAliasNormalization:
    def test_bare_resident_maps_to_r1_behaviour(self):
        # 'resident' alias -> r1 -> score is preferred, insurance is not.
        deck = [
            _item("i1", "insurance", title_ko="중립"),
            _item("s1", "score", title_ko="중립"),
        ]
        out = rerank_by_segment(deck, "resident")
        assert out[0]["id"] == "s1"

    def test_korean_private_alias(self):
        # 개원의 -> private -> insurance is preferred, score is not.
        deck = [
            _item("s1", "score", title_ko="중립"),
            _item("i1", "insurance", title_ko="중립"),
        ]
        out = rerank_by_segment(deck, "개원의")
        assert out[0]["id"] == "i1"

    def test_case_insensitive_segment(self):
        # STUDENT -> learning is preferred, score is not.
        deck = [
            _item("s1", "score", title_ko="중립"),
            _item("l1", "learning", title_ko="중립"),
        ]
        out = rerank_by_segment(deck, "STUDENT")
        assert out[0]["id"] == "l1"
