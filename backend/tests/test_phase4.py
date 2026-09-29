"""Automated test suite for Phase 4: PDF Optimization, Watermarking, Page Numbers, Metadata, and Comparison.

Validates:
1. Compression:
   - test_compression_low
   - test_compression_medium
   - test_compression_high
   - test_compression_output_is_valid_pdf
   - test_compression_with_embedded_image_reduces_size
   - test_compression_invalid_level

2. Watermark:
   - test_text_watermark_all_pages
   - test_text_watermark_selected_pages
   - test_watermark_position
   - test_watermark_rotation
   - test_image_watermark_success
   - test_watermark_invalid_position
   - test_watermark_missing_content

3. Page Numbers:
   - test_page_numbers_all_pages
   - test_page_numbers_selected_pages
   - test_page_numbers_starting_number
   - test_page_numbers_position
   - test_page_numbers_invalid_position

4. Metadata:
   - test_metadata_success
   - test_metadata_missing_fields

5. Comparison:
   - test_compare_identical_pdfs
   - test_compare_different_page_count
   - test_compare_different_text
   - test_compare_different_metadata

6. Security & Edge Cases:
   - test_phase4_invalid_pdf_rejected
   - test_phase4_password_protected_pdf
   - test_phase4_invalid_page_range
   - test_phase4_file_too_large
"""

import io
import pytest
from PIL import Image
import fitz  # PyMuPDF
from fastapi.testclient import TestClient


def create_dynamic_image(width: int = 150, height: int = 100, color: str = "red", fmt: str = "PNG") -> bytes:
    """Helper to generate in-memory image bytes."""
    img = Image.new("RGBA" if fmt == "PNG" else "RGB", (width, height), color=color)
    buffer = io.BytesIO()
    img.save(buffer, format=fmt)
    return buffer.getvalue()


def create_pdf_with_image(width: int = 600, height: int = 800) -> bytes:
    """Create a PDF with a large uncompressed bitmap image for compression testing."""
    img = Image.new("RGB", (800, 1000), color=(128, 64, 200))
    img_bytes = io.BytesIO()
    img.save(img_bytes, format="PNG")
    
    doc = fitz.open()
    page = doc.new_page(width=width, height=height)
    page.insert_image(fitz.Rect(50, 50, 550, 750), stream=img_bytes.getvalue())
    pdf_bytes = doc.tobytes(deflate=False)
    doc.close()
    return pdf_bytes


# =============================================================================
# 1. COMPRESS PDF TESTS
# =============================================================================

def test_compression_low(client: TestClient, sample_pdf_bytes: bytes) -> None:
    """Verify compression with 'low' setting executes and returns valid PDF."""
    files = {"file": ("document.pdf", sample_pdf_bytes, "application/pdf")}
    data = {"compression_level": "low"}

    response = client.post("/api/pdf/compress", files=files, data=data)
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"
    assert "x-original-size" in response.headers
    assert "x-compressed-size" in response.headers
    assert "x-reduction-percentage" in response.headers

    # Validate output PDF integrity
    doc = fitz.open(stream=response.content, filetype="pdf")
    assert doc.is_pdf
    assert len(doc) == 1
    doc.close()


def test_compression_medium(client: TestClient, sample_pdf_bytes: bytes) -> None:
    """Verify compression with 'medium' setting executes and returns valid PDF."""
    files = {"file": ("document.pdf", sample_pdf_bytes, "application/pdf")}
    data = {"compression_level": "medium"}

    response = client.post("/api/pdf/compress", files=files, data=data)
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"

    doc = fitz.open(stream=response.content, filetype="pdf")
    assert doc.is_pdf
    doc.close()


def test_compression_high(client: TestClient, sample_pdf_bytes: bytes) -> None:
    """Verify compression with 'high' setting executes and returns valid PDF."""
    files = {"file": ("document.pdf", sample_pdf_bytes, "application/pdf")}
    data = {"compression_level": "high"}

    response = client.post("/api/pdf/compress", files=files, data=data)
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"

    doc = fitz.open(stream=response.content, filetype="pdf")
    assert doc.is_pdf
    doc.close()


