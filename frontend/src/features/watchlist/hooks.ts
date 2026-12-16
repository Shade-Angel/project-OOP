import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AssetMetrics, AssetSummary } from "@/shared/api/types";
import { useToast } from "@/shared/ui/toast/context";
import { addWatchlist, getWatchlist, removeWatchlist } from "./api";
import { summaryFromRow, withTicker, withoutTicker } from "./lib";

export const useWatchlist = () =>
    useQuery({
        queryKey: ["watchlist"],
        queryFn: getWatchlist,
    });

export const useWatchlistSet = (): Set<string> => {
    const { data } = useWatchlist();
    return new Set((data ?? []).map((x) => x.ticker));
};

type ToggleVars = {
    ticker: string;
    add: boolean;
    row: AssetMetrics;
};

type ToggleContext = {
    prev: AssetSummary[];
};

export function useToggleWatchlist() {
    const qc = useQueryClient();
    const { notify } = useToast();

    const mutation = useMutation<void, Error, ToggleVars, ToggleContext>({
        mutationFn: async ({ ticker, add }) => {
            if (add) {
                await addWatchlist(ticker);
            } else {
                await removeWatchlist(ticker);
            }
        },
        onMutate: async ({ ticker, add, row }): Promise<ToggleContext> => {
            await qc.cancelQueries({ queryKey: ["watchlist"] });
            const prev = qc.getQueryData<AssetSummary[]>(["watchlist"]) ?? [];
            qc.setQueryData<AssetSummary[]>(
                ["watchlist"],
                add ? withTicker(prev, summaryFromRow(row)) : withoutTicker(prev, ticker),
            );
            return { prev };
        },
        onError: (_e, _v, ctx) => {
            if (ctx) {
                qc.setQueryData(["watchlist"], ctx.prev);
            }
            notify("Не удалось изменить список наблюдения");
        },
        onSettled: () => qc.invalidateQueries({ queryKey: ["watchlist"] }),
    });

    const toggle = (vars: ToggleVars) => {
        mutation.mutate(vars, {
            onSuccess: () =>
                notify(vars.add ? `${vars.ticker} в наблюдении` : `${vars.ticker} удалён из наблюдения`, {
                    label: "Отменить",
                    onAction: () => mutation.mutate({ ...vars, add: !vars.add }),
                }),
        });
    };

    return { ...mutation, toggle };
}
