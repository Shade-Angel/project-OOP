import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useToast } from "./context";

function Orphan() {
    useToast();
    return null;
}

describe("Проверка хука useToast", () => {
    it("Тест проверяет падание вне провайдера", () => {
        expect(() => render(<Orphan />)).toThrow("useToast вне ToastProvider");
    });
});
