"""Слой сервисов: бизнес-логика поверх репозиториев и analytics."""

from webapp.services.assets import asset_quotes, asset_summary
from webapp.services.charts import (
    CHART_FUNCS,
    MARKET_CHARTS,
    REPORTS_DIR,
    market_chart_path,
    render_chart,
)
from webapp.services.market import compare_assets, market_leaders
from webapp.services.watchlist import watchlist, watchlist_add, watchlist_remove

__all__ = [
    "CHART_FUNCS",
    "MARKET_CHARTS",
    "REPORTS_DIR",
    "asset_quotes",
    "asset_summary",
    "compare_assets",
    "market_chart_path",
    "market_leaders",
    "render_chart",
    "watchlist",
    "watchlist_add",
    "watchlist_remove",
]
