from datetime import date
from typing import Annotated

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
)
from sqlalchemy.orm import Session

from webapp import repositories, services
from webapp.database import get_db
from webapp.shemas import AsseetSummaryOut, AssetOut, LeadersOut, QuoteOut

router = APIRouter(prefix="/api")
DbSession = Annotated[Session, Depends(get_db)]

@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/assets", response_model = list[AssetOut])
def list_assets(session: DbSession):
    """Список всех активов, отсортированный по тикеру"""
    return repositories.list_assets(session = session)


@router.get("/assets/{ticker}", response_model = AsseetSummaryOut)
def asset_summary(ticker: str, session: DbSession):
    """Карточка актива с метриками"""
    summary = services.asset_summary(session = session, ticker = ticker)
    if summary is None:
        raise HTTPException(status_code = 404, detail = f"Актив {ticker} не найден!")
    return summary



@router.get("/assets/{ticker}/quotes", response_model = list[QuoteOut])
def asset_quotes(
    ticker: str,
    session: DbSession,
    start: Annotated[date | None, Query()] = None,
    end: Annotated[date | None, Query()] = None,
):
    """Котировки актива"""
    quotes = services.asset_quotes(session = session, ticker = ticker, start = start, end = end)
    if quotes is None:
        raise HTTPException(status_code = 404, detail = f"Актив {ticker} не найден")
    return quotes


@router.get("/market/leaders", response_model = LeadersOut)
def market_leaders(
    session: DbSession,
    limit: Annotated[int, Query(ge=1, le=25)] = 5,
):
    """Топ роста и топ падения по доходности за период."""
    return services.market_leaders(session = session, limit = limit)
