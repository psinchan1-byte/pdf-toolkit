"""Automated tests for PDF Organization tools.

Covers:
- Merge PDF
- Split PDF
- Extract Pages
- Delete Pages
- Rotate PDF
- Reorder Pages
- Page Preview Thumbnails
- Edge cases: invalid PDF, page out of bounds, password protected PDF, delete all pages
"""

import io
import zipfile
import pytest
from fastapi.testclient import TestClient
import fitz  # PyMuPDF


def test_merge_pdfs_success(client: TestClient, create_pdf_with_pages) -> None:
    """Verify that multiple PDFs are merged into a single document in exact sequential order."""
    pdf1 = create_pdf_with_pages(num_pages=2, prefix="DocA")
    pdf2 = create_pdf_with_pages(num_pages=3, prefix="DocB")

    files = [
        ("files", ("doc1.pdf", pdf1, "application/pdf")),
        ("files", ("doc2.pdf", pdf2, "application/pdf")),
    ]

    response = client.post("/api/pdf/merge", files=files)
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"

    # Verify merged PDF content & page count
    merged_doc = fitz.open(stream=response.content, filetype="pdf")
    assert len(merged_doc) == 5
    assert "DocA 1" in merged_doc[0].get_text()
    assert "DocA 2" in merged_doc[1].get_text()
    assert "DocB 1" in merged_doc[2].get_text()
    assert "DocB 3" in merged_doc[4].get_text()
    merged_doc.close()


def test_merge_pdfs_requires_at_least_two_files(client: TestClient, sample_pdf_bytes: bytes) -> None:
    """Ensure merge rejects requests containing fewer than 2 files."""
    files = [("files", ("only_one.pdf", sample_pdf_bytes, "application/pdf"))]
    response = client.post("/api/pdf/merge", files=files)
    assert response.status_code == 400
    data = response.json()
    assert data["success"] is False
    assert "at least two" in data["error"]["message"].lower()


def test_split_pdf_success(client: TestClient, create_pdf_with_pages) -> None:
    """Verify that a PDF is split into separate documents packaged in a ZIP archive."""
    source_pdf = create_pdf_with_pages(num_pages=6, prefix="Page")

    files = {"file": ("document.pdf", source_pdf, "application/pdf")}
    data = {"ranges": "1-2, 3-4, 5-6"}

    response = client.post("/api/pdf/split", files=files, data=data)
    assert response.status_code == 200
    assert "zip" in response.headers["content-type"]

    # Inspect ZIP contents
    with zipfile.ZipFile(io.BytesIO(response.content)) as zipf:
        namelist = sorted(zipf.namelist())
        assert len(namelist) == 3

        part1_bytes = zipf.read(namelist[0])
        part1_doc = fitz.open(stream=part1_bytes, filetype="pdf")
        assert len(part1_doc) == 2
        assert "Page 1" in part1_doc[0].get_text()
        assert "Page 2" in part1_doc[1].get_text()
        part1_doc.close()

        part2_bytes = zipf.read(namelist[1])
        part2_doc = fitz.open(stream=part2_bytes, filetype="pdf")
        assert len(part2_doc) == 2
        assert "Page 3" in part2_doc[0].get_text()
        assert "Page 4" in part2_doc[1].get_text()
        part2_doc.close()


def test_split_pdf_invalid_range_syntax(client: TestClient, sample_pdf_bytes: bytes) -> None:
    """Ensure malformed range strings return INVALID_PAGE_RANGE."""
    files = {"file": ("document.pdf", sample_pdf_bytes, "application/pdf")}
    data = {"ranges": "1-2-3"}

    response = client.post("/api/pdf/split", files=files, data=data)
    assert response.status_code == 400
    res = response.json()
    assert res["success"] is False
    assert res["error"]["code"] == "INVALID_PAGE_RANGE"


def test_split_pdf_page_out_of_range(client: TestClient, create_pdf_with_pages) -> None:
    """Ensure out-of-range split specifications return PAGE_OUT_OF_RANGE."""
    pdf = create_pdf_with_pages(num_pages=3)
    files = {"file": ("doc.pdf", pdf, "application/pdf")}
    data = {"ranges": "1-2, 5"}

    response = client.post("/api/pdf/split", files=files, data=data)
    assert response.status_code == 400
    res = response.json()
    assert res["success"] is False
    assert res["error"]["code"] == "PAGE_OUT_OF_RANGE"


def test_extract_pages_success(client: TestClient, create_pdf_with_pages) -> None:
    """Verify that only requested pages are extracted and user selection ordering is preserved."""
    pdf = create_pdf_with_pages(num_pages=5, prefix="Page")
    files = {"file": ("source.pdf", pdf, "application/pdf")}
    # Request pages 4, then 2, then 5
    data = {"pages": "4, 2, 5"}

    response = client.post("/api/pdf/extract", files=files, data=data)
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"

    extracted_doc = fitz.open(stream=response.content, filetype="pdf")
    assert len(extracted_doc) == 3
    # Check preserved order
    assert "Page 4" in extracted_doc[0].get_text()
    assert "Page 2" in extracted_doc[1].get_text()
    assert "Page 5" in extracted_doc[2].get_text()
    extracted_doc.close()


def test_extract_pages_supports_ranges(client: TestClient, create_pdf_with_pages) -> None:
    """Verify that extract supports range syntax like '1-2, 4'."""
    pdf = create_pdf_with_pages(num_pages=5, prefix="Item")
    files = {"file": ("source.pdf", pdf, "application/pdf")}
    data = {"pages": "1-2, 4"}

    response = client.post("/api/pdf/extract", files=files, data=data)
    assert response.status_code == 200

    extracted_doc = fitz.open(stream=response.content, filetype="pdf")
    assert len(extracted_doc) == 3
    assert "Item 1" in extracted_doc[0].get_text()
    assert "Item 2" in extracted_doc[1].get_text()
    assert "Item 4" in extracted_doc[2].get_text()
    extracted_doc.close()


