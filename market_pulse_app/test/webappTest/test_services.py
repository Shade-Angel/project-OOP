from datetime import date
from sqlalchemy.orm import Session
from webapp.services import (
    asset_quotes,
    asset_summary,
    market_leaders
)


def test_asset_summary_none(session: Session):
    """
    Для несуществующего тикера сводка по активу возвращает None.
    """
    assert asset_summary(session, "NOPE") is None


def test_asset_metrics(session: Session, imported_data: dict[str, int]):
    """
    Тест проверяет расчёт метрик и количество котировок в сводке актива.
    """
    summary = asset_summary(session, "sber")
    assert summary is not None
    assert summary["quotes_count"] == 2
    metrics = summary["metrics"]
    assert metrics is not None
    assert metrics["ticker"] == "SBER"
    assert metrics["last_price"] == 101.5
    assert abs(metrics["total"] - 0.015) < 1e-9


def test_summory_noquotes(session: Session, saved_asset):
    """
    Тест проверяет, что актив без котировок имеет счётчик = 0, метрики = None.
    """
    summary = asset_summary(session, "SBER")
    assert summary is not None
    assert summary["quotes_count"] == 0
    assert summary["metrics"] is None



def test_leaders_order(session: Session, imported_data: dict[str, int]):
    """
    Тест проверяет сортировку лидеров роста и падения рынка.
    """
    leaders = market_leaders(session)
    assert [row["ticker"] for row in leaders["up"]] == ["SBER", "GAZP"]
    assert [row["ticker"] for row in leaders["down"]] == ["GAZP", "SBER"]
    assert leaders["up"][0]["total"] > 0 > leaders["down"][0]["total"]


def test_leaders_empty(session: Session):
    """
    Для пустой базы лидеров должны возращать пустые списки.
    """
    assert market_leaders(session) == {"up": [], "down": []}   


def test_quotes_unknown(session: Session, imported_data: dict[str, int]):
    """
    Тест проверяет фильтрацию котировок по дате и возврат None для неизвестного тикера.
    """
    quotes = asset_quotes(session, "SBER", start = date(2024, 1, 3))
    assert quotes is not None
    assert len(quotes) == 1
    assert quotes[0]["close"] == 101.5
    assert asset_quotes(session, "NOPE") is None