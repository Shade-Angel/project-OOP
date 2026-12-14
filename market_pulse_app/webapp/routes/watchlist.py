from fastapi import APIRouter, HTTPException

from webapp import services
from webapp.routes.deps import DbSession
from webapp.schemas import AssetSummaryOut, WatchlistAdd

router = APIRouter(prefix="/api")


@router.get("/watchlist", response_model=list[AssetSummaryOut])
def watchlist(session: DbSession):
    """Список наблюдения пользователя."""
    return services.watchlist(session=session)


@router.post("/watchlist", response_model=AssetSummaryOut, status_code=201)
def watchlist_add(payload: WatchlistAdd, session: DbSession):
    """Добавление актива в список наблюдения."""
    summary = services.watchlist_add(session=session, ticker=payload.ticker)
    if summary is None:
        raise HTTPException(status_code=404, detail=f"Актив {payload.ticker} не найден")
    return summary


@router.delete("/watchlist/{ticker}", status_code=204)
def watchlist_remove(ticker: str, session: DbSession):
    """Удаление актива из списка наблюдения."""
    if not services.watchlist_remove(session=session, ticker=ticker):
        raise HTTPException(status_code=404, detail=f"Актив {ticker} не найден в списке наблюдения")
    return None
