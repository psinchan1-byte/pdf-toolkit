"""Health check response schema."""

from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    """Schema for health endpoint response."""

    success: bool = Field(default=True, description="Service operational status")
    message: str = Field(
        default="PDF Toolkit API is running",
        description="Descriptive health status message",
    )
