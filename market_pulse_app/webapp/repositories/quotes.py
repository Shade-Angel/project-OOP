"""Запросы к котировкам."""

from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from webapp.models import Quote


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
