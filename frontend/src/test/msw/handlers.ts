import { http, HttpResponse } from "msw";
import type { AssetMetrics, AssetSummary, Quote } from "@/shared/api/types";

export const seedMetrics: AssetMetrics[] = [
    {
        ticker: "OZON",
        name: "Озон",
        sector: "Розничная торговля",
        last_price: 3784,
        total: 1.631,
        monthly: 0.04,
        volatility: 0.42,
        sharpe: 1.4,
        sortino: 1.9,
        max_down: -0.35,
        var_95: -0.03,
        rsi: 61,
    },
    {
        ticker: "SBER",
        name: "Сбербанк",
        sector: "Финансы",
        last_price: 320.5,
        total: 1.063,
        monthly: 0.02,
        volatility: 0.28,
        sharpe: 1.6,
        sortino: 2.2,
        max_down: -0.22,
        var_95: -0.02,
        rsi: 55,
    },
    {
        ticker: "GAZP",
        name: "Газпром",
        sector: "Нефть и газ",
        last_price: 130.2,
        total: -0.18,
        monthly: -0.01,
        volatility: 0.33,
        sharpe: -0.4,
        sortino: -0.5,
        max_down: -0.48,
        var_95: -0.028,
        rsi: 42,
    },
    {
        ticker: "SMLT",
        name: "Самолёт",
        sector: "Недвижимость",
        last_price: 1180,
        total: -0.87,
        monthly: -0.06,
        volatility: 0.61,
        sharpe: -1.2,
        sortino: -1.4,
        max_down: -0.948,
        var_95: -0.05,
        rsi: 28,
    },
    {
        ticker: "LKOH",
        name: "ЛУКОЙЛ",
        sector: "Нефть и газ",
        last_price: 6031,
        total: 0.34,
        monthly: 0.01,
        volatility: 0.24,
        sharpe: 0.9,
        sortino: 1.2,
        max_down: -0.27,
        var_95: -0.018,
        rsi: 50,
    },
    {
        ticker: "YDEX",
        name: "Яндекс",
        sector: "Технологии",
        last_price: 4210,
        total: 0.52,
        monthly: 0.03,
        volatility: 0.37,
        sharpe: 1.1,
        sortino: 1.5,
        max_down: -0.31,
        var_95: -0.026,
        rsi: 58,
    },
];

let watchlist: string[] = ["SBER"];

export const resetWatchlistState = () => {
    watchlist = ["SBER"];
};

export const summaryOf = (m: AssetMetrics): AssetSummary => ({
    ticker: m.ticker,
    name: m.name,
    sector: m.sector,
    quotes_count: 30,
    metrics: m,
});

const quotesOf = (ticker: string): Quote[] =>
    Array.from({ length: 30 }, (_, i) => ({
        date: new Date(Date.UTC(2026, 9, i + 1)).toISOString().slice(0, 10),
        close: 100 + i * 1.5 + (ticker.length % 5),
        volume: 1_000_000 + i * 10_000,
    }));

export const handlers = [
    http.get("/api/market/leaders", ({ request }) => {
        const limit = Number(new URL(request.url).searchParams.get("limit") ?? 5);
        const up = [...seedMetrics].sort((a, b) => b.total - a.total);
        return HttpResponse.json({ up: up.slice(0, limit), down: [...up].reverse().slice(0, limit) });
    }),
    http.get("/api/assets", () =>
        HttpResponse.json(
            seedMetrics.map((m) => ({
                ticker: m.ticker,
                name: m.name,
                sector: m.sector,
                asset_type: "stock",
                currency: "RUB",
            })),
        ),
    ),
    http.get("/api/assets/:ticker", ({ params }) => {
        const m = seedMetrics.find((x) => x.ticker === params.ticker);
        return m ? HttpResponse.json(summaryOf(m)) : HttpResponse.json({ detail: "не найден" }, { status: 404 });
    }),
    http.get("/api/assets/:ticker/quotes", ({ params, request }) => {
        const url = new URL(request.url);
        const start = url.searchParams.get("start");
        const end = url.searchParams.get("end");
        let rows = quotesOf(String(params.ticker));
        if (start) {
            rows = rows.filter((q) => q.date >= start);
        }
        if (end) {
            rows = rows.filter((q) => q.date <= end);
        }
        return HttpResponse.json(rows);
    }),
    http.get(
        "/api/reports/:kind/:ticker.png",
        () => new HttpResponse(new Uint8Array([137, 80, 78, 71]), { headers: { "Content-Type": "image/png" } }),
    ),
    http.get(
        "/api/reports/market/:name.png",
        () => new HttpResponse(new Uint8Array([137, 80, 78, 71]), { headers: { "Content-Type": "image/png" } }),
    ),
    http.get("/api/watchlist", () =>
        HttpResponse.json(watchlist.map((t) => summaryOf(seedMetrics.find((m) => m.ticker === t)!))),
    ),
    http.post("/api/watchlist", async ({ request }) => {
        const { ticker } = (await request.json()) as { ticker: string };
        const m = seedMetrics.find((x) => x.ticker === ticker.toUpperCase());
        if (!m) {
            return HttpResponse.json({ detail: "не найден" }, { status: 404 });
        }
        if (!watchlist.includes(m.ticker)) {
            watchlist = [...watchlist, m.ticker];
        }
        return HttpResponse.json(summaryOf(m), { status: 201 });
    }),
    http.delete("/api/watchlist/:ticker", ({ params }) => {
        watchlist = watchlist.filter((t) => t !== params.ticker);
        return new HttpResponse(null, { status: 204 });
    }),
    http.get("/api/compare", ({ request }) => {
        const url = new URL(request.url);
        const a = (url.searchParams.get("a") ?? "").toUpperCase();
        const b = (url.searchParams.get("b") ?? "").toUpperCase();
        const ma = seedMetrics.find((m) => m.ticker === a);
        const mb = seedMetrics.find((m) => m.ticker === b);
        if (!ma || !mb) {
            return HttpResponse.json({ detail: "не найден" }, { status: 404 });
        }
        if (a === b) {
            return HttpResponse.json({ detail: "Тикеры должны различаться" }, { status: 422 });
        }
        const dates = Array.from({ length: 30 }, (_, i) =>
            new Date(Date.UTC(2026, 9, i + 1)).toISOString().slice(0, 10),
        );
        const series = (m: AssetMetrics) => dates.map((_, i) => Number((100 * (1 + (m.total * i) / 29)).toFixed(2)));
        return HttpResponse.json({
            tickers: [a, b],
            dates,
            normalized: { [a]: series(ma), [b]: series(mb) },
            correlation: 0.72,
            metrics: [ma, mb],
        });
    }),
];
