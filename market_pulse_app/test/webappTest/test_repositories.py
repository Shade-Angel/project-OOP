from datetime import date

from sqlalchemy.orm import Session

from webapp.models import Asset
from webapp.repositories import get_ticker_asset, list_assets, list_quotes


def test_list_assets_sorted(session: Session, imported_data: dict[str, int]):
    """
    Тест проверяет, что список активов возвращается отсортированным по тикеру.
    """
    assets = list_assets(session)
    assert [a.ticker for a in assets] == ["GAZP", "SBER"]


def test_get_asset_by_ticker_case_insensitive(session: Session, saved_asset: Asset):
    """
    Тест проверяет поиск актива по тикеру без учёта регистра символов.
    """
    lower_asset = get_ticker_asset(session, "sber")
    upper_asset = get_ticker_asset(session, "SBER")

    assert lower_asset is not None
    assert upper_asset is not None
    assert lower_asset.id == saved_asset.id
    assert upper_asset.id == saved_asset.id


def test_get_asset_missing_returns_none(session: Session):
    """
    Для несуществующего тикера функция возвращает None.
    """
    assert get_ticker_asset(session, "NOPE") is None


def test_list_quotes_ordered(session: Session, imported_data: dict[str, int]):
    """
    Тест проверяет, что котировки актива возвращаются в хронологическом порядке.
    """
    quotes = list_quotes(session, imported_data["SBER"])
    assert [q.date for q in quotes] == [date(2024, 1, 2), date(2024, 1, 3)]


def test_list_quotes_window(session: Session, imported_data: dict[str, int]):
    """
    Тест проверяет фильтрацию котировок по начальной дате периода.
    """
    quotes = list_quotes(session, imported_data["SBER"], start=date(2024, 1, 3))
    assert len(quotes) == 1
    assert quotes[0].close == 101.5
