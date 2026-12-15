import axios from "axios";

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? "" });

export function errorMessage(e: unknown): string {
    if (axios.isAxiosError(e)) {
        return e.response?.data?.detail ?? e.message;
    }
    return e instanceof Error ? e.message : "Неизвестная ошибка!";
}
