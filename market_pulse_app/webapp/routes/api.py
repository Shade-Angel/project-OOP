from datetime import date
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query, 
)
from sqlalchemy.orm import Session
from webapp import repositories, services
from webapp.database import get_db
from webapp.shemas import (
    AssetOut,
    AsseetSummaryOut,
    LeadersOut,
    QuoteOut
)

router = APIRouter(prefix="/api")

@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/assets", response_model = list[AssetOut])
def list_assets(session: Session = Depends(get_db)):
    """Список всех активов, отсортированный по тикеру"""
    return repositories.list_assets(session = session)


@router.get("/assets/{ticker}", response_model = AsseetSummaryOut)
def asset_summary(ticker: str, session: Session = Depends(get_db)):
    """Карточка актива с метриками"""
    summary = services.asset_summary(session = session, ticker = ticker)
    if summary is None:
        raise HTTPException(status_code = 404, detail = f"Актив {ticker} не найден!")
    return summary



@router.get("/assets/{ticker}/quotes", response_model = list[QuoteOut])
def asset_quotes(
    ticker: str,
    start: date | None = Query(default = None),
    end: date | None = Query(default = None),
    session: Session = Depends(get_db),
): 
    """Котировки актива"""
    quotes = services.asset_quotes(session = session, ticker = ticker, start = start, end = end)
    if quotes is None:
        raise HTTPException(status_code = 404, detail = f"Актив {ticker} не найден")
    return quotes


@router.get("/market/leaders", response_model = LeadersOut)
def market_leaders(
    limit: int = Query(default = 5, ge = 1, le = 25),
    session: Session = Depends(get_db)
):
    """Топ роста и топ падения по доходности за период."""
    return services.market_leaders(session = session, limit = limit)