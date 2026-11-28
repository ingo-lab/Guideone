"""공용 pytest 설정."""
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from lib.rate_limit import llm_limiter  # noqa: E402


@pytest.fixture(autouse=True)
def _reset_llm_rate_limit():
    # 프로세스 전역 리미터라 테스트 간 예산이 누적돼 뒤쪽 테스트가 429를 받음 (R297 × R332).
    llm_limiter.reset()
    yield
