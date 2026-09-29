"""Automated test suite for PDF Conversion tools (Phase 3).

Validates:
1. image_to_pdf_single
2. image_to_pdf_multiple
3. image_to_pdf_order
4. invalid_image_rejected
5. pdf_to_jpg_single
6. pdf_to_jpg_multiple
7. pdf_to_png
8. pdf_to_image_selected_pages
9. pdf_to_image_invalid_page
10. pdf_to_text_success
11. pdf_to_text_selected_pages
12. pdf_to_text_no_extractable_text
13. password_protected_pdf_handling
14. file_size_validation
"""

import io
import zipfile
import pytest
from PIL import Image
import fitz  # PyMuPDF
from fastapi.testclient import TestClient


def create_dynamic_image(width: int = 150, height: int = 100, color: str = "red", fmt: str = "JPEG") -> bytes:
    """Helper to generate valid in-memory image bytes."""
    img = Image.new("RGB", (width, height), color=color)
    buffer = io.BytesIO()
    img.save(buffer, format=fmt)
    return buffer.getvalue()


# -------------------------------------------------------------
# 1. image_to_pdf_single
# -------------------------------------------------------------
def test_image_to_pdf_single(client: TestClient) -> None:
    """Verify single JPG image is converted into a valid 1-page PDF."""
    jpg_bytes = create_dynamic_image(200, 300, color="blue", fmt="JPEG")
    files = [("files", ("photo.jpg", jpg_bytes, "image/jpeg"))]

    response = client.post("/api/pdf/image-to-pdf", files=files, data={"page_size": "auto", "orientation": "auto"})
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"

    # Open PDF and verify page count and dimensions
    doc = fitz.open(stream=response.content, filetype="pdf")
    assert doc.is_pdf
    assert len(doc) == 1
    page = doc[0]
    assert int(page.rect.width) == 200
    assert int(page.rect.height) == 300
    doc.close()


# -------------------------------------------------------------
# 2. image_to_pdf_multiple
# -------------------------------------------------------------
def test_image_to_pdf_multiple(client: TestClient) -> None:
    """Verify multiple images (mix of JPG and PNG) convert to a multi-page PDF."""
    img1 = create_dynamic_image(100, 100, color="red", fmt="JPEG")
    img2 = create_dynamic_image(150, 200, color="green", fmt="PNG")
    img3 = create_dynamic_image(200, 250, color="yellow", fmt="JPEG")

    files = [
        ("files", ("img1.jpg", img1, "image/jpeg")),
        ("files", ("img2.png", img2, "image/png")),
        ("files", ("img3.jpg", img3, "image/jpeg")),
    ]

    response = client.post("/api/pdf/image-to-pdf", files=files)
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"

    doc = fitz.open(stream=response.content, filetype="pdf")
    assert len(doc) == 3
    doc.close()


# -------------------------------------------------------------
# 3. image_to_pdf_order
# -------------------------------------------------------------
def test_image_to_pdf_order(client: TestClient) -> None:
    """Verify that image upload order is strictly preserved in resulting PDF pages."""
    # Create 3 distinct images with distinctive dimensions
    img_a = create_dynamic_image(110, 120, color="red", fmt="JPEG")
    img_b = create_dynamic_image(210, 220, color="green", fmt="PNG")
    img_c = create_dynamic_image(310, 320, color="blue", fmt="JPEG")

    # Upload in order: B, A, C
    files = [
        ("files", ("second.png", img_b, "image/png")),
        ("files", ("first.jpg", img_a, "image/jpeg")),
        ("files", ("third.jpg", img_c, "image/jpeg")),
    ]

    response = client.post("/api/pdf/image-to-pdf", files=files, data={"page_size": "auto"})
    assert response.status_code == 200

    doc = fitz.open(stream=response.content, filetype="pdf")
    assert len(doc) == 3

    # Page 1 should correspond to img_b (210x220)
    assert int(doc[0].rect.width) == 210
    assert int(doc[0].rect.height) == 220

    # Page 2 should correspond to img_a (110x120)
    assert int(doc[1].rect.width) == 110
    assert int(doc[1].rect.height) == 120

    # Page 3 should correspond to img_c (310x320)
    assert int(doc[2].rect.width) == 310
    assert int(doc[2].rect.height) == 320

    doc.close()


