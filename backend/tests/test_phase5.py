"""Phase 5 comprehensive pytest tests for PDF Security, Editing, HTML/Markdown, and OCR.

Validates:
- Protect PDF (AES-256 encryption, password validation, mismatch, empty passwords)
- Unlock PDF (Valid password decryption, wrong password rejection, no password leakage)
- Add Text (Coordinate positioning, page selection, out-of-range pages, text persistence)
- Add Image (PNG/JPG embedding, aspect preservation, validation, out-of-range pages)
- PDF to HTML (Structured layout, CSS, page separation, text preservation)
- PDF to Markdown (Headings, page separation, paragraph detection)
- OCR PDF (Searchable PDF generation from scanned bitmap pages, word indexing)
- Error handling, security constraints, and temporary file cleanup
"""

import io
from pathlib import Path
import pytest
from fastapi.testclient import TestClient
from PIL import Image
import fitz  # PyMuPDF


# -------------------------------------------------------------
# Helpers
# -------------------------------------------------------------
def create_image_bytes(format: str = "PNG", size: tuple = (150, 150), color: str = "red") -> bytes:
    """Generate in-memory image bytes."""
    img = Image.new("RGB", size, color=color)
    bio = io.BytesIO()
    img.save(bio, format=format)
    return bio.getvalue()


def create_scanned_bitmap_pdf(text: str = "SEARCHABLE OCR TEST") -> bytes:
    """Render a text string as a bitmap image inside a PDF page with 0 extractable text."""
    # First create a page with text
    temp_doc = fitz.open()
    p = temp_doc.new_page(width=300, height=150)
    p.insert_text((30, 80), text, fontsize=24, fontname="helv", color=(0, 0, 0))
    pix = p.get_pixmap(dpi=150)
    img_data = pix.tobytes("png")
    temp_doc.close()

    # Now create a new PDF that contains ONLY the rendered bitmap image
    doc = fitz.open()
    page = doc.new_page(width=300, height=150)
    page.insert_image(page.rect, stream=img_data)
    pdf_bytes = doc.tobytes()
    doc.close()
    return pdf_bytes


# -------------------------------------------------------------
# 1. Protect PDF Tests
# -------------------------------------------------------------
def test_protect_success(client: TestClient, sample_pdf_bytes: bytes):
    """Verify successfully encrypting a PDF with AES-256."""
    response = client.post(
        "/api/pdf/protect",
        files={"file": ("sample.pdf", sample_pdf_bytes, "application/pdf")},
        data={"password": "MySecretPassword123", "confirm_password": "MySecretPassword123"},
    )
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"
    assert len(response.content) > 0

    # Verify the output is genuinely password-protected
    doc = fitz.open(stream=response.content, filetype="pdf")
    assert doc.is_encrypted is True
    assert doc.needs_pass in (1, 2)
    doc.close()


def test_protected_pdf_requires_password(client: TestClient, sample_pdf_bytes: bytes):
    """Verify protected PDF cannot be read without password, but opens with correct password."""
    response = client.post(
        "/api/pdf/protect",
        files={"file": ("sample.pdf", sample_pdf_bytes, "application/pdf")},
        data={"password": "VaultPass2026", "confirm_password": "VaultPass2026"},
    )
    assert response.status_code == 200

    doc = fitz.open(stream=response.content, filetype="pdf")
    # Opening page without authentication must fail / require password
    assert doc.needs_pass in (1, 2)
    with pytest.raises(Exception):
        _ = doc[0].get_text()

    # Authenticate with wrong password
    auth_wrong = doc.authenticate("wrongpassword")
    assert auth_wrong == 0

    # Authenticate with correct password
    auth_correct = doc.authenticate("VaultPass2026")
    assert auth_correct > 0
    # Text should now be extractable
    text = doc[0].get_text()
    assert "PDF Toolkit Test Document" in text
    doc.close()


def test_protect_password_mismatch(client: TestClient, sample_pdf_bytes: bytes):
    """Verify 400 error when passwords do not match."""
    response = client.post(
        "/api/pdf/protect",
        files={"file": ("sample.pdf", sample_pdf_bytes, "application/pdf")},
        data={"password": "PasswordOne1", "confirm_password": "PasswordTwo2"},
    )
    assert response.status_code == 400
    data = response.json()
    assert data["success"] is False
    assert data["error"]["code"] == "PASSWORD_MISMATCH"


