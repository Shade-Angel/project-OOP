import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
    plugins: [react()],
    resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
    server: {
        host: true,
        port: 5173,
        proxy: { "/api": { target: "http://localhost:8000", changeOrigin: true } },
    },
    build: {
        rollupOptions: {
            output: {
                manualChunks: {
                    react: ["react", "react-dom", "react-router-dom"],
                    query: ["@tanstack/react-query"],
                    charts: ["recharts"],
                },
            },
        },
    },
    test: {
        environment: "jsdom",
        globals: true,
        setupFiles: ["./src/test/msw/setup.ts"],
        css: false,
        coverage: {
            provider: "v8",
            exclude: [
                "src/app/main.tsx",
                "src/shared/api/types.ts",
                "src/test/**",
                "**/*.test.*",
                "eslint.config.js",
                "vite.config.ts",
            ],
        },
    },
});
