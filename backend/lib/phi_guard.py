"""
GuideOne — PHI Guard (Python port of mobile/src/features/rounds/aliasGuard.ts)

Round 116: Backend PHI guard for Rounds API.

Ported logic from TypeScript aliasGuard.ts (Round 115 hardening).
Same rejection rules, same accept/reject semantics, so backend and
mobile are in sync.

Usage:
    from lib.phi_guard import is_phi_safe, phi_rejection_reason, redact_phi

    is_phi_safe("침대7 ㅎ #pneumonia")  → True
    is_phi_safe("김민준 폐렴")           → False
    phi_rejection_reason("김민준 폐렴")  → "환자 이름이 포함된 것 같습니다"
"""
from __future__ import annotations

import re

# ---------------------------------------------------------------------------
# Korean surname list — 100+ surnames (통계청 2024 기준 + 추가 희귀 성씨)
# Explicit list (Option B) so "안정", "강남", "오리온" are NOT matched.
# ---------------------------------------------------------------------------

_TOP_30_SURNAMES: list[str] = [
    "김", "이", "박", "최", "정", "강", "조", "윤", "장", "임",
    "한", "오", "서", "신", "권", "황", "안", "송", "류", "전",
    "홍", "고", "문", "양", "손", "배", "백", "허", "유", "노",
]

_ADDITIONAL_SURNAMES: list[str] = [
    # Definitely rare surnames — safe to add
    "차", "엄", "추", "도", "민", "공", "예", "반",
    "표", "명", "탁", "석", "설", "금", "태", "지",
    "길", "하", "우", "구", "나", "남", "모", "맹", "봉",
    "채", "편", "팽", "피",
    # Compound surnames — always safe (2+ chars, unambiguous)
    "남궁", "독고", "동방", "망절", "무본", "사공", "서문", "선우",
    "제갈", "황보", "복성",
]

_ALL_SURNAMES: list[str] = sorted(
    set(_TOP_30_SURNAMES + _ADDITIONAL_SURNAMES),
    key=lambda s: -len(s),  # longest first — compound surnames take priority
)

# Build alternation string
_SURNAME_ALT: str = "|".join(re.escape(s) for s in _ALL_SURNAMES)

# Korean name pattern — explicit surname list + given name 2-3 chars
# Given name minimum 2 chars to avoid matching "안정" (안+정=surname+1 char).
_KOREAN_NAME_RE: re.Pattern[str] = re.compile(
    rf"(?:^|[\s,;·–—])({_SURNAME_ALT})[가-힣]{{2,3}}(?=[\s,;·#]|$)"
)

# ---------------------------------------------------------------------------
# Romanized Korean name patterns
# ---------------------------------------------------------------------------

_ROMANIZED_SURNAME_LIST: list[str] = [
    "Lee", "Kim", "Park", "Choi", "Jung", "Kang", "Lim", "Hong",
    "Han", "Cho", "Yoon", "Shin", "Seo", "Oh", "Bae", "Baek",
    "Hwang", "Moon", "Yang", "Yoo", "Jeon", "Song", "Ahn",
    "Kwon", "Noh", "Jang", "Ko", "Ryu",
]

_ROMANIZED_SURNAME_ALT: str = "|".join(re.escape(s) for s in _ROMANIZED_SURNAME_LIST)

# "First Surname" pattern — e.g. "Kim Minjun", "Park Cheolsu"
_ROMANIZED_KOREAN_NAME_RE: re.Pattern[str] = re.compile(
    rf"(?:^|[\s,;])([A-Z][a-z]{{1,10}})\s+({_ROMANIZED_SURNAME_ALT})(?=[\s,;·#]|$)"
)

# Standalone romanized surname — e.g. just "Kim" in isolation
_STANDALONE_ROMANIZED_RE: re.Pattern[str] = re.compile(
    r"(?:^|[\s,;])(kim|lee|park|choi|jung|kang|lim|hong|han|cho)(?=[\s,;·#]|$)",
    re.IGNORECASE,
)

# ---------------------------------------------------------------------------
# Medical masking attempt detection
# ---------------------------------------------------------------------------

