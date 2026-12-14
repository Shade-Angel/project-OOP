from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse, Response

from webapp import services
from webapp.routes.deps import DbSession

router = APIRouter(prefix="/api")


@router.get("/reports/market/{name}.png")
def market_chart(name: str):
    """Готовый общий график из reports/ (leaders, volatility, correlation, ...)."""
    path = services.market_chart_path(name)
    if path is None:
        raise HTTPException(status_code=404, detail=f"График {name} не найден")
    return FileResponse(path, media_type="image/png")


@router.get("/reports/{kind}/{ticker}.png")
def report_chart(kind: str, ticker: str, session: DbSession):
    """PNG по активу: price, rsi, drawdown, distribution."""
    if kind not in services.CHART_FUNCS:
        raise HTTPException(status_code=404, detail=f"Тип графика {kind} неизвестен")
    data = services.render_chart(session, ticker, kind)
    if data is None:
        raise HTTPException(status_code=404, detail=f"Актив {ticker} не найден или история коротка")
    return Response(content=data, media_type="image/png")
