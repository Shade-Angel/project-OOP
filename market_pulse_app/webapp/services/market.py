import math

import pandas as pd
from sqlalchemy.orm import Session

from analytics.metrics.portfolio import calculate_metrics
from webapp import repositories
from webapp.services._common import _meta, _quotes_frame, _row_dict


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
        "up": [_row_dict(r) for _, r in metrics.nlargest(limit, "total").iterrows()],
        "down": [_row_dict(r) for _, r in metrics.nsmallest(limit, "total").iterrows()],
    }


def compare_assets(session: Session, ticker_a: str, ticker_b: str) -> dict | None:
    asset_a = repositories.get_ticker_asset(session, ticker_a)
    asset_b = repositories.get_ticker_asset(session, ticker_b)
    if asset_a is None or asset_b is None:
        return None
    quotes_a = repositories.list_quotes(session, asset_a.id)
    quotes_b = repositories.list_quotes(session, asset_b.id)
    wide = pd.DataFrame(
        {
            asset_a.ticker: {q.date: q.close for q in quotes_a},
            asset_b.ticker: {q.date: q.close for q in quotes_b},
        }
    ).sort_index()
    common = wide.dropna()
    dates: list[str] = []
    normalized: dict[str, list[float]] = {asset_a.ticker: [], asset_b.ticker: []}
    correlation = None
    if len(common) >= 2:
        base = common / common.iloc[0] * 100
        dates = [d.isoformat() for d in base.index]
        normalized = {t: [round(float(v), 2) for v in base[t]] for t in base.columns}
        returns = common.pct_change().dropna()
        if len(returns) >= 3:
            value = float(returns[asset_a.ticker].corr(returns[asset_b.ticker]))
            correlation = None if math.isnan(value) else round(value, 4)
    metrics = []
    for asset, quotes in ((asset_a, quotes_a), (asset_b, quotes_b)):
        if len(quotes) >= 2:
            row = calculate_metrics(_quotes_frame(quotes, asset.ticker), _meta([asset]))
            metrics.append(_row_dict(row.iloc[0]))
    return {
        "tickers": [asset_a.ticker, asset_b.ticker],
        "dates": dates,
        "normalized": normalized,
        "correlation": correlation,
        "metrics": metrics,
    }
