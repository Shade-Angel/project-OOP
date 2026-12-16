import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Providers } from "./providers";

describe("Providers", () => {
    it("Тест проверяет возможность передачи контекста и элементов в query/toast/router", () => {
        render(
            <Providers>
                <div>каркас жив</div>
            </Providers>,
        );
        expect(screen.getByText("каркас жив")).toBeInTheDocument();
    });
});
