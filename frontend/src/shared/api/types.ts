export interface Asset {
    ticker: string;
    name: string;
    sector: string;
    asset_type: string;
    currency: string;
}

export interface AssetMetrics {
    ticker: string;
    name: string;
    sector: string;
    last_price: number;
    total: number;
    monthly: number;
    volatility: number;
    sharpe: number;
    sortino: number;
    max_down: number;
    var_95: number;
    rsi: number;
}

export interface AssetSummary {
    ticker: string;
    name: string;
    sector: string;
    quotes_count: number;
    metrics: AssetMetrics | null;
}

export interface Quote {
    date: string;
    close: number;
    volume: number;
}

export interface Leaders {
    up: AssetMetrics[];
    down: AssetMetrics[];
}

export interface CompareResult {
    tickers: string[];
    dates: string[];
    normalized: Record<string, number[]>;
    correlation: number | null;
    metrics: AssetMetrics[];
}
