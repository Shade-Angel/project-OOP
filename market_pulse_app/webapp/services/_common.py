import math

import pandas as pd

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
    """Котировки в формате, нужном для analytics."""
    return pd.DataFrame(
        {
            "ticker": ticker,
            "close": [q.close for q in quotes],
            "volume": [q.volume for q in quotes],
        },
        index=pd.DatetimeIndex([q.date for q in quotes], name="date"),
    )


def _row_dict(row: pd.Series) -> dict:
    result = {
        "ticker": row["ticker"],
        "name": row["name"],
        "sector": row["sector"],
        "last_price": float(row["last_price"]),
    }
    for field in METRIC_FIELDS:
        value = float(row[field])
        if math.isnan(value):
            result[field] = 0.0
        else:
            result[field] = value
    return result


def _meta(assets: list[Asset]) -> list[dict]:
    """Справочник активов в формате, нужном для calculate_metrics."""
    return [{"ticker": a.ticker, "name": a.name, "sector": a.sector} for a in assets]
