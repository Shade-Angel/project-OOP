import { api } from "@/shared/api/client";
import type { Asset, AssetSummary, CompareResult, Leaders, Quote } from "@/shared/api/types";

export const getAssets = (): Promise<Asset[]> => api.get<Asset[]>("/api/assets").then((r) => r.data);

export const getLeaders = (limit = 5): Promise<Leaders> =>
    api.get<Leaders>("/api/market/leaders", { params: { limit } }).then((r) => r.data);

export const getAssetSummary = (ticker: string): Promise<AssetSummary> =>
    api.get<AssetSummary>(`/api/assets/${ticker}`).then((r) => r.data);

export const getQuotes = (ticker: string, start?: string, end?: string): Promise<Quote[]> =>
    api.get<Quote[]>(`/api/assets/${ticker}/quotes`, { params: { start, end } }).then((r) => r.data);

export const getCompare = (a: string, b: string): Promise<CompareResult> =>
    api.get<CompareResult>("/api/compare", { params: { a, b } }).then((r) => r.data);
