## Файлы

- __init__.py - содержит фабрику create_app() и  FastAPI, CORS, подключение роутеров.
- __main__.py - запуск dev-сервера: uvicorn, порт 8000, reload по папкам webapp и analytics.
- core/config.py - читает .env (DATABASE_URL, CORS_ORIGINS); путь к .env привязан к файлу, а не папке.
- core/database.py - engine, SessionLocal, Base и зависимость get_db для FastAPI.
- models.py - таблицы assets, quotes, watchlist в стиле Mapped/mapped_column; демо-пользователь user_id=1.
- cli/import_dataset.py - переливает data/dataset.json в PostgreSQL; повторный запуск безопасен, --force перезаписывает.
routes/api.py - APIRouter с префиксом /api; пока только /api/health.
- repositories.py - запросы к БД.
- services.py - бизнес-логика (карточка актива, котировки, лидеры, watchlist) метрики считаются готовыми функциями
- routes/api.py - REST API: /api/health, /api/assets, /api/assets/{ticker},
/api/assets/{ticker}/quotes, /api/market/leaders, /api/watchlist (GET/POST/DELETE).

## Запуск

Из папки market_pulse_app:
```bash
    docker compose up -d
    python -m webapp.cli.import_dataset
    python -m webapp
```

Проверка: http://127.0.0.1:8000/api/health и Swagger http://127.0.0.1:8000/docs

## Результат

Три таблицы в PostgreSQL: 25 активов, 25805 котировок, watchlist пуст.


## Заметки

- SQLAlchemy синхронная намеренно: проще для MVP и переиспользует pandas-код из analytics.
- Порт 8000: на него же смотрит прокси Vite во фронтенде.
- Графики (analytics/visualizers) рисуются в backend Agg: GUI не нужен, PNG только сохраняется.