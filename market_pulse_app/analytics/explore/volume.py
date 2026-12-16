"""Объёмы(рекорды, оборот, выходные и будней, дни недели)."""

import pandas as pd

from analytics.data_loader import load_market_data
from analytics.explore import with_return


def record_volume(df: pd.DataFrame):
    d = df.reset_index()
    r = d.iloc[d["volume"].argmax()]
    print("Рекордный день по объёму")
    print(r["ticker"], r["date"].date(), "объём =", int(r["volume"]), "цена =", r["close"])


def turnover(df: pd.DataFrame):
    d = df.copy()
    d["turnover"] = d["volume"] * d["close"]
    d = d.reset_index()
    r = d.iloc[d["turnover"].argmax()]
    print("Рекордный день по обороту")
    print(r["ticker"], r["date"].date(), r["turnover"])


def weekend_workday(df: pd.DataFrame):
    d = with_return(df).reset_index()
    d["weekend"] = d["date"].dt.day_of_week > 4
    print("средний объём и доходность в выходные и будни")
    print(d.groupby("weekend")[["volume", "ret"]].mean())


def by_weekday(df: pd.DataFrame):
    d = with_return(df).reset_index()
    names = ["пн", "вт", "ср", "чт", "пт", "сб", "вс"]
    d["wd"] = d["date"].dt.day_of_week
    g = d.groupby("wd").agg(volume=("volume", "mean"), ret=("ret", "mean"))
    g.index = [names[i] for i in g.index]
    print("Средний объём и доходность по дням недели")
    print(g)


def run(df):
    record_volume(df)
    turnover(df)
    weekend_workday(df)
    by_weekday(df)


if __name__ == "__main__":
    df, _ = load_market_data()
    run(df)
