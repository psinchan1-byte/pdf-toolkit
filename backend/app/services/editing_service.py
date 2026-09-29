"""PDF Editing, Information, and Comparison business logic service.

Implements real document modifications using PyMuPDF and Pillow:
- add_watermark: Apply customized text or image watermark with opacity, rotation, and position
- add_page_numbers: Stamp page numbers with flexible alignment, starting offset, and format string
- get_metadata: Extract authentic PDF document properties, author, title, version, and page metrics
- compare_pdfs: Perform structural comparison across page counts, text content, and metadata
"""

import io
import difflib
import logging
from pathlib import Path
from typing import List, Optional, Dict, Any, Tuple
import fitz  # PyMuPDF
from PIL import Image

from app.core.exceptions import (
    PDFToolkitException,
    InvalidWatermarkError,
    InvalidPositionError,
    WatermarkFailedError,
    MetadataReadFailedError,
    ComparisonFailedError,
    InvalidPDFError,
    PageOutOfRangeError,
    TextInsertionFailedError,
    ImageInsertionFailedError,
)
from app.services.organization_service import OrganizationService
from app.services.conversion_service import ConversionService

logger = logging.getLogger(__name__)

WATERMARK_POSITIONS = {
    "center",
    "top-left",
    "top-center",
    "top-right",
    "bottom-left",
    "bottom-center",
    "bottom-right",
}

PAGE_NUMBER_POSITIONS = {
    "top-left",
    "top-center",
    "top-right",
    "bottom-left",
    "bottom-center",
    "bottom-right",
}


def format_bytes(size: int) -> str:
    """Format bytes into human-readable string."""
    if size < 1024:
        return f"{size} B"
    elif size < 1024 * 1024:
        return f"{size / 1024:.2f} KB"
    else:
        return f"{size / (1024 * 1024):.2f} MB"


