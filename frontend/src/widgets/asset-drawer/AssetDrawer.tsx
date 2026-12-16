import { useAssetSummary, useQuotes } from "@/entities/asset/hooks";
import { MetricsGrid } from "@/entities/asset/ui/MetricsGrid";
import { WatchlistButton } from "@/features/watchlist/ui/WatchlistButton";
import { errorMessage } from "@/shared/api/client";
import type { AssetMetrics } from "@/shared/api/types";
import { formatDate, formatRub } from "@/shared/lib/format";
import { sampleSeries } from "@/shared/lib/sample";
import { ErrorBox, Loading } from "@/shared/ui/State";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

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
                    <Link className="btn" to={`/asset/${ticker}`}>
                        Полная страница ={">"}
                    </Link>
                </header>
                {summary.isPending && <Loading label="Данные считаются" />}
                {summary.isError && (
                    <ErrorBox message={errorMessage(summary.error)} onRetry={() => summary.refetch()} />
                )}
                {m && (
                    <>
                        <MetricsGrid m={m} quotesCount={summary.data?.quotes_count} />
                        <div className="sub">
                            Цена закрытия, {series.length} точек из {quotes.data?.length ?? 0}
                        </div>
                        <div className="chartbox">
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
