"""
test_phi_guard.py — Round 183 PHI Guard unit tests.

Coverage:
  True positives  (15): real PHI patterns that MUST be rejected.
  True negatives  (25): medical context strings that MUST pass.
  Edge cases      (12): room codes, abbreviations, short aliases.
  redact_phi      (7):  verify only specific substrings are masked.
  phi_rejection_reason (6): verify human-readable messages per PHI type.

R183 key changes tested:
  - 13-digit RRN without dash now caught.
  - Medical context words (안정, 호전, 환자, BP 안정, etc.) no longer falsely flagged.
  - Phone regex more precise — no false positives on room/score strings.
  - MRN false positive reduction when medical context is present.
"""
from __future__ import annotations

import sys
from pathlib import Path

import pytest

_BACKEND_ROOT = Path(__file__).resolve().parent.parent
if str(_BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(_BACKEND_ROOT))

from lib.phi_guard import is_phi_safe, phi_rejection_reason, redact_phi


# ── True Positives — MUST return False (PHI detected) ──────────────────────


class TestTruePositives:
    """All inputs contain real PHI and must be rejected by is_phi_safe()."""

    def test_korean_name_plain(self):
        # Korean surname + 2-char given name
        assert is_phi_safe("김민준") is False

    def test_korean_name_with_context(self):
        assert is_phi_safe("박철수 폐렴") is False

    def test_korean_name_with_space_prefix(self):
        assert is_phi_safe(" 이영희 입원") is False

    def test_rrn_with_dash(self):
        # Standard Korean resident registration number
        assert is_phi_safe("850101-1234567") is False

    def test_rrn_without_dash_13digits(self):
        # R183: 13 consecutive digits = RRN without separator
        assert is_phi_safe("8501011234567") is False

    def test_rrn_embedded_in_text(self):
        assert is_phi_safe("환자 850101-1234567 기록") is False

    def test_phone_mobile(self):
        assert is_phi_safe("010-1234-5678") is False

    def test_phone_local_seoul(self):
        assert is_phi_safe("02-123-4567") is False

    def test_phone_regional(self):
        assert is_phi_safe("031-1234-5678") is False

    def test_romanized_full_name(self):
        assert is_phi_safe("Kim Minjun") is False

    def test_romanized_full_name_variant(self):
        assert is_phi_safe("Park Cheolsu") is False

    def test_masking_attempt_oo(self):
        assert is_phi_safe("김OO") is False

    def test_masking_attempt_circle(self):
        assert is_phi_safe("이○○") is False

    def test_masking_attempt_star(self):
        assert is_phi_safe("박**") is False

    def test_long_hangul_text(self):
        # 15 consecutive Hangul chars — likely free text containing PHI
        assert is_phi_safe("가나다라마바사아자차카타파하거") is False


# ── True Negatives — MUST return True (safe medical context) ───────────────


class TestTrueNegatives:
    """All inputs are safe clinical strings — must NOT be flagged as PHI."""

    # Single medical context words (R183 whitelist)
    def test_single_word_anjung(self):
        assert is_phi_safe("안정") is True

    def test_single_word_hojen(self):
        assert is_phi_safe("호전") is True

    def test_single_word_hwanja(self):
        assert is_phi_safe("환자") is True

    def test_single_word_ipwon(self):
        assert is_phi_safe("입원") is True

    def test_single_word_toewon(self):
        assert is_phi_safe("퇴원") is True

    def test_single_word_jindan(self):
        assert is_phi_safe("진단") is True

    # Medical phrases explicitly mentioned in R183 spec
    def test_vital_sign_stable(self):
        assert is_phi_safe("Vital sign 안정") is True

    def test_mental_stable(self):
        assert is_phi_safe("Mental 안정") is True

    def test_bp_stable(self):
        assert is_phi_safe("BP 안정") is True

    def test_patient_improved(self):
        assert is_phi_safe("환자 호전") is True

    def test_fever_resolved(self):
        assert is_phi_safe("발열 호전") is True

    def test_observation_ongoing(self):
        assert is_phi_safe("관찰 중") is True

    # Short bed/room aliases (R183 spec: "601-A1" not flagged)
    def test_room_alphanumeric_601(self):
        assert is_phi_safe("601-A1") is True

    def test_room_alphanumeric_602(self):
        assert is_phi_safe("602-A") is True

    def test_bed_with_initial(self):
        assert is_phi_safe("침대7 ㅎ #pneumonia") is True

    def test_number_with_initial(self):
        assert is_phi_safe("23 ㄱ #심부전") is True

    # Hashtag clinical tags
    def test_hashtag_korean(self):
        assert is_phi_safe("#폐렴") is True

    def test_hashtag_english(self):
        assert is_phi_safe("#pneumonia") is True

    # Medical abbreviations (R183 spec: BP, HR, RR, T, SpO2 preserved)
    def test_spo2(self):
        assert is_phi_safe("SpO2 98%") is True

    def test_hr_value(self):
        assert is_phi_safe("HR 80") is True

    def test_rr_value(self):
        assert is_phi_safe("RR 18") is True

    def test_temperature(self):
        assert is_phi_safe("T 37.2") is True

    def test_bp_value(self):
        assert is_phi_safe("BP 120/80") is True

    # Empty / whitespace
    def test_empty_string(self):
        assert is_phi_safe("") is True

    def test_whitespace_only(self):
        assert is_phi_safe("   ") is True

    # Short safe Korean
    def test_diagnosis_context(self):
        assert is_phi_safe("진단 중") is True


