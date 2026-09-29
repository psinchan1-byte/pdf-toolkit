"""FastAPI route handlers for PDF optimization tools.

Exposes REST endpoints for:
- POST /api/pdf/compress: Streamlined PDF optimization and compression
"""

import logging
from pathlib import Path
from fastapi import APIRouter, UploadFile, File, Form, status
from fastapi.responses import FileResponse
from starlette.background import BackgroundTask

from app.dependencies import SettingsDep, OptimizationServiceDep
from app.utils.file_utils import (
    get_safe_temp_directory,
    save_upload_file_securely,
    cleanup_directory,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/pdf", tags=["PDF Optimization"])


# -------------------------------------------------------------
# 1. Compress PDF
# -------------------------------------------------------------
@router.post(
    "/compress",
    response_class=FileResponse,
    status_code=status.HTTP_200_OK,
    summary="Compress PDF Document",
    description="Optimizes PDF streams, deduplicates objects, and downsamples high-resolution images according to compression level ('low', 'medium', 'high').",
)
async def compress_pdf_endpoint(
    file: UploadFile = File(..., description="PDF document to optimize"),
    compression_level: str = Form("medium", description="Optimization intensity: 'low', 'medium', or 'high'"),
    settings: SettingsDep = None,
    opt_service: OptimizationServiceDep = None,
):
    """Compress and optimize uploaded PDF, returning size metrics in headers."""
    job_dir = get_safe_temp_directory(settings.temp_dir)

    try:
        saved_pdf = await save_upload_file_securely(
            file,
            job_dir,
            settings.max_upload_size_bytes,
            allowed_extensions={".pdf"},
        )

        output_path = job_dir / "compressed.pdf"
        metrics = opt_service.compress_pdf(
            saved_pdf,
            output_path,
            compression_level=compression_level,
        )

        headers = {
            "X-Original-Size": str(metrics["original_size"]),
            "X-Compressed-Size": str(metrics["compressed_size"]),
            "X-Reduction-Percentage": f"{metrics['reduction_percentage']:.2f}%",
            "X-Reduction-Bytes": str(metrics["reduction_bytes"]),
            "Access-Control-Expose-Headers": "X-Original-Size, X-Compressed-Size, X-Reduction-Percentage, X-Reduction-Bytes",
        }

        return FileResponse(
            path=output_path,
            filename="compressed.pdf",
            media_type="application/pdf",
            headers=headers,
            background=BackgroundTask(cleanup_directory, job_dir),
        )

    except Exception:
        cleanup_directory(job_dir)
        raise
