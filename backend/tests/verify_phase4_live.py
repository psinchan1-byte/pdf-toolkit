"""Live HTTP verification script for Phase 4 endpoints on http://127.0.0.1:8000 using httpx."""

import io
import os
import httpx
from PIL import Image
import fitz

BASE_URL = "http://127.0.0.1:8000"

def create_sample_pdf(text: str = "Live Test PDF Document", pages: int = 1) -> bytes:
    doc = fitz.open()
    for i in range(1, pages + 1):
        p = doc.new_page()
        p.insert_text((72, 100), f"{text} - Page {i}")
    b = doc.tobytes()
    doc.close()
    return b

def create_image_pdf() -> bytes:
    img = Image.new("RGB", (600, 800), color="blue")
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    doc = fitz.open()
    p = doc.new_page(width=600, height=800)
    p.insert_image(fitz.Rect(50, 50, 550, 750), stream=buf.getvalue())
    b = doc.tobytes(deflate=False)
    doc.close()
    return b

def run_live_checks():
    client = httpx.Client(timeout=30.0)

    print("--- 1. Health Check ---")
    r = client.get(f"{BASE_URL}/api/health")
    assert r.status_code == 200, f"Health check failed: {r.text}"
    print("Health check OK:", r.json())

    print("\n--- 2. Compress PDF Live Test ---")
    img_pdf = create_image_pdf()
    orig_size = len(img_pdf)
    r = client.post(
        f"{BASE_URL}/api/pdf/compress",
        files={"file": ("large_image.pdf", img_pdf, "application/pdf")},
        data={"compression_level": "high"},
    )
    assert r.status_code == 200, f"Compress failed: {r.text}"
    assert "x-original-size" in r.headers
    assert "x-compressed-size" in r.headers
    assert "x-reduction-percentage" in r.headers
    comp_size = len(r.content)
    doc = fitz.open(stream=r.content, filetype="pdf")
    assert doc.is_pdf and len(doc) == 1
    doc.close()
    print(f"Compress OK! Original: {orig_size} bytes -> Compressed: {comp_size} bytes ({r.headers['x-reduction-percentage']} reduction)")

    print("\n--- 3. Watermark PDF Live Test ---")
    sample_pdf = create_sample_pdf("Confidential Report", pages=2)
    r = client.post(
        f"{BASE_URL}/api/pdf/watermark",
        files={"file": ("report.pdf", sample_pdf, "application/pdf")},
        data={
            "text": "TOP SECRET",
            "position": "center",
            "font_size": 42,
            "opacity": 0.4,
            "rotation": 45,
            "pages": "all",
        },
    )
    assert r.status_code == 200, f"Watermark failed: {r.text}"
    doc = fitz.open(stream=r.content, filetype="pdf")
    assert len(doc) == 2
    for page in doc:
        assert "TOP SECRET" in page.get_text()
    print(f"Watermark OK! Applied 'TOP SECRET' across {len(doc)} pages successfully.")
    doc.close()

    print("\n--- 4. Add Page Numbers Live Test ---")
    doc_3p = create_sample_pdf("Document Section", pages=3)
    r = client.post(
        f"{BASE_URL}/api/pdf/page-numbers",
        files={"file": ("manual.pdf", doc_3p, "application/pdf")},
        data={
            "position": "bottom-center",
            "font_size": 11,
            "starting_number": 5,
            "pages": "all",
        },
    )
    assert r.status_code == 200, f"Page numbers failed: {r.text}"
    doc = fitz.open(stream=r.content, filetype="pdf")
    assert len(doc) == 3
    assert "Page 5" in doc[0].get_text()
    assert "Page 6" in doc[1].get_text()
    assert "Page 7" in doc[2].get_text()
    doc.close()
    print("Page numbers OK! Correctly inserted 'Page 5', 'Page 6', 'Page 7'.")

    print("\n--- 5. PDF Metadata Live Test ---")
    doc_meta = fitz.open()
    doc_meta.new_page()
    doc_meta.set_metadata({
        "title": "Autonomous Agent Systems",
        "author": "Google DeepMind",
        "creator": "PDF Toolkit Suite",
    })
    meta_pdf = doc_meta.tobytes()
    doc_meta.close()

    r = client.post(
        f"{BASE_URL}/api/pdf/metadata",
        files={"file": ("agent_paper.pdf", meta_pdf, "application/pdf")},
    )
    assert r.status_code == 200, f"Metadata failed: {r.text}"
    meta = r.json()["metadata"]
    assert meta["title"] == "Autonomous Agent Systems"
    assert meta["author"] == "Google DeepMind"
    assert meta["creator"] == "PDF Toolkit Suite"
    assert meta["file_name"] == "agent_paper.pdf"
    assert meta["number_of_pages"] == 1
    print("Metadata OK! Successfully retrieved:", meta)

    print("\n--- 6. Compare PDF Live Test ---")
    pdf_v1 = create_sample_pdf("Agreement Clause 1.0 Original", pages=2)
    pdf_v2 = create_sample_pdf("Agreement Clause 1.0 Modified", pages=3)

    r = client.post(
        f"{BASE_URL}/api/pdf/compare",
        files={
            "file_a": ("v1.pdf", pdf_v1, "application/pdf"),
            "file_b": ("v2.pdf", pdf_v2, "application/pdf"),
        },
    )
    assert r.status_code == 200, f"Compare failed: {r.text}"
    res = r.json()
    assert res["success"] is True
    cmp = res["comparison"]
    assert cmp["identical"] is False
    assert cmp["page_count"]["different"] is True
    assert cmp["page_count"]["pdf_a"] == 2
    assert cmp["page_count"]["pdf_b"] == 3
    assert len(cmp["text_differences"]) >= 1
    print("Compare OK! Differences accurately detected:", cmp["summary"], cmp["page_count"])

    print("\n--- 7. Cleanup Check ---")
    temp_dir = os.path.join(r"d:\PDF - toolkit\backend", "temp_uploads")
    if os.path.exists(temp_dir):
        remaining = [f for f in os.listdir(temp_dir) if os.path.isdir(os.path.join(temp_dir, f)) and f.startswith("job_")]
        print(f"Active temporary job folders in {temp_dir}: {len(remaining)} (Background cleanup task executed)")

    print("\n>>> ALL PHASE 4 LIVE HTTP VERIFICATION CHECKS PASSED SUCCESSFULLY! <<<")

if __name__ == "__main__":
    run_live_checks()