def test_compression_output_is_valid_pdf(client: TestClient, create_pdf_with_pages) -> None:
    """Verify multi-page PDF preserves all pages and text structure after compression."""
    pdf_bytes = create_pdf_with_pages(num_pages=4, prefix="Optimize")
    files = {"file": ("multi.pdf", pdf_bytes, "application/pdf")}
    data = {"compression_level": "medium"}

    response = client.post("/api/pdf/compress", files=files, data=data)
    assert response.status_code == 200

    doc = fitz.open(stream=response.content, filetype="pdf")
    assert len(doc) == 4
    for i, page in enumerate(doc, 1):
        assert f"Optimize {i} Content" in page.get_text()
    doc.close()


def test_compression_with_embedded_image_reduces_size(client: TestClient) -> None:
    """Verify that a PDF containing a high-resolution image achieves genuine size reduction."""
    img_pdf = create_pdf_with_image()
    initial_size = len(img_pdf)

    files = {"file": ("graphic.pdf", img_pdf, "application/pdf")}
    data = {"compression_level": "high"}

    response = client.post("/api/pdf/compress", files=files, data=data)
    assert response.status_code == 200

    compressed_size = int(response.headers["x-compressed-size"])
    original_size = int(response.headers["x-original-size"])
    reduction = float(response.headers["x-reduction-percentage"].rstrip("%"))

    assert original_size == initial_size
    assert compressed_size < original_size
    assert reduction > 0.0

    # Ensure compressed PDF is structurally valid
    doc = fitz.open(stream=response.content, filetype="pdf")
    assert doc.is_pdf
    assert len(doc) == 1
    doc.close()


def test_compression_invalid_level(client: TestClient, sample_pdf_bytes: bytes) -> None:
    """Verify invalid compression level string is rejected."""
    files = {"file": ("doc.pdf", sample_pdf_bytes, "application/pdf")}
    data = {"compression_level": "extreme_ultra"}

    response = client.post("/api/pdf/compress", files=files, data=data)
    assert response.status_code in (400, 422)


# =============================================================================
# 2. WATERMARK TESTS
# =============================================================================

def test_text_watermark_all_pages(client: TestClient, create_pdf_with_pages) -> None:
    """Verify text watermark is applied across all pages."""
    pdf_bytes = create_pdf_with_pages(num_pages=3, prefix="Doc")
    files = {"file": ("input.pdf", pdf_bytes, "application/pdf")}
    data = {
        "text": "CONFIDENTIAL",
        "font_size": 36,
        "opacity": 0.5,
        "rotation": 45,
        "position": "center",
        "pages": "all",
    }

    response = client.post("/api/pdf/watermark", files=files, data=data)
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"

    doc = fitz.open(stream=response.content, filetype="pdf")
    assert len(doc) == 3
    for page in doc:
        text = page.get_text()
        assert "CONFIDENTIAL" in text
    doc.close()


def test_text_watermark_selected_pages(client: TestClient, create_pdf_with_pages) -> None:
    """Verify text watermark is applied only to the specified pages."""
    pdf_bytes = create_pdf_with_pages(num_pages=4, prefix="Test")
    files = {"file": ("input.pdf", pdf_bytes, "application/pdf")}
    data = {
        "text": "DRAFT COPY",
        "font_size": 30,
        "opacity": 0.4,
        "rotation": 0,
        "position": "top-center",
        "pages": "1,3",
    }

    response = client.post("/api/pdf/watermark", files=files, data=data)
    assert response.status_code == 200

    doc = fitz.open(stream=response.content, filetype="pdf")
    assert len(doc) == 4
    assert "DRAFT COPY" in doc[0].get_text()  # Page 1
    assert "DRAFT COPY" not in doc[1].get_text()  # Page 2
    assert "DRAFT COPY" in doc[2].get_text()  # Page 3
    assert "DRAFT COPY" not in doc[3].get_text()  # Page 4
    doc.close()


