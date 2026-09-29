"""FastAPI route handlers for PDF organization tools.

Exposes REST endpoints for:
- POST /api/pdf/merge
- POST /api/pdf/split
- POST /api/pdf/extract
- POST /api/pdf/delete-pages
- POST /api/pdf/rotate
- POST /api/pdf/reorder
- POST /api/pdf/preview-pages
"""

import logging
from pathlib import Path
from typing import List, Optional
from fastapi import APIRouter, UploadFile, File, Form, status
from fastapi.responses import FileResponse, JSONResponse
from starlette.background import BackgroundTask

from app.dependencies import SettingsDep, OrganizationServiceDep
from app.utils.file_utils import (
    get_safe_temp_directory,
    save_upload_file_securely,
    cleanup_directory,
)
from app.core.exceptions import (
    FileValidationError,
    NoPagesSelectedError,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/pdf", tags=["PDF Organization"])


# -------------------------------------------------------------
# 1. Merge PDF
# -------------------------------------------------------------
@router.post(
    "/merge",
    response_class=FileResponse,
    status_code=status.HTTP_200_OK,
    summary="Merge Multiple PDFs",
    description="Combines two or more uploaded PDF documents into a single document in exact sequential order.",
)
async def merge_pdfs_endpoint(
    files: List[UploadFile] = File(..., description="List of PDF files to merge in order"),
    settings: SettingsDep = None,
    org_service: OrganizationServiceDep = None,
):
    """Merge uploaded PDF files."""
    if not files or len(files) < 2:
        raise FileValidationError("At least two PDF files are required for a merge operation.")

    job_dir = get_safe_temp_directory(settings.temp_dir)

    try:
        saved_paths: List[Path] = []
        for upload_file in files:
            saved_path = await save_upload_file_securely(
                upload_file,
                job_dir,
                settings.max_upload_size_bytes,
                allowed_extensions={".pdf"},
            )
            saved_paths.append(saved_path)

        output_path = job_dir / "merged.pdf"
        org_service.merge_pdfs(saved_paths, output_path)

        return FileResponse(
            path=output_path,
            filename="merged.pdf",
            media_type="application/pdf",
            background=BackgroundTask(cleanup_directory, job_dir),
        )

    except Exception:
        cleanup_directory(job_dir)
        raise


# -------------------------------------------------------------
# 2. Split PDF
# -------------------------------------------------------------
@router.post(
    "/split",
    response_class=FileResponse,
    status_code=status.HTTP_200_OK,
    summary="Split PDF into Ranges",
    description="Partitions a PDF by page ranges (e.g. '1-3, 4-6') and returns generated files packaged in a ZIP.",
)
async def split_pdf_endpoint(
    file: UploadFile = File(..., description="PDF file to split"),
    ranges: str = Form(..., description="Comma-separated page ranges (e.g. '1-3, 5-7, 8')"),
    settings: SettingsDep = None,
    org_service: OrganizationServiceDep = None,
):
    """Split PDF into partitioned range files returned in a ZIP."""
    job_dir = get_safe_temp_directory(settings.temp_dir)

    try:
        saved_pdf = await save_upload_file_securely(
            file,
            job_dir,
            settings.max_upload_size_bytes,
            allowed_extensions={".pdf"},
        )

        output_zip_path = job_dir / "split_documents.zip"
        org_service.split_pdf(saved_pdf, ranges, output_zip_path, job_dir)

        return FileResponse(
            path=output_zip_path,
            filename="split_documents.zip",
            media_type="application/zip",
            background=BackgroundTask(cleanup_directory, job_dir),
        )

    except Exception:
        cleanup_directory(job_dir)
        raise


# -------------------------------------------------------------
# 3. Extract Pages
# -------------------------------------------------------------
@router.post(
    "/extract",
    response_class=FileResponse,
    status_code=status.HTTP_200_OK,
    summary="Extract Specific PDF Pages",
    description="Extracts selected pages or ranges into a single new PDF document, preserving selection order.",
)
async def extract_pages_endpoint(
    file: UploadFile = File(..., description="Source PDF document"),
    pages: str = Form(..., description="Pages to extract (e.g. '1, 3, 5-8')"),
    settings: SettingsDep = None,
    org_service: OrganizationServiceDep = None,
):
    """Extract specified pages into a new PDF."""
    job_dir = get_safe_temp_directory(settings.temp_dir)

    try:
        saved_pdf = await save_upload_file_securely(
            file,
            job_dir,
            settings.max_upload_size_bytes,
            allowed_extensions={".pdf"},
        )

        output_path = job_dir / "extracted_pages.pdf"
        org_service.extract_pages(saved_pdf, pages, output_path)

        return FileResponse(
            path=output_path,
            filename="extracted_pages.pdf",
            media_type="application/pdf",
            background=BackgroundTask(cleanup_directory, job_dir),
        )

    except Exception:
        cleanup_directory(job_dir)
        raise


# -------------------------------------------------------------
# 4. Delete Pages
# -------------------------------------------------------------
@router.post(
    "/delete-pages",
    response_class=FileResponse,
    status_code=status.HTTP_200_OK,
    summary="Delete Specific PDF Pages",
    description="Removes specified pages from a document while preserving all remaining pages.",
)
async def delete_pages_endpoint(
    file: UploadFile = File(..., description="Source PDF document"),
    pages: str = Form(..., description="Pages to remove (e.g. '2, 4, 7')"),
    settings: SettingsDep = None,
    org_service: OrganizationServiceDep = None,
):
    """Delete selected pages and return PDF with remaining pages."""
    job_dir = get_safe_temp_directory(settings.temp_dir)

    try:
        saved_pdf = await save_upload_file_securely(
            file,
            job_dir,
            settings.max_upload_size_bytes,
            allowed_extensions={".pdf"},
        )

        output_path = job_dir / "pages_deleted.pdf"
        org_service.delete_pages(saved_pdf, pages, output_path)

        return FileResponse(
            path=output_path,
            filename="pages_deleted.pdf",
            media_type="application/pdf",
            background=BackgroundTask(cleanup_directory, job_dir),
        )

    except Exception:
        cleanup_directory(job_dir)
        raise


# -------------------------------------------------------------
# 5. Rotate PDF
# -------------------------------------------------------------
@router.post(
    "/rotate",
    response_class=FileResponse,
    status_code=status.HTTP_200_OK,
    summary="Rotate PDF Pages",
    description="Rotates all or selected pages by 90°, 180°, or 270° clockwise.",
)
async def rotate_pdf_endpoint(
    file: UploadFile = File(..., description="Source PDF document"),
    angle: int = Form(90, description="Rotation angle in degrees (90, 180, 270)"),
    pages: Optional[str] = Form(None, description="Optional page selection ('all' or '1,3,5')"),
    settings: SettingsDep = None,
    org_service: OrganizationServiceDep = None,
):
    """Rotate PDF pages by specified angle."""
    job_dir = get_safe_temp_directory(settings.temp_dir)

    try:
        saved_pdf = await save_upload_file_securely(
            file,
            job_dir,
            settings.max_upload_size_bytes,
            allowed_extensions={".pdf"},
        )

        output_path = job_dir / "rotated.pdf"
        org_service.rotate_pages(saved_pdf, pages, angle, output_path)

        return FileResponse(
            path=output_path,
            filename="rotated.pdf",
            media_type="application/pdf",
            background=BackgroundTask(cleanup_directory, job_dir),
        )

    except Exception:
        cleanup_directory(job_dir)
        raise


# -------------------------------------------------------------
# 6. Reorder Pages
# -------------------------------------------------------------
@router.post(
    "/reorder",
    response_class=FileResponse,
    status_code=status.HTTP_200_OK,
    summary="Reorder PDF Pages",
    description="Restructures a PDF with pages placed in a newly specified permutation.",
)
async def reorder_pdf_endpoint(
    file: UploadFile = File(..., description="Source PDF document"),
    page_order: str = Form(..., description="New sequence of pages (e.g. '3, 1, 5, 2, 4')"),
    settings: SettingsDep = None,
    org_service: OrganizationServiceDep = None,
):
    """Reorder PDF pages according to supplied sequence."""
    job_dir = get_safe_temp_directory(settings.temp_dir)

    try:
        saved_pdf = await save_upload_file_securely(
            file,
            job_dir,
            settings.max_upload_size_bytes,
            allowed_extensions={".pdf"},
        )

        output_path = job_dir / "reordered.pdf"
        org_service.reorder_pages(saved_pdf, page_order, output_path)

        return FileResponse(
            path=output_path,
            filename="reordered.pdf",
            media_type="application/pdf",
            background=BackgroundTask(cleanup_directory, job_dir),
        )

    except Exception:
        cleanup_directory(job_dir)
        raise


# -------------------------------------------------------------
# 7. Page Preview & Inspection
# -------------------------------------------------------------
@router.post(
    "/preview-pages",
    status_code=status.HTTP_200_OK,
    summary="Inspect PDF and Render Thumbnails",
    description="Inspects PDF page count and generates lightweight thumbnails for interactive visual cards.",
)
async def preview_pages_endpoint(
    file: UploadFile = File(..., description="PDF document to inspect"),
    max_pages: int = Form(100, description="Max thumbnails to generate"),
    settings: SettingsDep = None,
    org_service: OrganizationServiceDep = None,
):
    """Inspect and generate page preview thumbnails."""
    job_dir = get_safe_temp_directory(settings.temp_dir)

    try:
        saved_pdf = await save_upload_file_securely(
            file,
            job_dir,
            settings.max_upload_size_bytes,
            allowed_extensions={".pdf"},
        )

        preview_data = org_service.inspect_and_render_thumbnails(
            saved_pdf,
            max_pages=max_pages,
            max_dimension=240,
        )

        cleanup_directory(job_dir)
        return JSONResponse(status_code=status.HTTP_200_OK, content=preview_data)

    except Exception:
        cleanup_directory(job_dir)
        raise
