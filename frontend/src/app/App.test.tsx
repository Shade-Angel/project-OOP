import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/msw/utils";
import { App } from "./App";

describe("Тесты оболочки приложения", () => {
    it("Тест проверяет рендер шапки, навигации, главной страницы сайта", async () => {
        renderWithProviders(<App />);
        expect(await screen.findByRole("heading", { level: 1 })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "На главную" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Наблюдение" })).toBeInTheDocument();
        expect(await screen.findByText("SBER")).toBeInTheDocument();
    });

    it("Тест проверяет, что счетчик наблюдения есть и есть переход на страницу", async () => {
        renderWithProviders(<App />);
        const link = await screen.findByRole("link", { name: /Наблюдение/ });
        await screen.findByText("SBER");
        expect(within(link).getByText("1")).toBeInTheDocument();
        await userEvent.click(link);
        expect(await screen.findByText("Список наблюдения")).toBeInTheDocument();
    });

    it("Тест проверяет, что на неизвестном маршруте показывается 404-состояние", async () => {
        renderWithProviders(<App />, "/nope");
        expect(await screen.findByText("Страница не найдена")).toBeInTheDocument();
    });
});