def test_watermark_positions(client: TestClient, sample_pdf_bytes: bytes) -> None:
    """Verify watermark operates without error across distinct positions."""
    positions = ["top-left", "top-center", "top-right", "center", "bottom-left", "bottom-center", "bottom-right"]
    for pos in positions:
        files = {"file": ("doc.pdf", sample_pdf_bytes, "application/pdf")}
        data = {
            "text": "STAMP",
            "position": pos,
            "font_size": 24,
            "opacity": 0.5,
            "rotation": 0,
            "pages": "all",
        }
        res = client.post("/api/pdf/watermark", files=files, data=data)
        assert res.status_code == 200, f"Failed for position {pos}"
        doc = fitz.open(stream=res.content, filetype="pdf")
        assert "STAMP" in doc[0].get_text()
        doc.close()


def test_watermark_rotation(client: TestClient, sample_pdf_bytes: bytes) -> None:
    """Verify watermark supports custom rotation angles."""
    files = {"file": ("doc.pdf", sample_pdf_bytes, "application/pdf")}
    data = {
        "text": "ROTATED",
        "rotation": -30,
        "position": "center",
        "pages": "all",
    }
    response = client.post("/api/pdf/watermark", files=files, data=data)
    assert response.status_code == 200
    doc = fitz.open(stream=response.content, filetype="pdf")
    assert "ROTATED" in doc[0].get_text()
    doc.close()


def test_image_watermark_success(client: TestClient, sample_pdf_bytes: bytes) -> None:
    """Verify image watermark insertion operates correctly with a real PNG image."""
    png_bytes = create_dynamic_image(120, 80, color="green", fmt="PNG")
    files = {
        "file": ("doc.pdf", sample_pdf_bytes, "application/pdf"),
        "image": ("logo.png", png_bytes, "image/png"),
    }
    data = {
        "opacity": 0.5,
        "rotation": 0,
        "position": "bottom-right",
        "pages": "all",
    }
    response = client.post("/api/pdf/watermark", files=files, data=data)
    assert response.status_code == 200

    doc = fitz.open(stream=response.content, filetype="pdf")
    assert len(doc) == 1
    # Check that page contains an image list
    image_list = doc[0].get_images()
    assert len(image_list) >= 1
    doc.close()


def test_watermark_invalid_position(client: TestClient, sample_pdf_bytes: bytes) -> None:
    """Verify invalid position value is rejected."""
    files = {"file": ("doc.pdf", sample_pdf_bytes, "application/pdf")}
    data = {"text": "TEST", "position": "middle-nowhere"}
    response = client.post("/api/pdf/watermark", files=files, data=data)
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "INVALID_POSITION"


def test_watermark_missing_content(client: TestClient, sample_pdf_bytes: bytes) -> None:
    """Verify request without text or image watermark returns 400."""
    files = {"file": ("doc.pdf", sample_pdf_bytes, "application/pdf")}
    data = {"text": "   "}
    response = client.post("/api/pdf/watermark", files=files, data=data)
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "INVALID_WATERMARK"


# =============================================================================
# 3. PAGE NUMBERS TESTS
# =============================================================================

def test_page_numbers_all_pages(client: TestClient, create_pdf_with_pages) -> None:
    """Verify page numbers are stamped on all pages with default numbering."""
    pdf_bytes = create_pdf_with_pages(num_pages=3, prefix="Section")
    files = {"file": ("book.pdf", pdf_bytes, "application/pdf")}
    data = {
        "position": "bottom-center",
        "font_size": 10,
        "starting_number": 1,
        "pages": "all",
    }

    response = client.post("/api/pdf/page-numbers", files=files, data=data)
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"

    doc = fitz.open(stream=response.content, filetype="pdf")
    assert len(doc) == 3
    assert "Page 1" in doc[0].get_text()
    assert "Page 2" in doc[1].get_text()
    assert "Page 3" in doc[2].get_text()
    doc.close()