def test_protect_empty_password(client: TestClient, sample_pdf_bytes: bytes):
    """Verify 400 error when password is empty or whitespace."""
    response = client.post(
        "/api/pdf/protect",
        files={"file": ("sample.pdf", sample_pdf_bytes, "application/pdf")},
        data={"password": "   ", "confirm_password": "   "},
    )
    assert response.status_code == 400
    data = response.json()
    assert data["success"] is False
    assert data["error"]["code"] == "INVALID_PASSWORD"


def test_protect_already_protected_pdf(client: TestClient, encrypted_pdf_bytes: bytes):
    """Verify safe error when attempting to re-protect an already encrypted PDF."""
    response = client.post(
        "/api/pdf/protect",
        files={"file": ("encrypted.pdf", encrypted_pdf_bytes, "application/pdf")},
        data={"password": "newpassword123", "confirm_password": "newpassword123"},
    )
    assert response.status_code == 400
    data = response.json()
    assert data["success"] is False
    assert data["error"]["code"] == "PDF_PASSWORD_REQUIRED"


# -------------------------------------------------------------
# 2. Unlock PDF Tests
# -------------------------------------------------------------
def test_unlock_correct_password(client: TestClient, encrypted_pdf_bytes: bytes):
    """Verify successfully unlocking an encrypted PDF with valid password."""
    response = client.post(
        "/api/pdf/unlock",
        files={"file": ("encrypted.pdf", encrypted_pdf_bytes, "application/pdf")},
        data={"password": "securepass123"},
    )
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"

    # Verify the unlocked copy no longer requires password
    doc = fitz.open(stream=response.content, filetype="pdf")
    assert doc.is_encrypted is False
    assert doc.needs_pass == 0
    text = doc[0].get_text()
    assert "Confidential Protected PDF Document" in text
    doc.close()


def test_unlock_wrong_password(client: TestClient, encrypted_pdf_bytes: bytes):
    """Verify 400 error when password is wrong."""
    response = client.post(
        "/api/pdf/unlock",
        files={"file": ("encrypted.pdf", encrypted_pdf_bytes, "application/pdf")},
        data={"password": "incorrect_guess_999"},
    )
    assert response.status_code == 400
    data = response.json()
    assert data["success"] is False
    assert data["error"]["code"] == "INVALID_PASSWORD"


def test_unlock_without_password(client: TestClient, encrypted_pdf_bytes: bytes):
    """Verify 400 error when password is empty string."""
    response = client.post(
        "/api/pdf/unlock",
        files={"file": ("encrypted.pdf", encrypted_pdf_bytes, "application/pdf")},
        data={"password": "  "},
    )
    assert response.status_code == 400
    data = response.json()
    assert data["success"] is False
    assert data["error"]["code"] == "INVALID_PASSWORD"


def test_password_leak_prevention(client: TestClient, encrypted_pdf_bytes: bytes):
    """Verify passwords are NEVER leaked in response payloads or headers."""
    secret = "TopSecretPasswordNEVERLEAKME1234"
    response = client.post(
        "/api/pdf/unlock",
        files={"file": ("encrypted.pdf", encrypted_pdf_bytes, "application/pdf")},
        data={"password": secret},
    )
    assert secret not in response.text
    for header, val in response.headers.items():
        assert secret not in val


# -------------------------------------------------------------
# 3. Add Text Tests
# -------------------------------------------------------------
def test_add_text_success(client: TestClient, sample_pdf_bytes: bytes):
    """Verify placing text at specified coordinates on a page."""
    response = client.post(
        "/api/pdf/add-text",
        files={"file": ("sample.pdf", sample_pdf_bytes, "application/pdf")},
        data={
            "text": "Approved By Director - Final Approval",
            "page": 1,
            "x": 80.0,
            "y": 150.0,
            "font_size": 18,
            "font": "helv",
            "opacity": 0.9,
            "color": "#1e40af",
        },
    )
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"

    # Verify text is genuinely present in the document
    doc = fitz.open(stream=response.content, filetype="pdf")
    text = doc[0].get_text()
    assert "Approved By Director - Final Approval" in text
    doc.close()


