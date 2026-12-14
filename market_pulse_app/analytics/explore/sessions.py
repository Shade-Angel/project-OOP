"""Календарь"""

import pandas as pd

from analytics.data_loader import load_market_data


def weekend_sessions(df: pd.DataFrame):
    dates = pd.Series(df.index.unique())
    w = dates[dates.dt.day_of_week > 4]
    print("всего выходных дат: ", len(w))
    if len(w):
        print("первая: ", w.min().date())
        print("последняя: ", w.max().date())
        print("по годам - ")
        print(w.dt.year.value_counts().sort_index())


def no_weekends(df: pd.DataFrame):
    dates = pd.Series(df.index.unique()).sort_values()
    have = set(dates)
    w = dates[dates.dt.day_of_week > 4]
    if len(w) == 0:
        print("выходных сессий не было")
        return
    start = None
    for x in w:
        if x.weekday() == 5 and (x + pd.Timedelta(days=1)) in have:
            start = x
            break
    if start is None:
        start = w.min()
    allw = [x for x in pd.date_range(start, dates.max()) if x.weekday() > 4]
    miss = [x.strftime("%Y-%m-%d") for x in allw if x not in have]
    print("Пропущено выходных - ", len(miss))
    print("первые 15 - ", miss[:15])


def days_yaer(df: pd.DataFrame):
    dates = pd.Series(df.index.unique())
    print("  Количество торговых дней  ")
    print(dates.dt.year.value_counts().sort_index())


def history(df: pd.DataFrame):
    g = df.reset_index().groupby("ticker")["date"].agg(["min", "max", "count"]).sort_values("count")
    print("У кого история короче")
    print(g.head(7))


def run(df):
    weekend_sessions(df)
    no_weekends(df)
    days_yaer(df)
    history(df)


if __name__ == "__main__":
    df, _ = load_market_data()
    run(df)
