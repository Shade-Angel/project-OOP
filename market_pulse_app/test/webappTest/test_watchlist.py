from collections.abc import Callable
from typing import Any

import pytest
from httpx import Client


def test_watchlist_empty(get_json: Callable[..., Any]):
    """
    Тест проверяет, что для пустого "наблюдения" возвращается пустой список.
    """
    assert get_json("/api/watchlist") == []


@pytest.mark.usefixtures("imported_data")
def test_watchlist_add(client: Client, get_json: Callable[..., Any]):
    """
    Тест проверяет добавление актива в избранное по тикеру без учёта регистра.
    """
    response = client.post("/api/watchlist", json={"ticker": "sber"})
    assert response.status_code == 201
    body = get_json("/api/watchlist")
    assert [item["ticker"] for item in body] == ["SBER"]


@pytest.mark.usefixtures("imported_data")
def test_watchlist_add_idempotent(client: Client, get_json: Callable[..., Any]):
    """
    Тест проверяет, что повторное добавление того же тикера не создаёт дубль.
    """
    client.post("/api/watchlist", json={"ticker": "sber"})
    client.post("/api/watchlist", json={"ticker": "SBER"})
    assert len(get_json("/api/watchlist")) == 1



def test_watchlist_unknown(client: Client):
    """
    При попытке добавить несуществующий тикер возвращается статус 404.
    """
    assert client.post("/api/watchlist", json = {"ticker": "NOPE"}).status_code == 404


@pytest.mark.usefixtures("imported_data")
def test_watchlist_remove(client: Client, get_json: Callable[..., Any]):
    """
    Тест проверяет, что удаление актива из избранного возвращает статус-код 204.
    """
    client.post("/api/watchlist", json={"ticker": "SBER"})
    assert client.delete("/api/watchlist/SBER").status_code == 204
    assert get_json("/api/watchlist") == []


def test_watchlist_missing(client: Client):
    """
    При удалении тикера, которого нет в избранном, возвращается статус 404.
    """
    assert client.delete("/api/watchlist/NOPE").status_code == 404