def test_page_numbers_selected_pages(client: TestClient, create_pdf_with_pages) -> None:
    """Verify page numbers are added exclusively to selected pages."""
    pdf_bytes = create_pdf_with_pages(num_pages=4, prefix="Chapter")
    files = {"file": ("book.pdf", pdf_bytes, "application/pdf")}
    data = {
        "position": "bottom-right",
        "font_size": 11,
        "starting_number": 1,
        "pages": "2-3",
    }

    response = client.post("/api/pdf/page-numbers", files=files, data=data)
    assert response.status_code == 200

    doc = fitz.open(stream=response.content, filetype="pdf")
    assert "Page 1" not in doc[0].get_text()  # Page 1 not selected
    assert "Page 1" in doc[1].get_text()      # Page 2 receives sequential 1
    assert "Page 2" in doc[2].get_text()      # Page 3 receives sequential 2
    assert "Page 3" not in doc[3].get_text()  # Page 4 not selected
    doc.close()


def test_page_numbers_starting_number(client: TestClient, create_pdf_with_pages) -> None:
    """Verify starting number offset is respected."""
    pdf_bytes = create_pdf_with_pages(num_pages=2, prefix="Doc")
    files = {"file": ("book.pdf", pdf_bytes, "application/pdf")}
    data = {
        "position": "top-right",
        "starting_number": 10,
        "pages": "all",
    }

    response = client.post("/api/pdf/page-numbers", files=files, data=data)
    assert response.status_code == 200

    doc = fitz.open(stream=response.content, filetype="pdf")
    assert "Page 10" in doc[0].get_text()
    assert "Page 11" in doc[1].get_text()
    doc.close()


def test_page_numbers_positions(client: TestClient, sample_pdf_bytes: bytes) -> None:
    """Verify page numbers can be placed at all supported positions."""
    positions = ["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"]
    for pos in positions:
        files = {"file": ("doc.pdf", sample_pdf_bytes, "application/pdf")}
        data = {"position": pos, "starting_number": 1, "pages": "all"}
        res = client.post("/api/pdf/page-numbers", files=files, data=data)
        assert res.status_code == 200, f"Failed for position {pos}"
        doc = fitz.open(stream=res.content, filetype="pdf")
        assert "Page 1" in doc[0].get_text()
        doc.close()


def test_page_numbers_invalid_position(client: TestClient, sample_pdf_bytes: bytes) -> None:
    """Verify invalid position value is rejected."""
    files = {"file": ("doc.pdf", sample_pdf_bytes, "application/pdf")}
    data = {"position": "floating-anywhere"}
    response = client.post("/api/pdf/page-numbers", files=files, data=data)
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "INVALID_POSITION"


# =============================================================================
# 4. METADATA TESTS
# =============================================================================

def test_metadata_success(client: TestClient) -> None:
    """Verify extraction of real metadata from a PDF with metadata set."""
    doc = fitz.open()
    doc.new_page()
    doc.set_metadata({
        "title": "Quantum Computing",
        "author": "Dr. Antigravity",
        "subject": "Physics",
        "creator": "PDF Toolkit Suite",
        "keywords": "quantum, computing",
    })
    pdf_bytes = doc.tobytes()
    doc.close()

    files = {"file": ("quantum.pdf", pdf_bytes, "application/pdf")}
    response = client.post("/api/pdf/metadata", files=files)
    assert response.status_code == 200

    data = response.json()
    assert data["success"] is True
    meta = data["metadata"]
    assert meta["file_name"] == "quantum.pdf"
    assert meta["title"] == "Quantum Computing"
    assert meta["author"] == "Dr. Antigravity"
    assert meta["creator"] == "PDF Toolkit Suite"
    assert meta["page_count"] == 1
    assert meta["file_size"] > 0
    assert "pdf_version" in meta


