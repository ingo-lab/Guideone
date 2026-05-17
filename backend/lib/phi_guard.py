"""
GuideOne — PHI Guard (Python port of mobile/src/features/rounds/aliasGuard.ts)

Round 116: Backend PHI guard for Rounds API.
Round 183: False-positive reduction — medical context words whitelist,
           precise RRN regex, phone regex, MRN confidence scoring.

Ported logic from TypeScript aliasGuard.ts (Round 115 hardening).
Same rejection rules, same accept/reject semantics, so backend and
mobile are in sync.

Usage:
    from lib.phi_guard import is_phi_safe, phi_rejection_reason, redact_phi

    is_phi_safe("침대7 ㅎ #pneumonia")  → True
    is_phi_safe("김민준 폐렴")           → False
    phi_rejection_reason("김민준 폐렴")  → "환자 이름이 포함된 것 같습니다"

    # R183: medical context — no longer falsely flagged
    is_phi_safe("Vital sign 안정")       → True
    is_phi_safe("환자 호전")              → True
    is_phi_safe("BP 안정")               → True
"""
from __future__ import annotations

import re

# ---------------------------------------------------------------------------
# Medical context whitelist (R183)
# These 2-3 char Hangul words are common clinical terms, NOT patient names.
# A string whose stripped form is exactly one of these words is always safe.
# ---------------------------------------------------------------------------

_MEDICAL_CONTEXT_WORDS: frozenset[str] = frozenset(
    [
        # Clinical status
        "안정", "호전", "악화", "발열", "통증", "진통", "출혈", "부종",
        "의심", "진단", "처치", "회복", "입원", "퇴원", "전원", "협진",
        "대기", "관찰", "면담", "동의", "거부", "보호",
        # Roles / people (generic)
        "가족", "환자", "의사", "간호",
        # Documentation
        "기록", "차트", "결과", "정상", "이상", "검사", "검진",
        "측정", "평가", "시작", "종료", "진행", "중단",
        # Common 2-char words that overlap with surname+char patterns
        "오리", "강남", "서울", "부산", "인천", "대전", "광주", "대구",
        # Vitals / lab abbreviation expansions
        "맥박", "혈압", "체온", "호흡", "산소", "혈당", "신장", "체중",
        "빈혈", "감염", "염증", "종양", "수술", "마취", "회진", "처방",
        "투약", "복용", "금식", "식이", "운동", "재활",
        # Status modifiers
        "안녕", "안전", "위험", "긴급", "응급", "중환", "경증", "중증",
    ]
)

# Regex: any medical context word appearing as a standalone token
_MEDICAL_WORD_RE: re.Pattern[str] = re.compile(
    r"(?:^|[\s,;:·–—#()\[\]])("
    + "|".join(re.escape(w) for w in sorted(_MEDICAL_CONTEXT_WORDS, key=len, reverse=True))
    + r")(?=[\s,;:·–—#()\[\]]|$)"
)


def _contains_medical_context(text: str) -> bool:
    """Return True if text contains a medical context word as a standalone token."""
    return bool(_MEDICAL_WORD_RE.search(text))


# ---------------------------------------------------------------------------
# Korean surname list — 100+ surnames (통계청 2024 기준 + 추가 희귀 성씨)
# Explicit list so "안정", "강남", "오리온" are NOT matched as names.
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

# Korean name pattern — explicit surname list + given name 2-3 chars.
# Given name minimum 2 chars prevents matching "안정" (안+1 char).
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

# "Given Surname" pattern — e.g. "Kim Minjun", "Park Cheolsu"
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
# Other PHI patterns (R183: refined)
# ---------------------------------------------------------------------------

# Resident registration number — exact Korean RRN format ONLY.
# R183: Match \d{6}-\d{7} (with dash) OR 13 consecutive digits (no dash).
# Old behaviour: only \d{6}-\d{7}. New: also catches 8501011234567.
_RRN_RE: re.Pattern[str] = re.compile(
    r"(?:(?<!\d)\d{6}-\d{7}(?!\d))"   # 850101-1234567 (with dash)
    r"|(?:(?<!\d)\d{13}(?!\d))"        # 8501011234567  (13 consecutive digits)
)

