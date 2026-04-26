# GuideOne Backend (Phase 0 scaffold)

FastAPI app that serves the STEMI vertical slice from local JSON seed.
No database, no AI, no auth — those land post-exam.

## Run locally

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Then:

```bash
curl http://localhost:8000/api/v1/health
curl http://localhost:8000/api/v1/cards
curl http://localhost:8000/api/v1/cards/card_stemi_dx
curl http://localhost:8000/api/v1/insurance/KDC_ASA
```

## Endpoints (v0.1.0)

| Method | Path | 설명 |
|---|---|---|
| GET | `/api/v1/health` | Health probe (mobile uses for 'Backend OK' pill) |
| GET | `/api/v1/guidelines/{id}` | Guideline + 그 안의 모든 카드 |
| GET | `/api/v1/cards` | STEMI 가이드라인의 5개 카드 |
| GET | `/api/v1/cards/{id}` | 단일 카드 + parent guideline |
| GET | `/api/v1/insurance` | 5개 보험 카드 |
| GET | `/api/v1/insurance/{code}` | EDI / KDC 코드로 보험 카드 |

## 시험 후 추가 예정

- `/api/v1/auth/*` (Supabase 위임)
- `/api/v1/search` (pgvector hybrid + Claude rerank)
- `/api/v1/bot/kakao-webhook`
- `/api/v1/sync` (offline)
- `/api/v1/learning/*` (flashcard 생성)

## 의존성 / 도커

지금은 venv + uvicorn 로컬. 시험 후 Fly.io 배포 시 Dockerfile 추가.
