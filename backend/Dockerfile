# GuideOne backend — Python 3.12-slim, Cloud Run-ready.
#
# 로컬 빌드:    docker build -t guideone-api -f backend/Dockerfile .
# 로컬 실행:    docker run -p 8000:8000 guideone-api
# Cloud Run:    GitHub Actions (.github/workflows/deploy-backend-cloud-run.yml)
#               가 자동으로 build + push + deploy.
#
# 호환:
#   - PORT 환경변수 자동 인식 (Cloud Run 은 8080, Render 도 dynamic)
#   - 비-root user 로 실행 (container escape 시 호스트 root 권한 차단)
#   - SIGTERM 정상 처리 (uvicorn 기본 graceful shutdown)

FROM python:3.12-slim AS base

# 시스템 의존성 — psycopg2/Pillow 등 추후 추가 대비
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/*

# 비-root 사용자 (보안 best practice)
RUN groupadd --gid 10001 app && \
    useradd  --uid 10001 --gid app --shell /bin/bash --create-home app

WORKDIR /app

# Python deps 먼저 (레이어 캐시 활용)
COPY --chown=app:app backend/requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir --upgrade pip \
 && pip install --no-cache-dir -r /app/requirements.txt

# Source — backend code + content seed
COPY --chown=app:app backend /app/backend
COPY --chown=app:app content /app/content

USER app
WORKDIR /app/backend

# Cloud Run 은 PORT=8080 강제. 로컬은 PORT 미설정 시 8000.
EXPOSE 8080

# Cloud Run startup probe — uvicorn 가 5초 내에 listen 시작
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000} --workers 1"]
