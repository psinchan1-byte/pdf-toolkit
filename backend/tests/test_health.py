"""Automated tests for health check endpoint."""

from fastapi.testclient import TestClient


def test_health_check_returns_200_and_success(client: TestClient) -> None:
    """Verify that GET /api/health returns HTTP 200 and success is true."""
    response = client.get("/api/health")

    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["message"] == "PDF Toolkit API is running"


def test_root_endpoint_returns_info(client: TestClient) -> None:
    """Verify that GET / returns API metadata."""
    response = client.get("/")

    assert response.status_code == 200
    data = response.json()
    assert "name" in data
    assert data["status"] == "online"
