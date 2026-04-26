# GuideOne backend — single-stage slim Python 3.12 image.
# 빌드: docker build -t guideone-api -f backend/Dockerfile .
# 런: docker run -p 8000:8000 guideone-api

FROM python:3.12-slim

# Install system deps for psycopg2 / Pillow if added later
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Backend python deps
COPY backend/requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir --upgrade pip \
 && pip install --no-cache-dir -r /app/requirements.txt

# Source — backend code + content seed
COPY backend /app/backend
COPY content /app/content

WORKDIR /app/backend

EXPOSE 8000

# Render / Fly use $PORT — fall back to 8000 locally.
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"]
