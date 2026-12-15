import { resetWatchlistState } from "./handlers";
import "@testing-library/jest-dom/vitest";
import { server } from "./server";
import { cleanup } from "@testing-library/react";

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
