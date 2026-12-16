import { Link } from "react-router-dom";
import { useLeaders } from "@/entities/asset/hooks";
import { WatchlistButton } from "@/features/watchlist/ui/WatchlistButton";
import { errorMessage } from "@/shared/api/client";
import type { AssetMetrics } from "@/shared/api/types";
import { formatPercent, toneOf } from "@/shared/lib/format";
import { ErrorBox, Loading } from "@/shared/ui/State";

const MARKET_PNGS = [
    { name: "leaders", label: "Топ роста и падения" },
    { name: "volatility", label: "Топ волатильности" },
    { name: "risk_return", label: "Риск и доходность" },
    { name: "sectors", label: "Сравнение секторов" },
];

function LeaderCard({ row, rank }: { row: AssetMetrics; rank: number }) {
    return (
        <article className="card">
            <div className="row">
                <h3>
                    <Link to={`/asset/${row.ticker}`}>
                        {rank}. {row.ticker}
                    </Link>
                </h3>
                <WatchlistButton row={row} />
            </div>
            <div className="sub">
                {row.name} · {row.sector}
            </div>
            <div className="row">
                <span className={`badge ${toneOf(row.total)}`}>{formatPercent(row.total)}</span>
                <span className="sub">
                    волат. {formatPercent(row.volatility, 0)} · Sharpe {row.sharpe.toFixed(2)}
                </span>
            </div>
        </article>
    );
}

export function LeadersPage() {
    const { data, isPending, isError, error, refetch } = useLeaders(5);

    return (
        <section>
            <div className="hero">
                <h1>Лидеры рынка</h1>
                <p>Топ-5 роста и падения за 2023–2026 по доходности периода.</p>
                <div className="pulse-line" />
            </div>
            {isPending && <Loading label="Считаем лидеров…" />}
            {isError && <ErrorBox message={errorMessage(error)} onRetry={() => refetch()} />}
            {data && (
                <div className="leaders">
                    <div>
                        <h2 className="col-title gain">Рост</h2>
                        <div className="cards-col">
                            {data.up.map((r, i) => (
                                <LeaderCard key={r.ticker} row={r} rank={i + 1} />
                            ))}
                        </div>
                    </div>
                    <div>
                        <h2 className="col-title loss">Падение</h2>
                        <div className="cards-col">
                            {data.down.map((r, i) => (
                                <LeaderCard key={r.ticker} row={r} rank={i + 1} />
                            ))}
                        </div>
                    </div>
                </div>
            )}
            <div className="pngs">
                {MARKET_PNGS.map(({ name, label }) => (
                    <a key={name} href={`/api/reports/market/${name}.png`} target="_blank" rel="noreferrer">
                        <img src={`/api/reports/market/${name}.png`} alt={label} loading="lazy" />
                        <span className="sub">{label}</span>
                    </a>
                ))}
            </div>
        </section>
    );
}
