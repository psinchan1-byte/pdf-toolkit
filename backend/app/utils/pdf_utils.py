"""PDF inspection and processing utility foundations.

Implements real PDF structure validation using PyMuPDF (fitz) and pypdf.
"""

from pathlib import Path
from typing import Dict, Any, Optional
import fitz  # PyMuPDF
import pypdf

from app.core.exceptions import FileValidationError, FileProcessingError


def is_valid_pdf(file_path: Path) -> bool:
    """Check if a file is a valid, readable PDF document."""
    try:
        doc = fitz.open(str(file_path))
        is_pdf = doc.is_pdf
        page_count = len(doc)
        doc.close()
        return is_pdf and page_count >= 0
    except Exception:
        return False


def get_pdf_page_count(file_path: Path) -> int:
    """Get the total page count of a PDF document."""
    try:
        doc = fitz.open(str(file_path))
        count = len(doc)
        doc.close()
        return count
    except Exception as exc:
        raise FileValidationError(
            message=f"Unable to read PDF page count: {str(exc)}",
            details={"file": str(file_path.name)},
        ) from exc


def extract_pdf_metadata_basic(file_path: Path) -> Dict[str, Any]:
    """Extract standard metadata from a PDF file."""
    try:
        reader = pypdf.PdfReader(str(file_path))
        info = reader.metadata or {}
        return {
            "title": getattr(info, "title", None) or "Untitled",
            "author": getattr(info, "author", None) or "Unknown",
            "creator": getattr(info, "creator", None) or "Unknown",
            "producer": getattr(info, "producer", None) or "Unknown",
            "page_count": len(reader.pages),
            "is_encrypted": reader.is_encrypted,
        }
    except Exception as exc:
        raise FileProcessingError(
            message=f"Failed to read PDF metadata: {str(exc)}",
            details={"file": str(file_path.name)},
        ) from exc
