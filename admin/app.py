"""
GuideOne — LOCAL Admin Dashboard (Streamlit)

⚠️  로컬 전용. Supabase service-role 키 / DATABASE_URL 로 전체 DB 에 접근하며
    Row-Level Security 를 우회합니다. 절대 배포·공유하지 마세요.

실행:
    cd admin
    python3 -m venv .venv && source .venv/bin/activate
    pip install -r requirements.txt
    # admin/.env 에 DATABASE_URL 설정
    streamlit run app.py        # → http://localhost:8501

기능 (사이드바 네비게이션):
    1. 라이선스 승인  — license_queue pending 행 승인/반려
    2. 콘텐츠 게시    — education_cases / hospital_protocols 초안 → 게시
    3. 사용자         — auth.users 조회 (읽기 전용)
    4. 테이블 브라우저 — 모든 public 테이블 조회 + PK 기준 행 삭제

모든 DB 접근은 admin/db.py 의 파라미터라이즈드 쿼리를 통해서만 이뤄집니다.
"""
from __future__ import annotations

from typing import Any

import pandas as pd
import streamlit as st

import db

# ---------------------------------------------------------------------------
# Domain constants (sourced from backend/RUN_ALL.sql + routers/license.py)
# ---------------------------------------------------------------------------

# hospital_protocols.visibility CHECK ('hospital','department','draft')
PROTOCOL_PUBLISH_TARGETS = ["hospital", "department"]
PROTOCOL_DRAFT = "draft"

# license_queue is a Phase-0 stub: the committed schema only guarantees
# id + hospital_id. The license workflow (status/tier) lives in an in-memory
# backend stub today, so the page introspects the live columns and adapts.
LICENSE_STATUS_PENDING = "pending"
LICENSE_STATUS_APPROVED = "approved"
LICENSE_STATUS_REJECTED = "rejected"
LICENSE_TIER_DEFAULT = "physician"  # student is auto-approved; queue holds physicians

# Candidate column names we look for when adapting to the real license_queue.
_STATUS_COL_CANDIDATES = ("status", "state", "review_status")
_TIER_COL_CANDIDATES = ("tier", "requested_tier", "segment", "role")
_USER_COL_CANDIDATES = ("user_id", "email", "user_email", "applicant_email", "submitted_by")
_REJECT_REASON_CANDIDATES = ("reject_reason", "rejectreason", "reason", "review_note")


# ---------------------------------------------------------------------------
# Small shared helpers
# ---------------------------------------------------------------------------


def _first_present(candidates: tuple[str, ...], available: list[str]) -> str | None:
    """Return the first candidate column that exists in `available`."""
    available_set = set(available)
    for name in candidates:
        if name in available_set:
            return name
    return None


def _as_dataframe(rows: list[dict[str, Any]]) -> pd.DataFrame:
    """Build a DataFrame, stringifying values so st.dataframe never chokes."""
    if not rows:
        return pd.DataFrame()
    return pd.DataFrame(rows).astype(str)


def _safe_call(fn, *args, **kwargs):
    """Run a db function; on failure show a clear st.error and return None."""
    try:
        return fn(*args, **kwargs)
    except db.ConfigError as exc:
        st.error(f"설정 오류: {exc}")
    except Exception as exc:  # noqa: BLE001 - surface any DB error to the operator
        st.error(f"데이터베이스 오류: {exc}")
    return None


def render_warning_banner() -> None:
    """Persistent local-only security warning shown at the top of every page."""
    st.error(
        "⚠️ **로컬 전용** — service 키로 전체 DB 접근 (RLS 우회). "
        "절대 배포·공유 금지. `.env` 는 커밋하지 마세요."
    )


