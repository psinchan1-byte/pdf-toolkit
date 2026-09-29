"""FastAPI route handlers for PDF conversion tools.

Exposes REST endpoints for:
- POST /api/pdf/image-to-pdf: Convert JPG/PNG images into a single PDF
- POST /api/pdf/pdf-to-image: Convert PDF document pages into JPG/PNG images or ZIP
- POST /api/pdf/pdf-to-text: Extract plain text content from PDF document
"""

import zipfile
import logging
from pathlib import Path
from typing import List, Optional
from fastapi import APIRouter, UploadFile, File, Form, status
from fastapi.responses import FileResponse, JSONResponse
from starlette.background import BackgroundTask

from app.dependencies import SettingsDep, ConversionServiceDep
from app.utils.file_utils import (
    get_safe_temp_directory,
    save_upload_file_securely,
    cleanup_directory,
)
from app.core.exceptions import (
    FileValidationError,
    UnsupportedFormatError,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/pdf", tags=["PDF Conversion"])


# -------------------------------------------------------------
# 1. Image to PDF
# -------------------------------------------------------------
@router.post(
    "/image-to-pdf",
    response_class=FileResponse,
    status_code=status.HTTP_200_OK,
    summary="Convert Images to PDF",
    description="Transforms an ordered sequence of JPEG/PNG images into a standardized multi-page PDF document.",
)
async def image_to_pdf_endpoint(
    files: List[UploadFile] = File(..., description="Ordered list of image files (JPG, JPEG, PNG)"),
    page_size: str = Form("auto", description="Page size: 'auto', 'a4', 'letter'"),
    orientation: str = Form("auto", description="Orientation: 'auto', 'portrait', 'landscape'"),
    settings: SettingsDep = None,
    conversion_service: ConversionServiceDep = None,
):
    """Convert uploaded images into a PDF document, preserving exact upload sequence."""
    if not files:
        raise FileValidationError("At least one image file is required.")

    job_dir = get_safe_temp_directory(settings.temp_dir)

    try:
        saved_paths: List[Path] = []
        for upload_file in files:
            saved_path = await save_upload_file_securely(
                upload_file,
                job_dir,
                settings.max_upload_size_bytes,
                allowed_extensions={".jpg", ".jpeg", ".png"},
            )
            saved_paths.append(saved_path)

        output_pdf_path = job_dir / "converted.pdf"
        conversion_service.images_to_pdf(
            saved_paths,
            output_pdf_path,
            page_size=page_size,
            orientation=orientation,
        )

        return FileResponse(
            path=output_pdf_path,
            filename="converted.pdf",
            media_type="application/pdf",
            background=BackgroundTask(cleanup_directory, job_dir),
        )

    except Exception:
        cleanup_directory(job_dir)
        raise


# -------------------------------------------------------------
# 2. PDF to Image
# -------------------------------------------------------------
@router.post(
    "/pdf-to-image",
    status_code=status.HTTP_200_OK,
    summary="Convert PDF to JPG/PNG Images",
    description="Renders PDF pages into high-resolution JPG or PNG images. Returns single image directly or ZIP for multiple pages.",
)
async def pdf_to_image_endpoint(
    file: UploadFile = File(..., description="PDF file to convert"),
    format: str = Form("jpg", description="Target image format ('jpg' or 'png')"),
    pages: Optional[str] = Form(None, description="Optional page selection (e.g. '1', '1,3,5', '1-3')"),
    dpi: int = Form(150, description="Rendering resolution (DPI, 72-600)"),
    settings: SettingsDep = None,
    conversion_service: ConversionServiceDep = None,
):
    """Render PDF pages into images and deliver as direct image or ZIP bundle."""
    job_dir = get_safe_temp_directory(settings.temp_dir)

    try:
        saved_pdf = await save_upload_file_securely(
            file,
            job_dir,
            settings.max_upload_size_bytes,
            allowed_extensions={".pdf"},
        )

        norm_fmt = (format or "jpg").lower().strip().lstrip(".")
        if norm_fmt == "jpeg":
            norm_fmt = "jpg"

        if norm_fmt not in ("jpg", "png"):
            raise UnsupportedFormatError(
                f"Unsupported format '{format}'. Supported formats are 'jpg' and 'png'."
            )

        rendered_images = conversion_service.pdf_to_images(
            saved_pdf,
            output_dir=job_dir,
            image_format=norm_fmt,
            pages=pages,
            dpi=dpi,
        )

        # Output rule: single page returns image directly; multiple pages returns ZIP
        if len(rendered_images) == 1:
            single_img = rendered_images[0]
            media_type = "image/jpeg" if norm_fmt == "jpg" else "image/png"
            return FileResponse(
                path=single_img,
                filename=single_img.name,
                media_type=media_type,
                background=BackgroundTask(cleanup_directory, job_dir),
            )
        else:
            zip_path = job_dir / "converted_images.zip"
            with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zipf:
                for img_path in rendered_images:
                    zipf.write(img_path, arcname=img_path.name)

            return FileResponse(
                path=zip_path,
                filename="converted_images.zip",
                media_type="application/zip",
                background=BackgroundTask(cleanup_directory, job_dir),
            )

    except Exception:
        cleanup_directory(job_dir)
        raise


# -------------------------------------------------------------
# 3. PDF to Text
# -------------------------------------------------------------
@router.post(
    "/pdf-to-text",
    status_code=status.HTTP_200_OK,
    summary="Extract Text from PDF",
    description="Extracts plain text content from PDF pages, preserving paragraphs, line breaks, and page boundaries without OCR.",
)
async def pdf_to_text_endpoint(
    file: UploadFile = File(..., description="PDF document to extract text from"),
    pages: Optional[str] = Form(None, description="Optional page selection (e.g. '1', '1,3', '1-5')"),
    as_file: bool = Form(False, description="Set to true to download directly as a .txt file"),
    settings: SettingsDep = None,
    conversion_service: ConversionServiceDep = None,
):
    """Extract text from PDF pages and return JSON response or downloadable .txt file."""
    job_dir = get_safe_temp_directory(settings.temp_dir)

    try:
        saved_pdf = await save_upload_file_securely(
            file,
            job_dir,
            settings.max_upload_size_bytes,
            allowed_extensions={".pdf"},
        )

        extracted_text, selected_pages, total_pages = conversion_service.pdf_to_text(
            saved_pdf,
            pages=pages,
        )

        if as_file:
            txt_file_path = job_dir / "extracted_text.txt"
            txt_file_path.write_text(extracted_text, encoding="utf-8")

            return FileResponse(
                path=txt_file_path,
                filename="extracted_text.txt",
                media_type="text/plain; charset=utf-8",
                background=BackgroundTask(cleanup_directory, job_dir),
            )

        # Default JSON response containing full text and inspection metadata
        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content={
                "success": True,
                "text": extracted_text,
                "filename": "extracted_text.txt",
                "total_pages": total_pages,
                "extracted_pages": selected_pages,
            },
            background=BackgroundTask(cleanup_directory, job_dir),
        )

    except Exception:
        cleanup_directory(job_dir)
        raise


