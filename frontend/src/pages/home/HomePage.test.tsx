import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { HomePage } from "./HomePages";
import { renderWithProviders } from "@/test/msw/utils";

describe("Тесты Главной страницы", () => {
    it("тест показывает бумаги и фильтрует поиском", async () => {
        renderWithProviders(<HomePage />);
        expect(await screen.findByText("SBER")).toBeInTheDocument();
        await userEvent.type(screen.getByLabelText("Поиск активов"), "oz");
        expect(screen.getByText("OZON")).toBeInTheDocument();
        expect(screen.queryByText("SBER")).not.toBeInTheDocument();
    });

    it("Тест фильтрует по сектору и сортирует по волатильности", async () => {
        renderWithProviders(<HomePage />);
        await screen.findByText("SBER");
        await userEvent.selectOptions(screen.getByLabelText("Фильтр по сектору"), "Нефть и газ");
        expect(screen.queryByText("SBER")).not.toBeInTheDocument();
        await userEvent.selectOptions(screen.getByLabelText("Сортировка"), "volatility");
        const tickers = screen.getAllByRole("button", { name: /^(GAZP|LKOH)$/ }).map((b) => b.textContent);
        expect(tickers[0]).toBe("GAZP");
    });

    it("тест показывает пустое состояние и сброс", async () => {
        renderWithProviders(<HomePage />);
        await screen.findByText("SBER");
        await userEvent.type(screen.getByLabelText("Поиск активов"), "zzz");
        expect(await screen.findByText("Ничего не найдено")).toBeInTheDocument();
        await userEvent.click(screen.getByRole("button", { name: "Сбросить фильтры" }));
        expect(await screen.findByText("SBER")).toBeInTheDocument();
    });

    it("Тест открывает drawer с метриками и графиком", async () => {
        renderWithProviders(<HomePage />);
        await userEvent.click(await screen.findByRole("button", { name: "SBER" }));
        expect(await screen.findByRole("dialog", { name: "SBER" })).toBeInTheDocument();
        expect(await screen.findByText("Максимальная просадка")).toBeInTheDocument();
        await waitFor(() => expect(screen.getByText("Цена закрытия, 30 точек из 30")).toBeInTheDocument());
    });
});
