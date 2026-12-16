import { describe, expect, it } from "vitest";
import { seedMetrics } from "@/test/msw/handlers";
import { formatDate, formatPercent, formatRub, toneOf } from "./format";
import { sampleSeries } from "./sample";
import { filterRows, sortRows } from "./sort";

describe("lib-функции", () => {
    it("Тест повереят форматирование процента со знаком", () => {
        expect(formatPercent(0.015)).toBe("+1.5%");
        expect(formatPercent(-0.87)).toBe("-87.0%");
    });

    it("Тест проверяет определение тона", () => {
        expect(toneOf(1)).toBe("gain");
        expect(toneOf(-1)).toBe("loss");
        expect(toneOf(0)).toBe("flat");
    });

    it("Тест проверяет, что фильтруется и сортируется без мутации входа", () => {
        expect(filterRows(seedMetrics, "сбер", "all").map((r) => r.ticker)).toEqual(["SBER"]);
        expect(sortRows(seedMetrics, "volatility", "desc")[0].ticker).toBe("SMLT");
        expect(seedMetrics[0].ticker).toBe("OZON");
    });

    it("Тест прореживает ряд до max точек", () => {
        const long = Array.from({ length: 1000 }, (_, i) => ({ date: `d${i}`, close: i, volume: 1 }));
        expect(sampleSeries(long, 180)).toHaveLength(180);
        expect(sampleSeries(long, 180)[179].close).toBe(999);
    });

    it("Тест проверяет формат даты и рубля", () => {
        expect(formatDate("2026-11-05")).toContain("2026");
        expect(formatRub(3784)).toContain("3");
    });

    it("Тест проверяет сортировку по возрастанию", () => {
        expect(sortRows(seedMetrics, "total", "asc")[0].ticker).toBe("SMLT");
    });
});
