# Market Pulse Web

Учебный дашборд анализа рынка.
Бэкенд FastAPI + SQLAlchemy (sync) + PostgreSQL, аналитика pandas/numpy/matplotlib, pytest
фронтенд React + Vite + TypeScript, состояние сервера - TanStack Query,
графики - Recharts, тесты - vitest+msw.

## Запуск с нуля

```bash
    git clone https://github.com/Shade-Angel/project-OOP.git
    cd project-OOP/market_pulse_app
    python -m venv venv
    venv\Scripts\activate
    pip install -r requirements.txt -r requirements-dev.txt
    copy .env.example .env           # Linux: cp .env.example .env
    docker compose up -d             # PostgreSQL на хост-порту 5433 у меня
    python -m webapp.cli.import_dataset
    python -m webapp                 # API и Swagger: http://127.0.0.1:8000/docs
```

Фронтенд (отдельный терминал):

```bash
    cd ../frontend
    pnpm install
    pnpm dev                         # http://localhost:5173, proxy /api -> 8000
```

Проект на продакшен

```bash
    cd frontend && pnpm build
    cd ../market_pulse_app && python -m webapp
    # http://127.0.0.1:8000/ отдаёт SPA, /api/* — JSON, /docs — Swagger
```

## Запуск если есть Docker

```bash
    docker compose -f docker-compose.prod.yml up --build
    # Перейти на http://localhoast:8000
```

## Доступ по локальной сети Wi-Fi

1. Узнать IP машины: `ipconfig | findstr /i "IPv4"`
2. Открыть порт в файрволе (терминал от администратора):
   netsh advfirewall firewall add rule name="Market Pulse 8000" dir=in action=allow protocol=TCP localport=8000
   netsh advfirewall firewall add rule name="Market Pulse 5173" dir=in action=allow protocol=TCP localport=5173
3. Запустить прод-режим (или compose-вариант) и с телефона/ноутбука в том же Wi-Fi открыть
   `http://192.168.1.42:8000` - пример
4. Сервер слушает 0.0.0.0 (HOST в .env), поэтому доступен по всем интерфейсам машины.

## Проверки

```bash
    cd market_pulse_app
    python -m pytest -q              # тесты бэкенда
    ruff check . && ruff format --check . && mypy
    cd ../frontend && pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

## Переменные окружения (market_pulse_app/.env)

| Переменная   | Значение по умолчанию                                               | Назначение                                      |
| ------------ | ------------------------------------------------------------------- | ----------------------------------------------- |
| DATABASE_URL | postgresql+psycopg2://postgres:postgres@localhost:5433/market_pulse | строка подключения                              |
| CORS_ORIGINS | http://localhost:5173                                               | разрешённые origin фронтенда интерфейсы uvicorn |
| HOST         | 0.0.0.0                                                             |                                                 |
| PORT         | 8000                                                                |                                                 |

## Структура

    market_pulse_app/
      analytics/      метрики, графики, исследовательские скрипты
      seed/           сбор данных с MOEX ISS + синтетический fallback на всякий случай
      webapp/         core/, cli/, models, schemas, repositories/, services/, routes/
      test/           пакеты тестов analytics/seed/webapp + общий conftest
      reports/        17 PNG этапа 3, REPORT.md — выводы по данным

    frontend/
      app/
      pages/
      widgets/
      features/
      entities/
      shared/

## Документация

- market_pulse_app/REPORT.md — анализ данных и графиков
- market_pulse_app/webapp/WEBAPP.md — устройство бэкенда
- market_pulse_app/test/Test.md — устройство тестов
- market_pulse_app/seed/SEED.md, analytics/ANALYTICS.md, analytics/explore/EXPLORE.md
