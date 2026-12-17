FROM node:22-alpine AS web
WORKDIR /web
COPY frontend/package.json frontend/pnpm-lock.yaml ./
RUN corepack enable && corepack prepare pnpm@10 --activate
RUN pnpm install --frozen-lockfile
COPY frontend/ ./
RUN pnpm build

FROM python:3.11-slim
WORKDIR /app
COPY market_pulse_app/requirements.txt ./market_pulse_app/requirements.txt
RUN pip install --no-cache-dir -r market_pulse_app/requirements.txt
COPY market_pulse_app/ ./market_pulse_app/
COPY --from=web /web/dist ./frontend/dist
ENV PYTHONUNBUFFERED=1
WORKDIR /app/market_pulse_app
CMD ["sh", "-c", "python -m webapp.cli.import_dataset && uvicorn webapp:create_app --factory --host 0.0.0.0 --port ${PORT:-8000}"]
