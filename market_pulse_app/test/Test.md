## Файлы

- conftest.py (в webappTest) - фикстуры session, saved_asset, imported_data, client, get_json
- analiticTest/ - тесты аналитики: метрики, риск, статистика, индикаторы и графики (PNG во временную папку).
- dataTest/ - тесты данных делает очистку, генерацию, сохранение.
- webappTest/ - тесты веб-приложения: модели, импорт, repositories, services, API, watchlist, compare, PNG.
- check_vis.py (в analiticTest) - ручная проверка графиков на реальном датасете, не тест.

## Запуск

Из папки market_pulse_app:

```bash
    python -m pytest -q
```

(или просто pytest -q). Пути импорта задаёт pytest.ini (testpaths = test, pythonpath = . seed).

## Результат

## Результат

Список тестов с ok/FAIL и строка в конце:

Итого: (Сколько) пройдено, (Сколько) упало

Если всё зелёно - код возврата 0, если что-то упало - 1. На это смотрит CI

## Заметки

- Старый раннер run_test.py удалён, не поддерживал фикстуры pytest, заменён pytest.
- Тесты графиков пишут PNG в temp_reports и удаляют файлы за собой.
- Тип клиентской фикстуры - TestClient (fastapi.testclient), не httpx.Client.