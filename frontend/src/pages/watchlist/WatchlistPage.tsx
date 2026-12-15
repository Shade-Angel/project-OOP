import { useToggleWatchlist, useWatchlist } from "@/features/watchlist/hooks";
import { errorMessage } from "@/shared/api/client";
import type { AssetMetrics } from "@/shared/api/types";
import { formatPercent, formatRub, toneOf } from "@/shared/lib/format";
import { Empty, ErrorBox, Loading } from "@/shared/ui/State";
import { Link } from "react-router-dom";

const fallbackMetrics = (ticker: string, name: string, sector: string): AssetMetrics => ({
    ticker,
    name,
    sector,
    last_price: 0,
    total: 0,
    monthly: 0,
    volatility: 0,
    sharpe: 0,
    sortino: 0,
    max_down: 0,
    var_95: 0,
    rsi: 0,
});

export function WatchlistPage() {
    const { data, isPending, isError, error, refetch } = useWatchlist();
    const { toggle } = useToggleWatchlist();

    return (
        <section>
            <div className="hero">
                <h1>Список наблюдения</h1>
                <p>Данные обновляются, удаление можно отменить</p>
                <div className="pulse-line" />
            </div>
            {isPending && <Loading />}
            {isError && <ErrorBox message={errorMessage(error)} onRetry={() => refetch()} />}
            {!isPending && !isError && (data ?? []).length === 0 && (
                <Empty title="Тут пока пусто" hint="Добавить бумагу можно нажав звездочку на главном.">
                    <Link className="btn ptn-primary" to="/">
                        Перейти к рынку
                    </Link>
                </Empty>
            )}
            <div className="cards" style={{ marginTop: 18 }}>
                {(data ?? []).map((item) => {
                    const m = item.metrics ?? fallbackMetrics(item.ticker, item.name, item.sector);
                    return (
                        <article className="card" key={item.ticker}>
                            <h3>{item.ticker}</h3>
                            <div className="sub">
                                {item.name} - <span className="badge sector">{item.sector}</span>
                            </div>
                            <div className="row">
                                <span className="num">{formatRub(m.last_price)}</span>
                                <span className={`badge ${toneOf(m.total)}`}>{formatPercent(m.total)}</span>
                            </div>
                            <div className="row">
                                <span className="sub">Волатильность - {formatPercent(m.volatility, 0)}</span>
                                <span className="sub">Sharpe - {m.sharpe.toFixed(2)}</span>
                                <button
                                    className="btn btn-danger"
                                    aria-label={`Убрать ${item.ticker} из наблюдения?`}
                                    onClick={() => toggle({ ticker: item.ticker, add: false, row: m })}
                                >
                                    Убрать
                                </button>
                            </div>
                        </article>
                    );
                })}
            </div>
        </section>
    );
}
