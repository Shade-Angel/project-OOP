import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useAssets, useCompare } from "@/entities/asset/hooks";
import { WatchlistButton } from "@/features/watchlist/ui/WatchlistButton";
import { errorMessage } from "@/shared/api/client";
import type { AssetMetrics } from "@/shared/api/types";
import { formatDate, formatPercent, formatRub, toneOf } from "@/shared/lib/format";
import { Empty, ErrorBox, Loading } from "@/shared/ui/State";

const ROWS: { key: keyof AssetMetrics; label: string; pct?: boolean; rub?: boolean }[] = [
    { key: "last_price", label: "Цена", rub: true },
    { key: "total", label: "За период", pct: true },
    { key: "monthly", label: "За месяц", pct: true },
    { key: "volatility", label: "Волатильность", pct: true },
    { key: "sharpe", label: "Sharpe" },
    { key: "sortino", label: "Sortino" },
    { key: "max_down", label: "Макс. просадка", pct: true },
    { key: "var_95", label: "VaR 95%", pct: true },
    { key: "rsi", label: "RSI 14" },
];

const fmt = (m: AssetMetrics, row: (typeof ROWS)[number]): string =>
    row.rub
        ? formatRub(m[row.key] as number)
        : row.pct
          ? formatPercent(m[row.key] as number)
          : (m[row.key] as number).toFixed(2);

export function ComparePage() {
    const [params, setParams] = useSearchParams();
    const a = (params.get("a") ?? "OZON").toUpperCase();
    const b = (params.get("b") ?? "SBER").toUpperCase();
    const assets = useAssets();
    const same = a === b;
    const compare = useCompare(same ? null : a, same ? null : b);
    const d = compare.data;

    const chartData = useMemo(() => {
        if (!d) {
            return [];
        }
        return d.dates.map((date, i) => ({
            date,
            [d.tickers[0]]: d.normalized[d.tickers[0]]?.[i] ?? null,
            [d.tickers[1]]: d.normalized[d.tickers[1]]?.[i] ?? null,
        }));
    }, [d]);

    const setPair = (nextA: string, nextB: string) => setParams({ a: nextA, b: nextB });

    return (
        <section>
            <div className="hero">
                <h1>Сравнение бумаг</h1>
                <p>Нормированные ряды (старт = 100) на общих сессиях, корреляция доходностей и таблица метрик.</p>
                <div className="pulse-line" />
            </div>

            <div className="controls">
                <select
                    className="select"
                    value={a}
                    onChange={(e) => setPair(e.target.value, b)}
                    aria-label="Первая бумага"
                >
                    {(assets.data ?? []).map((x) => (
                        <option key={x.ticker} value={x.ticker}>
                            {x.ticker}
                        </option>
                    ))}
                </select>
                <button className="btn" onClick={() => setPair(b, a)} aria-label="Поменять бумаги местами">
                    Поменять
                </button>
                <select
                    className="select"
                    value={b}
                    onChange={(e) => setPair(a, e.target.value)}
                    aria-label="Вторая бумага"
                >
                    {(assets.data ?? []).map((x) => (
                        <option key={x.ticker} value={x.ticker}>
                            {x.ticker}
                        </option>
                    ))}
                </select>
                {d && (
                    <span className="chip">
                        корреляция {d.correlation?.toFixed(2) ?? "—"} · {d.dates.length} общих сессий
                    </span>
                )}
            </div>

            {same && <Empty title="Выберите разные бумаги" hint="Сравнение актива с самим собой не имеет смысла." />}
            {!same && compare.isPending && <Loading label="Ряды нормируются" />}
            {!same && compare.isError && (
                <ErrorBox message={errorMessage(compare.error)} onRetry={() => compare.refetch()} />
            )}
            {d && (
                <>
                    <div className="chartbox tall">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                                <CartesianGrid stroke="#22304a" strokeDasharray="3 3" />
                                <XAxis
                                    dataKey="date"
                                    tick={{ fill: "#93a4c3", fontSize: 11 }}
                                    tickFormatter={(s: string) => s.slice(0, 7)}
                                    minTickGap={40}
                                />
                                <YAxis domain={["auto", "auto"]} tick={{ fill: "#93a4c3", fontSize: 11 }} width={52} />
                                <Tooltip
                                    contentStyle={{
                                        background: "#182338",
                                        border: "1px solid #22304a",
                                        borderRadius: 10,
                                        color: "#e8edf7",
                                    }}
                                    labelFormatter={(v) => formatDate(String(v))}
                                />
                                <Legend wrapperStyle={{ color: "#93a4c3" }} />
                                <Line
                                    type="monotone"
                                    dataKey={d.tickers[0]}
                                    stroke="#ffb454"
                                    strokeWidth={2}
                                    dot={false}
                                />
                                <Line
                                    type="monotone"
                                    dataKey={d.tickers[1]}
                                    stroke="#4dd0e1"
                                    strokeWidth={2}
                                    dot={false}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="tablewrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Метрика</th>
                                    <th>{d.tickers[0]}</th>
                                    <th>{d.tickers[1]}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {ROWS.map((row) => (
                                    <tr key={row.key}>
                                        <td>{row.label}</td>
                                        <td className={`num ${row.pct ? toneOf(d.metrics[0][row.key] as number) : ""}`}>
                                            {fmt(d.metrics[0], row)}
                                        </td>
                                        <td className={`num ${row.pct ? toneOf(d.metrics[1][row.key] as number) : ""}`}>
                                            {fmt(d.metrics[1], row)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="compare-actions">
                        {d.metrics.map((m) => (
                            <div className="card" key={m.ticker}>
                                <div className="row">
                                    <h3>{m.ticker}</h3>
                                    <WatchlistButton row={m} />
                                </div>
                                <div className="sub">
                                    {m.name} · {m.sector}
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </section>
    );
}
