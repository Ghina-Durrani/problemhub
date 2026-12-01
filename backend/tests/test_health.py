from fastapi.testclient import TestClient


def test_health_ok(client: TestClient) -> None:
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}


def test_unknown_route_404(client: TestClient) -> None:
    assert client.get("/api/v1/does-not-exist").status_code == 404
