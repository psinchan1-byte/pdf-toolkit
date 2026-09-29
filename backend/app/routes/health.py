"""Health check API routes."""

from fastapi import APIRouter, status
from app.schemas.health import HealthResponse
from app.dependencies import HealthServiceDep

router = APIRouter(tags=["Health"])


@router.get(
    "/health",
    response_model=HealthResponse,
    status_code=status.HTTP_200_OK,
    summary="Service Health Check",
    description="Returns the operational status of the PDF Toolkit API service.",
)
async def get_health(health_service: HealthServiceDep) -> HealthResponse:
    """Check API service health status."""
    return health_service.get_system_health()
