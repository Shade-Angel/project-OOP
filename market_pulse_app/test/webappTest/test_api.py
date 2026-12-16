from fastapi.testclient import TestClient

from webapp import create_app


def test_health_ok():
    client = TestClient(create_app())
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_route_404():
    client = TestClient(create_app())
    assert client.get("/api/unknown").status_code == 404
