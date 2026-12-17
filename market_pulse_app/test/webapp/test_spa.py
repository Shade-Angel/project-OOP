import pytest
from fastapi.testclient import TestClient

from webapp import create_app
from webapp.spa import FRONTEND_DIST

pytestmark = pytest.mark.skipif(not FRONTEND_DIST.exists(), reason="frontend/dist не сделан")


def test_spa_route():
    client = TestClient(create_app())
    response = client.get("/watchlist")
    assert response.status_code == 200
    assert "text/html" in response.headers["content-type"]


def test_unknown_api_404():
    client = TestClient(create_app())
    assert client.get("/api/unknown").status_code == 404
