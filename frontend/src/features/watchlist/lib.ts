import type { AssetMetrics, AssetSummary } from "@/shared/api/types";

/** Оптимистичная карточка, где quotes_count уточнится инвалидацией после ответа сервера*/
export const summaryFromRow = (row: AssetMetrics): AssetSummary => ({
    ticker: row.ticker,
    name: row.name,
    sector: row.sector,
    quotes_count: 0,
    metrics: row,
});

export const withTicker = (list: AssetSummary[], item: AssetSummary): AssetSummary[] =>
    list.some((x) => x.ticker === item.ticker) ? list : [...list, item];

export const withoutTicker = (list: AssetSummary[], ticker: string): AssetSummary[] =>
    list.filter((x) => x.ticker !== ticker);
