"""Запросы к списку наблюдения."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from webapp.models import Asset, WatchlistItem


def list_watchlist_item(session: Session, user_id: int = 1) -> list[WatchlistItem]:
    stmt = select(WatchlistItem).where(WatchlistItem.user_id == user_id).order_by(WatchlistItem.id)
    return list(session.scalars(stmt))


def get_watchlist_item(session: Session, ticker: str, user_id: int = 1) -> WatchlistItem | None:
    stmt = (
        select(WatchlistItem)
        .join(Asset, WatchlistItem.asset_id == Asset.id)
        .where(WatchlistItem.user_id == user_id, Asset.ticker == ticker.upper())
    )
    return session.scalars(stmt).one_or_none()


def add_watchlist_item(session: Session, asset_id: int, user_id: int = 1) -> WatchlistItem:
    item = WatchlistItem(user_id=user_id, asset_id=asset_id)
    session.add(item)
    session.flush()
    return item


def delete_watchlist_item(session: Session, item: WatchlistItem) -> None:
    session.delete(item)
    session.flush()
