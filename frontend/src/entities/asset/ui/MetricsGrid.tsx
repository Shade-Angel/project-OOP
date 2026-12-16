import type { AssetMetrics } from "@/shared/api/types";
import { formatPercent, formatRub, toneOf } from "@/shared/lib/format";

type MetricKey = "total" | "monthly" | "volatility" | "sharpe" | "sortino" | "max_down" | "var_95" | "rsi";

const METRICS: { key: MetricKey; label: string; pct?: boolean }[] = [
    { key: "total", label: "За период", pct: true },
    { key: "monthly", label: "За месяц", pct: true },
    { key: "volatility", label: "Волатильность", pct: true },
    { key: "sharpe", label: "Sharpe" },
    { key: "sortino", label: "Sortino" },
    { key: "max_down", label: "Максимальная просадка", pct: true },
    { key: "var_95", label: "VaR 95", pct: true },
    { key: "rsi", label: "RSI" },
];

export function MetricsGrid({ m, quotesCount }: { m: AssetMetrics; quotesCount?: number }) {
    return (
        <div className="metrics">
            <div className="metric">
                <div className="k">Цена</div>
                <div className="v num">{formatRub(m.last_price)}</div>
            </div>
            {quotesCount !== undefined && (
                <div className="metric">
                    <div className="k">Сессий</div>
                    <div className="v num">{quotesCount}</div>
                </div>
            )}
            {METRICS.map(({ key, label, pct }) => (
                <div className="metric" key={key}>
                    <div className="k">{label}</div>
                    <div className={`v num ${pct ? toneOf(m[key]) : ""}`}>
                        {pct ? formatPercent(m[key]) : m[key].toFixed(2)}
                    </div>
                </div>
            ))}
        </div>
    );
}
