"""Garbled-glyph detection and cleanup utilities.

Round 49 (2026-05-03) — pypdf 의 ToUnicode 매핑 실패로 본문에 외국 문자
(Devanagari · Bengali · Tamil · Cyrillic · Hebrew 등) 가 섞여 들어온 것을
필터링/정제. C01 빠른 참조의 "ə≡ ≡≡≡ㄴ ≡※2) Class I, ≡≡≡ ◌ㄱ" 같은
artifacts 제거가 목표.

Round 50e (2026-05-03) — 임계값 강화 + 섹션/본문 단위 측정 추가.
이전 30%/50% threshold 가 너무 관대해서 본문 전체가 깨진 entry 가 그대로
Tier 1 으로 통과. 새 정책:

  - 단락 (paragraph) 10% 이상 깨짐 → drop
  - 섹션 안 단락 30% 이상 drop → 섹션 통째 drop
  - 본문 전체 섹션 50% 이상 drop → Tier 1 → Tier 2 강등 (iframe 모드)

Round 51 (2026-05-03) — PUA (Private Use Area) 기반 본문 다운그레이드.
기존 paragraph-단위 threshold 만 적용해서 PUA character 가 295~1075개
포함된 entry 도 Tier 1 통과 (Round 51 QA BUG-R51-004). pypdf 의 ToUnicode
실패 시 PUA range (U+E000–U+F8FF) 로 fallback 되는 것이 문제. 새 정책:

  - body 전체 PUA char count >= 200, 또는 PUA char/총 char >= 0.5%
    → `_garbled_downgrade=true` 강제 stamp + Tier 2 iframe 강등
  - paragraph 단위에서는 보수적: PUA count > paragraph_length / 5 인
    paragraph 만 drop (정상 paragraph 에 우연히 1–2 PUA 들어간 경우 보호)

핵심:
  - garbled_ratio(text) -> 0.0 ~ 1.0
  - clean_garbled(text) -> 깨진 글리프 제거 + 공백 정리
  - pua_count(text) -> PUA character 개수
  - section_garbled_ratio(paragraphs) -> 섹션 단락 평균 garbled 비율
  - body_garbled_ratio(sections) -> 본문 섹션 평균 garbled 비율
  - body_pua_count(sections) -> 본문 전체 PUA character 개수
  - is_clean_drug_name / is_clean_score_name : 약물·점수명 보호용 (Latin 만)

보수적: 정상 한글이 의심스러운 카테고리에 들어가지 않도록 한국 의학
가이드라인에서 절대 등장할 일 없는 외국 스크립트만 bad 로 분류. 한국
의학 앱이라 정상 Devanagari/Tamil 등이 등장할 일 자체가 없음.
"""

from __future__ import annotations

import re
import unicodedata

# ---------------------------------------------------------------------------
# Bad-glyph definition
# ---------------------------------------------------------------------------

# 사용자 보고: 박스/대체 글리프
USER_REPORTED_BAD: frozenset[str] = frozenset(
    "▣≡◌※ə☐□▢▤▥▦▧▨▩⌧◆▪▫"
)

# pypdf CID-mapping 실패 시 자주 등장하는 외국 스크립트 범위.
# 한국 의학 가이드라인에서 절대 정상 컨텐츠로 등장할 일 없는 범위만 골라
# 보수적으로 둠. 일본어 (Hiragana/Katakana) 와 CJK extension 은 정상으로
# 등장할 수 있어 제외.
_BAD_RANGES: tuple[tuple[int, int], ...] = (
    (0x0400, 0x04FF),  # Cyrillic
    (0x0500, 0x052F),  # Cyrillic Supplement
    (0x0530, 0x058F),  # Armenian
    (0x0590, 0x05FF),  # Hebrew
    (0x0600, 0x06FF),  # Arabic
    (0x0700, 0x074F),  # Syriac
    (0x0750, 0x077F),  # Arabic Supplement
    (0x0780, 0x07BF),  # Thaana
    (0x07C0, 0x07FF),  # NKo
    (0x0800, 0x083F),  # Samaritan
    (0x0840, 0x085F),  # Mandaic
    (0x0860, 0x086F),  # Syriac Supplement
    (0x0870, 0x089F),  # Arabic Extended-B
    (0x08A0, 0x08FF),  # Arabic Extended-A
    (0x0900, 0x097F),  # Devanagari
    (0x0980, 0x09FF),  # Bengali
    (0x0A00, 0x0A7F),  # Gurmukhi
    (0x0A80, 0x0AFF),  # Gujarati
    (0x0B00, 0x0B7F),  # Oriya
    (0x0B80, 0x0BFF),  # Tamil
    (0x0C00, 0x0C7F),  # Telugu
    (0x0C80, 0x0CFF),  # Kannada
    (0x0D00, 0x0D7F),  # Malayalam
    (0x0D80, 0x0DFF),  # Sinhala
    (0x0E00, 0x0E7F),  # Thai
    (0x0E80, 0x0EFF),  # Lao
    (0x0F00, 0x0FFF),  # Tibetan
    (0x1000, 0x109F),  # Myanmar
    (0x10A0, 0x10FF),  # Georgian
    (0x1200, 0x137F),  # Ethiopic
    (0x1400, 0x167F),  # Unified Canadian Aboriginal Syllabics
    (0x1680, 0x169F),  # Ogham
    (0x16A0, 0x16FF),  # Runic
)

