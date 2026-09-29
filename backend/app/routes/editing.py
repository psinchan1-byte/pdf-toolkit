"""FastAPI route handlers for PDF editing, information, and comparison tools.

Exposes REST endpoints for:
- POST /api/pdf/watermark: Add text or image watermark
- POST /api/pdf/page-numbers: Stamp page numbering
- POST /api/pdf/metadata: Inspect authentic document metadata
- POST /api/pdf/compare: Structural and textual comparison between two PDFs
"""

import logging
from pathlib import Path
from typing import Optional
from fastapi import APIRouter, UploadFile, File, Form, status
from fastapi.responses import FileResponse, JSONResponse
from starlette.background import BackgroundTask

from app.dependencies import SettingsDep, EditingServiceDep
from app.utils.file_utils import (
    get_safe_temp_directory,
    save_upload_file_securely,
    cleanup_directory,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/pdf", tags=["PDF Editing & Inspection"])


# -------------------------------------------------------------
# 1. Add Watermark
# -------------------------------------------------------------
@router.post(
    "/watermark",
    response_class=FileResponse,
    status_code=status.HTTP_200_OK,
    summary="Add Watermark to PDF",
    description="Stamps custom text or image watermark onto all or selected pages with opacity, angle, and alignment controls.",
)
async def watermark_pdf_endpoint(
    file: UploadFile = File(..., description="Source PDF document"),
    text: Optional[str] = Form(None, description="Watermark text content"),
    image: Optional[UploadFile] = File(None, description="Watermark image file (PNG, JPG)"),
    font_size: int = Form(36, description="Font size in points"),
    opacity: float = Form(0.3, description="Opacity (0.05 to 1.0)"),
    rotation: int = Form(45, description="Rotation angle in degrees (0-360)"),
    position: str = Form("center", description="Alignment: 'center', 'top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'"),
    pages: Optional[str] = Form(None, description="Target pages ('all' or e.g. '1, 3-5')"),
    settings: SettingsDep = None,
    editing_service: EditingServiceDep = None,
):
    """Apply text or image watermark to PDF pages."""
    job_dir = get_safe_temp_directory(settings.temp_dir)

    try:
        saved_pdf = await save_upload_file_securely(
            file,
            job_dir,
            settings.max_upload_size_bytes,
            allowed_extensions={".pdf"},
        )

        saved_image_path = None
        if image and image.filename:
            saved_image_path = await save_upload_file_securely(
                image,
                job_dir,
                settings.max_upload_size_bytes,
                allowed_extensions={".png", ".jpg", ".jpeg"},
            )

        output_path = job_dir / "watermarked.pdf"
        editing_service.add_watermark(
            saved_pdf,
            output_path,
            text=text,
            image_path=saved_image_path,
            font_size=font_size,
            opacity=opacity,
            rotation=rotation,
            position=position,
            pages=pages,
        )

        return FileResponse(
            path=output_path,
            filename="watermarked.pdf",
            media_type="application/pdf",
            background=BackgroundTask(cleanup_directory, job_dir),
        )

    except Exception:
        cleanup_directory(job_dir)
        raise


# -------------------------------------------------------------
# 2. Add Page Numbers
# -------------------------------------------------------------
@router.post(
    "/page-numbers",
    response_class=FileResponse,
    status_code=status.HTTP_200_OK,
    summary="Add Page Numbers to PDF",
    description="Stamps page numbers onto PDF pages with customizable positioning, starting number offset, and format template.",
)
async def page_numbers_endpoint(
    file: UploadFile = File(..., description="Source PDF document"),
    position: str = Form("bottom-center", description="Placement: 'bottom-center', 'bottom-right', 'bottom-left', 'top-center', 'top-right', 'top-left'"),
    font_size: int = Form(10, description="Font size in points"),
    starting_number: int = Form(1, description="Starting page index number"),
    pages: Optional[str] = Form(None, description="Optional page selection (e.g. '1-10')"),
    format_string: str = Form("Page {n}", description="Template string containing '{n}' and optional '{total}'"),
    settings: SettingsDep = None,
    editing_service: EditingServiceDep = None,
):
    """Stamp page numbers on designated PDF pages."""
    job_dir = get_safe_temp_directory(settings.temp_dir)

    try:
        saved_pdf = await save_upload_file_securely(
            file,
            job_dir,
            settings.max_upload_size_bytes,
            allowed_extensions={".pdf"},
        )

        output_path = job_dir / "numbered.pdf"
        editing_service.add_page_numbers(
            saved_pdf,
            output_path,
            position=position,
            font_size=font_size,
            starting_number=starting_number,
            pages=pages,
            format_string=format_string,
        )

        return FileResponse(
            path=output_path,
            filename="numbered.pdf",
            media_type="application/pdf",
            background=BackgroundTask(cleanup_directory, job_dir),
        )

    except Exception:
        cleanup_directory(job_dir)
        raise


# -------------------------------------------------------------
# 3. PDF Metadata
# -------------------------------------------------------------
@router.post(
    "/metadata",
    status_code=status.HTTP_200_OK,
    summary="Inspect PDF Metadata",
    description="Reads and returns structured document properties: Title, Author, Creator, Producer, PDF Version, Page Count, and timestamps.",
)
async def pdf_metadata_endpoint(
    file: UploadFile = File(..., description="PDF document to inspect"),
    settings: SettingsDep = None,
    editing_service: EditingServiceDep = None,
):
    """Inspect and extract document metadata."""
    job_dir = get_safe_temp_directory(settings.temp_dir)

    try:
        saved_pdf = await save_upload_file_securely(
            file,
            job_dir,
            settings.max_upload_size_bytes,
            allowed_extensions={".pdf"},
        )

        meta = editing_service.get_metadata(
            saved_pdf,
            original_filename=file.filename,
        )

        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content={"success": True, "metadata": meta},
            background=BackgroundTask(cleanup_directory, job_dir),
        )

    except Exception:
        cleanup_directory(job_dir)
        raise