# -------------------------------------------------------------
# 4. invalid_image_rejected
# -------------------------------------------------------------
def test_invalid_image_rejected(client: TestClient) -> None:
    """Verify that fake image files (e.g. text/exe pretending to be image) are safely rejected."""
    fake_payload = b"MZ\x90\x00\x03\x00\x00\x00FAKE_WINDOWS_EXECUTABLE_BINARY"
    files = [("files", ("malicious.jpg", fake_payload, "image/jpeg"))]

    response = client.post("/api/pdf/image-to-pdf", files=files)
    assert response.status_code in (400, 422)
    data = response.json()
    assert data["success"] is False
    assert data["error"]["code"] in ("INVALID_IMAGE", "FILE_VALIDATION_ERROR")


# -------------------------------------------------------------
# 5. pdf_to_jpg_single
# -------------------------------------------------------------
def test_pdf_to_jpg_single(client: TestClient, sample_pdf_bytes: bytes) -> None:
    """Verify converting a single-page PDF to JPG returns an image directly."""
    files = {"file": ("test.pdf", sample_pdf_bytes, "application/pdf")}
    response = client.post("/api/pdf/pdf-to-image", files=files, data={"format": "jpg", "dpi": "150"})

    assert response.status_code == 200
    assert response.headers["content-type"] == "image/jpeg"

    # Verify returned bytes form a valid JPEG image
    img = Image.open(io.BytesIO(response.content))
    assert img.format == "JPEG"
    assert img.width > 0 and img.height > 0


# -------------------------------------------------------------
# 6. pdf_to_jpg_multiple
# -------------------------------------------------------------
def test_pdf_to_jpg_multiple(client: TestClient, create_pdf_with_pages) -> None:
    """Verify converting a multi-page PDF returns a ZIP containing individual images."""
    pdf_bytes = create_pdf_with_pages(num_pages=3)
    files = {"file": ("document.pdf", pdf_bytes, "application/pdf")}
    response = client.post("/api/pdf/pdf-to-image", files=files, data={"format": "jpg"})

    assert response.status_code == 200
    assert response.headers["content-type"] == "application/zip"

    # Inspect zip contents
    with zipfile.ZipFile(io.BytesIO(response.content)) as zip_file:
        file_list = sorted(zip_file.namelist())
        assert file_list == ["page_001.jpg", "page_002.jpg", "page_003.jpg"]

        # Validate first image inside zip
        img_bytes = zip_file.read("page_001.jpg")
        img = Image.open(io.BytesIO(img_bytes))
        assert img.format == "JPEG"


# -------------------------------------------------------------
# 7. pdf_to_png
# -------------------------------------------------------------
def test_pdf_to_png(client: TestClient, sample_pdf_bytes: bytes) -> None:
    """Verify conversion to PNG format delivers image/png."""
    files = {"file": ("document.pdf", sample_pdf_bytes, "application/pdf")}
    response = client.post("/api/pdf/pdf-to-image", files=files, data={"format": "png"})

    assert response.status_code == 200
    assert response.headers["content-type"] == "image/png"

    img = Image.open(io.BytesIO(response.content))
    assert img.format == "PNG"


# -------------------------------------------------------------
# 8. pdf_to_image_selected_pages
# -------------------------------------------------------------
def test_pdf_to_image_selected_pages(client: TestClient, create_pdf_with_pages) -> None:
    """Verify converting specific selected pages only produces those page images."""
    pdf_bytes = create_pdf_with_pages(num_pages=5)
    files = {"file": ("document.pdf", pdf_bytes, "application/pdf")}
    response = client.post(
        "/api/pdf/pdf-to-image",
        files=files,
        data={"format": "jpg", "pages": "2, 4"},
    )

    assert response.status_code == 200
    assert response.headers["content-type"] == "application/zip"

    with zipfile.ZipFile(io.BytesIO(response.content)) as zip_file:
        file_list = sorted(zip_file.namelist())
        assert file_list == ["page_002.jpg", "page_004.jpg"]


# -------------------------------------------------------------
# 9. pdf_to_image_invalid_page
# -------------------------------------------------------------
def test_pdf_to_image_invalid_page(client: TestClient, sample_pdf_bytes: bytes) -> None:
    """Verify requesting pages outside document page count raises controlled error."""
    files = {"file": ("single_page.pdf", sample_pdf_bytes, "application/pdf")}
    response = client.post(
        "/api/pdf/pdf-to-image",
        files=files,
        data={"format": "jpg", "pages": "5-10"},
    )

    assert response.status_code == 400
    data = response.json()
    assert data["success"] is False
    assert data["error"]["code"] in ("PAGE_OUT_OF_RANGE", "INVALID_PAGE_RANGE")


