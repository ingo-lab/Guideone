"""
DB repository layer.

Each module exposes a Protocol + two implementations:
  InMemory<Entity>Repo — wraps the Phase 0 dict store
  Sql<Entity>Repo      — uses a SQLAlchemy Session (sqlite or postgres)

Routers pick the right implementation via get_repo() helpers that check DB_MODE.
"""