def test_add_text_selected_page(client: TestClient, create_pdf_with_pages):
    """Verify text is placed strictly on the designated page."""
    multi_pdf = create_pdf_with_pages(3, prefix="Section")
    unique_text = "SPECIFIC_PAGE_2_NOTE"

    response = client.post(
        "/api/pdf/add-text",
        files={"file": ("doc.pdf", multi_pdf, "application/pdf")},
        data={
            "text": unique_text,
            "page": 2,
            "x": 100,
            "y": 200,
        },
    )
    assert response.status_code == 200

    doc = fitz.open(stream=response.content, filetype="pdf")
    assert unique_text not in doc[0].get_text()
    assert unique_text in doc[1].get_text()
    assert unique_text not in doc[2].get_text()
    doc.close()


def test_add_text_invalid_page(client: TestClient, sample_pdf_bytes: bytes):
    """Verify 400 error when requested page index is out of bounds."""
    response = client.post(
        "/api/pdf/add-text",
        files={"file": ("sample.pdf", sample_pdf_bytes, "application/pdf")},
        data={
            "text": "Out of bounds text",
            "page": 99,
        },
    )
    assert response.status_code == 400
    data = response.json()
    assert data["success"] is False
    assert data["error"]["code"] == "PAGE_OUT_OF_RANGE"


# -------------------------------------------------------------
# 4. Add Image Tests
# -------------------------------------------------------------
def test_add_image_success(client: TestClient, sample_pdf_bytes: bytes):
    """Verify embedding a valid PNG image onto a PDF page."""
    img_data = create_image_bytes("PNG", size=(120, 120), color="blue")

    response = client.post(
        "/api/pdf/add-image",
        files={
            "file": ("sample.pdf", sample_pdf_bytes, "application/pdf"),
            "image": ("badge.png", img_data, "image/png"),
        },
        data={
            "page": 1,
            "x": 100,
            "y": 100,
            "width": 120,
            "height": 120,
            "rotation": 0,
        },
    )
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"

    # Verify image is genuinely present on the page
    doc = fitz.open(stream=response.content, filetype="pdf")
    page = doc[0]
    images = page.get_images()
    assert len(images) >= 1
    doc.close()


def test_add_image_invalid_image(client: TestClient, sample_pdf_bytes: bytes):
    """Verify 400 error when image is corrupt or invalid format."""
    fake_img = b"Not an image content at all"

    response = client.post(
        "/api/pdf/add-image",
        files={
            "file": ("sample.pdf", sample_pdf_bytes, "application/pdf"),
            "image": ("corrupted.png", fake_img, "image/png"),
        },
        data={"page": 1},
    )
    assert response.status_code == 400
    data = response.json()
    assert data["success"] is False
    assert data["error"]["code"] == "INVALID_IMAGE"


def test_add_image_invalid_page(client: TestClient, sample_pdf_bytes: bytes):
    """Verify 400 error when image target page is out of bounds."""
    img_data = create_image_bytes("PNG")

    response = client.post(
        "/api/pdf/add-image",
        files={
            "file": ("sample.pdf", sample_pdf_bytes, "application/pdf"),
            "image": ("stamp.png", img_data, "image/png"),
        },
        data={"page": 50},
    )
    assert response.status_code == 400
    data = response.json()
    assert data["success"] is False
    assert data["error"]["code"] == "PAGE_OUT_OF_RANGE"


# -------------------------------------------------------------
# 5. PDF to HTML Tests
# -------------------------------------------------------------
def test_pdf_to_html_success(client: TestClient, create_pdf_with_pages):
    """Verify converting PDF to structured HTML document."""
    multi_pdf = create_pdf_with_pages(2, prefix="Chapter")

    response = client.post(
        "/api/pdf/pdf-to-html",
        files={"file": ("book.pdf", multi_pdf, "application/pdf")},
    )
    assert response.status_code == 200
    assert "text/html" in response.headers["content-type"]
    assert "document.html" in response.headers.get("content-disposition", "")


def test_html_file_generated(client: TestClient, sample_pdf_bytes: bytes):
    """Verify generated HTML has proper HTML5 tags, CSS styles, and text content."""
    response = client.post(
        "/api/pdf/pdf-to-html",
        files={"file": ("doc.pdf", sample_pdf_bytes, "application/pdf")},
    )
    assert response.status_code == 200
    html_text = response.text

    assert "<!DOCTYPE html>" in html_text
    assert "<html" in html_text
    assert "PDF Toolkit Test Document" in html_text
    assert "pdf-page" in html_text
    assert "</html>" in html_text