def render_connection_status() -> bool:
    """Show DSN host + connectivity in the sidebar. Returns True if connected."""
    st.sidebar.markdown("### 연결 상태")
    try:
        dsn = db.get_dsn()
    except db.ConfigError as exc:
        st.sidebar.warning("DATABASE_URL 미설정")
        st.sidebar.caption(str(exc))
        return False

    # Redact credentials before display: show only the host segment.
    host = dsn.split("@")[-1].split("/")[0] if "@" in dsn else "(local)"
    tables = _safe_call(db.list_public_tables)
    if tables is None:
        st.sidebar.error(f"연결 실패 — {host}")
        return False
    st.sidebar.success(f"연결됨 — {host}")
    st.sidebar.caption(f"public 테이블 {len(tables)}개")
    return True


# ---------------------------------------------------------------------------
# Page 1 — 라이선스 승인
# ---------------------------------------------------------------------------


def page_license() -> None:
    st.header("1. 라이선스 승인")
    st.caption(
        "면허 검수 대기 행을 승인/반려합니다. license_queue 의 실제 컬럼을 "
        "조회해 status/tier 컬럼에 맞춰 동작합니다."
    )

    if not _safe_call(db.table_exists, "license_queue"):
        st.warning("license_queue 테이블이 없습니다. backend/RUN_ALL.sql 을 먼저 실행하세요.")
        return

    cols = _safe_call(db.column_names, "license_queue") or []
    status_col = _first_present(_STATUS_COL_CANDIDATES, cols)
    tier_col = _first_present(_TIER_COL_CANDIDATES, cols)
    user_col = _first_present(_USER_COL_CANDIDATES, cols)
    reason_col = _first_present(_REJECT_REASON_CANDIDATES, cols)
    pk_cols = _safe_call(db.primary_key_columns, "license_queue") or []
    pk_col = pk_cols[0] if pk_cols else ("id" if "id" in cols else None)

    if status_col is None:
        st.info(
            "현재 license_queue 에는 status 컬럼이 없습니다 (Phase 0 스텁 — "
            "id + hospital_id 만 존재). 면허 검수 워크플로는 백엔드 "
            "in-memory 큐(routers/license.py)에서 처리 중이며, Phase 1 에서 "
            "status/tier 컬럼이 추가되면 이 화면이 자동으로 승인/반려를 지원합니다."
        )
        rows = _safe_call(db.select_table, "license_queue", 200) or []
        st.dataframe(_as_dataframe(rows), use_container_width=True)
        return

    if pk_col is None:
        st.error("license_queue 에 기본키(PK)를 찾을 수 없어 행 갱신이 불가합니다.")
        return

    # Pending rows only.
    pending = _safe_call(
        db.fetch_all,
        f'SELECT * FROM public.license_queue WHERE "{status_col}" = %s ORDER BY 1 LIMIT 200',
        [LICENSE_STATUS_PENDING],
    )
    if pending is None:
        return
    if not pending:
        st.success("대기 중인 라이선스 신청이 없습니다.")
        return

    st.write(f"대기 중 신청 **{len(pending)}건**")

    for row in pending:
        pk_value = row.get(pk_col)
        identifier = row.get(user_col) if user_col else pk_value
        requested_tier = row.get(tier_col) if tier_col else LICENSE_TIER_DEFAULT
        with st.container(border=True):
            st.markdown(f"**신청자**: `{identifier}`  ·  **요청 등급**: `{requested_tier}`")
            with st.expander("제출 정보 전체 보기"):
                st.json({k: str(v) for k, v in row.items()})

            col_a, col_b = st.columns(2)
            with col_a:
                if st.button("✅ 승인", key=f"approve_{pk_value}", use_container_width=True):
                    updates: dict[str, Any] = {status_col: LICENSE_STATUS_APPROVED}
                    if tier_col and not row.get(tier_col):
                        updates[tier_col] = LICENSE_TIER_DEFAULT
                    n = _safe_call(db.update_columns_by_pk, "license_queue", updates, pk_col, pk_value)
                    if n is not None:
                        st.success(f"승인 완료 ({n}행). 새로고침하면 목록에서 사라집니다.")
            with col_b:
                reason = st.text_input("반려 사유", key=f"reason_{pk_value}", placeholder="예: 면허증 사진 식별 불가")
                if st.button("⛔ 반려", key=f"reject_{pk_value}", use_container_width=True):
                    updates = {status_col: LICENSE_STATUS_REJECTED}
                    if reason_col:
                        updates[reason_col] = reason
                    n = _safe_call(db.update_columns_by_pk, "license_queue", updates, pk_col, pk_value)
                    if n is not None:
                        st.warning(f"반려 처리 ({n}행).")