# Hangul Jamo (U+1100-11FF) 와 Compatibility Jamo (U+3130-318F) 은 정상
# 한글 입력에는 거의 안 보이지만 PDF 추출시 자모로 분해된 경우 있음. 이
# 범위는 garbled 로 카운트하지 않음 (보수적).

# Replacement / box-drawing / private-use 도 의심 범위
_BAD_SINGLE: frozenset[str] = frozenset(
    USER_REPORTED_BAD
    | {
        "�",  # replacement char
    }
)


def _in_bad_range(ch: str) -> bool:
    o = ord(ch)
    for lo, hi in _BAD_RANGES:
        if lo <= o <= hi:
            return True
    return False


def is_bad_glyph(ch: str) -> bool:
    """Return True for chars that should never appear in clean Korean medical text."""
    if ch in _BAD_SINGLE:
        return True
    return _in_bad_range(ch)


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

_WS_RE = re.compile(r"\s+")


def garbled_ratio(text: str) -> float:
    """Return fraction (0.0–1.0) of chars that look like garbled glyphs.

    Whitespace is excluded from denominator to avoid diluting short snippets.
    """
    if not text:
        return 0.0
    non_ws = [c for c in text if not c.isspace()]
    if not non_ws:
        return 0.0
    bad = sum(1 for c in non_ws if is_bad_glyph(c))
    return bad / len(non_ws)


def clean_garbled(text: str) -> str:
    """Strip bad-glyph chars and collapse multi-spaces.

    Preserves every other char as-is. Idempotent: cleaning an already-clean
    string returns the same string (apart from whitespace normalization).
    """
    if not text:
        return text
    out_chars: list[str] = []
    for ch in text:
        if is_bad_glyph(ch):
            out_chars.append(" ")
        else:
            out_chars.append(ch)
    cleaned = "".join(out_chars)
    cleaned = _WS_RE.sub(" ", cleaned).strip()
    return cleaned


# Latin-only sanity check for drug/score names.
_LATIN_NUM_PUNCT_RE = re.compile(r"^[A-Za-z0-9\s\-/().,'+_]+$")


def is_clean_latin_token(text: str) -> bool:
    """For drug/score names: must be pure Latin/digit/punct, no garble."""
    if not text:
        return False
    if not _LATIN_NUM_PUNCT_RE.match(text):
        return False
    return garbled_ratio(text) == 0.0


# Threshold helpers used by callers.
#
# Round 50e (2026-05-03) — 사용자 보고 (스크린샷): C01 빠른 참조 본문에 여전히
# Devanagari/Tamil/Hebrew 글리프가 그대로 남아 있음. Round 50d 의 30% 단락
# threshold 가 너무 관대 — 본문 전체가 깨졌는데 통과 → unreadable Tier 1.
# 임계값을 더 공격적으로:
#
#   GARBLED_DROP_THRESHOLD              30% → 10%   (단락/라인 drop)
#   GARBLED_PARAGRAPH_DROP_THRESHOLD    50% → 10%   (paragraph drop)
#   GARBLED_SECTION_DROP_THRESHOLD      신규: 30% paragraphs 이상 drop → 섹션 통째 drop
#   GARBLED_BODY_DOWNGRADE_THRESHOLD    신규: 50% sections drop → Tier 2 강등
GARBLED_DROP_THRESHOLD = 0.10  # >10% bad → drop entire text
GARBLED_PARAGRAPH_DROP_THRESHOLD = 0.10  # >10% bad → drop paragraph
GARBLED_SECTION_DROP_THRESHOLD = 0.30  # ≥30% paras garbled → drop section
GARBLED_BODY_DOWNGRADE_THRESHOLD = 0.50  # ≥50% secs garbled → Tier downgrade


