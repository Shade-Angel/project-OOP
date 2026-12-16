from datetime import date

from sqlalchemy.orm import Session

from analytics.metrics.portfolio import calculate_metrics
from webapp import repositories
from webapp.services._common import _meta, _quotes_frame, _row_dict


def asset_summary(session: Session, ticker: str) -> dict | None:
    asset = repositories.get_ticker_asset(session, ticker)
    if asset is None:
        return None
    quotes = repositories.list_quotes(session, asset.id)
    summary = {
        "ticker": asset.ticker,
        "name": asset.name,
        "sector": asset.sector,
        "quotes_count": len(quotes),
        "metrics": None,
    }
    if len(quotes) >= 2:
        frame = _quotes_frame(quotes, asset.ticker)
        metrics = calculate_metrics(frame, _meta([asset]))
        summary["metrics"] = _row_dict(metrics.iloc[0])
    return summary


def asset_quotes(
    session: Session,
    ticker: str,
    start: date | None = None,
    end: date | None = None,
) -> list[dict] | None:
    """Котировки актива для API. None, если тикер не найден"""
    asset = repositories.get_ticker_asset(session, ticker)
    if asset is None:
        return None
    quotes = repositories.list_quotes(session, asset.id, start, end)
    return [
        {
            "date": quote.date.isoformat(),
            "close": quote.close,
            "volume": quote.volume,
        }
        for quote in quotes
    ]
