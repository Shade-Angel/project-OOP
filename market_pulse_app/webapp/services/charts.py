import tempfile
from pathlib import Path

from sqlalchemy.orm import Session

from analytics.visualizers.price_charts import (
    plot_distribution,
    plot_drawdown,
    plot_price,
    plot_rsi,
)
from webapp import repositories
from webapp.services._common import _quotes_frame

CHART_FUNCS = {
    "price": plot_price,
    "rsi": plot_rsi,
    "drawdown": plot_drawdown,
    "distribution": plot_distribution,
}
REPORTS_DIR = Path(__file__).resolve().parent.parent.parent / "reports"
MARKET_CHARTS = ("leaders", "volatility", "correlation", "risk_return", "sectors")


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
