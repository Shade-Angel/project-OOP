import { api } from "@/shared/api/client";
import { type AssetSummary } from "@/shared/api/types";

export const getWatchlist = (): Promise<AssetSummary[]> =>
    api.get<AssetSummary[]>("/api/watchlist").then((r) => r.data);

export const addWatchlist = (ticker: string): Promise<AssetSummary> =>
    api.post<AssetSummary>("/api/watchlist", { ticker }).then((r) => r.data);

export const removeWatchlist = (ticker: string): Promise<void> =>
    api.delete(`/api/watchlist/${ticker}`).then(() => undefined);
