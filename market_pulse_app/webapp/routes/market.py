from typing import Annotated

from fastapi import APIRouter, HTTPException, Query

from webapp import services
from webapp.routes.deps import DbSession
from webapp.schemas import CompareOut, LeadersOut

router = APIRouter(prefix="/api")


@router.get("/market/leaders", response_model=LeadersOut)
def market_leaders(
    session: DbSession,
    limit: Annotated[int, Query(ge=1, le=25)] = 5,
):
    """Топ роста и топ падения по доходности за период."""
    return services.market_leaders(session=session, limit=limit)


@router.get("/compare", response_model=CompareOut)
def compare(
    session: DbSession,
    a: Annotated[str, Query()],
    b: Annotated[str, Query()],
):
    """Сравнение двух активов: нормированные ряды, корреляция, метрики."""
    if a.upper() == b.upper():
        raise HTTPException(status_code=422, detail="Тикеры должны различаться")
    result = services.compare_assets(session, a, b)
    if result is None:
        raise HTTPException(status_code=404, detail="Один из тикеров не найден")
    return result
