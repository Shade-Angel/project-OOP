## Файлы

- conftest.py - общие фикстуры session, saved_asset, imported_data, client, get_json
- analitics/ - тесты аналитики: метрики, риск, статистика, индикаторы и графики (PNG во временную папку).
- seed/ - тесты проверяжщие данные.(dataTest/ когда-то)
- webapp/ - тесты веб-приложения: модели, импорт, repositories, services, API, watchlist, compare, PNG.
- scripts/check_vis.py - ручная проверка графиков на реальном датасете (python -m scripts.check_vis), пишет PNG в temp_reports/, не тест.

## Запуск

Из папки market_pulse_app:

```bash
    python -m pytest -q
```

(или просто pytest -q). Пути импорта задаёт pytest.ini (testpaths = test, pythonpath = . ).

```bash
    #Ручная проверка графиков
    python -m scripts.check_vis
```

```bash
   # Тесты с покрытием 
   python -m pytest -q --cov=webapp --cov=analytics --cov=seed --cov-report=term-missing 
```

## Результат

## Результат

Список тестов с ok/FAIL и строка в конце:

Итого: (Сколько) пройдено, (Сколько) упало

Если всё зелёно - код возврата 0, если что-то упало - 1. На это смотрит CI

## Заметки

- Старый раннер run_test.py удалён, не поддерживал фикстуры pytest, заменён pytest.
- Тесты графиков пишут PNG в temp_reports и удаляют файлы за собой.
- Тип клиентской фикстуры - TestClient (fastapi.testclient), не httpx.Client.
- python -m scripts.check_vis не входит в pytest