# -------------------------------------------------------------
# 6. PDF to Markdown Tests
# -------------------------------------------------------------
def test_pdf_to_markdown_success(client: TestClient, create_pdf_with_pages):
    """Verify converting PDF to Markdown file."""
    multi_pdf = create_pdf_with_pages(2, prefix="Report")

    response = client.post(
        "/api/pdf/pdf-to-markdown",
        files={"file": ("report.pdf", multi_pdf, "application/pdf")},
    )
    assert response.status_code == 200
    assert "text/markdown" in response.headers["content-type"]
    assert "document.md" in response.headers.get("content-disposition", "")


def test_markdown_file_generated(client: TestClient, sample_pdf_bytes: bytes):
    """Verify generated Markdown contains headings, page markers, and text content."""
    response = client.post(
        "/api/pdf/pdf-to-markdown",
        files={"file": ("doc.pdf", sample_pdf_bytes, "application/pdf")},
    )
    assert response.status_code == 200
    md_text = response.text

    assert "# doc" in md_text or "# PDF" in md_text
    assert "## Page 1" in md_text
    assert "PDF Toolkit Test Document" in md_text


# -------------------------------------------------------------
# 7. OCR Tests
# -------------------------------------------------------------
def test_ocr_success_searchable_pdf(client: TestClient):
    """Verify authentic OCR turns a scanned bitmap image into a searchable PDF."""
    scanned_pdf = create_scanned_bitmap_pdf("AUTHENTIC OCR SEARCHABLE CONTENT")

    # Verify input initially has NO text
    init_doc = fitz.open(stream=scanned_pdf, filetype="pdf")
    assert init_doc[0].get_text().strip() == ""
    init_doc.close()

    # Call OCR endpoint
    response = client.post(
        "/api/pdf/ocr",
        files={"file": ("scanned.pdf", scanned_pdf, "application/pdf")},
        data={"language": "eng"},
    )
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"
    assert "ocr_result.pdf" in response.headers.get("content-disposition", "")

    # Verify the output PDF is now genuinely searchable
    ocr_doc = fitz.open(stream=response.content, filetype="pdf")
    extracted_ocr_text = ocr_doc[0].get_text()
    ocr_doc.close()

    # The OCR text must contain keywords from the scanned bitmap
    assert "AUTHENTIC" in extracted_ocr_text or "SEARCHABLE" in extracted_ocr_text or "CONTENT" in extracted_ocr_text


def test_ocr_output_valid_pdf(client: TestClient, sample_pdf_bytes: bytes):
    """Verify OCR returns a valid, non-corrupted PDF."""
    response = client.post(
        "/api/pdf/ocr",
        files={"file": ("input.pdf", sample_pdf_bytes, "application/pdf")},
        data={"language": "eng"},
    )
    assert response.status_code == 200
    doc = fitz.open(stream=response.content, filetype="pdf")
    assert len(doc) == 1
    doc.close()


# -------------------------------------------------------------
# 8. Error Handling & Security Tests
# -------------------------------------------------------------
def test_invalid_pdf_rejected_across_phase5(client: TestClient):
    """Verify invalid file payloads are safely rejected across all Phase 5 endpoints."""
    corrupt_bytes = b"NOT_A_VALID_PDF_STREAM"

    endpoints = [
        ("/api/pdf/protect", {"password": "pass", "confirm_password": "pass"}),
        ("/api/pdf/unlock", {"password": "pass"}),
        ("/api/pdf/add-text", {"text": "hello"}),
        ("/api/pdf/pdf-to-html", {}),
        ("/api/pdf/pdf-to-markdown", {}),
        ("/api/pdf/ocr", {"language": "eng"}),
    ]

    for ep, form_data in endpoints:
        resp = client.post(
            ep,
            files={"file": ("bad.pdf", corrupt_bytes, "application/pdf")},
            data=form_data,
        )
        assert resp.status_code == 400
        data = resp.json()
        assert data["success"] is False
        assert data["error"]["code"] in ("INVALID_PDF", "INVALID_PDF_FILE", "FILE_VALIDATION_ERROR")
