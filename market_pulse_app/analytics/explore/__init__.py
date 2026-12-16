import pandas as pd


def with_return(df: pd.DataFrame) -> pd.DataFrame:
    out = df.sort_index().copy()
    out['ret'] = out.groupby('ticker')['close'].pct_change()
    return out


def wide(df: pd.DataFrame, column: str = 'close') -> pd.DataFrame:
    return df.reset_index().pivot_table(values=column, index='date', columns='ticker')
