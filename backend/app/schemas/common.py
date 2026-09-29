"""Common response and error schemas."""

from typing import Any, Dict, Optional, Generic, TypeVar
from pydantic import BaseModel, Field

T = TypeVar("T")


class ErrorDetail(BaseModel):
    """Detailed error object returned on API failures."""

    code: str = Field(..., description="Machine-readable error identifier")
    message: str = Field(..., description="Human-readable error description")
    details: Optional[Dict[str, Any]] = Field(
        default=None, description="Optional diagnostic details"
    )


class ErrorResponse(BaseModel):
    """Standard error response structure."""

    success: bool = Field(default=False, description="Always false for error responses")
    error: ErrorDetail = Field(..., description="Error payload details")


class ApiResponse(BaseModel, Generic[T]):
    """Standard generic envelope for successful API responses."""

    success: bool = Field(default=True, description="Indicates operation success")
    message: Optional[str] = Field(default=None, description="Informational message")
    data: Optional[T] = Field(default=None, description="Response payload")
