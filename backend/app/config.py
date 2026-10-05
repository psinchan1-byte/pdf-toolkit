"""Centralized configuration management for PDF Toolkit."""

from functools import lru_cache
from pathlib import Path
from typing import List, Union
from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables and .env file."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # Environment
    environment: str = Field(default="development", description="Runtime environment")

    # API Configuration
    api_host: str = Field(default="0.0.0.0", description="API host to bind")
    api_port: int = Field(default=8000, description="API port to listen on")
    api_prefix: str = Field(default="/api", description="Base prefix for API endpoints")
    api_title: str = Field(default="PDF Toolkit API", description="API documentation title")
    api_version: str = Field(default="1.0.0", description="API version")

    # CORS Configuration
    frontend_origins: Union[List[str], str] = Field(
        default=[
            "http://localhost:5173",
            "http://localhost:5174",
            "http://localhost:5175",
            "http://localhost:5176",
            "http://localhost:5177",
            "http://localhost:5178",
            "http://localhost:5179",
            "http://localhost:5180",
            "http://localhost:3000",
            "http://127.0.0.1:5173",
            "http://127.0.0.1:5174",
            "http://127.0.0.1:5175",
            "http://127.0.0.1:5176",
            "http://127.0.0.1:5177",
            "http://127.0.0.1:5178",
            "http://127.0.0.1:5179",
            "http://127.0.0.1:5180",
        ],
        description="Allowed CORS origins",
    )

    # File Security Configuration
    max_upload_size_mb: int = Field(
        default=50,
        description="Maximum file upload size in megabytes",
        ge=1,
        le=500,
    )
    temp_dir: Path = Field(
        default=Path("./temp_uploads"),
        description="Directory for temporary processing files",
    )
    tessdata_dir: Path = Field(
        default=Path("./tessdata"),
        description="Directory containing OCR language traineddata models",
    )

    @field_validator("frontend_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: Union[str, List[str]]) -> List[str]:
        """Parse comma-separated string into a list of origins."""
        if isinstance(value, str):
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value

    @field_validator("frontend_origins")
    @classmethod
    def validate_production_cors(cls, origins: List[str], info) -> List[str]:
        """Disallow wildcard CORS in production."""
        # Note: info.data may not have environment if not parsed yet, check safely
        env = info.data.get("environment", "development").lower()
        if env == "production":
            if "*" in origins:
                raise ValueError("Wildcard CORS ('*') is strictly prohibited in production mode.")
        return origins

    @property
    def max_upload_size_bytes(self) -> int:
        """Calculate max upload size in bytes."""
        return self.max_upload_size_mb * 1024 * 1024

    @property
    def is_production(self) -> bool:
        """Check if running in production."""
        return self.environment.lower() == "production"

    @property
    def is_development(self) -> bool:
        """Check if running in development."""
        return self.environment.lower() in ("development", "dev")


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Get cached application settings instance."""
    return Settings()