# ---------------------------------------------------------------------------
# Page 2 — 콘텐츠 게시
# ---------------------------------------------------------------------------


def _publish_education_cases() -> None:
    st.subheader("교육 케이스 (education_cases)")
    if not _safe_call(db.table_exists, "education_cases"):
        st.warning("education_cases 테이블이 없습니다.")
        return

    drafts = _safe_call(
        db.fetch_all,
        "SELECT * FROM public.education_cases WHERE is_published = FALSE "
        "ORDER BY created_at DESC LIMIT 200",
    )
    if drafts is None:
        return
    if not drafts:
        st.success("게시 대기 중인 교육 케이스가 없습니다.")
        return

    st.write(f"미게시 케이스 **{len(drafts)}건**")
    for row in drafts:
        pk_value = row.get("id")
        title = row.get("topic") or row.get("specialty") or str(pk_value)
        with st.container(border=True):
            st.markdown(
                f"**{title}**  ·  분과 `{row.get('specialty')}`  ·  난이도 `{row.get('difficulty')}`"
            )
            with st.expander("case_data 보기"):
                st.json({k: str(v) for k, v in row.items()})
            if st.button("📢 게시", key=f"pub_case_{pk_value}", use_container_width=True):
                n = _safe_call(
                    db.update_columns_by_pk,
                    "education_cases",
                    {"is_published": True},
                    "id",
                    pk_value,
                )
                if n is not None:
                    st.success(f"게시 완료 ({n}행).")


def _publish_hospital_protocols() -> None:
    st.subheader("병원 프로토콜 (hospital_protocols)")
    if not _safe_call(db.table_exists, "hospital_protocols"):
        st.warning("hospital_protocols 테이블이 없습니다.")
        return

    drafts = _safe_call(
        db.fetch_all,
        "SELECT * FROM public.hospital_protocols WHERE visibility = %s "
        "ORDER BY created_at DESC LIMIT 200",
        [PROTOCOL_DRAFT],
    )
    if drafts is None:
        return
    if not drafts:
        st.success("초안(draft) 상태의 프로토콜이 없습니다.")
        return

    st.write(f"초안 프로토콜 **{len(drafts)}건**")
    for row in drafts:
        pk_value = row.get("id")
        with st.container(border=True):
            st.markdown(
                f"**{row.get('title')}**  ·  병원 `{row.get('hospital_code')}`  ·  "
                f"진료과 `{row.get('department_code')}`"
            )
            with st.expander("내용(body_md) 보기"):
                st.code(str(row.get("body_md", ""))[:5000], language="markdown")
            target = st.selectbox(
                "게시 범위(visibility)",
                PROTOCOL_PUBLISH_TARGETS,
                key=f"vis_{pk_value}",
            )
            if st.button("📢 게시", key=f"pub_proto_{pk_value}", use_container_width=True):
                n = _safe_call(
                    db.update_columns_by_pk,
                    "hospital_protocols",
                    {"visibility": target},
                    "id",
                    pk_value,
                )
                if n is not None:
                    st.success(f"'{target}' 범위로 게시 완료 ({n}행).")


def page_publish() -> None:
    st.header("2. 콘텐츠 게시")
    st.caption("초안 콘텐츠를 검토 후 게시 상태로 전환합니다.")
    _publish_education_cases()
    st.divider()
    _publish_hospital_protocols()


