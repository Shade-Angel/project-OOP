import pytest
from fastapi.testclient import TestClient
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from webapp import create_app
from webapp.core.database import get_db
from webapp.models import User


def test_id_unique(session: Session):
    """Тест проверяет, что public_id уникальны"""
    session.add(User(public_id="x"))
    session.add(User(public_id="x"))
    with pytest.raises(IntegrityError):
        session.commit()


def test_watchlist_client(session: Session, imported_data: dict[str, int]):
    """Тест проверяет регистрацию по cookie и изоляцию watchlist между разными пользователями"""
    app = create_app()
    app.dependency_overrides[get_db] = lambda: session
    with TestClient(app) as alice, TestClient(app) as bob:
        assert alice.post("/api/watchlist", json={"ticker": "SBER"}).status_code == 201
        assert [i["ticker"] for i in alice.get("/api/watchlist").json()] == ["SBER"]
        assert bob.get("/api/watchlist").json() == []
        assert bob.post("/api/watchlist", json={"ticker": "GAZP"}).status_code == 201
        assert [i["ticker"] for i in alice.get("/api/watchlist").json()] == ["SBER"]
    app.dependency_overrides.clear()
