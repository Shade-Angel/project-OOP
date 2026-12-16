import { fireEvent, screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/msw/utils";
import { AssetPage } from "./AssetPage";

const renderAsset = () =>
    renderWithProviders(
        <Routes>
            <Route path="/asset/:ticker" element={<AssetPage />} />
        </Routes>,
        "/asset/SBER",
    );

describe("Тесты страница актива", () => {
    it("Тест показывает метрики и окно дат фильтрует сессии", async () => {
        renderAsset();
        expect(await screen.findByRole("heading", { level: 1, name: "SBER" })).toBeInTheDocument();
        expect(await screen.findByText("30 сессий в окне")).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("С"), { target: { value: "2026-10-15" } });
        expect(await screen.findByText("16 сессий в окне")).toBeInTheDocument();
    });

    it("Тест проверяет, что есть ссылки на PNG-отчёты", async () => {
        renderAsset();
        const link = await screen.findByRole("link", { name: /Цена \+ SMA \+ Bollinger/ });
        expect(link).toHaveAttribute("href", "/api/reports/price/SBER.png");
    });
});
