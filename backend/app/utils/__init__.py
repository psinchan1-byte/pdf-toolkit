"""Utility modules for file and PDF handling."""

from .file_utils import (
    sanitize_filename,
    generate_safe_temp_filename,
    validate_file_extension,
    validate_magic_bytes,
    validate_file_size,
    get_safe_temp_directory,
    save_upload_file_securely,
    cleanup_file,
    cleanup_directory,
    temp_file_context,
    temp_directory_context,
)
from .pdf_utils import (
    is_valid_pdf,
    get_pdf_page_count,
    extract_pdf_metadata_basic,
)

__all__ = [
    "sanitize_filename",
    "generate_safe_temp_filename",
    "validate_file_extension",
    "validate_magic_bytes",
    "validate_file_size",
    "get_safe_temp_directory",
    "save_upload_file_securely",
    "cleanup_file",
    "cleanup_directory",
    "temp_file_context",
    "temp_directory_context",
    "is_valid_pdf",
    "get_pdf_page_count",
    "extract_pdf_metadata_basic",
]
