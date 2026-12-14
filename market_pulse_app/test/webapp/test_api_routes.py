from collections.abc import Callable
from typing import Any

from fastapi.testclient import TestClient


def test_assets_list(get_json: Callable[..., Any], imported_data: dict[str, int]):
    """
    Тест проверяет, что список активов  сортирован по тикеру и валюте
    """
    body = get_json("/api/assets")
    assert [a["ticker"] for a in body] == ["GAZP", "SBER"]
    assert body[0]["currency"] == "RUB"


def test_asset_summary_ok(get_json: Callable[..., Any], imported_data: dict[str, int]):
    """
    Тест проверяет карточку актива по тикеру без учёта регистра и расчёт метрик.
    """
    body = get_json("/api/assets/sber")
    assert body["quotes_count"] == 2
    assert abs(body["metrics"]["total"] - 0.015) < 1e-9


def test_assets_summary_404(client: TestClient):
    """
    Для несуществующего актива, возвращается статус 404.
    """
    assert client.get("/api/assets/NOPE").status_code == 404


def test_quotes_window(get_json: Callable[..., Any], imported_data: dict[str, int]):
    """
    Тест проверяет фильтрацию котировок актива через query-параметр start.
    """
    body = get_json("/api/assets/SBER/quotes", start="2024-01-03")
    assert len(body) == 1
    assert body[0]["close"] == 101.5


def test_quotes_404(client: TestClient):
    """
    Для несуществующих котировок, возвращается статус 404.
    """
    assert client.get("/api/assets/NOPE/quotes").status_code == 404


def test_leaders_limit(get_json: Callable[..., Any], imported_data: dict[str, int]):
    """
    Тест проверяет ограничение количества лидеров роста и падения параметром limit.
    """
    body = get_json("/api/market/leaders", limit=1)
    assert body["up"][0]["ticker"] == "SBER"
    assert body["down"][0]["ticker"] == "GAZP"


def test_leaders_limit_bad(client: TestClient):
    """
    Тест проверяет, что  при limit=0 эндпоинт возращается ошибка 422
    """
    assert client.get("/api/market/leaders", params={"limit": 0}).status_code == 422
