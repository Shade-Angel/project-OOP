import { useAssetSummary, useQuotes } from "@/entities/asset/hooks";
import { WatchlistButton } from "@/features/watchlist/ui/WatchlistButton";
import { errorMessage } from "@/shared/api/client";
import type { AssetMetrics } from "@/shared/api/types";
import { formatDate, formatPercent, formatRub, toneOf } from "@/shared/lib/format";
import { sampleSeries } from "@/shared/lib/sample";
import { ErrorBox, Loading } from "@/shared/ui/State";
import { useEffect } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type MetricKey = "total" | "monthly" | "volatility" | "sharpe" | "sortino" | "max_down" | "var_95" | "rsi";

const METRICS: { key: MetricKey; label: string; pct?: boolean }[] = [
    { key: "total", label: "За период", pct: true },
    { key: "monthly", label: "За месяц", pct: true },
    { key: "volatility", label: "Волатильность", pct: true },
    { key: "sharpe", label: "Sharpe", pct: true },
    { key: "sortino", label: "Sortino", pct: true },
    { key: "max_down", label: "максимальная просадка", pct: true },
    { key: "var_95", label: "VaR 95", pct: true },
    { key: "rsi", label: "RSI", pct: true },
];

export function AssetDrawer({ ticker, onClose }: { ticker: string; onClose: () => void }) {
    const summary = useAssetSummary(ticker);
    const quotes = useQuotes(ticker);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                onClose();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    const m: AssetMetrics | null = summary.data?.metrics ?? null;
    const series = sampleSeries(quotes.data ?? []);

    return (
        <>
            <div className="drawer-backdrop" onClick={onClose} />
            <aside className="drawer" role="dialog" aria-modal="true" aria-label={`${ticker}`}>
                <header>
                    <div>
                        <h2>{ticker}</h2>
                        <div className="sub">
                            {summary.data?.name ?? "..."} - {summary.data?.sector ?? ""}
                        </div>
                    </div>
                    {m && <WatchlistButton row={m} />}
                    <button className="btn-ghost" style={{ marginLeft: "auto" }} onClick={onClose} aria-label="Закрыть">
                        X
                    </button>
                </header>
                {summary.isPending && <Loading label="Данные считаются" />}
                {summary.isError && (
                    <ErrorBox message={errorMessage(summary.error)} onRetry={() => summary.refetch()} />
                )}
                {m && (
                    <>
                        <div className="metrics">
                            <div className="metric">
                                <div className="k">Цена</div>
                                <div className="v num">{formatRub(m.last_price)}</div>
                            </div>
                            <div className="metric">
                                <div className="k">Сессий</div>
                                <div className="v num">{summary.data?.quotes_count}</div>
                            </div>
                            {METRICS.map(({ key, label, pct }) => (
                                <div className="metric" key={key}>
                                    <div className="k">{label}</div>
                                    <div className={`v num ${pct ? toneOf(m[key]) : ""}`}>
                                        {pct ? formatPercent(m[key]) : m[key].toFixed(2)}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="sub">
                            Цена закрытия, {series.length} точук из {quotes.data?.length ?? 0}
                        </div>
                        <div className="charbox">
                            {quotes.isPending ? (
                                <Loading />
                            ) : (
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={series} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                                        <CartesianGrid stroke="#22304a" strokeDasharray="3 3" />
                                        <XAxis
                                            dataKey="date"
                                            tick={{ fill: "#93a4c3", fontSize: 11 }}
                                            tickFormatter={(d: string) => d.slice(0, 7)}
                                            minTickGap={40}
                                        />
                                        <YAxis
                                            domain={["auto", "auto"]}
                                            tick={{ fill: "#93a4c3", fontSize: 11 }}
                                            width={52}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                background: "#182338",
                                                border: "1px solid #22304a",
                                                borderRadius: 10,
                                                color: "#e8edf7",
                                            }}
                                            labelFormatter={(d) => formatDate(String(d))}
                                            formatter={(v) => [formatRub(Number(v)), "close"]}
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="close"
                                            stroke="#ffb454"
                                            strokeWidth={2}
                                            dot={false}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </>
                )}
            </aside>
        </>
    );
}
