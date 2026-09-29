"""Pytest shared test fixtures and configuration."""

import io
import shutil
import tempfile
from pathlib import Path
from typing import Generator
import pytest
from fastapi.testclient import TestClient
import fitz  # PyMuPDF

from app.main import app
from app.config import get_settings


@pytest.fixture(scope="session")
def client() -> Generator[TestClient, None, None]:
    """TestClient fixture for making API requests."""
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def temp_test_dir() -> Generator[Path, None, None]:
    """Provide a clean temporary directory for isolated file operations."""
    test_dir = Path(tempfile.mkdtemp(prefix="pdf_toolkit_test_"))
    yield test_dir
    shutil.rmtree(test_dir, ignore_errors=True)


@pytest.fixture
def sample_pdf_bytes() -> bytes:
    """Generate a minimal, valid in-memory PDF document using PyMuPDF."""
    doc = fitz.open()
    page = doc.new_page()
    page.insert_text((72, 72), "PDF Toolkit Test Document")
    pdf_bytes = doc.tobytes()
    doc.close()
    return pdf_bytes


@pytest.fixture
def sample_pdf_file(temp_test_dir: Path, sample_pdf_bytes: bytes) -> Path:
    """Create a temporary valid PDF file on disk."""
    file_path = temp_test_dir / "sample_test.pdf"
    file_path.write_bytes(sample_pdf_bytes)
    return file_path


@pytest.fixture
def create_pdf_with_pages():
    """Factory fixture returning function to create multi-page PDFs with text labels."""
    def _create(num_pages: int = 5, prefix: str = "Page") -> bytes:
        doc = fitz.open()
        for i in range(1, num_pages + 1):
            page = doc.new_page(width=595, height=842)
            page.insert_text((72, 100), f"{prefix} {i} Content")
        pdf_bytes = doc.tobytes()
        doc.close()
        return pdf_bytes

    return _create


@pytest.fixture
def encrypted_pdf_bytes():
    """Generate a valid password-protected PDF."""
    doc = fitz.open()
    page = doc.new_page()
    page.insert_text((72, 72), "Confidential Protected PDF Document")
    # Save with AES-256 encryption and user password
    pdf_bytes = doc.tobytes(
        deflate=True,
        encryption=fitz.PDF_ENCRYPT_AES_256,
        user_pw="securepass123",
        owner_pw="adminpass123",
    )
    doc.close()
    return pdf_bytes

