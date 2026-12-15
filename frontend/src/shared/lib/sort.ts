import { type AssetMetrics } from "@/shared/api/types";

export type SortKey = "ticker" | "total" | "volatility" | "sharpe" | "last_price";
export type SortDir = "asc" | "desc";

export const compareBy =
    (key: SortKey, dir: SortDir) =>
    (a: AssetMetrics, b: AssetMetrics): number => {
        const av = a[key];
        const bv = b[key];
        const c = typeof av === "string" ? av.localeCompare(String(bv)) : (av as number) - (bv as number);
        return dir === "asc" ? c : -c;
    };

export const filterRows = (rows: AssetMetrics[], query: string, sector: string): AssetMetrics[] => {
    const q = query.trim().toLowerCase();
    return rows.filter(
        (r) =>
            (sector === "all" || r.sector === sector) &&
            (q === "" || r.ticker.toLocaleLowerCase().includes(q) || r.name.toLocaleLowerCase().includes(q)),
    );
};

export const sortRows = (rows: AssetMetrics[], key: SortKey, dir: SortDir): AssetMetrics[] =>
    [...rows].sort(compareBy(key, dir));

export const uniqueSectors = (rows: AssetMetrics[]): string[] =>
    [...new Set(rows.map((r) => r.sector))].sort((a, b) => a.localeCompare(b, "ru"));
