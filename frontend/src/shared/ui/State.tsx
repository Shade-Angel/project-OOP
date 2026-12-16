import type { ReactNode } from "react";

export function Loading({ label = "Данные грузятся" }: { label?: string }) {
    return (
        <div className="state">
            <div className="spinner" aria-hidden />
            {label}
        </div>
    );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
    return (
        <div className="state" role="alert">
            <p>Не получилось загрузить: {message}</p>
            {onRetry && (
                <button className="btn btn-primary" onClick={onRetry}>
                    Повторить
                </button>
            )}
        </div>
    );
}

export function Empty({ title, hint, children }: { title: string; hint?: string; children?: ReactNode }) {
    return (
        <div className="state">
            <p>
                <strong>{title}</strong>
            </p>
            {hint && <p>{hint}</p>}
            {children}
        </div>
    );
}
