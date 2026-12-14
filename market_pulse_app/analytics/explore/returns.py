"""Доходность(лидеры, рекорды, серии, просадки, максимальные значения)"""

import pandas as pd

from analytics.data_loader import load_market_data
from analytics.explore import wide, with_return


def leaders(df: pd.DataFrame):
    g = df.sort_index().groupby("ticker")["close"]
    r = (g.last() / g.first() - 1).sort_values()
    print("Кто упал сильнее всего за период")
    print((r.head(5) * 100).round(1))
    print("Кто вырос сильнее всего за период")
    print((r.tail(5) * 100).round(1))


def record_days(df: pd.DataFrame):
    d = with_return(df).reset_index()
    up = d.iloc[d["ret"].argmax()]
    down = d.iloc[d["ret"].argmin()]
    print("Рекордный однодневный взлёт")
    print(up["ticker"], up["date"].date(), f"{up['ret'] * 100:.2f}%")
    print("Рекордный однодневный обвал")
    print(down["ticker"], down["date"].date(), f"{down['ret'] * 100:.2f}%")


def streaks(df: pd.DataFrame):
    d = with_return(df).dropna(subset=["ret"])
    rows = []
    for ticker, g in d.groupby("ticker"):
        sign = (g["ret"] > 0).astype(int) - (g["ret"] < 0).astype(int)
        blocks = (sign != sign.shift()).cumsum()
        for _, blk in g.groupby(blocks):
            s = sign.loc[blk.index].iloc[0]
            if s != 0:
                rows.append((ticker, len(blk), s > 0, blk.index[0].date(), blk.index[-1].date()))
    print("Самая длинная серия роста (дней подряд)")
    for t, n, _, a, b in sorted([r for r in rows if r[2]], key=lambda x: -x[1])[:3]:
        print(f"{t}: {n} дней, {a} - {b}")
    print("Самая длинная серия падения")
    for t, n, _, a, b in sorted([r for r in rows if not r[2]], key=lambda x: -x[1])[:3]:
        print(f"{t}: {n} дней, {a} - {b}")


def downs(df: pd.DataFrame):
    w = wide(df)
    dd = (w / w.cummax() - 1).min().sort_values()
    print("Самая глубокая просадка за период")
    print((dd.head(5) * 100).round(1))


def new_highs(df: pd.DataFrame):
    w = wide(df)
    counts = (w >= w.cummax()).sum().sort_values(ascending=False)
    print("Кто чаще всего обновлял исторический максимум (дней)")
    print(counts.head(5))


def run(df: pd.DataFrame):
    leaders(df)
    record_days(df)
    streaks(df)
    downs(df)
    new_highs(df)


if __name__ == "__main__":
    df, _ = load_market_data()
    run(df)
