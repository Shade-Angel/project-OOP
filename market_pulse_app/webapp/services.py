import math
from datetime import date
import pandas as pd
from sqlalchemy.orm import Session
from analytics.metrics.portfolio import calculate_metrics
from webapp import repositories
from webapp.models import Asset, Quote

METRIC_FIELDS = (
    "total",
    "monthly",
    "volatility",
    "sharpe",
    "sortino",
    "max_down",
    "var_95",
    "rsi",
)


def _quotes_frame(quotes: list[Quote], ticker: str) -> pd.DataFrame:
    """Котировки в формате, нужны для analytucs"""
    return pd.DataFrame(
        {
            "ticker": ticker,
            "close": [q.close for q in quotes],
            "volume": [q.volume for q in quotes] ,
        },
        index = pd.DatetimeIndex([q.date for q in quotes], name = "date"),
    )


def _row_dict(row: pd.Series) -> dict:
    result = {
        "ticker": row["ticker"],
        "name": row["name"],
        "sector": row["sector"],
        "last_price": float(row["last_price"])
    }
    for field in METRIC_FIELDS:
        value = float(row[field])
        if math.isnan(value):
            result[field] = 0.0
        else:
            result[field] = value
    return result


def _meta(assets: list[Asset]) -> list[dict]:
    """Справочник активов в формате, нужны для calculate_metrics"""
    return [
        {
            "ticker": asset.ticker,
            "name": asset.name,
            "sector": asset.sector
        }
        for asset in assets
    ]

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


def market_leaders(session: Session, limit: int = 5) -> dict[str, list[dict]]:
    assets = repositories.list_assets(session)
    frames = []
    for asset in assets:
        quotes = repositories.list_quotes(session, asset.id)
        if len(quotes) >= 2:
            frames.append(_quotes_frame(quotes, asset.ticker))
    if not frames:
        return {
            "up": [],
            "down": [],
        }
    metrics = calculate_metrics(pd.concat(frames), _meta(assets))
    return {
        "up": [
                _row_dict(r)
               for _, r in metrics.nlargest(limit, "total").iterrows()
            ],
        "down": [
                _row_dict(r)
                for _, r in metrics.nsmallest(limit, "total").iterrows()
        ],
    }