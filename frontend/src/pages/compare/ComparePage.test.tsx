import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/msw/utils";
import { ComparePage } from "./ComparePage";

describe("Тесты страницы 'Сравнение'", () => {
    it("Тест проверяет успешный рендер сравнительных данных при передаче двух разных тикеров в URL", async () => {
        renderWithProviders(<ComparePage />, "/compare?a=OZON&b=SBER");
        expect(await screen.findByText(/корреляция 0\.72/)).toBeInTheDocument();
        expect(screen.getByRole("columnheader", { name: "OZON" })).toBeInTheDocument();
        expect(screen.getByRole("columnheader", { name: "SBER" })).toBeInTheDocument();
    });

    it("Тест прверяет работу кнопки обмена выбранных инструментов местами.", async () => {
        renderWithProviders(<ComparePage />, "/compare?a=OZON&b=SBER");
        await screen.findByText(/корреляция 0\.72/);
        await userEvent.click(screen.getByRole("button", { name: "Поменять бумаги местами" }));
        expect(screen.getByLabelText("Первая бумага")).toHaveValue("SBER");
        expect(screen.getByLabelText("Вторая бумага")).toHaveValue("OZON");
    });

    it("Тест проверяет защиту от сравнения бумаги самой с собой.", async () => {
        renderWithProviders(<ComparePage />, "/compare?a=SBER&b=SBER");
        expect(await screen.findByText("Выберите разные бумаги")).toBeInTheDocument();
    });
});
