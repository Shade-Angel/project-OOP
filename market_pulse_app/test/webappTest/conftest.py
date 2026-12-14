from collections.abc import Callable, Generator
from typing import Any

import pandas as pd
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from webapp import create_app
from webapp.cli.import_dataset import import_assets, import_quotes
from webapp.core.database import Base, get_db
from webapp.models import Asset


@pytest.fixture
def session():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    TestingSession = sessionmaker(bind=engine)
    db = TestingSession()
    try:
        yield db
    finally:
        db.close()
        engine.dispose()


@pytest.fixture
def saved_asset(session: Session) -> Asset:
    """Создаёт и сохраняет в БД базовый актив SBER."""
    asset = Asset(ticker="SBER", name="Сбербанк", sector="Финансы")
    session.add(asset)
    session.flush()
    return asset


@pytest.fixture
def imported_data(session: Session) -> dict[str, int]:
    """Импортирует тестовые активы и 4 котировки в БД и возвращает словарь ids."""
    meta = [
        {"ticker": "SBER", "name": "Сбербанк", "sector": "Финансы"},
        {"ticker": "GAZP", "name": "Газпром", "sector": "Нефть и газ"},
    ]
    df = pd.DataFrame(
        {
            "date": pd.to_datetime(["2024-01-02", "2024-01-03"] * 2),
            "ticker": ["SBER", "SBER", "GAZP", "GAZP"],
            "close": [100.0, 101.5, 150.0, 149.0],
            "volume": [1000, 1100, 2000, 2100],
        }
    ).set_index("date")

    ids = import_assets(session, meta)
    import_quotes(session, df, ids)
    session.commit()
    return ids


@pytest.fixture
def client(session: Session) -> Generator[TestClient, None, None]:
    """
    Создаёт тестовый HTTP-клиент FastAPI с подменой зависимости БД
    на изолированную тестовую сессию.
    """
    app = create_app()
    app.dependency_overrides[get_db] = lambda: session
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture
def get_json(client: TestClient) -> Callable[..., Any]:
    """Выполняет GET-запрос, проверяет статус 200 и возвращает тело ответа."""

    def _request(url: str, **params: Any) -> Any:
        response = client.get(url, params=params or None)
        assert response.status_code == 200
        return response.json()

    return _request
