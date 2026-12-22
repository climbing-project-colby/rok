from fastapi.testclient import TestClient

from app import web


def test_health() -> None:
    response = TestClient(web).get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
