"""FastAPI dependency injection providers."""

from typing import Annotated
from fastapi import Depends
from app.config import Settings, get_settings
from app.services.health_service import HealthService
from app.services.organization_service import OrganizationService
from app.services.conversion_service import ConversionService
from app.services.optimization_service import OptimizationService
from app.services.editing_service import EditingService
from app.services.security_service import SecurityService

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


def get_optimization_service() -> OptimizationService:
    """Provide OptimizationService instance."""
    return OptimizationService()


OptimizationServiceDep = Annotated[OptimizationService, Depends(get_optimization_service)]


def get_editing_service() -> EditingService:
    """Provide EditingService instance."""
    return EditingService()


EditingServiceDep = Annotated[EditingService, Depends(get_editing_service)]


def get_security_service() -> SecurityService:
    """Provide SecurityService instance."""
    return SecurityService()


SecurityServiceDep = Annotated[SecurityService, Depends(get_security_service)]


