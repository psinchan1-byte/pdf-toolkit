"""FastAPI route handlers for PDF Security tools: Protect and Unlock.

Exposes REST endpoints for:
- POST /api/pdf/protect
- POST /api/pdf/unlock
"""

import logging
from pathlib import Path
from fastapi import APIRouter, UploadFile, File, Form, status
from fastapi.responses import FileResponse
from starlette.background import BackgroundTask

from app.dependencies import SettingsDep, SecurityServiceDep
from app.utils.file_utils import (
    get_safe_temp_directory,
    save_upload_file_securely,
    cleanup_directory,
)
from app.core.exceptions import (
    FileValidationError,
    PasswordMismatchError,
    InvalidPasswordError,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/pdf", tags=["PDF Security"])


# -------------------------------------------------------------
# 1. Protect PDF
# -------------------------------------------------------------
@router.post(
    "/protect",
    status_code=status.HTTP_200_OK,
    summary="Encrypt and Password-Protect PDF",
    description="Secures a PDF document with AES-256 encryption requiring a password to open.",
)
async def protect_pdf_endpoint(
    file: UploadFile = File(..., description="PDF document to protect"),
    password: str = Form(..., description="User password required to open the PDF"),
    confirm_password: str = Form(..., description="Confirmation of the password"),
    settings: SettingsDep = None,
    security_service: SecurityServiceDep = None,
):
    """Encrypt a PDF with AES-256 password protection."""
    job_dir = get_safe_temp_directory(settings.temp_dir)

    try:
        saved_pdf = await save_upload_file_securely(
            file,
            job_dir,
            settings.max_upload_size_bytes,
            allowed_extensions={".pdf"},
        )

        output_path = job_dir / "protected.pdf"

        security_service.protect_pdf(
            pdf_path=saved_pdf,
            output_path=output_path,
            password=password,
            confirm_password=confirm_password,
        )

        return FileResponse(
            path=output_path,
            media_type="application/pdf",
            filename="protected.pdf",
            background=BackgroundTask(cleanup_directory, job_dir),
        )

    except Exception:
        cleanup_directory(job_dir)
        raise


# -------------------------------------------------------------
# 2. Unlock PDF
# -------------------------------------------------------------
@router.post(
    "/unlock",
    status_code=status.HTTP_200_OK,
    summary="Decrypt and Unlock PDF",
    description="Removes password protection from an authorized PDF document given the valid password.",
)
async def unlock_pdf_endpoint(
    file: UploadFile = File(..., description="Encrypted PDF document to unlock"),
    password: str = Form(..., description="Password to authenticate and decrypt the document"),
    settings: SettingsDep = None,
    security_service: SecurityServiceDep = None,
):
    """Authenticate and remove password protection from a PDF."""
    job_dir = get_safe_temp_directory(settings.temp_dir)

    try:
        saved_pdf = await save_upload_file_securely(
            file,
            job_dir,
            settings.max_upload_size_bytes,
            allowed_extensions={".pdf"},
        )

        output_path = job_dir / "unlocked.pdf"

        security_service.unlock_pdf(
            pdf_path=saved_pdf,
            output_path=output_path,
            password=password,
        )

        return FileResponse(
            path=output_path,
            media_type="application/pdf",
            filename="unlocked.pdf",
            background=BackgroundTask(cleanup_directory, job_dir),
        )

    except Exception:
        cleanup_directory(job_dir)
        raise
