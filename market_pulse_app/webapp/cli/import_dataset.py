import argparse

import pandas as pd
from sqlalchemy import insert, text
from sqlalchemy.orm import Session

from analytics.data_loader import load_market_data
from webapp.core.database import Base, SessionLocal, engine
from webapp.models import Asset, Quote, User, WatchlistItem

BATCH_SIZE = 5000


def import_assets(session: Session, assets_meta: list[dict]) -> dict[str, int]:
    ids = {}
    for meta in assets_meta:
        asset = Asset(
            ticker=meta["ticker"],
            name=meta.get("name", meta["ticker"]),
            sector=meta.get("sector", "Unknown"),
        )
        session.add(asset)
        session.flush()
        ids[asset.ticker] = asset.id

    return ids


def import_quotes(session: Session, df: pd.DataFrame, ids: dict[str, int]) -> int:
    data = df.reset_index()
    dates = pd.to_datetime(data["date"]).dt.date

    rows = [
        {
            "asset_id": ids[str(ticker)],
            "date": dt,
            "close": float(close),
            "volume": int(volume),
        }
        for ticker, dt, close, volume in zip(data["ticker"], dates, data["close"], data["volume"], strict=True)
    ]

    total = 0
    for start in range(0, len(rows), BATCH_SIZE):
        batch = rows[start : start + BATCH_SIZE]
        session.execute(insert(Quote), batch)
        total += len(batch)
    return total


def _sync_users_sequence(session: Session) -> None:
    if engine.dialect.name != "postgresql":
        return
    session.execute(
        text("SELECT setval(pg_get_serial_sequence('users', 'id'), (SELECT COALESCE(MAX(id), 1) FROM users))")
    )
    session.commit()


def main() -> None:
    parser = argparse.ArgumentParser(description="Импорт данных в БД")
    parser.add_argument("--force", action="store_true", help="очистить таблицы и заново импортировать")
    args = parser.parse_args()
    Base.metadata.create_all(engine)

    with SessionLocal() as session:
        if session.get(User, 1) is None:
            session.add(User(id=1, public_id="legacy-demo"))
            session.commit()
        _sync_users_sequence(session)
        if args.force:
            session.query(WatchlistItem).delete()
            session.query(Quote).delete()
            session.query(Asset).delete()
            session.commit()
        elif session.query(Quote).count() > 0:
            print("Котировки уже в БД. Нужна перезапись.")
            return

        df, asset_meta = load_market_data()
        ids = import_assets(session, asset_meta)
        count = import_quotes(session, df, ids)
        session.commit()
        print(f"Импортированы активы и котировки: {len(ids)} активов, {count} котировок")


if __name__ == "__main__":
    main()
