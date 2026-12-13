from datetime import date

import pytest
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from webapp.models import Asset, Quote, WatchlistItem


def test_asset(session: Session, saved_asset: Asset):
    """
    Тест проверяет значения по умолчанию при создании актива.
    """
    session.commit()
    assert saved_asset.asset_type == "stock"
    assert saved_asset.currency == "RUB"


def test_ticker_unique(session: Session, saved_asset: Asset):
    """
    Тест проверяет, что нельзя добавить два актива с одинаковым тикером.
    """
    session.add(Asset(ticker="SBER", name="Дубль", sector="Финансы"))
    with pytest.raises(IntegrityError):
        session.commit()


def test_quote_unique(session: Session, saved_asset: Asset):
    """
    Тест проверяет, что для одного актива нельзя записать две котировки на одну дату.
    """
    session.add(Quote(asset_id=saved_asset.id, date=date(2024, 1, 2), close=10.0, volume=5))
    session.add(Quote(asset_id=saved_asset.id, date=date(2024, 1, 2), close=11.0, volume=6))
    with pytest.raises(IntegrityError):
        session.commit()


def test_watchlist_unique(session: Session, saved_asset: Asset):
    """
    Тест проверяет, что один актив нельзя добавить в избранное дважды.
    """
    session.add(WatchlistItem(asset_id=saved_asset.id))
    session.add(WatchlistItem(asset_id=saved_asset.id))
    with pytest.raises(IntegrityError):
        session.commit()


def test_watchlist_default(session: Session, saved_asset: Asset):
    """
    Для новой записи в избранном user_id по умолчанию = 1.
    """
    item = WatchlistItem(asset_id=saved_asset.id)
    session.add(item)
    session.commit()
    assert item.user_id == 1
