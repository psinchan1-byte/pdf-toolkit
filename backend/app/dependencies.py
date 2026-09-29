"""FastAPI dependency injection providers."""

from typing import Annotated
from fastapi import Depends
from app.config import Settings, get_settings
from app.services.health_service import HealthService
from app.services.organization_service import OrganizationService
from app.services.conversion_service import ConversionService

# Dependency Type Aliases
SettingsDep = Annotated[Settings, Depends(get_settings)]


def get_health_service() -> HealthService:
    """Provide HealthService instance."""
    return HealthService()


HealthServiceDep = Annotated[HealthService, Depends(get_health_service)]


def get_organization_service() -> OrganizationService:
    """Provide OrganizationService instance."""
    return OrganizationService()


OrganizationServiceDep = Annotated[OrganizationService, Depends(get_organization_service)]


def get_conversion_service() -> ConversionService:
    """Provide ConversionService instance."""
    return ConversionService()


ConversionServiceDep = Annotated[ConversionService, Depends(get_conversion_service)]

