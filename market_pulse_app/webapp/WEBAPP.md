## Файлы

- __init__.py - точка сборки приложения (create_app() по сути фабрика): инициализирует FastAPI, настраивает правила CORS и подключает все роутеры.
- __main__.py - запуск локального сервера разработки (Uvicorn на порту 8000 с автоматической перезагрузкой при изменениях в webapp и analytics)
- core/config.py - загрузка переменных окружения из .env (DATABASE_URL, CORS_ORIGINS) с привязкой пути к расположению файла.
- core/database.py - делает настройку подключения к БД (engine, SessionLocal, базовый класс Base) и зависимость get_db для работы с сессиями.
- models.py - таблицы assets, quotes, watchlist (Mapped-стиль), используется по умолчанию демо-пользователь user_id=1.
- schemas.py - Валидация Pydantic-схемы ответов и тела POST /api/watchlist.
- repositories/ - пакет запросов к БД: assets, quotes, watchlist(просто слой работы только с базой данных)
- services/ - пакет бизнес-логики: assets, market, watchlist, charts и общие помощники _common;
  метрики считает analytics.metrics.portfolio.calculate_metrics.
- routes/ - API-эндпоинты, разбитые по доменам (health, assets, market, watchlist, reports), общий алиас сессии DbSession в deps.py и единый агрегатор роутеров в __init__.py.
- cli/import_dataset.py - импорт data/dataset.json в PostgreSQL; --force перезаписывает существую записи. Если что это консольная утилита!

## Запуск

Из папки market_pulse_app:
```bash
    docker compose up -d
    python -m webapp.cli.import_dataset
    python -m webapp
```

Проверка: http://127.0.0.1:8000/api/health и Swagger http://127.0.0.1:8000/docs

## Результат

Три таблицы в PostgreSQL в которых хранятся 25 активов и 25805 котировок.
REST API - 11 эндпоинтов на 10 маршрутах - справочник,
карточка с метриками, котировки с окном дат, лидеры, watchlist GET/POST/DELETE,
compare, PNG по активу и общие PNG из reports/.


## Заметки

- SQLAlchemy синхронная намеренно: проще для MVP и переиспользует pandas-код из analytics.
- Порт 8000: на него же смотрит прокси Vite во фронтенде.
- Графики (analytics/visualizers) рисуются в backend Agg: GUI не нужен, PNG только сохраняется.
- Контейнер проброшен на 5433, так как у меня локальная служба postgresql-x64-18 занимает 5432.
- Графики рисуются в backend Agg.
- .env создаётся командой copy .env.example .env в папке market_pulse_app