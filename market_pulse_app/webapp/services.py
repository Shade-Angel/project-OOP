import math
from datetime import date

import pandas as pd
from sqlalchemy.orm import Session

from analytics.metrics.portfolio import calculate_metrics
from webapp import repositories
from webapp.models import Asset, Quote

import tempfile
from pathlib import Path

from analytics.visualizers.price_charts import plot_price, plot_rsi, plot_drawdown, plot_distribution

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



def watchlist(session: Session, user_id: int = 1) -> list[dict]:
    result: list[dict] = []

    for item in repositories.list_watchlist_item(session, user_id):
        summary = asset_summary(session, item.asset.ticker)
        if summary is not None:
            result.append(summary)

    return result



def watchlist_add(session: Session, ticker: str, user_id: int = 1) -> dict | None:
    """Добавление, повтор не создаёт дубль. None, если тикер неизвестен."""
    asset = repositories.get_ticker_asset(session, ticker)
    if asset is None:
        return None
    if repositories.get_watchlist_item(session, ticker, user_id) is None:
        repositories.add_watchlist_item(session, asset.id, user_id)
        session.commit()
    return asset_summary(session, ticker)


def watchlist_remove(session: Session, ticker: str, user_id: int = 1) -> bool:
    item = repositories.get_watchlist_item(session, ticker, user_id)
    if item is None:
        return False
    repositories.delete_watchlist_item(session, item)
    session.commit()
    return True


CHART_FUNCS = {
    "price": plot_price,
    "rsi": plot_rsi,
    "drawdown": plot_drawdown,
    "distribution": plot_distribution,
}
REPORTS_DIR = Path(__file__).resolve().parent.parent / "reports"
MARKET_CHARTS = (
    "leaders",
    "volatility",
    "correlation",
    "risk_return",
    "sectors"
)


def compare_assets(session: Session, ticker_a: str, ticker_b: str) -> dict | None:
    asset_a = repositories.get_ticker_asset(session, ticker_a)
    asset_b = repositories.get_ticker_asset(session, ticker_b)
    if asset_a is None or asset_b is None:
        return None
    quotes_a = repositories.list_quotes(session, asset_a.id)
    quotes_b = repositories.list_quotes(session, asset_b.id)
    wide = pd.DataFrame({
        asset_a.ticker: {q.date: q.close for q in quotes_a},
        asset_b.ticker: {q.date: q.close for q in quotes_b},
    }).sort_index()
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



def render_chart(session: Session, ticker: str, kind: str) -> bytes | None:
    asset = repositories.get_ticker_asset(session, ticker)
    if asset is None:
        return None
    quotes = repositories.list_quotes(session, asset.id)
    if len(quotes) < 2:
        return None
    frame = _quotes_frame(quotes, asset.ticker)
    with tempfile.TemporaryDirectory() as tmp:
        directory = Path(tmp)
        CHART_FUNCS[kind](frame, asset.ticker, directory)
        return (directory / f"{kind}_{asset.ticker}.png").read_bytes()


def market_chart_path(name: str) -> Path | None:
    if name not in MARKET_CHARTS:
        return None
    path = REPORTS_DIR / f"{name}.png"
    return path if path.exists() else None