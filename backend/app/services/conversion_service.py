"""PDF Conversion business logic service.

Implements real document conversions using PyMuPDF (fitz) and Pillow:
- images_to_pdf: Convert JPEG/PNG image sequence into a valid PDF document with orientation and size options.
- pdf_to_images: Render PDF pages into JPG or PNG images with DPI scaling and page selection.
- pdf_to_text: Extract structured plain text from PDF documents preserving page separation and layout.
"""

import os
import logging
from pathlib import Path
from typing import List, Optional, Tuple, Dict, Any
import fitz  # PyMuPDF
from PIL import Image

from app.core.exceptions import (
    PDFToolkitException,
    FileValidationError,
    InvalidPDFError,
    InvalidImageError,
    UnsupportedFormatError,
    PDFPasswordRequiredError,
    InvalidPageRangeError,
    PageOutOfRangeError,
    NoPagesSelectedError,
    NoExtractableTextError,
    ConversionFailedError,
)
from app.services.organization_service import OrganizationService

logger = logging.getLogger(__name__)

# Standard page dimensions in PostScript points (72 points per inch)
PAGE_SIZES: Dict[str, Tuple[float, float]] = {
    "a4": (595.28, 841.89),
    "letter": (612.0, 792.0),
}


class ConversionService:
    """Service handling all document conversion business logic."""

    @staticmethod
    def validate_image_file(file_path: Path) -> Tuple[int, int, str]:
        """Validate that the file is an authentic, readable, non-corrupted JPEG or PNG image.

        Inspects magic bytes and performs structural verification using Pillow.
        Returns:
            Tuple of (width, height, format_string)
        """
        if not file_path.exists() or file_path.stat().st_size == 0:
            raise InvalidImageError(
                message="The image file is empty or does not exist.",
                details={"file": file_path.name},
            )

        # Inspect initial bytes for valid JPEG/PNG signatures
        try:
            with open(file_path, "rb") as f:
                header = f.read(16)
        except Exception as exc:
            raise InvalidImageError(f"Unable to read file: {exc}") from exc

        is_png = header.startswith(b"\x89PNG\r\n\x1a\n")
        is_jpg = header.startswith(b"\xff\xd8\xff")
        if not (is_png or is_jpg):
            raise InvalidImageError(
                message="File content does not match expected JPEG or PNG image signatures.",
                details={"file": file_path.name},
            )

        # Deep structural integrity validation with Pillow
        try:
            with Image.open(str(file_path)) as img:
                img.verify()
                fmt = (img.format or "").upper()
                if fmt not in ("JPEG", "PNG"):
                    raise InvalidImageError(
                        message=f"Unsupported image format '{fmt}'. Only JPEG and PNG are supported.",
                        details={"format": fmt, "file": file_path.name},
                    )

            # Re-open after verify() to reliably extract dimensions
            with Image.open(str(file_path)) as img:
                width, height = img.size
                if width <= 0 or height <= 0:
                    raise InvalidImageError("Image has invalid zero or negative dimensions.")
                return width, height, fmt

        except Exception as exc:
            if isinstance(exc, PDFToolkitException):
                raise
            raise InvalidImageError(
                message=f"The uploaded image file is corrupted or cannot be decoded: {exc}",
                details={"file": file_path.name},
            ) from exc

    def images_to_pdf(
        self,
        image_paths: List[Path],
        output_path: Path,
        page_size: str = "auto",
        orientation: str = "auto",
    ) -> Path:
        """Convert an ordered list of image files into a single, valid PDF document.

        Args:
            image_paths: List of Paths to JPEG or PNG images in the desired page sequence.
            output_path: Path where the resulting PDF will be saved.
            page_size: Page dimension mode ("auto", "a4", "letter").
            orientation: Orientation mode ("auto", "portrait", "landscape").

        Returns:
            The output Path of the newly created PDF.
        """
        if not image_paths:
            raise FileValidationError("At least one image is required to generate a PDF.")

        # Normalize configuration parameters
        norm_size = (page_size or "auto").lower().strip()
        norm_orient = (orientation or "auto").lower().strip()

        # Handle UI labels gracefully if passed
        if "a4" in norm_size:
            norm_size = "a4"
        elif "letter" in norm_size:
            norm_size = "letter"
        else:
            norm_size = "auto"

        if norm_orient not in ("auto", "portrait", "landscape"):
            norm_orient = "auto"

        # Validate all images before beginning document assembly
        image_meta: List[Tuple[int, int, str]] = []
        for img_path in image_paths:
            meta = self.validate_image_file(img_path)
            image_meta.append(meta)

        try:
            pdf_doc = fitz.open()

            for img_path, (img_w, img_h, _) in zip(image_paths, image_meta):
                # 1. Determine base target page dimensions in points
                if norm_size in PAGE_SIZES:
                    base_w, base_h = PAGE_SIZES[norm_size]
                else:  # "auto" / "fit to image"
                    base_w, base_h = float(img_w), float(img_h)

                # 2. Adjust target page width/height according to requested orientation
                if norm_orient == "portrait":
                    page_w = min(base_w, base_h)
                    page_h = max(base_w, base_h)
                elif norm_orient == "landscape":
                    page_w = max(base_w, base_h)
                    page_h = min(base_w, base_h)
                else:  # "auto" -> follow natural image aspect ratio
                    if img_w > img_h:
                        page_w = max(base_w, base_h)
                        page_h = min(base_w, base_h)
                    else:
                        page_w = min(base_w, base_h)
                        page_h = max(base_w, base_h)

                # 3. Compute scaled image rectangle centered within page boundaries
                scale = min(page_w / img_w, page_h / img_h)
                fit_w = img_w * scale
                fit_h = img_h * scale
                x0 = (page_w - fit_w) / 2.0
                y0 = (page_h - fit_h) / 2.0
                img_rect = fitz.Rect(x0, y0, x0 + fit_w, y0 + fit_h)

                # 4. Create new PDF page and embed the image
                page = pdf_doc.new_page(width=page_w, height=page_h)
                page.insert_image(img_rect, filename=str(img_path))

            output_path.parent.mkdir(parents=True, exist_ok=True)
            pdf_doc.save(str(output_path), deflate=True)
            pdf_doc.close()

            logger.info(
                f"Generated PDF with {len(image_paths)} page(s) at {output_path} "
                f"(size={norm_size}, orientation={norm_orient})"
            )
            return output_path

        except Exception as exc:
            if isinstance(exc, PDFToolkitException):
                raise
            logger.exception(f"Failed to convert images to PDF: {exc}")
            raise ConversionFailedError(
                message=f"Document conversion failed: {str(exc)}",
                details={"image_count": len(image_paths)},
            ) from exc

    def pdf_to_images(
        self,
        pdf_path: Path,
        output_dir: Path,
        image_format: str = "jpg",
        pages: Optional[str] = None,
        dpi: int = 150,
    ) -> List[Path]:
        """Render pages of a PDF document into high-quality JPEG or PNG images.

        Args:
            pdf_path: Path to the input PDF document.
            output_dir: Directory where generated image files will be saved.
            image_format: Desired image format ("jpg", "jpeg", or "png").
            pages: Optional selection syntax (e.g. "1", "1,3,5", "1-3", "1-3,5,7-9").
            dpi: Rendering resolution (default 150 DPI).

        Returns:
            List of Paths to generated image files in page order.
        """
        # Validate and normalize requested image format
        fmt = (image_format or "jpg").lower().strip().lstrip(".")
        if fmt == "jpeg":
            fmt = "jpg"
        if fmt not in ("jpg", "png"):
            raise UnsupportedFormatError(
                message=f"Unsupported image format '{image_format}'. Supported formats are 'jpg' and 'png'.",
                details={"requested_format": image_format, "supported": ["jpg", "png"]},
            )

        # Open and inspect PDF safely
        doc = OrganizationService.open_pdf_safely(pdf_path)
        total_pages = len(doc)
        if total_pages == 0:
            doc.close()
            raise InvalidPDFError("The PDF document contains no pages.")

        # Determine target page sequence
        if not pages or str(pages).strip().lower() == "all":
            selected_pages = list(range(1, total_pages + 1))
        else:
            selected_pages = OrganizationService.parse_page_selection(str(pages), total_pages)

        if not selected_pages:
            doc.close()
            raise NoPagesSelectedError("No valid pages were specified for conversion.")

        # Ensure DPI is within reasonable limits (72 to 600)
        safe_dpi = max(72, min(int(dpi), 600))
        zoom = safe_dpi / 72.0
        matrix = fitz.Matrix(zoom, zoom)

        output_dir.mkdir(parents=True, exist_ok=True)
        generated_paths: List[Path] = []

        try:
            for page_num in selected_pages:
                page = doc[page_num - 1]
                # If JPEG, disable alpha channel to avoid black backgrounds
                pix = page.get_pixmap(matrix=matrix, alpha=(fmt == "png"))

                out_filename = f"page_{page_num:03d}.{fmt}"
                out_path = output_dir / out_filename
                pix.save(str(out_path))
                generated_paths.append(out_path)

            logger.info(
                f"Rendered {len(generated_paths)} page(s) from {pdf_path.name} to {fmt.upper()} (DPI: {safe_dpi})"
            )
            return generated_paths

        except Exception as exc:
            if isinstance(exc, PDFToolkitException):
                raise
            logger.exception(f"PDF to image conversion failed: {exc}")
            raise ConversionFailedError(
                message=f"Failed to render PDF pages into images: {str(exc)}",
                details={"pdf": pdf_path.name},
            ) from exc
        finally:
            if not doc.is_closed:
                doc.close()

    def pdf_to_text(
        self,
        pdf_path: Path,
        pages: Optional[str] = None,
    ) -> Tuple[str, List[int], int]:
        """Extract selectable plain text from a PDF document.

        Preserves paragraphs, line breaks, and clear page boundaries.

        Args:
            pdf_path: Path to the input PDF document.
            pages: Optional selection syntax (e.g. "1, 3-5"). If None or 'all', extracts all pages.

        Returns:
            Tuple of (formatted_text_content, extracted_pages_list, total_document_pages)
        """
        doc = OrganizationService.open_pdf_safely(pdf_path)
        total_pages = len(doc)
        if total_pages == 0:
            doc.close()
            raise InvalidPDFError("The PDF document contains no pages.")

        if not pages or str(pages).strip().lower() == "all":
            selected_pages = list(range(1, total_pages + 1))
        else:
            selected_pages = OrganizationService.parse_page_selection(str(pages), total_pages)

        if not selected_pages:
            doc.close()
            raise NoPagesSelectedError("No valid pages were specified for text extraction.")

        page_sections: List[str] = []
        total_text_content: str = ""

        try:
            for page_num in selected_pages:
                page = doc[page_num - 1]
                raw_text = page.get_text("text").strip()
                if raw_text:
                    total_text_content += raw_text

                content_block = raw_text if raw_text else "[No text on this page]"
                page_sections.append(f"--- Page {page_num} ---\n{content_block}")

            # If no selectable text exists on any inspected page, alert the user regarding scanned docs
            if not total_text_content.strip():
                raise NoExtractableTextError(
                    message="No extractable text was found in this PDF. This may be a scanned document. Use OCR PDF for scanned documents.",
                    details={"file": pdf_path.name, "pages_inspected": selected_pages},
                )

            formatted_text = "\n\n".join(page_sections)
            logger.info(
                f"Extracted {len(total_text_content)} characters across {len(selected_pages)} page(s) from {pdf_path.name}"
            )
            return formatted_text, selected_pages, total_pages

        except Exception as exc:
            if isinstance(exc, PDFToolkitException):
                raise
            logger.exception(f"PDF text extraction failed: {exc}")
            raise ConversionFailedError(
                message=f"Failed to extract text from PDF: {str(exc)}",
                details={"pdf": pdf_path.name},
            ) from exc
        finally:
            if not doc.is_closed:
                doc.close()