def should_drop(text: str, threshold: float = GARBLED_DROP_THRESHOLD) -> bool:
    """True if text is too garbled to keep."""
    return garbled_ratio(text) > threshold


def section_garbled_ratio(paragraphs: list[str]) -> float:
    """Fraction (0.0–1.0) of paragraphs in a section that exceed the
    paragraph drop threshold (i.e. would be dropped as garbled).
    """
    if not paragraphs:
        return 0.0
    bad = sum(
        1 for p in paragraphs if garbled_ratio(p) > GARBLED_PARAGRAPH_DROP_THRESHOLD
    )
    return bad / len(paragraphs)


def body_garbled_ratio(sections: list[dict]) -> float:
    """Fraction (0.0–1.0) of sections in a body that exceed the
    section drop threshold (i.e. would be dropped as garbled).

    A "section" here is any dict with a `paragraphs` list.
    """
    if not sections:
        return 0.0
    bad = 0
    counted = 0
    for s in sections:
        ps = s.get("paragraphs") or []
        if not ps:
            continue
        counted += 1
        if section_garbled_ratio(ps) >= GARBLED_SECTION_DROP_THRESHOLD:
            bad += 1
    if counted == 0:
        return 0.0
    return bad / counted


# ---------------------------------------------------------------------------
# Round 51 — PUA (Private Use Area) detection
# ---------------------------------------------------------------------------
#
# pypdf 의 ToUnicode CMap 매핑 실패 시 글리프가 PUA range (U+E000–U+F8FF +
# Supplementary Private Use Area-A/B) 로 fallback. C05(295), INT_E10(1075),
# INT_E19(726) 같은 entry 의 본문에 그대로 노출되어 텍스트 모드에서
# 읽을 수 없는 상태. 단순 paragraph-단위 threshold 만으로는 못 잡음
# (전체 paragraph 안에서 PUA 비율이 10% 미만이라도 절대량은 매우 많을 수
# 있음 → 사용자 시야에 195개 정도 깔린 ◌, ⌧, U+F0xx 가 보임).
#
# Threshold (BUG-R51-004):
#   - PUA_DOWNGRADE_ABSOLUTE        = 200    (절대량 — 무조건 강등)
#   - PUA_DOWNGRADE_MIN_ABSOLUTE    = 30     (최소 절대량 — fraction 검사 시)
#   - PUA_DOWNGRADE_FRACTION        = 0.0005 (총 char 의 0.05% — fraction trigger)
#   - 절대 200+ → trigger
#   - 또는 (절대 30+ AND fraction 0.05%+) → trigger
#   - 작은 paragraph 에 garbled 1–2개만 있는 정상 entry 는 trigger 안 됨.

PUA_DOWNGRADE_ABSOLUTE = 200
PUA_DOWNGRADE_MIN_ABSOLUTE = 30
PUA_DOWNGRADE_FRACTION = 0.0005

# PUA ranges (BMP + supplementary planes A and B)
_PUA_RANGES: tuple[tuple[int, int], ...] = (
    (0xE000, 0xF8FF),    # BMP private use area
    (0xF0000, 0xFFFFD),  # Supplementary Private Use Area-A
    (0x100000, 0x10FFFD),  # Supplementary Private Use Area-B
)


def is_pua_char(ch: str) -> bool:
    """Return True if the character lives in a Private Use Area range."""
    if not ch:
        return False
    o = ord(ch)
    for lo, hi in _PUA_RANGES:
        if lo <= o <= hi:
            return True
    return False


def is_cmap_garbled_char(ch: str) -> bool:
    """Round 51 — broader CMap-failure detection for body downgrade decisions.

    Treats as 'garbled':
      - PUA characters (U+E000–U+F8FF, supplementary planes A/B)
      - Control characters except common whitespace (\\n, \\t, \\r)
      - Unicode replacement char (U+FFFD)

    Used by `body_cmap_garbled_count` for the BUG-R51-004 body-level downgrade
    signal. Wider than `is_bad_glyph` (which targets foreign scripts) — this
    catches the residue of a failed ToUnicode mapping rather than wrong-script
    fallback specifically.
    """
    if not ch:
        return False
    o = ord(ch)
    if is_pua_char(ch):
        return True
    if o == 0xFFFD:
        return True
    # Control chars (Cc, Cf, Cs, Co, Cn) excluding common whitespace
    cat = unicodedata.category(ch)
    if cat.startswith("C") and ch not in ("\n", "\t", "\r"):
        return True
    return False


