import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HttpResponse, http } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/msw/utils";
import { WatchlistPage } from "./WatchlistPage";

describe("Тесты страницы 'Наблюдение'", () => {
    it("Тест показывает бумагу и потом удаляет с помощью undo", async () => {
        renderWithProviders(<WatchlistPage />, "/watchlist");
        expect(await screen.findByText("SBER")).toBeInTheDocument();
        await userEvent.click(screen.getByRole("button", { name: "Убрать SBER из наблюдения?" }));
        await waitFor(() => expect(screen.queryByText("SBER")).not.toBeInTheDocument());
        await userEvent.click(await screen.findByRole("button", { name: "Отменить" }));
        expect(await screen.findByText("SBER")).toBeInTheDocument();
    });

    it("Тест проверяет что состояние пустое при пустом списке", async () => {
        server.use(http.get("/api/watchlist", () => HttpResponse.json([])));
        renderWithProviders(<WatchlistPage />, "/watchlist");
        expect(await screen.findByText("Тут пока пусто")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Перейти к рынку" })).toBeInTheDocument();
    });

    it("Тест рендерит карточку без метрик через fallback", async () => {
        server.use(
            http.get("/api/watchlist", () =>
                HttpResponse.json([
                    { ticker: "SBER", name: "Сбербанк", sector: "Финансы", quotes_count: 0, metrics: null },
                ]),
            ),
        );
        renderWithProviders(<WatchlistPage />, "/watchlist");

        expect(await screen.findByText("SBER")).toBeInTheDocument();
        expect(screen.getByText("0")).toBeInTheDocument();
        expect(screen.getByText("0.0%")).toBeInTheDocument();
        expect(screen.getByText(/Волатильность - 0%/)).toBeInTheDocument();
        expect(screen.getByText(/Sharpe - 0\.00/)).toBeInTheDocument();
    });
});
