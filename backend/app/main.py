"""Main application entry point for PDF Toolkit backend."""

import logging
from contextlib import asynccontextmanager
from typing import AsyncGenerator
from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.config import get_settings
from app.core.exceptions import PDFToolkitException
from app.routes.health import router as health_router
from app.routes.organization import router as organization_router
from app.routes.conversion import router as conversion_router
from app.routes.optimization import router as optimization_router
from app.routes.editing import router as editing_router
from app.routes.security import router as security_router

# Configure root logger
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger("pdf_toolkit")


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Application lifespan manager to initialize resources on startup and clean up on shutdown."""
    settings = get_settings()
    logger.info(f"Starting PDF Toolkit API in [{settings.environment}] mode...")

    # Ensure temporary uploads directory exists
    settings.temp_dir.mkdir(parents=True, exist_ok=True)
    logger.info(f"Ensured temporary directory at: {settings.temp_dir.resolve()}")

    # Ensure TESSDATA_PREFIX is configured for PyMuPDF OCR engine
    if settings.tessdata_dir.exists():
        import os
        os.environ["TESSDATA_PREFIX"] = str(settings.tessdata_dir.resolve())
        logger.info(f"Configured TESSDATA_PREFIX at: {settings.tessdata_dir.resolve()}")

    yield

    logger.info("Shutting down PDF Toolkit API...")


def create_application() -> FastAPI:
    """Factory creating and configuring the FastAPI instance."""
    settings = get_settings()

    app = FastAPI(
        title=settings.api_title,
        version=settings.api_version,
        description="High-performance, secure backend REST API for PDF Toolkit SaaS.",
        lifespan=lifespan,
        docs_url="/docs" if not settings.is_production else None,
        redoc_url="/redoc" if not settings.is_production else None,
    )

    # Configure CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.frontend_origins,
        allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allow_headers=["*"],
        expose_headers=["*"],
    )

    # -------------------------------------------------------------
    # Exception Handlers
    # -------------------------------------------------------------

    @app.exception_handler(PDFToolkitException)
    async def pdf_toolkit_exception_handler(request: Request, exc: PDFToolkitException) -> JSONResponse:
        """Handle custom application domain exceptions."""
        logger.warning(f"Domain error [{exc.error_code}]: {exc.message} (Path: {request.url.path})")
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "success": False,
                "error": {
                    "code": exc.error_code,
                    "message": exc.message,
                    "details": exc.details or None,
                },
            },
        )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
        """Handle incoming request schema validation errors."""
        errors = [
            {"field": " -> ".join(str(loc) for loc in err.get("loc", [])), "message": err.get("msg")}
            for err in exc.errors()
        ]
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            content={
                "success": False,
                "error": {
                    "code": "VALIDATION_ERROR",
                    "message": "The request payload failed validation.",
                    "details": {"validation_errors": errors},
                },
            },
        )

    @app.exception_handler(StarletteHTTPException)
    async def http_exception_handler(request: Request, exc: StarletteHTTPException) -> JSONResponse:
        """Handle standard HTTP status exceptions."""
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "success": False,
                "error": {
                    "code": f"HTTP_{exc.status_code}",
                    "message": exc.detail if isinstance(exc.detail, str) else "HTTP Request Error",
                    "details": None,
                },
            },
        )

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
        """Catch unhandled server errors without leaking internals/stack traces."""
        logger.exception(f"Unhandled server error on {request.url.path}: {exc}")
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "success": False,
                "error": {
                    "code": "INTERNAL_SERVER_ERROR",
                    "message": "An unexpected error occurred while processing your request. Please try again later.",
                    "details": None,
                },
            },
        )

    # -------------------------------------------------------------
    # Route Registration
    # -------------------------------------------------------------
    app.include_router(health_router, prefix=settings.api_prefix)
    app.include_router(organization_router, prefix=settings.api_prefix)
    app.include_router(conversion_router, prefix=settings.api_prefix)
    app.include_router(optimization_router, prefix=settings.api_prefix)
    app.include_router(editing_router, prefix=settings.api_prefix)
    app.include_router(security_router, prefix=settings.api_prefix)

    @app.get("/", tags=["Root"])
    async def root():
        """Root API information endpoint."""
        return {
            "name": settings.api_title,
            "version": settings.api_version,
            "status": "online",
            "docs": "/docs" if not settings.is_production else "Disabled in production",
        }

    return app


app = create_application()
