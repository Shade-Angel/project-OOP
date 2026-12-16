import { useCallback, useMemo, useState, type ReactNode } from "react";
import { ToastContext, type Toast, type ToastAction } from "./context";

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);
    const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
    const notify = useCallback(
        (text: string, action?: ToastAction) => {
            const id = Date.now() + Math.random();
            setToasts((t) => [...t.slice(-2), { id, text, action }]);
            window.setTimeout(() => dismiss(id), 6000);
        },
        [dismiss],
    );
    const api = useMemo(() => ({ notify }), [notify]);

    return (
        <ToastContext.Provider value={api}>
            {children}
            <div className="toasts" role="status" aria-live="polite">
                {toasts.map((t) => (
                    <div className="toast" key={t.id}>
                        <span>{t.text}</span>
                        {t.action && (
                            <button
                                className="undo"
                                onClick={() => {
                                    t.action?.onAction();
                                    dismiss(t.id);
                                }}
                            >
                                {t.action.label}
                            </button>
                        )}
                        <button className="btn-ghost" aria-label="Закрыть уведомление" onClick={() => dismiss(t.id)}>
                            ✕
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}
