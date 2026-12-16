/** Чистые функции форматирования, они сделаны без состояния и тестируются напрямую! */

export const formatPercent = (v: number, digits = 1): string => `${v > 0 ? "+" : ""}${(v * 100).toFixed(digits)}%`;

export const formatRub = (v: number): string => `${v.toLocaleString("ru-Ru", { maximumFractionDigits: 2 })}`;

export const formatDate = (iso: string): string =>
    new Date(iso).toLocaleDateString("ru-Ru", { day: "2-digit", month: "short", year: "numeric" });

export const toneOf = (v: number): "gain" | "loss" | "flat" => (v > 0 ? "gain" : v < 0 ? "loss" : "flat");
