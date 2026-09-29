"""Automated tests for file security and PDF utilities."""

import pytest
from pathlib import Path

from app.core.exceptions import (
    FileValidationError,
    FileSizeExceededError,
    UnsupportedFileTypeError,
)
from app.utils.file_utils import (
    sanitize_filename,
    generate_safe_temp_filename,
    validate_file_extension,
    validate_magic_bytes,
    validate_file_size,
    get_safe_temp_directory,
    cleanup_file,
    cleanup_directory,
    temp_file_context,
)
from app.utils.pdf_utils import (
    is_valid_pdf,
    get_pdf_page_count,
    extract_pdf_metadata_basic,
)


def test_sanitize_filename_prevents_traversal() -> None:
    """Ensure directory traversal attacks and dangerous characters are neutralized."""
    assert sanitize_filename("../../../etc/passwd") == "passwd"
    assert sanitize_filename("..\\..\\windows\\system32\\cmd.exe") == "cmd.exe"
    assert sanitize_filename("safe_document.pdf") == "safe_document.pdf"
    assert sanitize_filename("my report (final) [v2]!.pdf") == "my_report__final___v2__.pdf"
    assert sanitize_filename(None) == "unnamed_file"
    assert sanitize_filename("") == "unnamed_file"


def test_generate_safe_temp_filename_unique() -> None:
    """Ensure generated temporary filenames are unique and properly formatted."""
    name1 = generate_safe_temp_filename("report.pdf")
    name2 = generate_safe_temp_filename("report.pdf")

    assert name1 != name2
    assert name1.endswith(".pdf")
    assert name2.endswith(".pdf")
    assert name1.startswith("doc_")


def test_validate_file_extension() -> None:
    """Test validation of allowed and forbidden extensions."""
    assert validate_file_extension("document.pdf") == ".pdf"
    assert validate_file_extension("image.PNG") == ".png"
    assert validate_file_extension("photo.jpeg") == ".jpeg"

    with pytest.raises(UnsupportedFileTypeError):
        validate_file_extension("malware.exe")

    with pytest.raises(UnsupportedFileTypeError):
        validate_file_extension("script.sh")


def test_validate_magic_bytes(sample_pdf_bytes: bytes) -> None:
    """Test magic bytes inspection for PDFs and fake extensions."""
    # Valid PDF magic bytes
    assert validate_magic_bytes(sample_pdf_bytes, ".pdf") is True

    # Fake PDF (text file pretending to be PDF)
    with pytest.raises(FileValidationError):
        validate_magic_bytes(b"This is not a PDF file", ".pdf")


def test_validate_file_size() -> None:
    """Verify file size boundary checks."""
    max_bytes = 50 * 1024 * 1024  # 50 MB
    validate_file_size(10 * 1024 * 1024, max_bytes)  # Under limit, passes

    with pytest.raises(FileSizeExceededError):
        validate_file_size(51 * 1024 * 1024, max_bytes)  # Over limit, raises


def test_temp_directory_creation_and_cleanup(temp_test_dir: Path) -> None:
    """Verify sandboxed temporary directory creation and cleanup."""
    job_dir = get_safe_temp_directory(temp_test_dir)
    assert job_dir.exists()
    assert job_dir.is_dir()

    dummy_file = job_dir / "test.txt"
    dummy_file.write_text("temporary content")
    assert dummy_file.exists()

    cleanup_directory(job_dir)
    assert not job_dir.exists()


def test_temp_file_context(temp_test_dir: Path) -> None:
    """Test context manager cleanup behavior."""
    file_path = temp_test_dir / "temp_context.pdf"
    file_path.write_bytes(b"%PDF-1.4 test")

    with temp_file_context(file_path) as ctx_path:
        assert ctx_path.exists()

    assert not file_path.exists()


def test_pdf_inspection_utilities(sample_pdf_file: Path) -> None:
    """Test real PDF validation and metadata extraction on sample PDF."""
    assert is_valid_pdf(sample_pdf_file) is True
    assert get_pdf_page_count(sample_pdf_file) == 1

    metadata = extract_pdf_metadata_basic(sample_pdf_file)
    assert "page_count" in metadata
    assert metadata["page_count"] == 1
    assert metadata["is_encrypted"] is False