def test_metadata_missing_fields(client: TestClient) -> None:
    """Verify missing metadata fields cleanly report 'Not available'."""
    doc = fitz.open()
    doc.new_page()
    # Explicitly clear metadata
    doc.set_metadata({
        "title": "",
        "author": "",
        "subject": "",
        "keywords": "",
        "creator": "",
        "producer": "",
    })
    pdf_bytes = doc.tobytes()
    doc.close()

    files = {"file": ("empty_meta.pdf", pdf_bytes, "application/pdf")}
    response = client.post("/api/pdf/metadata", files=files)
    assert response.status_code == 200

    meta = response.json()["metadata"]
    assert meta["title"] == "Not available"
    assert meta["author"] == "Not available"
    assert meta["creator"] == "Not available"


# =============================================================================
# 5. COMPARISON TESTS
# =============================================================================

def test_compare_identical_pdfs(client: TestClient, sample_pdf_bytes: bytes) -> None:
    """Verify comparing identical PDFs results in no differences."""
    files = {
        "file_a": ("doc_a.pdf", sample_pdf_bytes, "application/pdf"),
        "file_b": ("doc_b.pdf", sample_pdf_bytes, "application/pdf"),
    }
    response = client.post("/api/pdf/compare", files=files)
    assert response.status_code == 200

    res = response.json()
    assert res["success"] is True
    comparison = res["comparison"]
    assert comparison["identical"] is True
    assert comparison["page_count"]["different"] is False
    assert len(comparison["text_differences"]) == 0
    assert len(comparison["metadata_differences"]) == 0


def test_compare_different_page_count(client: TestClient, create_pdf_with_pages) -> None:
    """Verify comparison detects different page counts."""
    pdf_a = create_pdf_with_pages(num_pages=2)
    pdf_b = create_pdf_with_pages(num_pages=4)

    files = {
        "file_a": ("two_pages.pdf", pdf_a, "application/pdf"),
        "file_b": ("four_pages.pdf", pdf_b, "application/pdf"),
    }
    response = client.post("/api/pdf/compare", files=files)
    assert response.status_code == 200

    comparison = response.json()["comparison"]
    assert comparison["identical"] is False
    assert comparison["page_count"]["different"] is True
    assert comparison["page_count"]["pdf_a"] == 2
    assert comparison["page_count"]["pdf_b"] == 4


def test_compare_different_text(client: TestClient) -> None:
    """Verify comparison identifies text differences page by page."""
    doc_a = fitz.open()
    page_a = doc_a.new_page()
    page_a.insert_text((72, 72), "Original Contract Clause 1")
    pdf_a = doc_a.tobytes()
    doc_a.close()

    doc_b = fitz.open()
    page_b = doc_b.new_page()
    page_b.insert_text((72, 72), "Revised Contract Clause 1 - Amended")
    pdf_b = doc_b.tobytes()
    doc_b.close()

    files = {
        "file_a": ("contract_v1.pdf", pdf_a, "application/pdf"),
        "file_b": ("contract_v2.pdf", pdf_b, "application/pdf"),
    }
    response = client.post("/api/pdf/compare", files=files)
    assert response.status_code == 200

    comparison = response.json()["comparison"]
    assert comparison["identical"] is False
    text_diffs = comparison["text_differences"]
    assert len(text_diffs) >= 1
    assert text_diffs[0]["page_number"] == 1
    assert len(text_diffs[0]["diff_lines"]) > 0