# -------------------------------------------------------------
# 4. PDF to HTML
# -------------------------------------------------------------
@router.post(
    "/pdf-to-html",
    response_class=FileResponse,
    status_code=status.HTTP_200_OK,
    summary="Convert PDF to HTML Document",
    description="Extracts document structure and layout into clean, standalone HTML with page separation.",
)
async def pdf_to_html_endpoint(
    file: UploadFile = File(..., description="PDF document to convert"),
    settings: SettingsDep = None,
    conversion_service: ConversionServiceDep = None,
):
    """Convert PDF to HTML file preserving text hierarchy and page separation."""
    job_dir = get_safe_temp_directory(settings.temp_dir)

    try:
        saved_pdf = await save_upload_file_securely(
            file,
            job_dir,
            settings.max_upload_size_bytes,
            allowed_extensions={".pdf"},
        )

        output_path = job_dir / "document.html"
        conversion_service.pdf_to_html(
            pdf_path=saved_pdf,
            output_path=output_path,
        )

        return FileResponse(
            path=output_path,
            filename="document.html",
            media_type="text/html; charset=utf-8",
            background=BackgroundTask(cleanup_directory, job_dir),
        )

    except Exception:
        cleanup_directory(job_dir)
        raise


# -------------------------------------------------------------
# 5. PDF to Markdown
# -------------------------------------------------------------
@router.post(
    "/pdf-to-markdown",
    response_class=FileResponse,
    status_code=status.HTTP_200_OK,
    summary="Convert PDF to Markdown",
    description="Transforms PDF content into structured Markdown with headings, paragraphs, and list items.",
)
async def pdf_to_markdown_endpoint(
    file: UploadFile = File(..., description="PDF document to convert"),
    settings: SettingsDep = None,
    conversion_service: ConversionServiceDep = None,
):
    """Convert PDF to Markdown file preserving document sections and paragraphs."""
    job_dir = get_safe_temp_directory(settings.temp_dir)

    try:
        saved_pdf = await save_upload_file_securely(
            file,
            job_dir,
            settings.max_upload_size_bytes,
            allowed_extensions={".pdf"},
        )

        output_path = job_dir / "document.md"
        conversion_service.pdf_to_markdown(
            pdf_path=saved_pdf,
            output_path=output_path,
        )

        return FileResponse(
            path=output_path,
            filename="document.md",
            media_type="text/markdown; charset=utf-8",
            background=BackgroundTask(cleanup_directory, job_dir),
        )

    except Exception:
        cleanup_directory(job_dir)
        raise


# -------------------------------------------------------------
# 6. OCR PDF
# -------------------------------------------------------------
@router.post(
    "/ocr",
    response_class=FileResponse,
    status_code=status.HTTP_200_OK,
    summary="OCR Scanned PDF into Searchable PDF",
    description="Recognizes text across scanned PDF pages and produces a searchable PDF document with embedded text layer.",
)
async def ocr_pdf_endpoint(
    file: UploadFile = File(..., description="Scanned or image-based PDF document"),
    language: str = Form("eng", description="OCR language code (default: 'eng')"),
    settings: SettingsDep = None,
    conversion_service: ConversionServiceDep = None,
):
    """Perform OCR on scanned PDF pages and return searchable PDF document."""
    job_dir = get_safe_temp_directory(settings.temp_dir)

    try:
        saved_pdf = await save_upload_file_securely(
            file,
            job_dir,
            settings.max_upload_size_bytes,
            allowed_extensions={".pdf"},
        )

        output_path = job_dir / "ocr_result.pdf"
        _, words_count = conversion_service.ocr_pdf(
            pdf_path=saved_pdf,
            output_path=output_path,
            language=language,
        )

        return FileResponse(
            path=output_path,
            filename="ocr_result.pdf",
            media_type="application/pdf",
            headers={"X-Words-Recognized": str(words_count)},
            background=BackgroundTask(cleanup_directory, job_dir),
        )

    except Exception:
        cleanup_directory(job_dir)
        raise

