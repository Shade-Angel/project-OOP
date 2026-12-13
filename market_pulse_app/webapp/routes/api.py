from datetime import date
from typing import Annotated

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
)
from sqlalchemy.orm import Session
from fastapi.responses import FileResponse, Response

from webapp import repositories, services
from webapp.database import get_db
from webapp.shemas import AsseetSummaryOut, AssetOut, LeadersOut, QuoteOut, WatchlistAdd, CompareOut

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


@router.get("/watchlist", response_model = list[AsseetSummaryOut])
def watchlist(session: DbSession):
    """Список наблюдения пользователя."""
    return services.watchlist(session = session)



@router.post("/watchlist", response_model = AsseetSummaryOut, status_code = 201)
def watchlist_add(payload: WatchlistAdd, session: DbSession):
    """Добавление актива в список наблюдения."""
    summary = services.watchlist_add(session = session, ticker = payload.ticker)
    if summary is None:
        raise HTTPException(status_code = 404, detail = f"Актив {payload.ticker} не найден")
    return summary



@router.delete("/watchlist/{ticker}", status_code = 204)
def watchlist_remove(ticker: str, session: DbSession):
    """Удаление актива из списка наблюдения."""
    if not services.watchlist_remove(session = session, ticker = ticker):
        raise HTTPException(status_code = 404, detail = f"Актив {ticker} не найден в списке наблюдения")
    return None


@router.get("/reports/market/{name}.png")
def market_chart(name: str):
    """Готовый общий график из reports/ (leaders, volatility, correlation, ...)."""
    path = services.market_chart_path(name)
    if path is None:
        raise HTTPException(status_code=404, detail=f"График {name} не найден")
    return FileResponse(path, media_type="image/png")


@router.get("/reports/{kind}/{ticker}.png")
def report_chart(kind: str, ticker: str, session: Session = Depends(get_db)):
    """PNG по активу: price, rsi, drawdown, distribution."""
    if kind not in services.CHART_FUNCS:
        raise HTTPException(status_code=404, detail=f"Тип графика {kind} неизвестен")
    data = services.render_chart(session, ticker, kind)
    if data is None:
        raise HTTPException(status_code=404, detail=f"Актив {ticker} не найден или история коротка")
    return Response(content=data, media_type="image/png")


@router.get("/compare", response_model=CompareOut)
def compare(
    a: str = Query(...),
    b: str = Query(...),
    session: Session = Depends(get_db),
):
    """Сравнение двух активов: нормированные ряды, корреляция, метрики."""
    if a.upper() == b.upper():
        raise HTTPException(status_code=422, detail="Тикеры должны различаться")
    result = services.compare_assets(session, a, b)
    if result is None:
        raise HTTPException(status_code=404, detail="Один из тикеров не найден")
    return result