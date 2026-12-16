from sqlalchemy.orm import Session

from webapp import repositories
from webapp.services.assets import asset_summary


def watchlist(session: Session, user_id: int = 1) -> list[dict]:
    result: list[dict] = []

    for item in repositories.list_watchlist_item(session, user_id):
        summary = asset_summary(session, item.asset.ticker)
        if summary is not None:
            result.append(summary)

    return result


def watchlist_add(session: Session, ticker: str, user_id: int = 1) -> dict | None:
    """Добавление, повтор не создаёт дубль. None, если тикер неизвестен."""
    asset = repositories.get_ticker_asset(session, ticker)
    if asset is None:
        return None
    if repositories.get_watchlist_item(session, ticker, user_id) is None:
        repositories.add_watchlist_item(session, asset.id, user_id)
        session.commit()
    return asset_summary(session, ticker)


def watchlist_remove(session: Session, ticker: str, user_id: int = 1) -> bool:
    item = repositories.get_watchlist_item(session, ticker, user_id)
    if item is None:
        return False
    repositories.delete_watchlist_item(session, item)
    session.commit()
    return True
