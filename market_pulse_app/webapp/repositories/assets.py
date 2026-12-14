"""Запросы к справочнику активов."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from webapp.models import Asset


def list_assets(session: Session) -> list[Asset]:
    return list(session.scalars(select(Asset).order_by(Asset.ticker)))


def get_ticker_asset(session: Session, ticker: str) -> Asset | None:
    stmt = select(Asset).where(Asset.ticker == ticker.upper())
    return session.scalars(stmt).one_or_none()