# -------------------------------------------------------------
# 10. pdf_to_text_success
# -------------------------------------------------------------
def test_pdf_to_text_success(client: TestClient, sample_pdf_bytes: bytes) -> None:
    """Verify extracting text from PDF returns accurate content and page marker."""
    files = {"file": ("document.pdf", sample_pdf_bytes, "application/pdf")}
    response = client.post("/api/pdf/pdf-to-text", files=files)

    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert "PDF Toolkit Test Document" in data["text"]
    assert "--- Page 1 ---" in data["text"]


# -------------------------------------------------------------
# 11. pdf_to_text_selected_pages
# -------------------------------------------------------------
def test_pdf_to_text_selected_pages(client: TestClient, create_pdf_with_pages) -> None:
    """Verify text extraction on a restricted page subset."""
    pdf_bytes = create_pdf_with_pages(num_pages=4, prefix="Chapter")
    files = {"file": ("chapters.pdf", pdf_bytes, "application/pdf")}
    response = client.post(
        "/api/pdf/pdf-to-text",
        files=files,
        data={"pages": "2-3"},
    )

    assert response.status_code == 200
    data = response.json()
    text = data["text"]

    assert "Chapter 2 Content" in text
    assert "Chapter 3 Content" in text
    assert "Chapter 1 Content" not in text
    assert "Chapter 4 Content" not in text


# -------------------------------------------------------------
# 12. pdf_to_text_no_extractable_text
# -------------------------------------------------------------
def test_pdf_to_text_no_extractable_text(client: TestClient) -> None:
    """Verify that a PDF containing no text triggers the NO_EXTRACTABLE_TEXT message."""
    # Create empty PDF with page but zero text
    doc = fitz.open()
    doc.new_page(width=595, height=842)
    blank_pdf = doc.tobytes()
    doc.close()

    files = {"file": ("blank.pdf", blank_pdf, "application/pdf")}
    response = client.post("/api/pdf/pdf-to-text", files=files)

    assert response.status_code == 400
    data = response.json()
    assert data["success"] is False
    assert data["error"]["code"] == "NO_EXTRACTABLE_TEXT"
    assert "scanned document" in data["error"]["message"].lower()


# -------------------------------------------------------------
# 13. password_protected_pdf_handling
# -------------------------------------------------------------
def test_password_protected_pdf_handling(client: TestClient, encrypted_pdf_bytes: bytes) -> None:
    """Verify that encrypted password-protected PDFs are rejected with PDF_PASSWORD_REQUIRED."""
    # Test on pdf-to-image
    files_img = {"file": ("locked.pdf", encrypted_pdf_bytes, "application/pdf")}
    resp_img = client.post("/api/pdf/pdf-to-image", files=files_img)
    assert resp_img.status_code == 400
    assert resp_img.json()["error"]["code"] == "PDF_PASSWORD_REQUIRED"

    # Test on pdf-to-text
    files_txt = {"file": ("locked.pdf", encrypted_pdf_bytes, "application/pdf")}
    resp_txt = client.post("/api/pdf/pdf-to-text", files=files_txt)
    assert resp_txt.status_code == 400
    assert resp_txt.json()["error"]["code"] == "PDF_PASSWORD_REQUIRED"


# -------------------------------------------------------------
# 14. file_size_validation
# -------------------------------------------------------------
def test_file_size_validation(client: TestClient, monkeypatch) -> None:
    """Verify that oversized uploads trigger FILE_TOO_LARGE (413)."""
    from app.config import get_settings

    # Artificially set max upload size to 1 KB for testing boundary rejection
    settings = get_settings()
    monkeypatch.setattr(settings, "max_upload_size_mb", 1)

    # 1.5 MB payload exceeding a mock 1MB limit
    oversized_data = b"%PDF-1.4 " + b"X" * (1024 * 1024 + 100)
    files = {"file": ("big.pdf", oversized_data, "application/pdf")}

    response = client.post("/api/pdf/pdf-to-text", files=files)
    assert response.status_code == 413
    data = response.json()
    assert data["success"] is False
    assert data["error"]["code"] == "FILE_TOO_LARGE"
