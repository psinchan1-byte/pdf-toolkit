"""Live verification test against running server."""

import io
import os
import zipfile
from pathlib import Path
import fitz
import httpx

base_url = "http://127.0.0.1:8000/api"
test_assets = Path("d:/PDF - toolkit/test_assets")
client = httpx.Client(timeout=30.0)

print("--- TEST 1: LIVE IMAGE TO PDF ---")
with open(test_assets / "image1.jpg", "rb") as f1, open(test_assets / "image2.png", "rb") as f2:
    files = [
        ("files", ("image1.jpg", f1.read(), "image/jpeg")),
        ("files", ("image2.png", f2.read(), "image/png")),
    ]
r = client.post(f"{base_url}/pdf/image-to-pdf", files=files, data={"page_size": "auto", "orientation": "auto"})
assert r.status_code == 200, f"Status {r.status_code}: {r.text}"
assert r.headers["content-type"] == "application/pdf"
doc = fitz.open(stream=r.content, filetype="pdf")
assert len(doc) == 2, f"Expected 2 pages, got {len(doc)}"
print(f"SUCCESS: Converted 2 images to PDF. Page 1 rect: {doc[0].rect}, Page 2 rect: {doc[1].rect}")
doc.close()

print("--- TEST 2: LIVE PDF TO IMAGE (MULTIPLE) ---")
with open(test_assets / "sample_doc.pdf", "rb") as f:
    files = {"file": ("sample_doc.pdf", f.read(), "application/pdf")}
r = client.post(f"{base_url}/pdf/pdf-to-image", files=files, data={"format": "jpg", "dpi": "150"})
assert r.status_code == 200, f"Status {r.status_code}: {r.text}"
assert r.headers["content-type"] == "application/zip"
with zipfile.ZipFile(io.BytesIO(r.content)) as z:
    names = sorted(z.namelist())
    print("Zip files:", names)
    assert names == ["page_001.jpg", "page_002.jpg", "page_003.jpg"]
print("SUCCESS: Rendered multi-page PDF to ZIP")

print("--- TEST 3: LIVE PDF TO IMAGE (SINGLE PAGE DIRECT) ---")
with open(test_assets / "sample_doc.pdf", "rb") as f:
    files = {"file": ("sample_doc.pdf", f.read(), "application/pdf")}
r = client.post(f"{base_url}/pdf/pdf-to-image", files=files, data={"format": "png", "pages": "2"})
assert r.status_code == 200, f"Status {r.status_code}: {r.text}"
assert r.headers["content-type"] == "image/png"
print(f"SUCCESS: Single page returned direct image ({len(r.content)} bytes, Content-Type: {r.headers['content-type']})")

print("--- TEST 4: LIVE PDF TO TEXT ---")
with open(test_assets / "sample_doc.pdf", "rb") as f:
    files = {"file": ("sample_doc.pdf", f.read(), "application/pdf")}
r = client.post(f"{base_url}/pdf/pdf-to-text", files=files)
assert r.status_code == 200, f"Status {r.status_code}: {r.text}"
data = r.json()
print("Extracted text sample:\n" + data["text"][:150])
assert "Phase 3 Live Test Document" in data["text"]
assert data["total_pages"] == 3
print("SUCCESS: Extracted text matches document content")

print("--- TEST 5: LIVE PDF TO TEXT WITH NO EXTRACTABLE TEXT ---")
with open(test_assets / "blank_scanned.pdf", "rb") as f:
    files = {"file": ("blank_scanned.pdf", f.read(), "application/pdf")}
r = client.post(f"{base_url}/pdf/pdf-to-text", files=files)
assert r.status_code == 400
assert r.json()["error"]["code"] == "NO_EXTRACTABLE_TEXT"
print("SUCCESS: Controlled error NO_EXTRACTABLE_TEXT returned:", r.json()["error"]["message"])

print("--- TEST 6: LIVE ENCRYPTED PDF HANDLING ---")
with open(test_assets / "encrypted_doc.pdf", "rb") as f:
    files = {"file": ("encrypted_doc.pdf", f.read(), "application/pdf")}
r = client.post(f"{base_url}/pdf/pdf-to-text", files=files)
assert r.status_code == 400
assert r.json()["error"]["code"] == "PDF_PASSWORD_REQUIRED"
print("SUCCESS: Controlled error PDF_PASSWORD_REQUIRED returned:", r.json()["error"]["message"])

print("--- TEST 7: TEMPORARY FILE CLEANUP VERIFICATION ---")
temp_dir = Path("d:/PDF - toolkit/temp_uploads")
jobs = list(temp_dir.glob("job_*"))
print("Remaining job directories in temp_uploads:", jobs)
assert len(jobs) == 0, f"Expected 0 leftover job dirs, found: {jobs}"
print("SUCCESS: All job directories cleanly auto-purged!")

print("\nALL 7 LIVE VERIFICATION TESTS PASSED SUCCESSFULLY!")