# ── Edge Cases ──────────────────────────────────────────────────────────────


class TestEdgeCases:
    """Boundary conditions — room codes, abbreviations, borderline patterns."""

    def test_room_code_below_mrn_threshold(self):
        # 5 digits — below the 7-digit MRN threshold
        assert is_phi_safe("10234") is True

    def test_six_digits_not_rrn(self):
        # 6 digits, no dash — not an RRN
        assert is_phi_safe("850101") is True

    def test_twelve_digits_not_rrn(self):
        # 12 digits, no dash — one short of RRN
        assert is_phi_safe("850101123456") is True

    def test_fourteen_digits_not_rrn(self):
        # 14 digits — exceeds 13, should not trigger RRN
        assert is_phi_safe("85010112345678") is True

    def test_number_with_dash_not_phone(self):
        # "1234-5678" — no leading 0XX area code, not a phone
        assert is_phi_safe("1234-5678") is True

    def test_bp_ratio_not_phone(self):
        # "120/80" — blood pressure ratio, not a phone
        assert is_phi_safe("120/80") is True

    def test_score_not_mrn(self):
        # 3-digit clinical score
        assert is_phi_safe("NIHSS 14") is True

    def test_abbreviation_bp(self):
        assert is_phi_safe("BP") is True

    def test_abbreviation_hr(self):
        assert is_phi_safe("HR") is True

    def test_abbreviation_rr(self):
        assert is_phi_safe("RR") is True

    def test_single_hangul_initial(self):
        # Single Hangul character — not a full name
        assert is_phi_safe("ㄱ") is True

    def test_mixed_icu_tag(self):
        assert is_phi_safe("ICU #패혈증") is True


# ── redact_phi: context preserved, only PHI masked ─────────────────────────


class TestRedactPhi:
    """redact_phi() must mask only matched PHI substrings; context preserved."""

    def test_rrn_with_dash_redacted(self):
        result = redact_phi("850101-1234567")
        assert "850101-1234567" not in result
        assert "[생년월일-삭제]" in result

    def test_13digit_rrn_redacted(self):
        result = redact_phi("8501011234567")
        assert "8501011234567" not in result
        assert "[생년월일-삭제]" in result

    def test_phone_redacted(self):
        result = redact_phi("010-1234-5678")
        assert "010-1234-5678" not in result
        assert "[연락처-삭제]" in result

    def test_surrounding_context_preserved(self):
        # Surrounding medical words must survive redaction
        result = redact_phi("입원 850101-1234567 퇴원")
        assert "입원" in result
        assert "퇴원" in result

    def test_safe_text_unchanged(self):
        safe = "침대7 #폐렴"
        assert redact_phi(safe) == safe

    def test_bp_value_unchanged(self):
        assert redact_phi("BP 120/80") == "BP 120/80"

    def test_long_hangul_redacted(self):
        long_hangul = "가나다라마바사아자차카타파하거"
        result = redact_phi(long_hangul)
        assert long_hangul not in result


# ── phi_rejection_reason messages ──────────────────────────────────────────


class TestRejectionReasons:
    """Verify each PHI type returns a recognizable Korean reason string."""

    def test_rrn_reason(self):
        assert "주민등록번호" in phi_rejection_reason("850101-1234567")

    def test_phone_reason(self):
        assert "전화번호" in phi_rejection_reason("010-1234-5678")

    def test_korean_name_reason(self):
        reason = phi_rejection_reason("김민준 입원")
        assert "이름" in reason

    def test_romanized_name_reason(self):
        reason = phi_rejection_reason("Kim Minjun")
        assert "이름" in reason or "성씨" in reason

    def test_masking_attempt_reason(self):
        reason = phi_rejection_reason("김OO")
        assert "마스킹" in reason or "개인정보" in reason

    def test_long_hangul_reason(self):
        reason = phi_rejection_reason("가나다라마바사아자차카타파하거")
        assert "한글" in reason or "개인정보" in reason
