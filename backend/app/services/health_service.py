"""Health check business logic service."""

import logging
from app.schemas.health import HealthResponse

logger = logging.getLogger(__name__)


class HealthService:
    """Service responsible for evaluating system health and readiness."""

    @staticmethod
    def get_system_health() -> HealthResponse:
        """Evaluate and return service health status."""
        return HealthResponse(
            success=True,
            message="PDF Toolkit API is running",
        )
