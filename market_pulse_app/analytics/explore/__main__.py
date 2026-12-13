from analytics.data_loader import load_market_data
from analytics.explore import market, returns, sessions, volume


def main():
    df, _ = load_market_data()
    print('Записей = ', len(df))
    print('бумаг', df['ticker'].nunique())
    for mod in (returns, volume, sessions, market):
        print("")
        print("")
        print(mod.__doc__)
        print("")
        print('-' * 50)
        mod.run(df)


if __name__ == '__main__':
    main()