class EditingService:
    """Service handling watermarking, page numbers, metadata inspection, and PDF comparison."""

    def add_watermark(
        self,
        pdf_path: Path,
        output_path: Path,
        text: Optional[str] = None,
        image_path: Optional[Path] = None,
        font_size: int = 36,
        opacity: float = 0.3,
        rotation: int = 45,
        position: str = "center",
        pages: Optional[str] = None,
    ) -> Path:
        """Apply a customized text or image watermark to designated pages.

        Args:
            pdf_path: Path to the input PDF document.
            output_path: Destination path for the watermarked PDF.
            text: Watermark text string.
            image_path: Optional Path to watermark image (PNG, JPG).
            font_size: Size of watermark text (default: 36).
            opacity: Opacity float between 0.05 and 1.0 (default: 0.3).
            rotation: Rotation angle in degrees (0 to 360, default: 45).
            position: Alignment location ('center', 'top-left', etc.).
            pages: Page selection specification (None or 'all' for every page).

        Returns:
            The Path of the watermarked PDF.
        """
        # Validate watermark input
        has_text = bool(text and text.strip())
        has_image = bool(image_path and image_path.exists())

        if not has_text and not has_image:
            raise InvalidWatermarkError(
                message="Either watermark text or a valid watermark image must be provided.",
                details={"has_text": has_text, "has_image": has_image},
            )

        norm_pos = (position or "center").lower().strip()
        if norm_pos not in WATERMARK_POSITIONS:
            raise InvalidPositionError(
                message=f"Invalid position '{position}'.",
                details={"provided": position, "allowed": sorted(list(WATERMARK_POSITIONS))},
            )

        safe_opacity = max(0.05, min(1.0, float(opacity)))
        safe_rotation = int(rotation) % 360
        safe_fontsize = max(8, min(144, int(font_size)))

        # Validate image if provided
        transformed_img_bytes = None
        if has_image:
            ConversionService.validate_image_file(image_path)
            try:
                with Image.open(str(image_path)) as pil_img:
                    rgba_img = pil_img.convert("RGBA")
                    # Apply requested opacity to alpha channel
                    r, g, b, a = rgba_img.split()
                    a = a.point(lambda p: int(p * safe_opacity))
                    rgba_img.putalpha(a)
                    # Rotate image smoothly if rotation specified
                    if safe_rotation != 0:
                        rgba_img = rgba_img.rotate(
                            safe_rotation,
                            expand=True,
                            resample=Image.Resampling.BICUBIC,
                        )
                    buf = io.BytesIO()
                    rgba_img.save(buf, format="PNG")
                    transformed_img_bytes = buf.getvalue()
                    img_width, img_height = rgba_img.size
            except Exception as exc:
                raise InvalidWatermarkError(f"Failed to process watermark image: {exc}") from exc

        doc = OrganizationService.open_pdf_safely(pdf_path)
        total_pages = len(doc)
        if total_pages == 0:
            doc.close()
            raise InvalidPDFError("The PDF document contains no pages.")

        if not pages or str(pages).strip().lower() == "all":
            target_pages = list(range(1, total_pages + 1))
        else:
            target_pages = OrganizationService.parse_page_selection(str(pages), total_pages)

        try:
            output_path.parent.mkdir(parents=True, exist_ok=True)

            for page_num in target_pages:
                page = doc[page_num - 1]
                pw, ph = page.rect.width, page.rect.height

                if has_image and transformed_img_bytes:
                    # Determine proportional image bounds
                    max_w = pw * 0.45
                    max_h = ph * 0.45
                    scale = min(max_w / img_width, max_h / img_height, 1.0)
                    rw, rh = img_width * scale, img_height * scale

                    # Compute rectangle for requested position
                    if norm_pos == "center":
                        rx = (pw - rw) / 2
                        ry = (ph - rh) / 2
                    elif norm_pos == "top-left":
                        rx, ry = 40, 40
                    elif norm_pos == "top-center":
                        rx = (pw - rw) / 2
                        ry = 40
                    elif norm_pos == "top-right":
                        rx = pw - rw - 40
                        ry = 40
                    elif norm_pos == "bottom-left":
                        rx = 40
                        ry = ph - rh - 40
                    elif norm_pos == "bottom-center":
                        rx = (pw - rw) / 2
                        ry = ph - rh - 40
                    else:  # "bottom-right"
                        rx = pw - rw - 40
                        ry = ph - rh - 40

                    rect = fitz.Rect(rx, ry, rx + rw, ry + rh)
                    page.insert_image(rect, stream=transformed_img_bytes)

                else:
                    # Text watermark insertion using PyMuPDF Shape for precise rotation & opacity
                    text_str = text.strip()
                    text_len = fitz.get_text_length(text_str, fontname="helv", fontsize=safe_fontsize)

                    # Compute baseline (x, y) coordinates
                    if norm_pos == "center":
                        x = (pw - text_len) / 2
                        y = ph / 2
                    elif norm_pos == "top-left":
                        x, y = 40, 60
                    elif norm_pos == "top-center":
                        x = (pw - text_len) / 2
                        y = 60
                    elif norm_pos == "top-right":
                        x = pw - text_len - 40
                        y = 60
                    elif norm_pos == "bottom-left":
                        x = 40
                        y = ph - 50
                    elif norm_pos == "bottom-center":
                        x = (pw - text_len) / 2
                        y = ph - 50
                    else:  # "bottom-right"
                        x = pw - text_len - 40
                        y = ph - 50

                    pivot = fitz.Point(x + text_len / 2, y)
                    mat = fitz.Matrix(safe_rotation)

                    shape = page.new_shape()
                    shape.insert_text(
                        fitz.Point(x, y),
                        text_str,
                        fontname="helv",
                        fontsize=safe_fontsize,
                        color=(0.55, 0.55, 0.55),
                    )
                    shape.finish(
                        fill_opacity=safe_opacity,
                        stroke_opacity=safe_opacity,
                        morph=(pivot, mat),
                    )
                    shape.commit()

            doc.save(str(output_path), deflate=True)
            logger.info(
                f"Applied watermark to {len(target_pages)} page(s) of '{pdf_path.name}' -> {output_path.name}"
            )
            return output_path

        except Exception as exc:
            if isinstance(exc, PDFToolkitException):
                raise
            logger.exception(f"Failed to watermark PDF: {exc}")
            raise WatermarkFailedError(
                message=f"Failed to apply watermark to PDF: {str(exc)}",
                details={"file": pdf_path.name},
            ) from exc
        finally:
            if not doc.is_closed:
                doc.close()

    def add_page_numbers(
        self,
        pdf_path: Path,
        output_path: Path,
        position: str = "bottom-center",
        font_size: int = 10,
        starting_number: int = 1,
        pages: Optional[str] = None,
        format_string: str = "Page {n}",
    ) -> Path:
        """Insert page number stamps into designated document pages.

        Args:
            pdf_path: Path to the input PDF document.
            output_path: Destination path for the numbered PDF.
            position: Alignment location ('bottom-center', 'bottom-right', etc.).
            font_size: Font size in points (default: 10).
            starting_number: Initial page count integer (default: 1).
            pages: Optional selection syntax (e.g. '1-5').
            format_string: Number template containing '{n}' and optional '{total}'.

        Returns:
            The Path of the newly numbered PDF.
        """
        norm_pos = (position or "bottom-center").lower().strip()
        if norm_pos not in PAGE_NUMBER_POSITIONS:
            raise InvalidPositionError(
                message=f"Invalid page number position '{position}'.",
                details={"provided": position, "allowed": sorted(list(PAGE_NUMBER_POSITIONS))},
            )

        safe_fontsize = max(6, min(36, int(font_size)))
        start_num = max(0, int(starting_number))
        template = format_string if "{n}" in format_string else f"{format_string} {{n}}"

        doc = OrganizationService.open_pdf_safely(pdf_path)
        total_pages = len(doc)
        if total_pages == 0:
            doc.close()
            raise InvalidPDFError("The PDF document contains no pages.")

        if not pages or str(pages).strip().lower() == "all":
            target_pages = list(range(1, total_pages + 1))
        else:
            target_pages = OrganizationService.parse_page_selection(str(pages), total_pages)

        try:
            output_path.parent.mkdir(parents=True, exist_ok=True)
            current_num = start_num

            margin_x = 40
            margin_y = 35

            for page_num in target_pages:
                page = doc[page_num - 1]
                pw, ph = page.rect.width, page.rect.height

                # Format label string
                label = template.replace("{n}", str(current_num)).replace("{total}", str(total_pages))
                text_len = fitz.get_text_length(label, fontname="helv", fontsize=safe_fontsize)

                # Determine coordinates based on position
                if norm_pos == "top-left":
                    pt = fitz.Point(margin_x, margin_y)
                elif norm_pos == "top-center":
                    pt = fitz.Point((pw - text_len) / 2, margin_y)
                elif norm_pos == "top-right":
                    pt = fitz.Point(pw - text_len - margin_x, margin_y)
                elif norm_pos == "bottom-left":
                    pt = fitz.Point(margin_x, ph - margin_y)
                elif norm_pos == "bottom-center":
                    pt = fitz.Point((pw - text_len) / 2, ph - margin_y)
                else:  # "bottom-right"
                    pt = fitz.Point(pw - text_len - margin_x, ph - margin_y)

                page.insert_text(
                    pt,
                    label,
                    fontname="helv",
                    fontsize=safe_fontsize,
                    color=(0.2, 0.2, 0.2),
                )
                current_num += 1

            doc.save(str(output_path), deflate=True)
            logger.info(f"Added page numbers to {len(target_pages)} page(s) of '{pdf_path.name}'")
            return output_path

        except Exception as exc:
            if isinstance(exc, PDFToolkitException):
                raise
            logger.exception(f"Failed to add page numbers: {exc}")
            raise WatermarkFailedError(
                message=f"Failed to add page numbers to PDF: {str(exc)}",
                details={"file": pdf_path.name},
            ) from exc
        finally:
            if not doc.is_closed:
                doc.close()

    def get_metadata(self, pdf_path: Path, original_filename: Optional[str] = None) -> Dict[str, Any]:
        """Extract authentic document metadata properties from a PDF.

        Args:
            pdf_path: Path to the uploaded PDF.
            original_filename: Client-provided file name.

        Returns:
            Dictionary containing structured metadata properties.
        """
        doc = OrganizationService.open_pdf_safely(pdf_path)
        try:
            meta = doc.metadata or {}
            file_size = pdf_path.stat().st_size
            total_pages = len(doc)

            def clean_val(val: Any) -> str:
                if not val or not str(val).strip():
                    return "Not available"
                return str(val).strip()

            result = {
                "file_name": original_filename or pdf_path.name,
                "file_size": file_size,
                "file_size_formatted": format_bytes(file_size),
                "number_of_pages": total_pages,
                "page_count": total_pages,
                "pdf_version": clean_val(meta.get("format")),
                "author": clean_val(meta.get("author")),
                "title": clean_val(meta.get("title")),
                "creator": clean_val(meta.get("creator")),
                "producer": clean_val(meta.get("producer")),
                "creation_date": clean_val(meta.get("creationDate")),
                "modification_date": clean_val(meta.get("modDate")),
            }
            logger.info(f"Extracted metadata for '{result['file_name']}'")
            return result

        except Exception as exc:
            if isinstance(exc, PDFToolkitException):
                raise
            logger.exception(f"Failed to read PDF metadata: {exc}")
            raise MetadataReadFailedError(
                message=f"Failed to inspect PDF metadata: {str(exc)}",
                details={"file": pdf_path.name},
            ) from exc
        finally:
            if not doc.is_closed:
                doc.close()

    def compare_pdfs(
        self,
        pdf_a_path: Path,
        pdf_b_path: Path,
        filename_a: str = "PDF A",
        filename_b: str = "PDF B",
    ) -> Dict[str, Any]:
        """Perform structural, textual, and metadata comparison between two PDF documents.

        Args:
            pdf_a_path: Path to the first PDF.
            pdf_b_path: Path to the second PDF.
            filename_a: Display name for document A.
            filename_b: Display name for document B.

        Returns:
            Dictionary with page count comparison, text diffs, and metadata diffs.
        """
        doc_a = OrganizationService.open_pdf_safely(pdf_a_path)
        doc_b = OrganizationService.open_pdf_safely(pdf_b_path)

        try:
            pages_a = len(doc_a)
            pages_b = len(doc_b)
            diff_page_count = pages_a != pages_b

            # 1. Compare text page-by-page
            text_differences: List[Dict[str, Any]] = []
            max_pages = max(pages_a, pages_b)

            for p in range(max_pages):
                text_a = doc_a[p].get_text("text").strip() if p < pages_a else None
                text_b = doc_b[p].get_text("text").strip() if p < pages_b else None

                if text_a != text_b:
                    lines_a = (text_a or "").splitlines()
                    lines_b = (text_b or "").splitlines()
                    diff_lines = [
                        line
                        for line in difflib.unified_diff(
                            lines_a,
                            lines_b,
                            fromfile=f"{filename_a} (Page {p + 1})",
                            tofile=f"{filename_b} (Page {p + 1})",
                            lineterm="",
                        )
                    ]

                    text_differences.append({
                        "page_number": p + 1,
                        "exists_in_a": text_a is not None,
                        "exists_in_b": text_b is not None,
                        "text_a_preview": (text_a[:200] + "...") if text_a and len(text_a) > 200 else text_a,
                        "text_b_preview": (text_b[:200] + "...") if text_b and len(text_b) > 200 else text_b,
                        "diff_lines": diff_lines[:30],  # Limit lines for display performance
                    })

            # 2. Compare metadata fields
            meta_a = doc_a.metadata or {}
            meta_b = doc_b.metadata or {}
            metadata_differences: List[Dict[str, Any]] = []

            for field in ["title", "author", "creator", "producer", "format"]:
                val_a = (meta_a.get(field) or "").strip() or "Not available"
                val_b = (meta_b.get(field) or "").strip() or "Not available"
                if val_a != val_b:
                    metadata_differences.append({
                        "field": field.capitalize(),
                        "pdf_a": val_a,
                        "pdf_b": val_b,
                    })

            identical = (
                not diff_page_count
                and len(text_differences) == 0
                and len(metadata_differences) == 0
            )

            result = {
                "identical": identical,
                "summary": "No differences detected" if identical else "Differences detected between PDF A and PDF B",
                "page_count": {
                    "pdf_a": pages_a,
                    "pdf_b": pages_b,
                    "different": diff_page_count,
                },
                "text_differences": text_differences,
                "metadata_differences": metadata_differences,
            }
            logger.info(f"Compared '{filename_a}' and '{filename_b}' (Identical: {identical})")
            return result

        except Exception as exc:
            if isinstance(exc, PDFToolkitException):
                raise
            logger.exception(f"PDF comparison failed: {exc}")
            raise ComparisonFailedError(
                message=f"Failed to compare PDF documents: {str(exc)}",
            ) from exc
        finally:
            if not doc_a.is_closed:
                doc_a.close()
            if not doc_b.is_closed:
                doc_b.close()

    def add_text(
        self,
        pdf_path: Path,
        output_path: Path,
        text: str,
        page_number: int = 1,
        x: float = 72.0,
        y: float = 72.0,
        font_size: float = 16.0,
        font: str = "helv",
        opacity: float = 1.0,
        color: str = "#000000",
    ) -> Path:
        """Insert custom text onto a designated page of a PDF document at specific coordinates.

        Args:
            pdf_path: Path to source PDF.
            output_path: Destination path for edited PDF.
            text: Text content to insert.
            page_number: 1-indexed page number to place text on.
            x: Horizontal coordinate in points from left margin.
            y: Vertical coordinate in points from top margin.
            font_size: Font size in points.
            font: Font name (default: 'helv').
            opacity: Opacity from 0.0 (transparent) to 1.0 (opaque).
            color: Hex color string (e.g. '#000000').

        Returns:
            Path to the modified PDF document.
        """
        if not text or not str(text).strip():
            raise TextInsertionFailedError("Text content cannot be empty.")

        doc = OrganizationService.open_pdf_safely(pdf_path)
        try:
            total_pages = len(doc)
            if page_number < 1 or page_number > total_pages:
                raise PageOutOfRangeError(
                    message=f"Requested page {page_number} is out of range. Document has {total_pages} page(s).",
                    details={"requested_page": page_number, "total_pages": total_pages},
                )

            page = doc[page_number - 1]

            # Parse color
            rgb = (0.0, 0.0, 0.0)
            if color and color.startswith("#") and len(color) in (4, 7):
                try:
                    c = color.lstrip("#")
                    if len(c) == 3:
                        c = "".join([char * 2 for char in c])
                    r = int(c[0:2], 16) / 255.0
                    g = int(c[2:4], 16) / 255.0
                    b = int(c[4:6], 16) / 255.0
                    rgb = (r, g, b)
                except Exception:
                    rgb = (0.0, 0.0, 0.0)

            # Insert text cleanly with opacity
            shape = page.new_shape()
            shape.insert_text(
                fitz.Point(x, y),
                text,
                fontsize=font_size,
                fontname=font if font in ("helv", "times", "couri") else "helv",
                color=rgb,
            )
            shape.finish(fill_opacity=max(0.0, min(1.0, opacity)), stroke_opacity=max(0.0, min(1.0, opacity)))
            shape.commit()

            doc.save(output_path, deflate=True)
            logger.info(f"Inserted text onto page {page_number} of '{pdf_path.name}' -> '{output_path.name}'")
            return output_path

        except PDFToolkitException:
            raise
        except Exception as exc:
            logger.exception(f"Failed to insert text onto '{pdf_path.name}': {exc}")
            raise TextInsertionFailedError(
                message=f"Failed to insert text onto PDF page: {str(exc)}",
                details={"file": pdf_path.name, "page": page_number},
            ) from exc
        finally:
            if not doc.is_closed:
                doc.close()

    def add_image(
        self,
        pdf_path: Path,
        image_path: Path,
        output_path: Path,
        page_number: int = 1,
        x: float = 72.0,
        y: float = 72.0,
        width: Optional[float] = None,
        height: Optional[float] = None,
        rotation: float = 0.0,
    ) -> Path:
        """Embed an image (PNG, JPG, JPEG) onto a specific PDF page.

        Args:
            pdf_path: Path to source PDF.
            image_path: Path to image file to embed.
            output_path: Destination path for edited PDF.
            page_number: 1-indexed target page.
            x: Horizontal position in points.
            y: Vertical position in points.
            width: Target width in points (optional).
            height: Target height in points (optional).
            rotation: Rotation in degrees (optional).

        Returns:
            Path to the modified PDF document.
        """
        ConversionService.validate_image_file(image_path)
        doc = OrganizationService.open_pdf_safely(pdf_path)

        try:
            total_pages = len(doc)
            if page_number < 1 or page_number > total_pages:
                raise PageOutOfRangeError(
                    message=f"Requested page {page_number} is out of range. Document has {total_pages} page(s).",
                    details={"requested_page": page_number, "total_pages": total_pages},
                )

            page = doc[page_number - 1]

            # Read and process image with PIL
            with Image.open(image_path) as pil_img:
                img_w, img_h = pil_img.size

                # Auto-calculate dimensions if not explicitly set
                target_w = width if (width and width > 0) else min(200.0, float(img_w))
                if height and height > 0:
                    target_h = height
                else:
                    aspect = img_h / img_w if img_w else 1.0
                    target_h = target_w * aspect

                # Handle arbitrary rotation if specified
                processed_img = pil_img
                if rotation != 0:
                    processed_img = pil_img.rotate(-rotation, expand=True, resample=Image.BICUBIC)

                img_bytes_io = io.BytesIO()
                processed_img.save(img_bytes_io, format="PNG")
                img_data = img_bytes_io.getvalue()

            rect = fitz.Rect(x, y, x + target_w, y + target_h)
            page.insert_image(rect, stream=img_data)

            doc.save(output_path, deflate=True)
            logger.info(f"Embedded image onto page {page_number} of '{pdf_path.name}' -> '{output_path.name}'")
            return output_path

        except PDFToolkitException:
            raise
        except Exception as exc:
            logger.exception(f"Failed to embed image onto '{pdf_path.name}': {exc}")
            raise ImageInsertionFailedError(
                message=f"Failed to embed image onto PDF page: {str(exc)}",
                details={"file": pdf_path.name, "page": page_number},
            ) from exc
        finally:
            if not doc.is_closed:
                doc.close()
