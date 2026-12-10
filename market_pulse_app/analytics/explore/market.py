'''Рынок'''
import pandas as pd
from analytics.data_loader import load_market_data
from analytics.explore import with_return, wide


def moves(df: pd.DataFrame):
    p = with_return(df).reset_index().pivot_table(values='ret', index='date', columns='ticker')
    down = (p < 0).sum(axis=1) 
    up = (p > 0).sum(axis=1)
    bad = down[down >= 20]
    good = up[up >= 20]
    print('Дни, когда упали почти все')
    print('всего: ', len(bad), [str(x.date()) for x in bad.index[:10]])
    print("")
    print("Дни, когда выросли почти все")
    print('всего: ', len(good), [str(x.date()) for x in good.index[:10]])


def gaps(df: pd.DataFrame):
    d = df.reset_index().sort_values(['ticker', 'date']).copy()
    d['gap'] = d['open'] / d.groupby('ticker')['close'].shift() - 1
    d = d.dropna(subset=['gap'])
    up = d.iloc[d['gap'].argmax()]
    down = d.iloc[d['gap'].argmin()]
    print('Самая большая разница в плюс')
    print(up['ticker'], up['date'].date(), '  |  ', up['gap'])
    print("")
    print('Самая большая разница в минус')
    print(down['ticker'], down['date'].date(), '  |  ', down['gap'])


def nothing(df: pd.DataFrame):
    print('Дни без движения')
    print('всего: ', int((df['close'] == df['open']).sum()))


def day_range(df: pd.DataFrame):
    d = df.reset_index().copy()
    d['range'] = (d['high'] - d['low']) / d['close']
    r = d.iloc[d['range'].argmax()]
    print('Самых большой размах')
    print(r['ticker'], r['date'].date(), '  |  ', r['range'])


def correlation(df: pd.DataFrame):
    corr = wide(df).pct_change().corr()
    tickers = list(corr.columns)
    vals = corr.to_numpy()
    pairs = []
    for i in range(len(tickers)):
        for j in range(i + 1, len(tickers)):
            value = vals[i, j]
            if pd.notna(value):
                pairs.append((tickers[i], tickers[j], float(value)))
    pairs.sort(key=lambda x: x[2], reverse=True)
    print('Самые коррелированные пары')
    for a, b, v in pairs[:5]:
        print(f'{a} - {b}:  {v}')


def prices(df: pd.DataFrame):
    last = df.sort_index().groupby('ticker')['close'].last().sort_values()
    print('Самые дешевые акции')
    print(last.head(3))
    print('')
    print('Самые дорогие')
    print(last.tail(3))



def run(df):
    moves(df)
    gaps(df)
    nothing(df)
    day_range(df)
    correlation(df)
    prices(df)


if __name__ == '__main__': 
    df, _ = load_market_data()
    run(df)