def test_compare_different_metadata(client: TestClient) -> None:
    """Verify comparison identifies metadata field changes."""
    doc_a = fitz.open()
    doc_a.new_page()
    doc_a.set_metadata({"title": "Initial Draft", "author": "Alice"})
    pdf_a = doc_a.tobytes()
    doc_a.close()

    doc_b = fitz.open()
    doc_b.new_page()
    doc_b.set_metadata({"title": "Final Release", "author": "Alice"})
    pdf_b = doc_b.tobytes()
    doc_b.close()

    files = {
        "file_a": ("draft.pdf", pdf_a, "application/pdf"),
        "file_b": ("release.pdf", pdf_b, "application/pdf"),
    }
    response = client.post("/api/pdf/compare", files=files)
    assert response.status_code == 200

    comparison = response.json()["comparison"]
    meta_diffs = comparison["metadata_differences"]
    field_names = [d["field"].lower() for d in meta_diffs]
    assert "title" in field_names
    title_diff = next(d for d in meta_diffs if d["field"].lower() == "title")
    assert title_diff["pdf_a"] == "Initial Draft"
    assert title_diff["pdf_b"] == "Final Release"


# =============================================================================
# 6. SECURITY & EDGE CASES
# =============================================================================

def test_phase4_invalid_pdf_rejected(client: TestClient) -> None:
    """Verify malformed/corrupted PDF bytes are rejected across Phase 4 endpoints."""
    corrupted_bytes = b"NOT_A_REAL_PDF_HEADER_DATA"
    
    # Compress
    res_c = client.post("/api/pdf/compress", files={"file": ("fake.pdf", corrupted_bytes, "application/pdf")})
    assert res_c.status_code == 400
    assert res_c.json()["error"]["code"] == "INVALID_PDF"

    # Watermark
    res_w = client.post("/api/pdf/watermark", files={"file": ("fake.pdf", corrupted_bytes, "application/pdf")}, data={"text": "A"})
    assert res_w.status_code == 400
    assert res_w.json()["error"]["code"] == "INVALID_PDF"

    # Page Numbers
    res_p = client.post("/api/pdf/page-numbers", files={"file": ("fake.pdf", corrupted_bytes, "application/pdf")})
    assert res_p.status_code == 400
    assert res_p.json()["error"]["code"] == "INVALID_PDF"

    # Metadata
    res_m = client.post("/api/pdf/metadata", files={"file": ("fake.pdf", corrupted_bytes, "application/pdf")})
    assert res_m.status_code == 400
    assert res_m.json()["error"]["code"] == "INVALID_PDF"

    # Compare
    res_cmp = client.post(
        "/api/pdf/compare",
        files={
            "file_a": ("fake.pdf", corrupted_bytes, "application/pdf"),
            "file_b": ("fake.pdf", corrupted_bytes, "application/pdf"),
        },
    )
    assert res_cmp.status_code == 400
    assert res_cmp.json()["error"]["code"] == "INVALID_PDF"


def test_phase4_password_protected_pdf(client: TestClient, encrypted_pdf_bytes: bytes) -> None:
    """Verify password-protected PDFs return PDF_PASSWORD_REQUIRED error."""
    files = {"file": ("locked.pdf", encrypted_pdf_bytes, "application/pdf")}

    # Watermark
    res_w = client.post("/api/pdf/watermark", files=files, data={"text": "Watermark"})
    assert res_w.status_code == 400
    assert res_w.json()["error"]["code"] == "PDF_PASSWORD_REQUIRED"

    # Page Numbers
    res_p = client.post("/api/pdf/page-numbers", files=files)
    assert res_p.status_code == 400
    assert res_p.json()["error"]["code"] == "PDF_PASSWORD_REQUIRED"

    # Compress
    res_c = client.post("/api/pdf/compress", files=files)
    assert res_c.status_code == 400
    assert res_c.json()["error"]["code"] == "PDF_PASSWORD_REQUIRED"


def test_phase4_invalid_page_range(client: TestClient, sample_pdf_bytes: bytes) -> None:
    """Verify out-of-range page selection returns PAGE_OUT_OF_RANGE."""
    files = {"file": ("doc.pdf", sample_pdf_bytes, "application/pdf")}
    data = {"text": "STAMP", "pages": "99"}

    response = client.post("/api/pdf/watermark", files=files, data=data)
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "PAGE_OUT_OF_RANGE"