def pua_count(text: str) -> int:
    """Count PUA characters in text. Used for body-level downgrade signal."""
    if not text:
        return 0
    return sum(1 for c in text if is_pua_char(c))


def cmap_garbled_count(text: str) -> int:
    """Count broad CMap-garbled characters (PUA + control + replacement)."""
    if not text:
        return 0
    return sum(1 for c in text if is_cmap_garbled_char(c))


def body_pua_count(sections: list[dict]) -> tuple[int, int]:
    """Return (total_pua, total_chars) across all paragraphs in body.

    Whitespace included in total_chars to reflect what user sees on screen.
    """
    total_pua = 0
    total_chars = 0
    for s in sections:
        ps = s.get("paragraphs") or []
        for p in ps:
            total_pua += pua_count(p)
            total_chars += len(p)
    return total_pua, total_chars


def body_cmap_garbled_count(sections: list[dict]) -> tuple[int, int]:
    """Return (total_garbled, total_chars) using the broader CMap detector.

    Used for BUG-R51-004 body-level downgrade. Covers PUA + control + replacement,
    which together capture the full surface area of failed ToUnicode mapping.
    """
    total_g = 0
    total_chars = 0
    for s in sections:
        ps = s.get("paragraphs") or []
        for p in ps:
            total_g += cmap_garbled_count(p)
            total_chars += len(p)
    return total_g, total_chars


def should_downgrade_body_pua(
    sections: list[dict],
    abs_threshold: int = PUA_DOWNGRADE_ABSOLUTE,
    frac_threshold: float = PUA_DOWNGRADE_FRACTION,
    min_abs: int = PUA_DOWNGRADE_MIN_ABSOLUTE,
) -> tuple[bool, int, float]:
    """Round 51 — body-level CMap-garbled downgrade decision.

    Uses the broader `cmap_garbled_count` (PUA + control + replacement) so
    KR_NM01-style entries with control-char contamination get caught alongside
    PUA-heavy entries.

    Returns (should_downgrade, total_garbled_count, fraction_of_chars).
    Trigger if either:
      - Absolute count >= abs_threshold (default 200), OR
      - (Absolute >= min_abs AND fraction >= frac_threshold)

    Conservative: a small paragraph with 1–2 incidental garbled chars
    won't trigger because min_abs guards against it.
    """
    total_g, total_chars = body_cmap_garbled_count(sections)
    fraction = (total_g / total_chars) if total_chars > 0 else 0.0
    if total_g >= abs_threshold:
        triggered = True
    elif total_g >= min_abs and fraction >= frac_threshold:
        triggered = True
    else:
        triggered = False
    return triggered, total_g, fraction


def paragraph_pua_too_dense(text: str, length_divisor: int = 5) -> bool:
    """Round 51 — paragraph-level PUA drop check.

    Conservative: only drop if PUA count exceeds paragraph_length / length_divisor.
    A 100-char paragraph with 25+ PUA chars triggers (heavy contamination), but
    a 100-char paragraph with 5 PUA chars passes (likely incidental).
    """
    if not text:
        return False
    n = len(text)
    if n == 0:
        return False
    cnt = pua_count(text)
    if cnt == 0:
        return False
    return cnt > (n / length_divisor)


__all__ = [
    "USER_REPORTED_BAD",
    "is_bad_glyph",
    "garbled_ratio",
    "clean_garbled",
    "is_clean_latin_token",
    "should_drop",
    "section_garbled_ratio",
    "body_garbled_ratio",
    "is_pua_char",
    "is_cmap_garbled_char",
    "pua_count",
    "cmap_garbled_count",
    "body_pua_count",
    "body_cmap_garbled_count",
    "should_downgrade_body_pua",
    "paragraph_pua_too_dense",
    "GARBLED_DROP_THRESHOLD",
    "GARBLED_PARAGRAPH_DROP_THRESHOLD",
    "GARBLED_SECTION_DROP_THRESHOLD",
    "GARBLED_BODY_DOWNGRADE_THRESHOLD",
    "PUA_DOWNGRADE_ABSOLUTE",
    "PUA_DOWNGRADE_FRACTION",
    "PUA_DOWNGRADE_MIN_ABSOLUTE",
]
