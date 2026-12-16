import { render, screen } from "@testing-library/react";
import { Empty, ErrorBox, Loading } from "./State";
import { describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";

describe("проверка ui-состояния", () => {
    it("Тест проверяет, что Loading показывает запись", () => {
        render(<Loading label="Данные грузятся" />);
        expect(screen.getByText("Данные грузятся")).toBeInTheDocument();
    });

    it("Тест проверяет, что компонент ErrorBox зовет повтор", async () => {
        const retry = vi.fn();
        render(<ErrorBox message="404" onRetry={retry} />);
        await userEvent.click(screen.getByRole("button", { name: "Повторить" }));
        expect(retry).toHaveBeenCalledOnce();
    });

    it("Тест проверяет, что Empty рендерит подсказку и показывает её", () => {
        render(
            <Empty title="Пусто" hint="подсказка">
                <button>действие</button>
            </Empty>,
        );
        expect(screen.getByText("Пусто")).toBeInTheDocument();
        expect(screen.getByText("подсказка")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "действие" })).toBeInTheDocument();
    });
});
