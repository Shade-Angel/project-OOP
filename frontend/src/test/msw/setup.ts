import { resetWatchlistState } from "./handlers";
import "@testing-library/jest-dom/vitest";
import { server } from "./server";
import { cleanup } from "@testing-library/react";
import { vi, afterAll, beforeAll, afterEach } from "vitest";
import { createElement, type ReactNode } from "react";
import type * as Recharts from "recharts";

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));

if (!globalThis.ResizeObserver) {
    globalThis.ResizeObserver = class ResizeObserver {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
}

afterEach(() => {
    cleanup();
    server.resetHandlers();
    resetWatchlistState();
});

afterAll(() => server.close());

vi.mock("recharts", async (importOriginal) => {
    const actual = await importOriginal<typeof Recharts>();
    return {
        ...actual,
        ResponsiveContainer: ({ children }: { children: ReactNode }) =>
            createElement("div", { style: { width: 600, height: 220 } }, children),
    };
});
