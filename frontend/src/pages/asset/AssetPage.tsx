import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useAssetSummary, useQuotes } from "@/entities/asset/hooks";
import { MetricsGrid } from "@/entities/asset/ui/MetricsGrid";
import { WatchlistButton } from "@/features/watchlist/ui/WatchlistButton";
import { errorMessage } from "@/shared/api/client";
import { formatDate, formatRub } from "@/shared/lib/format";
import { sampleSeries } from "@/shared/lib/sample";
import { Empty, ErrorBox, Loading } from "@/shared/ui/State";

const KINDS = [
    { kind: "price", label: "Цена + SMA + Bollinger" },
    { kind: "rsi", label: "RSI 14" },
    { kind: "drawdown", label: "Просадка" },
    { kind: "distribution", label: "Распределение доходностей" },
];

const TIP = {
    background: "#182338",
    border: "1px solid #22304a",
    borderRadius: 10,
    color: "#e8edf7",
};

export function AssetPage() {
    const { ticker = "" } = useParams();
    const [start, setStart] = useState("");
    const [end, setEnd] = useState("");
    const summary = useAssetSummary(ticker || null);
    const quotes = useQuotes(ticker || null, start || undefined, end || undefined);
    const m = summary.data?.metrics ?? null;
    const series = sampleSeries(quotes.data ?? []);

    return (
        <section>
            <div className="hero">
                <div className="asset-head">
                    <div>
                        <h1>{ticker}</h1>
                        <p>
                            {summary.data?.name ?? "…"} · {summary.data?.sector ?? ""}
                        </p>
                    </div>
                    {m && <WatchlistButton row={m} />}
                    <Link className="btn" to="/">
                        ← К рынку
                    </Link>
                </div>
                <div className="pulse-line" />
            </div>

            {summary.isPending && <Loading label="Данные считаются" />}
            {summary.isError && <ErrorBox message={errorMessage(summary.error)} onRetry={() => summary.refetch()} />}
            {m && <MetricsGrid m={m} quotesCount={summary.data?.quotes_count} />}

            <div className="window">
                <label className="sub" htmlFor="start">
                    С
                </label>
                <input
                    id="start"
                    className="field"
                    type="date"
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                />
                <label className="sub" htmlFor="end">
                    По
                </label>
                <input id="end" className="field" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
                <button
                    className="btn"
                    onClick={() => {
                        setStart("");
                        setEnd("");
                    }}
                >
                    Сбросить окно
                </button>
                <span className="chip">{quotes.data?.length ?? 0} сессий в окне</span>
            </div>

            {quotes.isPending && <Loading label="Котировки грузятся" />}
            {quotes.isError && <ErrorBox message={errorMessage(quotes.error)} onRetry={() => quotes.refetch()} />}
            {!quotes.isPending && !quotes.isError && series.length === 0 && (
                <Empty title="В окне нет сессий" hint="Расширьте диапазон дат." />
            )}
            {series.length > 0 && (
                <>
                    <div className="chartbox tall">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={series} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                                <CartesianGrid stroke="#22304a" strokeDasharray="3 3" />
                                <XAxis
                                    dataKey="date"
                                    tick={{ fill: "#93a4c3", fontSize: 11 }}
                                    tickFormatter={(d: string) => d.slice(0, 7)}
                                    minTickGap={40}
                                />
                                <YAxis domain={["auto", "auto"]} tick={{ fill: "#93a4c3", fontSize: 11 }} width={52} />
                                <Tooltip
                                    contentStyle={TIP}
                                    labelFormatter={(d) => formatDate(String(d))}
                                    formatter={(v) => [formatRub(Number(v)), "close"]}
                                />
                                <Line type="monotone" dataKey="close" stroke="#ffb454" strokeWidth={2} dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="chartbox">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={series} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                                <CartesianGrid stroke="#22304a" strokeDasharray="3 3" />
                                <XAxis
                                    dataKey="date"
                                    tick={{ fill: "#93a4c3", fontSize: 11 }}
                                    tickFormatter={(d: string) => d.slice(0, 7)}
                                    minTickGap={40}
                                />
                                <YAxis tick={{ fill: "#93a4c3", fontSize: 11 }} width={52} />
                                <Tooltip
                                    contentStyle={TIP}
                                    labelFormatter={(d) => formatDate(String(d))}
                                    formatter={(v) => [Number(v).toLocaleString("ru-RU"), "объём"]}
                                />
                                <Bar dataKey="volume" fill="#4dd0e1" radius={[3, 3, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </>
            )}

            <div className="pngs">
                {KINDS.map(({ kind, label }) => (
                    <a key={kind} href={`/api/reports/${kind}/${ticker}.png`} target="_blank" rel="noreferrer">
                        <img src={`/api/reports/${kind}/${ticker}.png`} alt={`${label}: ${ticker}`} loading="lazy" />
                        <span className="sub">{label}</span>
                    </a>
                ))}
            </div>
        </section>
    );
}
