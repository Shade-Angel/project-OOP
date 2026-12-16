import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/msw/utils";
import { LeadersPage } from "./LeadersPage";

describe("Тесты фичи 'Лидеры'", () => {
    it("Тест проверяет, что  топ роста и падения в правильном порядке", async () => {
        renderWithProviders(<LeadersPage />, "/leaders");
        expect(await screen.findByRole("heading", { level: 2, name: "Рост" })).toBeInTheDocument();
        const cards = screen.getAllByRole("article");
        expect(cards[0]).toHaveTextContent("1. OZON");
        expect(cards[5]).toHaveTextContent("1. SMLT");
    });
});
