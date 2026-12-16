from datetime import date
from typing import Annotated

from fastapi import (
    APIRouter,
    HTTPException,
    Query,
)

from webapp import repositories, services
from webapp.routes.deps import DbSession
from webapp.schemas import AssetOut, AssetSummaryOut, QuoteOut

router = APIRouter(prefix="/api")


@router.get("/assets", response_model=list[AssetOut])
def list_assets(session: DbSession):
    """Список всех активов, отсортированный по тикеру"""
    return repositories.list_assets(session=session)


@router.get("/assets/{ticker}", response_model=AssetSummaryOut)
def asset_summary(ticker: str, session: DbSession):
    """Карточка актива с метриками"""
    summary = services.asset_summary(session=session, ticker=ticker)
    if summary is None:
        raise HTTPException(status_code=404, detail=f"Актив {ticker} не найден!")
    return summary


@router.get("/assets/{ticker}/quotes", response_model=list[QuoteOut])
def asset_quotes(
    ticker: str,
    session: DbSession,
    start: Annotated[date | None, Query()] = None,
    end: Annotated[date | None, Query()] = None,
):
    """Котировки актива"""
    quotes = services.asset_quotes(session=session, ticker=ticker, start=start, end=end)
    if quotes is None:
        raise HTTPException(status_code=404, detail=f"Актив {ticker} не найден")
    return quotes
