import { createContext, useContext } from "react";

export type ToastAction = {
    label: string;
    onAction: () => void;
};

export type Toast = {
    id: number;
    text: string;
    action?: ToastAction;
};

export type ToastApi = {
    notify: (text: string, action?: ToastAction) => void;
};

export const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
    const ctx = useContext(ToastContext);
    if (!ctx) {
        throw new Error("useToast вне ToastProvider");
    }
    return ctx;
}
