"""PDF Organization business logic service.

Implements real PDF processing using PyMuPDF (fitz) for:
- Merging multiple PDF files in specific sequence
- Splitting PDF documents into ranges packaged in ZIP
- Extracting designated pages into a new document
- Deleting specific pages while ensuring non-empty results
- Rotating all or selected pages with normalized angles
- Reordering document pages visually and structurally
- Generating lightweight page thumbnails for preview
"""

import os
import re
import base64
import zipfile
import logging
from pathlib import Path
from typing import List, Optional, Union, Dict, Any
import fitz  # PyMuPDF

from app.core.exceptions import (
    PDFToolkitException,
    FileValidationError,
    InvalidPDFError,
    PDFPasswordRequiredError,
    InvalidPageRangeError,
    PageOutOfRangeError,
    NoPagesSelectedError,
    CannotDeleteAllPagesError,
    FileProcessingError,
)

logger = logging.getLogger(__name__)


class OrganizationService:
    """Service handling all PDF organization operations."""

    @staticmethod
    def open_pdf_safely(file_path: Path) -> fitz.Document:
        """Safely open and validate a PDF file with PyMuPDF.

        Verifies validity and detects password-protected documents.
        """
        if not file_path.exists() or file_path.stat().st_size == 0:
            raise FileValidationError("The PDF file is missing or empty (0 bytes).")

        try:
            doc = fitz.open(str(file_path))
        except Exception as exc:
            raise InvalidPDFError(
                message="The uploaded file is not a valid PDF or has corrupted data.",
                details={"file": file_path.name, "error": str(exc)},
            ) from exc

        if not doc.is_pdf:
            doc.close()
            raise InvalidPDFError("The uploaded file does not conform to the PDF specification.")

        if doc.is_encrypted and doc.needs_pass:
            doc.close()
            raise PDFPasswordRequiredError(
                message="This PDF is password protected.",
                details={"file": file_path.name},
            )

        return doc

    @staticmethod
    def parse_page_selection(pages_str: str, total_pages: int) -> List[int]:
        """Parse comma-separated page numbers or ranges (e.g. '1, 3, 5-7') into a list of 1-based page numbers.

        Preserves user selection order.
        """
        if not pages_str or not pages_str.strip():
            raise NoPagesSelectedError("Please specify at least one page number or range.")

        pages_str = pages_str.strip()
        tokens = [t.strip() for t in pages_str.split(",") if t.strip()]

        if not tokens:
            raise NoPagesSelectedError("No valid pages were specified.")

        selected_pages: List[int] = []

        for token in tokens:
            if "-" in token:
                parts = token.split("-")
                if len(parts) != 2:
                    raise InvalidPageRangeError(
                        f"Malformed range expression '{token}'. Expected format 'start-end' (e.g. 1-3)."
                    )
                try:
                    start = int(parts[0].strip())
                    end = int(parts[1].strip())
                except ValueError:
                    raise InvalidPageRangeError(
                        f"Non-numeric values in range '{token}'. Page numbers must be integers."
                    )

                if start <= 0 or end <= 0:
                    raise InvalidPageRangeError(
                        f"Page numbers must be positive integers (found '{token}')."
                    )
                if start > end:
                    raise InvalidPageRangeError(
                        f"Range start ({start}) cannot be greater than range end ({end}) in '{token}'."
                    )
                if start > total_pages or end > total_pages:
                    raise PageOutOfRangeError(
                        f"Range '{token}' exceeds total document page count ({total_pages})."
                    )

                for p in range(start, end + 1):
                    selected_pages.append(p)
            else:
                try:
                    p = int(token)
                except ValueError:
                    raise InvalidPageRangeError(
                        f"Invalid page value '{token}'. Page numbers must be integers."
                    )

                if p <= 0:
                    raise InvalidPageRangeError(f"Page number {p} must be positive.")
                if p > total_pages:
                    raise PageOutOfRangeError(
                        f"Page {p} does not exist in document (document has {total_pages} page{'s' if total_pages != 1 else ''})."
                    )

                selected_pages.append(p)

        return selected_pages

    @staticmethod
    def parse_page_ranges_for_split(ranges_str: str, total_pages: int) -> List[List[int]]:
        """Parse range groupings for document splitting (e.g. '1-3, 5-7, 8').

        Each comma-separated token represents an individual partition/document.
        """
        if not ranges_str or not ranges_str.strip():
            raise NoPagesSelectedError("Please specify at least one split range (e.g. '1-3, 4-6').")

        tokens = [t.strip() for t in ranges_str.strip().split(",") if t.strip()]
        if not tokens:
            raise NoPagesSelectedError("No valid split ranges found.")

        partitions: List[List[int]] = []

        for token in tokens:
            if "-" in token:
                parts = token.split("-")
                if len(parts) != 2:
                    raise InvalidPageRangeError(f"Malformed split range '{token}'.")
                try:
                    start = int(parts[0].strip())
                    end = int(parts[1].strip())
                except ValueError:
                    raise InvalidPageRangeError(f"Range '{token}' must contain valid integers.")

                if start <= 0 or end <= 0:
                    raise InvalidPageRangeError(f"Range '{token}' must be positive numbers.")
                if start > end:
                    raise InvalidPageRangeError(f"Range start {start} exceeds end {end} in '{token}'.")
                if start > total_pages or end > total_pages:
                    raise PageOutOfRangeError(f"Split range '{token}' exceeds total pages ({total_pages}).")

                partitions.append(list(range(start, end + 1)))
            else:
                try:
                    p = int(token)
                except ValueError:
                    raise InvalidPageRangeError(f"Invalid single page '{token}' in split range.")

                if p <= 0:
                    raise InvalidPageRangeError(f"Page number {p} must be positive.")
                if p > total_pages:
                    raise PageOutOfRangeError(f"Page {p} exceeds document page count ({total_pages}).")

                partitions.append([p])

        return partitions

    @staticmethod
    def parse_reorder_sequence(order_input: Union[List[int], str], total_pages: int) -> List[int]:
        """Validate and parse a complete permutation of page numbers for reordering."""
        if isinstance(order_input, str):
            clean_str = order_input.replace(",", " ").strip()
            tokens = [t for t in clean_str.split() if t]
            try:
                sequence = [int(t) for t in tokens]
            except ValueError:
                raise InvalidPageRangeError("Reorder page numbers must all be valid integers.")
        else:
            sequence = list(order_input)

        if not sequence:
            raise NoPagesSelectedError("Please provide the complete new page sequence.")

        if len(sequence) != total_pages:
            raise InvalidPageRangeError(
                f"Page count mismatch: provided {len(sequence)} pages, but document has {total_pages} pages."
            )

        for p in sequence:
            if p < 1 or p > total_pages:
                raise PageOutOfRangeError(f"Page {p} in reorder sequence is outside 1..{total_pages}.")

        # Must be an exact permutation (no duplicate pages, all 1..total_pages present)
        if set(sequence) != set(range(1, total_pages + 1)):
            raise InvalidPageRangeError(
                "The reorder sequence must contain every page from 1 to the document page count exactly once."
            )

        return sequence

    # -------------------------------------------------------------
    # 1. Merge PDF
    # -------------------------------------------------------------
    def merge_pdfs(self, file_paths: List[Path], output_path: Path) -> Path:
        """Merge multiple PDF files into one combined PDF document."""
        if len(file_paths) < 2:
            raise FileValidationError("At least two PDF files are required to perform a merge operation.")

        merged_doc = fitz.open()

        try:
            for idx, file_path in enumerate(file_paths):
                source_doc = self.open_pdf_safely(file_path)
                try:
                    merged_doc.insert_pdf(source_doc)
                finally:
                    source_doc.close()

            if len(merged_doc) == 0:
                raise FileProcessingError("Resulting merged document contains no pages.")

            output_path.parent.mkdir(parents=True, exist_ok=True)
            merged_doc.save(str(output_path), garbage=4, deflate=True)
            logger.info(f"Merged {len(file_paths)} PDFs successfully -> {output_path} ({len(merged_doc)} pages)")
            return output_path

        except PDFToolkitException:
            raise
        except Exception as exc:
            raise FileProcessingError(f"Failed to merge PDF documents: {str(exc)}") from exc
        finally:
            merged_doc.close()

    # -------------------------------------------------------------
    # 2. Split PDF
    # -------------------------------------------------------------
    def split_pdf(
        self,
        file_path: Path,
        ranges_str: str,
        output_zip_path: Path,
        temp_work_dir: Path,
    ) -> Path:
        """Split a PDF into multiple documents according to range specifications and package into a ZIP."""
        source_doc = self.open_pdf_safely(file_path)
        total_pages = len(source_doc)

        try:
            partitions = self.parse_page_ranges_for_split(ranges_str, total_pages)
            created_files: List[Path] = []
            stem = file_path.stem

            for idx, page_group in enumerate(partitions, start=1):
                part_doc = fitz.open()
                for p in page_group:
                    part_doc.insert_pdf(source_doc, from_page=p - 1, to_page=p - 1)

                part_filename = f"{stem}_part_{idx}.pdf"
                part_path = temp_work_dir / part_filename
                part_doc.save(str(part_path), garbage=4, deflate=True)
                part_doc.close()
                created_files.append(part_path)

            output_zip_path.parent.mkdir(parents=True, exist_ok=True)
            with zipfile.ZipFile(output_zip_path, "w", zipfile.ZIP_DEFLATED) as zipf:
                for fpath in created_files:
                    zipf.write(fpath, arcname=fpath.name)

            logger.info(f"Split PDF into {len(created_files)} parts -> {output_zip_path}")
            return output_zip_path

        except PDFToolkitException:
            raise
        except Exception as exc:
            raise FileProcessingError(f"Failed to split PDF document: {str(exc)}") from exc
        finally:
            source_doc.close()

    # -------------------------------------------------------------
    # 3. Extract Pages
    # -------------------------------------------------------------
    def extract_pages(self, file_path: Path, pages_str: str, output_path: Path) -> Path:
        """Extract designated pages from a PDF into a new document, preserving selected order."""
        source_doc = self.open_pdf_safely(file_path)
        total_pages = len(source_doc)

        try:
            pages_to_extract = self.parse_page_selection(pages_str, total_pages)
            if not pages_to_extract:
                raise NoPagesSelectedError("No pages selected for extraction.")

            new_doc = fitz.open()
            for p in pages_to_extract:
                new_doc.insert_pdf(source_doc, from_page=p - 1, to_page=p - 1)

            output_path.parent.mkdir(parents=True, exist_ok=True)
            new_doc.save(str(output_path), garbage=4, deflate=True)
            new_doc.close()
            logger.info(f"Extracted {len(pages_to_extract)} pages from {file_path.name} -> {output_path}")
            return output_path

        except PDFToolkitException:
            raise
        except Exception as exc:
            raise FileProcessingError(f"Failed to extract pages from PDF: {str(exc)}") from exc
        finally:
            source_doc.close()

    # -------------------------------------------------------------
    # 4. Delete Pages
    # -------------------------------------------------------------
    def delete_pages(self, file_path: Path, pages_str: str, output_path: Path) -> Path:
        """Delete specific pages from a PDF, preserving all remaining pages."""
        source_doc = self.open_pdf_safely(file_path)
        total_pages = len(source_doc)

        try:
            pages_to_delete = set(self.parse_page_selection(pages_str, total_pages))

            if len(pages_to_delete) >= total_pages:
                raise CannotDeleteAllPagesError(
                    f"Cannot delete all {total_pages} pages. At least one page must remain in the PDF."
                )

            remaining_pages = [p for p in range(1, total_pages + 1) if p not in pages_to_delete]

            new_doc = fitz.open()
            for p in remaining_pages:
                new_doc.insert_pdf(source_doc, from_page=p - 1, to_page=p - 1)

            output_path.parent.mkdir(parents=True, exist_ok=True)
            new_doc.save(str(output_path), garbage=4, deflate=True)
            new_doc.close()
            logger.info(f"Deleted {len(pages_to_delete)} pages; {len(remaining_pages)} remained -> {output_path}")
            return output_path

        except PDFToolkitException:
            raise
        except Exception as exc:
            raise FileProcessingError(f"Failed to delete pages from PDF: {str(exc)}") from exc
        finally:
            source_doc.close()

    # -------------------------------------------------------------
    # 5. Rotate PDF
    # -------------------------------------------------------------
    def rotate_pages(
        self,
        file_path: Path,
        pages_str: Optional[str],
        angle: int,
        output_path: Path,
    ) -> Path:
        """Rotate all or designated pages by a normalized angle (90, 180, 270 degrees)."""
        normalized_angle = angle % 360
        if normalized_angle not in (90, 180, 270):
            raise FileProcessingError(
                f"Invalid rotation angle {angle}°. Supported rotation angles are 90°, 180°, and 270°."
            )

        source_doc = self.open_pdf_safely(file_path)
        total_pages = len(source_doc)

        try:
            if not pages_str or pages_str.strip().lower() == "all":
                target_pages = set(range(1, total_pages + 1))
            else:
                target_pages = set(self.parse_page_selection(pages_str, total_pages))

            for p_num in target_pages:
                page_idx = p_num - 1
                page = source_doc[page_idx]
                current_rot = page.rotation
                new_rot = (current_rot + normalized_angle) % 360
                page.set_rotation(new_rot)

            output_path.parent.mkdir(parents=True, exist_ok=True)
            source_doc.save(str(output_path), garbage=4, deflate=True)
            logger.info(f"Rotated {len(target_pages)} pages by {normalized_angle}° -> {output_path}")
            return output_path

        except PDFToolkitException:
            raise
        except Exception as exc:
            raise FileProcessingError(f"Failed to rotate PDF pages: {str(exc)}") from exc
        finally:
            source_doc.close()

    # -------------------------------------------------------------
    # 6. Reorder Pages
    # -------------------------------------------------------------
    def reorder_pages(
        self,
        file_path: Path,
        new_order: Union[List[int], str],
        output_path: Path,
    ) -> Path:
        """Reorder PDF pages according to a new ordering permutation."""
        source_doc = self.open_pdf_safely(file_path)
        total_pages = len(source_doc)

        try:
            validated_sequence = self.parse_reorder_sequence(new_order, total_pages)

            new_doc = fitz.open()
            for p in validated_sequence:
                new_doc.insert_pdf(source_doc, from_page=p - 1, to_page=p - 1)

            output_path.parent.mkdir(parents=True, exist_ok=True)
            new_doc.save(str(output_path), garbage=4, deflate=True)
            new_doc.close()
            logger.info(f"Reordered {total_pages} pages -> {output_path}")
            return output_path

        except PDFToolkitException:
            raise
        except Exception as exc:
            raise FileProcessingError(f"Failed to reorder PDF pages: {str(exc)}") from exc
        finally:
            source_doc.close()

    # -------------------------------------------------------------
    # 7. Page Preview & Inspection
    # -------------------------------------------------------------
    def inspect_and_render_thumbnails(
        self,
        file_path: Path,
        max_pages: int = 100,
        max_dimension: int = 240,
    ) -> Dict[str, Any]:
        """Inspect a PDF and generate lightweight JPEG thumbnails for responsive page cards."""
        doc = self.open_pdf_safely(file_path)
        total_pages = len(doc)
        pages_to_render = min(total_pages, max_pages)
        pages_info = []

        try:
            for page_idx in range(pages_to_render):
                page = doc[page_idx]
                rect = page.rect
                scale = min(max_dimension / max(rect.width, 1), max_dimension / max(rect.height, 1))
                scale = max(scale, 0.1)  # Safeguard
                mat = fitz.Matrix(scale, scale)
                pix = page.get_pixmap(matrix=mat, alpha=False)
                img_bytes = pix.tobytes("jpeg")
                b64_str = base64.b64encode(img_bytes).decode("utf-8")


                pages_info.append(
                    {
                        "page_number": page_idx + 1,
                        "width": pix.width,
                        "height": pix.height,
                        "thumbnail": f"data:image/jpeg;base64,{b64_str}",
                    }
                )

            return {
                "success": True,
                "total_pages": total_pages,
                "rendered_pages": pages_to_render,
                "pages": pages_info,
            }

        except PDFToolkitException:
            raise
        except Exception as exc:
            raise FileProcessingError(f"Failed to generate PDF previews: {str(exc)}") from exc
        finally:
            doc.close()
