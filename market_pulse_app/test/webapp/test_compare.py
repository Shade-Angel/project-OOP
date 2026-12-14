from collections.abc import Callable
from typing import Any

import pytest
from httpx import Client


@pytest.mark.usefixtures("imported_data")
def test_compare_ok(get_json: Callable[..., Any]):
    """
    Тест проверяет сравнение двух активов: общие даты, нормализованные цены и метрики.
    """
    body = get_json("/api/compare", a="SBER", b="GAZP")
    assert body["dates"] == ["2024-01-02", "2024-01-03"]
    assert body["normalized"]["SBER"] == [100.0, 101.5]
    assert body["normalized"]["GAZP"] == [100.0, 99.33]
    assert body["correlation"] is None
    assert len(body["metrics"]) == 2


@pytest.mark.usefixtures("imported_data")
def test_compare_unknown(client: Client):
    """
    Тест проверяет, что при перадаче неизвестного тикера вернется 404
    """
    assert client.get("/api/compare", params={"a": "NOPE", "b": "SBER"}).status_code == 404


@pytest.mark.usefixtures("imported_data")
def test_compare_same(client: Client):
    """
    При попытке сравнить актив с самим собой возвращается статус 422.
    """
    assert client.get("/api/compare", params={"a": "SBER", "b": "sber"}).status_code == 422


@pytest.mark.usefixtures("imported_data")
def test_price_png(client: Client):
    """
    Тест проверяет генерацию графика цены актива в формате PNG и его заголовки.
    """
    response = client.get("/api/reports/price/SBER.png")
    assert response.status_code == 200
    assert response.headers["content-type"] == "image/png"
    assert response.content[:4] == b"\x89PNG"


@pytest.mark.usefixtures("imported_data")
def test_unknown_kind(client: Client):
    """
    Для неизвестного типа отчёта по активу возвращается статус 404.
    """
    assert client.get("/api/reports/nope/SBER.png").status_code == 404


@pytest.mark.usefixtures("imported_data")
def test_unknown_ticker_png(client: Client):
    """
    При запросе PNG-графика для несуществующего тикера возвращается статус 404.
    """
    assert client.get("/api/reports/price/NOPE.png").status_code == 404


def test_market_chart(client: Client):
    """
    Тест проверяет генерацию общего рыночного графика лидеров в формате PNG.
    """
    response = client.get("/api/reports/market/leaders.png")
    assert response.status_code == 200
    assert response.content[:4] == b"\x89PNG"


def test_market_chart_unknown(client: Client):
    """
    Для неизвестного типа рыночного графика возвращается статус 404.
    """
    assert client.get("/api/reports/market/nope.png").status_code == 404
