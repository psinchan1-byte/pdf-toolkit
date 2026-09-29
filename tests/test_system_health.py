"""System-level integration tests for PDF Toolkit."""

from fastapi.testclient import TestClient
from app.main import app


def test_integration_health_endpoint() -> None:
    """End-to-end integration test verifying health endpoint."""
    with TestClient(app) as client:
        response = client.get("/api/health")
        assert response.status_code == 200
        payload = response.json()
        assert payload == {
            "success": True,
            "message": "PDF Toolkit API is running",
        }
