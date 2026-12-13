from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from webapp.models import Quote


def test_import_assets(session: Session, imported_data: dict[str, int]):
    """
    Тест проверяет, что активы импортируются и у первой котировки
    сохраняются правильные дата, цена закрытия и объём.
    """
    stmt = (
        select(Quote)
        .where(Quote.asset_id == imported_data["SBER"])
        .order_by(Quote.date)
    )
    first = session.scalars(stmt).first()
    assert first is not None
    assert first.date == date(2024, 1, 2)
    assert first.close == 100.0
    assert first.volume == 1000


def test_import_quotes(session: Session, imported_data: dict[str, int]):
    """
    Тест проверяет, что в базу попадают все котировки по тикеру.
    """
    stmt = select(Quote).where(Quote.asset_id == imported_data["GAZP"])
    assert len(session.scalars(stmt).all()) == 2
