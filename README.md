# Market Pulse Web

Учебный дашборд анализа рынка.
Бэкенд FastAPI + SQLAlchemy (sync) + PostgreSQL, аналитика pandas/numpy/matplotlib,
фронтенд React + Vite + TypeScript.

## Запуск с нуля

    git clone https://github.com/Shade-Angel/project-OOP.git
    cd project-OOP/market_pulse_app
    python -m venv venv
    venv\Scripts\activate            venv/bin/activate
    pip install -r requirements.txt -r requirements-dev.txt
    copy .env.example .env           # Linux: cp .env.example .env
    docker compose up -d             # PostgreSQL на хост-порту 5433 у меня
    python -m webapp.cli.import_dataset
    python -m webapp                 # API и Swagger: http://127.0.0.1:8000/docs

Фронтенд (отдельный терминал):

    скоро будет 

## Проверки

    python -m pytest -q              # тесты бэкенда
    ruff check . && ruff format --check . && mypy

## Переменные окружения (market_pulse_app/.env)

| Переменная | Значение по умолчанию | Назначение |
|---|---|---|
| DATABASE_URL | postgresql+psycopg2://postgres:postgres@localhost:5433/market_pulse | строка подключения |
| CORS_ORIGINS | http://localhost:5173 | разрешённые origin фронтенда |


## Структура

    market_pulse_app/
      analytics/      метрики, графики, исследовательские скрипты
      seed/           сбор данных с MOEX ISS + синтетический fallback на всякий случай
      webapp/         core/, cli/, models, schemas, repositories/, services/, routes/
      test/           пакеты тестов analytics/seed/webapp + общий conftest
      reports/        17 PNG этапа 3, REPORT.md — выводы по данным
    frontend/         пока пусто

## Документация

- market_pulse_app/REPORT.md — анализ данных и графиков
- market_pulse_app/webapp/WEBAPP.md — устройство бэкенда
- market_pulse_app/test/Test.md — устройство тестов
- market_pulse_app/seed/SEED.md, analytics/ANALYTICS.md, analytics/explore/EXPLORE.md