def test_delete_pages_success(client: TestClient, create_pdf_with_pages) -> None:
    """Verify that specified pages are removed and all remaining pages are preserved."""
    pdf = create_pdf_with_pages(num_pages=5, prefix="Page")
    files = {"file": ("source.pdf", pdf, "application/pdf")}
    # Delete pages 2 and 4
    data = {"pages": "2, 4"}

    response = client.post("/api/pdf/delete-pages", files=files, data=data)
    assert response.status_code == 200

    remaining_doc = fitz.open(stream=response.content, filetype="pdf")
    assert len(remaining_doc) == 3
    assert "Page 1" in remaining_doc[0].get_text()
    assert "Page 3" in remaining_doc[1].get_text()
    assert "Page 5" in remaining_doc[2].get_text()
    remaining_doc.close()


def test_delete_all_pages_fails(client: TestClient, create_pdf_with_pages) -> None:
    """Verify that attempting to delete all pages raises CANNOT_DELETE_ALL_PAGES."""
    pdf = create_pdf_with_pages(num_pages=3)
    files = {"file": ("doc.pdf", pdf, "application/pdf")}
    data = {"pages": "1-3"}

    response = client.post("/api/pdf/delete-pages", files=files, data=data)
    assert response.status_code == 400
    res = response.json()
    assert res["success"] is False
    assert res["error"]["code"] == "CANNOT_DELETE_ALL_PAGES"


def test_rotate_pdf_all_pages(client: TestClient, create_pdf_with_pages) -> None:
    """Verify that rotating all pages modifies the rotation metadata of every page."""
    pdf = create_pdf_with_pages(num_pages=3)
    files = {"file": ("doc.pdf", pdf, "application/pdf")}
    data = {"angle": "90", "pages": "all"}

    response = client.post("/api/pdf/rotate", files=files, data=data)
    assert response.status_code == 200

    rotated_doc = fitz.open(stream=response.content, filetype="pdf")
    for page in rotated_doc:
        assert page.rotation == 90
    rotated_doc.close()


def test_rotate_pdf_selected_pages(client: TestClient, create_pdf_with_pages) -> None:
    """Verify rotating only targeted pages by 180 degrees."""
    pdf = create_pdf_with_pages(num_pages=3)
    files = {"file": ("doc.pdf", pdf, "application/pdf")}
    data = {"angle": "180", "pages": "1, 3"}

    response = client.post("/api/pdf/rotate", files=files, data=data)
    assert response.status_code == 200

    rotated_doc = fitz.open(stream=response.content, filetype="pdf")
    assert rotated_doc[0].rotation == 180
    assert rotated_doc[1].rotation == 0
    assert rotated_doc[2].rotation == 180
    rotated_doc.close()


def test_reorder_pages_success(client: TestClient, create_pdf_with_pages) -> None:
    """Verify that pages are rearranged according to the specified permutation."""
    pdf = create_pdf_with_pages(num_pages=4, prefix="OriginalPage")
    files = {"file": ("doc.pdf", pdf, "application/pdf")}
    # Reorder 1,2,3,4 to 3,1,4,2
    data = {"page_order": "3, 1, 4, 2"}

    response = client.post("/api/pdf/reorder", files=files, data=data)
    assert response.status_code == 200

    reordered_doc = fitz.open(stream=response.content, filetype="pdf")
    assert len(reordered_doc) == 4
    assert "OriginalPage 3" in reordered_doc[0].get_text()
    assert "OriginalPage 1" in reordered_doc[1].get_text()
    assert "OriginalPage 4" in reordered_doc[2].get_text()
    assert "OriginalPage 2" in reordered_doc[3].get_text()
    reordered_doc.close()


def test_reorder_pages_invalid_permutation(client: TestClient, create_pdf_with_pages) -> None:
    """Verify that an invalid reorder sequence (duplicate or missing pages) returns an error."""
    pdf = create_pdf_with_pages(num_pages=3)
    files = {"file": ("doc.pdf", pdf, "application/pdf")}
    data = {"page_order": "1, 2, 2"}  # Duplicate page 2, missing page 3

    response = client.post("/api/pdf/reorder", files=files, data=data)
    assert response.status_code == 400
    res = response.json()
    assert res["success"] is False
    assert res["error"]["code"] == "INVALID_PAGE_RANGE"


def test_password_protected_pdf_rejection(client: TestClient, encrypted_pdf_bytes: bytes) -> None:
    """Verify that encrypted password-protected PDFs return a controlled PDF_PASSWORD_REQUIRED error."""
    files = {"file": ("protected.pdf", encrypted_pdf_bytes, "application/pdf")}
    data = {"pages": "1"}

    response = client.post("/api/pdf/extract", files=files, data=data)
    assert response.status_code == 400
    res = response.json()
    assert res["success"] is False
    assert res["error"]["code"] == "PDF_PASSWORD_REQUIRED"
    assert "password protected" in res["error"]["message"].lower()


def test_preview_pages_endpoint(client: TestClient, create_pdf_with_pages) -> None:
    """Verify that /api/pdf/preview-pages generates thumbnails and metadata."""
    pdf = create_pdf_with_pages(num_pages=3, prefix="Preview")
    files = {"file": ("doc.pdf", pdf, "application/pdf")}

    response = client.post("/api/pdf/preview-pages", files=files)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["total_pages"] == 3
    assert len(data["pages"]) == 3
    assert data["pages"][0]["page_number"] == 1
    assert data["pages"][0]["thumbnail"].startswith("data:image/jpeg;base64,")
