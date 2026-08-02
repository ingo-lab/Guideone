"""GuideOne — shared service layer.

Business logic lives here so it can be reused by multiple HTTP surfaces
(internal mobile API today; public REST + MCP server in later rounds — see
docs/SPEC_MCP_API.md §1). Modules in this package MUST stay free of FastAPI
types (Request / Depends / HTTPException): they raise plain-Python domain
exceptions, and the calling router translates those into HTTP responses.
"""
from __future__ import annotations
