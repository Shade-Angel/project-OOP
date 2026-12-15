import { useQuery } from "@tanstack/react-query";
import { getAssets, getAssetSummary, getCompare, getLeaders, getQuotes } from "./api";

export const useAssets = () =>
    useQuery({
        queryKey: ["assets"],
        queryFn: getAssets,
    });

export const useLeaders = (limit = 5) =>
    useQuery({
        queryKey: ["leaders", limit],
        queryFn: () => getLeaders(limit),
    });

export const useAssetSummary = (ticker: string | null) =>
    useQuery({
        queryKey: ["asset", ticker],
        queryFn: () => getAssetSummary(ticker!),
        enabled: ticker !== null,
    });

export const useQuotes = (ticker: string | null, start?: string, end?: string) =>
    useQuery({
        queryKey: ["quotes", ticker, start, end],
        queryFn: () => getQuotes(ticker!, start, end),
        enabled: ticker !== null,
    });

export const useCompare = (a: string | null, b: string | null) =>
    useQuery({
        queryKey: ["compare", a, b],
        queryFn: () => getCompare(a!, b!),
        enabled: a !== null && b !== null && a !== b,
    });
