import type { Quote } from "@/shared/api/types";

export const sampleSeries = (quotes: Quote[], max = 180): Quote[] => {
    if (quotes.length < max) {
        return quotes;
    }
    const step = (quotes.length - 1) / (max - 1);
    return Array.from({ length: max }, (_, i) => quotes[Math.round(i * step)]);
};