# ---------------------------------------------------------------------------
# Page 3 — 사용자
# ---------------------------------------------------------------------------


def page_users() -> None:
    st.header("3. 사용자")
    st.caption("Supabase auth.users 조회 (읽기 전용).")
    st.info(
        "비밀번호 재설정·계정 삭제·세션 관리는 Supabase 대시보드 "
        "(Authentication 탭)에서 수행하세요. 이 화면은 조회 전용입니다."
    )

    rows = _safe_call(
        db.fetch_all,
        "SELECT id, email, created_at, last_sign_in_at "
        "FROM auth.users ORDER BY created_at DESC LIMIT 500",
    )
    if rows is None:
        st.caption(
            "auth 스키마 접근이 거부되면, Supabase 대시보드 → Authentication "
            "→ Users 에서 직접 확인하세요. (service_role 연결이면 접근 가능)"
        )
        return
    if not rows:
        st.write("가입된 사용자가 없습니다.")
        return

    st.write(f"사용자 **{len(rows)}명**")
    st.dataframe(_as_dataframe(rows), use_container_width=True)


# ---------------------------------------------------------------------------
# Page 4 — 테이블 브라우저
# ---------------------------------------------------------------------------


def page_browser() -> None:
    st.header("4. 테이블 브라우저")
    st.caption("public 스키마 테이블 조회. 행 삭제는 확인 체크 후에만 동작합니다.")

    tables = _safe_call(db.list_public_tables)
    if not tables:
        st.warning("테이블을 불러올 수 없습니다.")
        return

    table = st.selectbox("테이블 선택", tables)
    limit = st.slider("최대 표시 행 수", min_value=10, max_value=1000, value=200, step=10)

    rows = _safe_call(db.select_table, table, limit)
    if rows is None:
        return
    st.write(f"`{table}` — {len(rows)}행 (최대 {limit})")
    st.dataframe(_as_dataframe(rows), use_container_width=True)

    st.divider()
    st.subheader("행 삭제 (위험)")
    pk_cols = _safe_call(db.primary_key_columns, table) or []
    if not pk_cols:
        st.info("이 테이블에는 단일 기본키가 없어 안전 삭제를 지원하지 않습니다.")
        return

    pk_col = pk_cols[0] if len(pk_cols) == 1 else st.selectbox("PK 컬럼", pk_cols)
    pk_value = st.text_input(f"삭제할 행의 {pk_col} 값", placeholder="정확한 PK 값을 입력")
    confirm = st.checkbox("⚠️ 이 행을 영구 삭제하는 데 동의합니다 (복구 불가)")

    if st.button("🗑️ 행 삭제", disabled=not (confirm and pk_value)):
        n = _safe_call(db.delete_row_by_pk, table, pk_col, pk_value)
        if n is not None:
            if n == 0:
                st.warning("일치하는 행이 없습니다 (0행 삭제).")
            else:
                st.success(f"{n}행 삭제 완료.")


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

PAGES = {
    "1. 라이선스 승인": page_license,
    "2. 콘텐츠 게시": page_publish,
    "3. 사용자": page_users,
    "4. 테이블 브라우저": page_browser,
}


def main() -> None:
    st.set_page_config(page_title="GuideOne 로컬 관리자", page_icon="🩺", layout="wide")
    render_warning_banner()
    st.title("🩺 GuideOne 로컬 관리자")

    st.sidebar.title("메뉴")
    connected = render_connection_status()
    choice = st.sidebar.radio("이동", list(PAGES.keys()))

    if not connected:
        st.warning(
            "데이터베이스에 연결되지 않았습니다. admin/.env 의 DATABASE_URL 을 확인한 뒤 "
            "페이지를 새로고침하세요. (Supabase → Project Settings → Database → "
            "Connection string)"
        )

    PAGES[choice]()


if __name__ == "__main__":
    main()
