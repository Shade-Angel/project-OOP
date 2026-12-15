import { useMemo, useState } from "react";
import { useLeaders } from "@/entities/asset/hooks";
import { WatchlistButton } from "@/features/watchlist/ui/WatchlistButton";
import { errorMessage } from "@/shared/api/client";
import { formatPercent, formatRub, toneOf } from "@/shared/lib/format";
import { filterRows, sortRows, uniqueSectors, type SortDir, type SortKey } from "@/shared/lib/sort";
import { Empty, ErrorBox, Loading } from "@/shared/ui/State";
import { AssetDrawer } from "@/widgets/asset-drawer/AssetDrawer";

const SORTS: { key: SortKey; label: string }[] = [
    { key: "total", label: "Доходность" },
    { key: "volatility", label: "Волатильность" },
    { key: "sharpe", label: "Sharpe" },
    { key: "last_price", label: "Цена" },
    { key: "ticker", label: "Тикер" },
];

export function HomePage() {
    const { data, isPending, isError, error, refetch } = useLeaders(25);
    const [query, setQuery] = useState("");
    const [sector, setSector] = useState("all");
    const [sortKey, setSortKey] = useState<SortKey>("total");
    const [dir, setDir] = useState<SortDir>("desc");
    const [selected, setSelected] = useState<string | null>(null);

    const rows = useMemo(() => data?.up ?? [], [data?.up]);
    const sectors = useMemo(() => uniqueSectors(rows), [rows]);
    const visible = useMemo(
        () => sortRows(filterRows(rows, query, sector), sortKey, dir),
        [rows, query, sector, sortKey, dir],
    );

    return (
        <section>
            <div className="hero">
                <h1>Рынок MOEX за 2023–2026: кто вырос, кто упал</h1>
                <p>
                    Всего 25 бумаг, 25 805 сессий. Можете Сортировать, фильтровать по сектору, открывайть карточку с
                    метриками и графиком, собирайте список наблюдения.
                </p>
                <div className="pulse-line" />
            </div>

            <div className="controls">
                <input
                    className="field"
                    placeholder="Поиск по тикеру или названию"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    aria-label="Поиск активов"
                />
                <select
                    className="select"
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                    aria-label="Фильтр по сектору"
                >
                    <option value="all">Все секторы</option>
                    {sectors.map((s) => (
                        <option key={s} value={s}>
                            {s}
                        </option>
                    ))}
                </select>
                <select
                    className="select"
                    value={sortKey}
                    onChange={(e) => setSortKey(e.target.value as SortKey)}
                    aria-label="Сортировка"
                >
                    {SORTS.map((s) => (
                        <option key={s.key} value={s.key}>
                            {s.label}
                        </option>
                    ))}
                </select>
                <button
                    className="btn"
                    onClick={() => setDir((d) => (d === "asc" ? "desc" : "asc"))}
                    aria-label="Направление сортировки"
                >
                    {dir === "desc" ? "по убыванию" : "по возрастанию"}
                </button>
                <span className="chip">
                    {visible.length} из {rows.length}
                </span>
            </div>

            {isPending && <Loading label="Подождите" />}
            {isError && <ErrorBox message={errorMessage(error)} onRetry={() => refetch()} />}
            {!isPending && !isError && visible.length === 0 && (
                <Empty title="Ничего не найдено" hint="Смягчите запрос или сбросьте фильтр сектора.">
                    <button
                        className="btn"
                        onClick={() => {
                            setQuery("");
                            setSector("all");
                        }}
                    >
                        Сбросить фильтры
                    </button>
                </Empty>
            )}
            {visible.length > 0 && (
                <div className="tablewrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Бумага</th>
                                <th>Сектор</th>
                                <th>Цена</th>
                                <th>За период</th>
                                <th>Волатильность</th>
                                <th>Sharpe</th>
                                <th>Наблюдение</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visible.map((r) => (
                                <tr key={r.ticker}>
                                    <td>
                                        <button className="ticker" onClick={() => setSelected(r.ticker)}>
                                            {r.ticker}
                                        </button>
                                        <div className="sub">{r.name}</div>
                                    </td>
                                    <td>
                                        <span className="badge sector">{r.sector}</span>
                                    </td>
                                    <td className="num">{formatRub(r.last_price)}</td>
                                    <td>
                                        <span className={`badge ${toneOf(r.total)}`}>{formatPercent(r.total)}</span>
                                    </td>
                                    <td className="num">{formatPercent(r.volatility, 0)}</td>
                                    <td className="num">{r.sharpe.toFixed(2)}</td>
                                    <td>
                                        <WatchlistButton row={r} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {selected && <AssetDrawer ticker={selected} onClose={() => setSelected(null)} />}
        </section>
    );
}
