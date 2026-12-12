"""Слой репозиториев: только запросы к БД, без бизнес-логики."""
from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from webapp.models import Asset, Quote


def list_assets(session: Session) -> list[Asset]:
    return list(session.scalars(select(Asset).order_by(Asset.ticker)))


def get_ticker_asset(session: Session, ticker: str) -> Asset | None:
    stmt = select(Asset).where(Asset.ticker == ticker.upper())
    return session.scalars(stmt).one_or_none()


def list_quotes(
    session: Session,
    asset_id: int,
    start: date | None = None,
    end: date | None = None,
) -> list[Quote]:
    stmt = select(Quote).where(Quote.asset_id == asset_id)
    if start is not None:
        stmt = stmt.where(Quote.date >= start)
    if end is not None:
        stmt = stmt.where(Quote.date <= end)
    return list(session.scalars(stmt.order_by(Quote.date)))