# -------------------------------------------------------------
# 4. Compare PDF
# -------------------------------------------------------------
@router.post(
    "/compare",
    status_code=status.HTTP_200_OK,
    summary="Compare Two PDF Documents",
    description="Performs structural, textual, and metadata comparison between PDF A and PDF B.",
)
async def compare_pdfs_endpoint(
    file_a: UploadFile = File(..., description="First PDF document (PDF A)"),
    file_b: UploadFile = File(..., description="Second PDF document (PDF B)"),
    settings: SettingsDep = None,
    editing_service: EditingServiceDep = None,
):
    """Compare two PDF files across page counts, text differences, and metadata."""
    job_dir = get_safe_temp_directory(settings.temp_dir)

    try:
        saved_a = await save_upload_file_securely(
            file_a,
            job_dir,
            settings.max_upload_size_bytes,
            allowed_extensions={".pdf"},
        )
        saved_b = await save_upload_file_securely(
            file_b,
            job_dir,
            settings.max_upload_size_bytes,
            allowed_extensions={".pdf"},
        )

        comparison = editing_service.compare_pdfs(
            saved_a,
            saved_b,
            filename_a=file_a.filename or "PDF A",
            filename_b=file_b.filename or "PDF B",
        )

        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content={"success": True, "comparison": comparison, **comparison},
            background=BackgroundTask(cleanup_directory, job_dir),
        )

    except Exception:
        cleanup_directory(job_dir)
        raise


# -------------------------------------------------------------
# 5. Add Text
# -------------------------------------------------------------
@router.post(
    "/add-text",
    response_class=FileResponse,
    status_code=status.HTTP_200_OK,
    summary="Add Text to PDF",
    description="Inserts custom text at specific coordinates on a selected PDF page.",
)
async def add_text_endpoint(
    file: UploadFile = File(..., description="Target PDF document"),
    text: str = Form(..., description="Text content to insert"),
    page: int = Form(1, description="Target page number (1-indexed)"),
    x: float = Form(72.0, description="Horizontal coordinate from left margin in points"),
    y: float = Form(72.0, description="Vertical coordinate from top margin in points"),
    font_size: float = Form(16.0, description="Font size in points"),
    font: str = Form("helv", description="Font name ('helv', 'times', 'couri')"),
    opacity: float = Form(1.0, description="Opacity (0.0 to 1.0)"),
    color: str = Form("#000000", description="Hex color code (e.g. #000000)"),
    settings: SettingsDep = None,
    editing_service: EditingServiceDep = None,
):
    """Insert text at specified coordinates on a PDF page."""
    job_dir = get_safe_temp_directory(settings.temp_dir)

    try:
        saved_pdf = await save_upload_file_securely(
            file,
            job_dir,
            settings.max_upload_size_bytes,
            allowed_extensions={".pdf"},
        )

        output_path = job_dir / "edited.pdf"
        editing_service.add_text(
            pdf_path=saved_pdf,
            output_path=output_path,
            text=text,
            page_number=page,
            x=x,
            y=y,
            font_size=font_size,
            font=font,
            opacity=opacity,
            color=color,
        )

        return FileResponse(
            path=output_path,
            filename="edited.pdf",
            media_type="application/pdf",
            background=BackgroundTask(cleanup_directory, job_dir),
        )

    except Exception:
        cleanup_directory(job_dir)
        raise


# -------------------------------------------------------------
# 6. Add Image
# -------------------------------------------------------------
@router.post(
    "/add-image",
    response_class=FileResponse,
    status_code=status.HTTP_200_OK,
    summary="Add Image to PDF",
    description="Embeds a PNG, JPG, or JPEG image at specified coordinates and dimensions on a selected PDF page.",
)
async def add_image_endpoint(
    file: UploadFile = File(..., description="Target PDF document"),
    image: UploadFile = File(..., description="Image to embed (PNG, JPG, JPEG)"),
    page: int = Form(1, description="Target page number (1-indexed)"),
    x: float = Form(72.0, description="Horizontal coordinate from left margin in points"),
    y: float = Form(72.0, description="Vertical coordinate from top margin in points"),
    width: Optional[float] = Form(None, description="Image width in points (optional)"),
    height: Optional[float] = Form(None, description="Image height in points (optional)"),
    rotation: float = Form(0.0, description="Rotation angle in degrees"),
    settings: SettingsDep = None,
    editing_service: EditingServiceDep = None,
):
    """Embed an image onto a PDF page."""
    job_dir = get_safe_temp_directory(settings.temp_dir)

    try:
        saved_pdf = await save_upload_file_securely(
            file,
            job_dir,
            settings.max_upload_size_bytes,
            allowed_extensions={".pdf"},
        )

        saved_image = await save_upload_file_securely(
            image,
            job_dir,
            settings.max_upload_size_bytes,
            allowed_extensions={".png", ".jpg", ".jpeg"},
        )

        output_path = job_dir / "edited.pdf"
        editing_service.add_image(
            pdf_path=saved_pdf,
            image_path=saved_image,
            output_path=output_path,
            page_number=page,
            x=x,
            y=y,
            width=width,
            height=height,
            rotation=rotation,
        )

        return FileResponse(
            path=output_path,
            filename="edited.pdf",
            media_type="application/pdf",
            background=BackgroundTask(cleanup_directory, job_dir),
        )

    except Exception:
        cleanup_directory(job_dir)
        raise