# Korean phone numbers — precise format only (R183: tightened).
# Valid: 02-XXXX-XXXX, 031-XXX-XXXX, 010-XXXX-XXXX, 011-XXX-XXXX
# NOT matched: plain numbers like "12345", "BP 120/80"
_PHONE_RE: re.Pattern[str] = re.compile(
    r"(?<!\d)(0\d{1,2}|01\d)-\d{3,4}-\d{4}(?!\d)"
)

# 12+ consecutive Hangul chars not preceded by # (long free-text Korean)
_LONG_HANGUL_RE: re.Pattern[str] = re.compile(r"(?<![#\w])[가-힣]{12,}")

# MRN pattern: 7-10 digits standalone.
# R183: Only raised as PHI when no medical context word is present nearby.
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
        "BP 안정"
        "#폐렴"
        "환자 호전"
        "602-A1"             (room alphanumeric — not a phone)
        "SpO2 98%"

    Rejected examples:
        "김민준 폐렴"           (Korean name)
        "850101-1234567"       (RRN with dash)
        "8501011234567"        (RRN without dash, 13 digits)
        "010-1234-5678"        (phone)
        "Kim Minjun"           (romanized name)
        "김OO"                 (masking attempt)
    """
    if not text or not text.strip():
        return True

    stripped = text.strip()

    # Single medical context word — always safe (e.g. "안정", "환자", "호전")
    if stripped in _MEDICAL_CONTEXT_WORDS:
        return True

    # RRN — always block regardless of context
    if _RRN_RE.search(text):
        return False

    # Phone — always block
    if _PHONE_RE.search(text):
        return False

    # Korean name pattern — block, but allow short medical phrases
    if _KOREAN_NAME_RE.search(text):
        # Allow short phrase (≤4 tokens) that contains a medical context word
        # and doesn't look like "Name + clinical note" (e.g. "안정 중" is safe;
        # "김민준 안정 중" is still blocked because the name pattern fires on 김민준).
        tokens = stripped.split()
        if _contains_medical_context(text) and len(tokens) <= 4:
            # Re-check: is the name pattern match itself a medical word?
            m = _KOREAN_NAME_RE.search(text)
            if m:
                matched_name = m.group(0).strip()
                if matched_name in _MEDICAL_CONTEXT_WORDS:
                    pass  # false positive — it IS a medical word
                else:
                    return False
        else:
            return False

    if _ROMANIZED_KOREAN_NAME_RE.search(text):
        return False

    if _STANDALONE_ROMANIZED_RE.search(text):
        return False

    if _MASKING_ATTEMPT_RE.search(text):
        return False

    if _LONG_HANGUL_RE.search(text):
        return False

    # MRN: only flag if no medical context present (R183 confidence guard)
    if _MRN_RE.search(text) and not _contains_medical_context(text):
        return False

    return True


def phi_rejection_reason(text: str) -> str:
    """Return a human-readable Korean reason why the text was rejected."""
    stripped = text.strip()
    if stripped in _MEDICAL_CONTEXT_WORDS:
        return ""  # not rejected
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
    if _MRN_RE.search(text) and not _contains_medical_context(text):
        return "병원 번호(MRN)처럼 보이는 숫자가 포함되어 있습니다"
    return "개인정보가 포함된 것 같습니다"


def redact_phi(text: str) -> str:
    """Last-resort redaction — replace PHI patterns with placeholders.

    R183: Only masks specific matched substrings; surrounding context preserved.
    Call is_phi_safe() first; this is the safety-net fallback.
    """
    out = text

    # RRN — highest priority
    out = _RRN_RE.sub("[생년월일-삭제]", out)

    # Phone
    out = _PHONE_RE.sub("[연락처-삭제]", out)

    # MRN — only if no medical context (preserve "HR 80", "BP 120" etc.)
    if not _contains_medical_context(out):
        out = _MRN_RE.sub("[번호-삭제]", out)

    # Korean name — preserve leading whitespace boundary; replace only the name token
    out = _KOREAN_NAME_RE.sub(
        lambda m: m.group(0).replace(m.group(1), "[이름]"),
        out,
    )

    out = _ROMANIZED_KOREAN_NAME_RE.sub("[이름-삭제]", out)
    out = _MASKING_ATTEMPT_RE.sub("[이름-삭제]", out)
    out = _LONG_HANGUL_RE.sub("[텍스트-삭제]", out)
    return out
