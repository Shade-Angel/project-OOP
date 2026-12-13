from pydantic import BaseModel, ConfigDict


class AssetOut(BaseModel):
    """Актив из справочника, читается прямо из ORM-объекта"""
    model_config = ConfigDict(from_attributes = True)

    ticker: str
    name: str
    sector: str
    asset_type: str
    currency: str


class MetricsOut(BaseModel):
    """Метрики бумаги из analytics"""

    ticker: str
    name: str
    sector: str
    last_price: float
    total: float
    monthly: float
    volatility: float
    sharpe: float
    sortino: float
    max_down: float
    var_95: float
    rsi: float



class AsseetSummaryOut(BaseModel):
    """Карточка актива, справочник + метрики"""

    ticker: str
    name: str
    sector: str
    quotes_count: int
    metrics: MetricsOut | None



class QuoteOut(BaseModel):
    """Одна дневная котировка"""

    date: str
    close: float
    volume: int



class LeadersOut(BaseModel):
    """Топ роста и падения"""

    up: list[MetricsOut]
    down: list[MetricsOut]


class WatchlistAdd(BaseModel):
    ticker: str


class CompareOut(BaseModel):
    ticker: list[str]
    dates: list[str]
    normalized: dict[str, list[float]]
    correlation: float | None
    metrics: list[MetricsOut]
    