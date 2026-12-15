import type { AssetMetrics } from "@/shared/api/types";
import { useToggleWatchlist, useWatchlistSet } from "../hooks";

export function WatchlistButton({ row }: { row: AssetMetrics }) {
    const active = useWatchlistSet().has(row.ticker);
    const { toggle, isPending } = useToggleWatchlist();

    return (
        <button
            className="star"
            aria-pressed={active}
            aria-label={active ? `Убрать ${row.ticker} из наблюдения` : `Добавить ${row.ticker} в наблюдение`}
            title={active ? "В наблюдении" : "В наблюдение"}
            disabled={isPending}
            onClick={(e) => {
                e.stopPropagation();
                toggle({ ticker: row.ticker, add: !active, row });
            }}
        >
            <svg width={18} height={18} viewBox="0 0 24 24" aria-hidden>
                <path
                    d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.2-5.9 3.2 1.2-6.5L2.5 9.5l6.6-.9z"
                    fill={active ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                />
            </svg>
        </button>
    );
}
