import { AxiosError } from "axios";
import { errorMessage } from "./client";
import { describe, expect, it } from "vitest";

describe("Проверка errorMessage на статус коды", () => {
    it("Тест достаёт detail из ответа АПИ", () => {
        const e = new AxiosError("boom", "ERR_BAD_REQUEST", undefined, undefined, {
            status: 404,
            statusText: "Not Found",
            headers: {},
            config: {} as never,
            data: { detail: "Актив NOPE не найден" },
        });
        expect(errorMessage(e)).toBe("Актив NOPE не найден");
    });

    it("Тест возвращает e.message, если в AxiosError нет поля detail", () => {
        const networkError = new AxiosError("Network Error", "ERR_NETWORK");
        expect(errorMessage(networkError)).toBe("Network Error");

        const emptyDataError = new AxiosError("Request failed", "ERR_BAD_RESPONSE", undefined, undefined, {
            status: 500,
            statusText: "Internal Server Error",
            headers: {},
            config: {} as never,
            data: {},
        });
        expect(errorMessage(emptyDataError)).toBe("Request failed");
    });

    it("Тест проверяет, что сообщение возращает message для стандартной ошибки и дефолтный тескт на неизветную ошибку", () => {
        expect(errorMessage(new Error("сеть упала"))).toBe("сеть упала");
        expect(errorMessage("строка")).toBe("Неизвестная ошибка!");
        expect(errorMessage(null)).toBe("Неизвестная ошибка!");
    });
});