# Detects: 김OO, 박**, 이○○, "OO 환자", "F/U OO", "김○○", "박○○"
_MASKING_ATTEMPT_RE: re.Pattern[str] = re.compile(
    r"(?:[가-힣](?:OO|○○|\*\*|□□))|(?:(?:OO|○○|\*\*)\s*환자)|(?:F/U\s+(?:OO|○○|\*\*))"
)

# ---------------------------------------------------------------------------
# Other PHI patterns
# ---------------------------------------------------------------------------

# Resident registration number: 6 digits, dash, 7 digits
_RRN_RE: re.Pattern[str] = re.compile(r"\d{6}-\d{7}")

# Korean phone numbers
_PHONE_RE: re.Pattern[str] = re.compile(r"0\d{1,2}-\d{3,4}-\d{4}")

# 12+ consecutive Hangul chars not preceded by # (long free-text Korean)
_LONG_HANGUL_RE: re.Pattern[str] = re.compile(r"(?<![#\w])[가-힣]{12,}")

# MRN pattern: hospital number 7-10 digits standalone
_MRN_RE: re.Pattern[str] = re.compile(r"(?<!\d)\d{7,10}(?!\d)")


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------


def is_phi_safe(text: str) -> bool:
    """Return True only when the string is PHI-safe for storage.

    Mirrors isPhiSafeAlias() from mobile/src/features/rounds/aliasGuard.ts.

    Safe examples:
        "침대7 ㅎ #pneumonia"
        "23 ㄱ #심부전"
        "안정"
        "Mental 안정"
        "Vital sign 안정"
        "#폐렴"

    Rejected examples:
        "김민준 폐렴"      (Korean name)
        "850101-1234567"  (RRN)
        "010-1234-5678"   (phone)
        "Kim Minjun"      (romanized name)
        "김OO"            (masking attempt)
    """
    if not text or not text.strip():
        return True

    if _RRN_RE.search(text):
        return False
    if _PHONE_RE.search(text):
        return False
    if _KOREAN_NAME_RE.search(text):
        return False
    if _ROMANIZED_KOREAN_NAME_RE.search(text):
        return False
    if _STANDALONE_ROMANIZED_RE.search(text):
        return False
    if _MASKING_ATTEMPT_RE.search(text):
        return False
    if _LONG_HANGUL_RE.search(text):
        return False
    if _MRN_RE.search(text):
        return False

    return True


def phi_rejection_reason(text: str) -> str:
    """Return a human-readable Korean reason why the text was rejected."""
    if _RRN_RE.search(text):
        return "주민등록번호가 포함된 것 같습니다"
    if _PHONE_RE.search(text):
        return "전화번호가 포함된 것 같습니다"
    if _KOREAN_NAME_RE.search(text):
        return "환자 이름이 포함된 것 같습니다"
    if _ROMANIZED_KOREAN_NAME_RE.search(text):
        return "영문 이름이 포함된 것 같습니다"
    if _STANDALONE_ROMANIZED_RE.search(text):
        return "영문 성씨가 포함된 것 같습니다"
    if _MASKING_ATTEMPT_RE.search(text):
        return "개인정보 마스킹 형태가 감지됩니다"
    if _LONG_HANGUL_RE.search(text):
        return "개인정보가 포함될 수 있는 긴 한글 문자열입니다"
    if _MRN_RE.search(text):
        return "병원 번호(MRN)처럼 보이는 숫자가 포함되어 있습니다"
    return "개인정보가 포함된 것 같습니다"


def redact_phi(text: str) -> str:
    """Last-resort redaction — replace PHI patterns with placeholders.

    Call is_phi_safe() first; this is the safety-net fallback.
    """
    out = text
    out = _RRN_RE.sub("[생년월일-삭제]", out)
    out = _PHONE_RE.sub("[연락처-삭제]", out)
    out = _MRN_RE.sub("[번호-삭제]", out)
    out = _KOREAN_NAME_RE.sub("[이름-삭제]", out)
    out = _ROMANIZED_KOREAN_NAME_RE.sub("[이름-삭제]", out)
    out = _MASKING_ATTEMPT_RE.sub("[이름-삭제]", out)
    out = _LONG_HANGUL_RE.sub("[텍스트-삭제]", out)
    return out
