# PDF Toolkit 📄⚡

> **Production-Quality Web Application Foundation & Modular Architecture**  
> *Phase 1: Project Foundation, Architecture, and UI Framework*

[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=flat&logo=python&logoColor=white)](https://www.python.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6+-646CFF?style=flat&logo=vite&logoColor=white)](https://vitejs.dev)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4+-38B2AC?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![Pytest](https://img.shields.io/badge/Tests-88%20Passed-brightgreen)](https://docs.pytest.org)

---

## 📌 Project Overview

**PDF Toolkit** is a modern, modular, production-ready SaaS application designed for high-performance and secure PDF document manipulation. Built with a robust **FastAPI (Python 3.11+)** backend and a **React 19 + Vite + Tailwind CSS** frontend, the platform provides an intuitive, responsive user experience backed by strict zero-trust file security.

> **Phase 5 Status — Security, Editing, HTML/Markdown & OCR Engines Operational:**  
> All 20 required assignment tools across Phases 1–5 are fully implemented, automated, and live verified:
> - **Organization:** Merge, Split, Extract Pages, Delete Pages, Rotate, Reorder Pages
> - **Conversion:** JPG/PNG to PDF, PDF to JPG/PNG, PDF to Text, PDF to HTML, PDF to Markdown
> - **Optimization & Editing:** Compress PDF, Add Watermark, Add Page Numbers, Add Text, Add Image
> - **Security:** Protect PDF (AES-256), Unlock PDF (Authenticated Decryption)
> - **Information & Analysis:** PDF Metadata, Compare PDF
> - **OCR:** OCR PDF (Searchable PDF with embedded text layer via Tesseract engine)
> - **Automated Testing:** 88/88 pytest tests passing with zero regressions and clean builds.


---

## ✨ Features (Phase 1 Foundation)

- **Sleek SaaS Aesthetics:** Polished modern interface featuring dark/light mode toggle with persistence, subtle glassmorphism, responsive navigation, and accessible typography.
- **Unified Tool Page System:** A reusable component ecosystem (`ToolPageLayout`, `ToolHeader`, `FileDropzone`, `FileList`, `FilePreview`, `OptionsPanel`, `ProcessButton`, `ProcessingState`, `SuccessState`, `ErrorState`, `DownloadButton`) powering 20+ PDF tools without duplicate UI code.
- **Zero-Trust File Security:**
  - Client and server-side file validation (50 MB configurable threshold).
  - Cryptographic temporary filename generation (`doc_<uuid>_<stem>.<ext>`) preventing directory traversal or filesystem manipulation.
  - Magic byte binary inspection (`%PDF-`, PNG, JPEG headers).
  - Chunked streaming upload reader to eliminate server memory spikes.
  - Sandboxed temporary directories with automatic Python context manager cleanup.
- **Centralized Application Exceptions:** No internal raw Python stack traces are ever exposed to the client; all domain errors map to a standardized JSON error envelope.
- **Full Responsive Design:** Seamless layout adjustments across desktop, tablet, and mobile devices.
- **Automated Testing Suite:** 100% passing pytest automated tests covering API health and file security utilities.
- **Docker Support:** Multi-stage Dockerfiles and `docker-compose.yml` for unified containerized deployment.

---

## 🛠 Technology Stack

### Backend
- **Python:** 3.11+
- **Framework:** FastAPI
- **ASGI Server:** Uvicorn
- **Configuration & Validation:** Pydantic v2 & Pydantic-Settings
- **PDF & Imaging Foundations:** PyMuPDF (`fitz`), `pypdf`, `pdfplumber`, `ReportLab`, `Pillow`
- **Testing:** Pytest, pytest-asyncio, HTTPX

### Frontend
- **Framework:** React 19 (JavaScript)
- **Build Tool:** Vite
- **Styling:** Tailwind CSS, PostCSS, Autoprefixer
- **Routing:** React Router v7
- **HTTP Client:** Axios with centralized interceptors
- **Icons:** Lucide React

---

## 📐 Architecture & Modular Design

```
pdf-toolkit/
│
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI factory, middleware, centralized exception handlers
│   │   ├── config.py            # Centralized Pydantic settings & CORS origin security
│   │   ├── dependencies.py      # Dependency injection providers
│   │   │
│   │   ├── routes/              # Thin HTTP route handlers
│   │   │   ├── health.py        # GET /api/health endpoint
│   │   │   └── __init__.py
│   │   │
│   │   ├── services/            # Business logic layer
│   │   │   ├── health_service.py
│   │   │   └── __init__.py
│   │   │
│   │   ├── utils/               # File security & processing utilities
│   │   │   ├── file_utils.py    # Zero-trust file sanitization, streaming, temp sandboxes
│   │   │   ├── pdf_utils.py     # Real PDF structural inspection & metadata extraction
│   │   │   └── __init__.py
│   │   │
│   │   ├── schemas/             # Pydantic request/response models
│   │   │   ├── health.py
│   │   │   ├── common.py
│   │   │   └── __init__.py
│   │   │
│   │   └── core/                # Core exception hierarchy
│   │       ├── exceptions.py    # Custom domain exceptions (FileSize, UnsupportedType, etc.)
│   │       └── __init__.py
│   │
│   ├── tests/                   # Pytest automated test suite
│   │   ├── conftest.py          # Shared fixtures (in-memory PDF generator, test client)
│   │   ├── test_health.py       # Health check test cases
│   │   └── test_file_utils.py   # Filename sanitization, magic bytes, sandbox tests
│   │
│   ├── requirements.txt         # Pinned backend dependencies
│   ├── Dockerfile               # Multi-stage security-hardened containerfile
│   └── .env.example             # Backend environment template
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/          # Global Navbar, Footer
│   │   │   ├── common/          # Button, ThemeToggle, AuthModal dialog
│   │   │   ├── upload/          # Reusable FileDropzone, FileList, FilePreview
│   │   │   └── tools/           # Standardized ToolPageLayout, ToolCard, OptionsPanel, etc.
│   │   │
│   │   ├── pages/               # Top-level page routes
│   │   │   ├── Home.jsx         # Landing page with hero, dropzone, popular tools
│   │   │   ├── Tools.jsx        # Complete categorized catalog of 20+ PDF tools
│   │   │   ├── ToolDetailPage.jsx # Reusable dynamic tool interface for /tools/:toolId
│   │   │   ├── About.jsx        # Architecture overview and design documentation
│   │   │   ├── Contact.jsx      # Feedback form and FAQ accordion
│   │   │   └── NotFound.jsx     # 404 handler
│   │   │
│   │   ├── services/
│   │   │   └── api.js           # Axios client with error sanitization & health check
│   │   │
│   │   ├── utils/
│   │   │   ├── constants.js     # Centralized metadata catalog for all 20 tools
│   │   │   └── fileValidation.js# Client-side 50 MB, MIME, and type validation
│   │   │
│   │   ├── context/
│   │   │   ├── ThemeContext.jsx # Light / Dark mode state management
│   │   │   └── ToastContext.jsx # Reusable notification system
│   │   │
│   │   ├── App.jsx              # React Router structure
│   │   ├── main.jsx             # React DOM root
│   │   └── index.css            # Tailwind base directives and custom styling
│   │
│   ├── package.json             # NPM package manifest
│   ├── Dockerfile               # Node builder + Nginx Alpine runtime
│   ├── nginx.conf               # SPA routing & caching configuration
│   ├── vite.config.js           # Vite dev server configuration
│   └── .env.example             # Frontend environment template
│
├── tests/                       # Root-level integration test suite
├── docker-compose.yml           # Unified orchestration for backend + frontend
├── pytest.ini                   # Pytest configuration
├── .gitignore                   # Multi-language exclusion rules
├── .env.example                 # Root environment template
└── README.md                    # Project documentation
```

---

## 📋 Prerequisites

- **Python:** 3.11 or higher
- **Node.js:** v18.0.0 or higher (v20+ recommended)
- **NPM:** 9+
- **Docker & Docker Compose:** Optional for containerized execution

---

## 🚀 Installation & Local Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd "PDF - toolkit"
```

### 2. Backend Setup

```bash
cd backend

# Create a virtual environment
python -m venv .venv

# Activate the virtual environment
# Windows (PowerShell):
.venv\Scripts\Activate.ps1
# Linux / macOS:
source .venv/bin/activate

# Install required dependencies
pip install -r requirements.txt

# Create .env from template
cp .env.example .env
```

### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Create .env from template
cp .env.example .env
```

---

## ⚙️ Environment Variables

### Backend (`backend/.env`)
| Variable | Default | Description |
|---|---|---|
| `ENVIRONMENT` | `development` | Runtime mode (`development`, `production`, `testing`) |
| `API_HOST` | `0.0.0.0` | Host address to bind |
| `API_PORT` | `8000` | Port for the API server |
| `API_PREFIX` | `/api` | Base route prefix for API endpoints |
| `FRONTEND_ORIGIN` | `http://localhost:5173,http://localhost:3000` | Permitted CORS origins (comma-separated). Wildcard `*` prohibited in production. |
| `MAX_UPLOAD_SIZE_MB` | `50` | Maximum file upload threshold in megabytes |
| `TEMP_DIR` | `./temp_uploads` | Sandboxed directory for temporary processing operations |

### Frontend (`frontend/.env`)
| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8000/api` | Base URL pointing to the FastAPI backend |

---

## 💻 Running Locally

### Starting the Backend
```bash
# From workspace root with activated venv:
backend\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --reload --port 8000
```
- API will be accessible at: `http://localhost:8000`
- Swagger Interactive Documentation: `http://localhost:8000/docs`
- Health check: `http://localhost:8000/api/health`

### Starting the Frontend
```bash
# In frontend/ directory:
cd frontend
npm run dev
```
- The application will be running at: `http://localhost:5173`

---

## 🧪 Testing

The backend includes automated tests verifying the health check endpoint, sanitized filename generation, directory traversal prevention, magic byte verification, file size enforcement, and safe temporary sandboxing:

```bash
# Run pytest from project root:
backend\.venv\Scripts\python.exe -m pytest -v
```

### Test Coverage Summary:
- `test_sanitize_filename_prevents_traversal`: Validates traversal attack neutralization (`../../../etc/passwd` -> `passwd`).
- `test_generate_safe_temp_filename_unique`: Validates unique UUID-based cryptographically secure filenames.
- `test_validate_file_extension`: Validates accepted (`.pdf`, `.png`, `.jpg`) vs rejected (`.exe`, `.sh`) extensions.
- `test_validate_magic_bytes`: Validates real binary header inspection.
- `test_validate_file_size`: Confirms 50 MB threshold boundary behavior.
- `test_temp_directory_creation_and_cleanup`: Tests sandboxed subfolder isolation and recursive cleanup.
- `test_temp_file_context`: Validates context manager file purge upon block exit.
- `test_pdf_inspection_utilities`: Validates real PyMuPDF page count and metadata inspection.
- `test_health_check_returns_200_and_success`: Verifies `GET /api/health` status 200 and schema compliance.
- `test_root_endpoint_returns_info`: Verifies root metadata endpoint.

---

## 🐳 Docker Deployment

The application is containerized with multi-stage, security-hardened Dockerfiles.

To build and run both backend and frontend in Docker:
```bash
docker compose up --build
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000/api`
- Backend Health: `http://localhost:8000/api/health`

---

## 📡 API Documentation & Implemented Tools

### 1. Health Check
- **Endpoint:** `GET /api/health`
- **Description:** Verifies service operational readiness.
- **Response Format (`HTTP 200`):**
```json
{
  "success": true,
  "message": "PDF Toolkit API is running"
}
```

---

## 📁 Implemented PDF Organization Tools (Phase 2)

All 6 organization tools perform real server-side PDF manipulation with PyMuPDF (`fitz`), enforce zero-trust file security, and stream downloadable responses with immediate sandbox cleanup.

### 1. Merge PDF
- **Endpoint:** `POST /api/pdf/merge`
- **Method:** `POST` (multipart/form-data)
- **Input:** `files` (array of 2 or more PDF files in desired merge sequence)
- **Output:** `application/pdf` (`merged.pdf`)
- **Example cURL Request:**
```bash
curl -X POST http://localhost:8000/api/pdf/merge \
  -F "files=@document1.pdf" \
  -F "files=@document2.pdf" \
  --output merged.pdf
```

### 2. Split PDF
- **Endpoint:** `POST /api/pdf/split`
- **Method:** `POST` (multipart/form-data)
- **Input:** 
  - `file`: PDF document
  - `ranges`: Comma-separated range groups (e.g. `1-3, 4-6, 7`)
- **Output:** `application/zip` (`split_documents.zip` containing `document_part_1.pdf`, `document_part_2.pdf`, etc.)
- **Example cURL Request:**
```bash
curl -X POST http://localhost:8000/api/pdf/split \
  -F "file=@document.pdf" \
  -F "ranges=1-2, 3-5" \
  --output split_documents.zip
```

### 3. Extract Pages
- **Endpoint:** `POST /api/pdf/extract`
- **Method:** `POST` (multipart/form-data)
- **Input:**
  - `file`: PDF document
  - `pages`: Specific pages or ranges in desired extraction order (e.g. `4, 1, 3` or `1-3, 5`)
- **Output:** `application/pdf` (`extracted_pages.pdf`)
- **Example cURL Request:**
```bash
curl -X POST http://localhost:8000/api/pdf/extract \
  -F "file=@document.pdf" \
  -F "pages=3, 1, 5" \
  --output extracted_pages.pdf
```

### 4. Delete Pages
- **Endpoint:** `POST /api/pdf/delete-pages`
- **Method:** `POST` (multipart/form-data)
- **Input:**
  - `file`: PDF document
  - `pages`: Pages to delete (e.g. `2, 4` or `2-3`)
- **Output:** `application/pdf` (`pages_deleted.pdf` containing all preserved pages)
- **Example cURL Request:**
```bash
curl -X POST http://localhost:8000/api/pdf/delete-pages \
  -F "file=@document.pdf" \
  -F "pages=2, 4" \
  --output pages_deleted.pdf
```

### 5. Rotate PDF
- **Endpoint:** `POST /api/pdf/rotate`
- **Method:** `POST` (multipart/form-data)
- **Input:**
  - `file`: PDF document
  - `angle`: Rotation angle in degrees (`90`, `180`, `270`)
  - `pages`: Optional target pages (`all` or comma-separated list e.g. `1, 3`)
- **Output:** `application/pdf` (`rotated.pdf`)
- **Example cURL Request:**
```bash
curl -X POST http://localhost:8000/api/pdf/rotate \
  -F "file=@document.pdf" \
  -F "angle=90" \
  -F "pages=all" \
  --output rotated.pdf
```

### 6. Reorder PDF Pages
- **Endpoint:** `POST /api/pdf/reorder`
- **Method:** `POST` (multipart/form-data)
- **Input:**
  - `file`: PDF document
  - `page_order`: Complete permutation of document pages (e.g. `3, 1, 5, 2, 4`)
- **Output:** `application/pdf` (`reordered.pdf`)
- **Example cURL Request:**
```bash
curl -X POST http://localhost:8000/api/pdf/reorder \
  -F "file=@document.pdf" \
  -F "page_order=3, 1, 5, 2, 4" \
  --output reordered.pdf
```

### 7. Interactive Page Previews
- **Endpoint:** `POST /api/pdf/preview-pages`
- **Method:** `POST` (multipart/form-data)
- **Input:** `file` (PDF document)
- **Output:** JSON payload with total page count and lightweight base64 JPEG thumbnails:
```json
{
  "success": true,
  "total_pages": 5,
  "rendered_pages": 5,
  "pages": [
    {
      "page_number": 1,
      "width": 170,
      "height": 240,
      "thumbnail": "data:image/jpeg;base64,..."
    }
  ]
}
```

---

## 🔄 Implemented PDF Conversion Tools (Phase 3)

All 3 conversion tools perform real server-side conversions using **PyMuPDF (`fitz`)** and **Pillow (`PIL`)**, zero-trust file validation, and automatic temporary file cleanup.

### 1. Image to PDF (JPG/PNG to PDF)
- **Endpoint:** `POST /api/pdf/image-to-pdf`
- **Method:** `POST` (multipart/form-data)
- **Input:**
  - `files`: One or more image files (supported formats: JPG, JPEG, PNG; max 50 MB total upload)
  - `page_size`: Page dimension mode (`auto`, `a4`, `letter`, default: `auto`)
  - `orientation`: Page orientation mode (`auto`, `portrait`, `landscape`, default: `auto`)
- **Output:** `application/pdf` (`converted.pdf`)
- **Key Features:**
  - **Preserves Exact Sequence:** The resulting multi-page PDF pages strictly match the upload/reordered sequence.
  - **Zero-Trust Validation:** Inspects both binary magic bytes and Pillow structural decoding. Rejects fake or corrupted images (`.exe`, `.html`, etc. renamed to `.jpg`) with `INVALID_IMAGE`.
  - **Real Formatting Effects:** `a4` and `letter` dynamically scale and center images preserving aspect ratio; `orientation` sets portrait or landscape page geometry.
- **Example cURL Request:**
```bash
curl -X POST http://localhost:8000/api/pdf/image-to-pdf \
  -F "files=@photo1.jpg" \
  -F "files=@photo2.png" \
  -F "page_size=a4" \
  -F "orientation=portrait" \
  --output converted.pdf
```

### 2. PDF to Image (PDF to JPG/PNG)
- **Endpoint:** `POST /api/pdf/pdf-to-image`
- **Method:** `POST` (multipart/form-data)
- **Input:**
  - `file`: PDF document (max 50 MB)
  - `format`: Output image format (`jpg` or `png`, default: `jpg`)
  - `pages`: Optional page selection string (e.g. `1`, `1,3,5`, `1-3`, `1-3,5,7-9`). If omitted or set to `all`, converts all pages.
  - `dpi`: Rendering resolution between 72 and 600 DPI (default: `150`)
- **Output:**
  - **Single Page Result:** Directly returned as an image (`image/jpeg` or `image/png`, e.g. `page_001.jpg` / `page_001.png`).
  - **Multiple Pages Result:** Packaged and returned as a ZIP archive (`application/zip`, `converted_images.zip`) containing formatted files `page_001.jpg`, `page_002.jpg`, `page_003.jpg`, etc.
- **Example cURL Requests:**
```bash
# Convert all pages to a ZIP containing 150 DPI JPG images:
curl -X POST http://localhost:8000/api/pdf/pdf-to-image \
  -F "file=@document.pdf" \
  -F "format=jpg" \
  --output converted_images.zip

# Convert a single selected page directly to PNG:
curl -X POST http://localhost:8000/api/pdf/pdf-to-image \
  -F "file=@document.pdf" \
  -F "format=png" \
  -F "pages=2" \
  --output page_002.png
```

### 3. PDF to Text
- **Endpoint:** `POST /api/pdf/pdf-to-text`
- **Method:** `POST` (multipart/form-data)
- **Input:**
  - `file`: PDF document (max 50 MB)
  - `pages`: Optional page selection string (e.g. `1`, `1-3`, `1,3,5`). If omitted, extracts from all pages.
  - `as_file`: Boolean flag (`true` or `false`, default: `false`)
- **Output:**
  - **Default (`as_file=false`):** JSON response containing full formatted text and inspection metadata:
    ```json
    {
      "success": true,
      "text": "--- Page 1 ---\nDocument text...\n\n--- Page 2 ---\nSecond page...",
      "filename": "extracted_text.txt",
      "total_pages": 3,
      "extracted_pages": [1, 2, 3]
    }
    ```
  - **Direct Download (`as_file=true`):** Downloadable plain text file `extracted_text.txt` (`text/plain; charset=utf-8`).
- **Text Preservation Quality:**
  - Preserves paragraphs, line breaks, and page boundaries (`--- Page {n} ---`).
- **Limitations & OCR Notice:**
  - > ⚠️ **Explicit Notice:** PDF → Text extracts **native selectable text** using PyMuPDF and **does NOT perform OCR**. OCR capabilities are scheduled for a subsequent phase.
  - If a scanned document with no selectable text is uploaded, the API returns a controlled `NO_EXTRACTABLE_TEXT` (HTTP 400) error:  
    *"No extractable text was found in this PDF. This may be a scanned document. Use OCR PDF for scanned documents."*
- **Example cURL Requests:**
```bash
# Get JSON formatted text with metadata:
curl -X POST http://localhost:8000/api/pdf/pdf-to-text \
  -F "file=@document.pdf"

# Download directly as a real .txt file:
curl -X POST http://localhost:8000/api/pdf/pdf-to-text \
  -F "file=@document.pdf" \
  -F "as_file=true" \
  --output extracted_text.txt
```

---

## 🔢 Supported Page Range Syntax

The parsing engine supports flexible, human-friendly range syntax across Extract, Split, Delete, Rotate, PDF to Image, and PDF to Text:
- **Single Pages:** `5`
- **Comma-Separated Pages:** `1, 3, 5, 8`
- **Hyphenated Ranges (inclusive):** `1-4`
- **Combined Ranges:** `1-4, 7, 10-12`
- **Order Preservation:** For `Extract Pages`, user-specified ordering (e.g. `4, 1, 3`) is strictly preserved in the resulting output document.

---

## 🔒 Security & Password Protection Behavior

1. **Password-Protected PDFs:**
   If a PDF requires a password to open, the application explicitly rejects the file and returns a controlled `PDF_PASSWORD_REQUIRED` error without attempting to bypass unknown encryption:
   ```json
   {
     "success": false,
     "error": {
       "code": "PDF_PASSWORD_REQUIRED",
       "message": "This PDF is password protected.",
       "details": { "file": "confidential.pdf" }
     }
   }
   ```
2. **50 MB File Size Ceiling:** Enforced on both client-side and via chunked streaming readers on the backend. Files exceeding 50 MB raise `FILE_SIZE_EXCEEDED` (HTTP 413).
3. **Magic-Byte Binary Inspection:** Validates binary `%PDF-` signature on uploads. Non-PDF files spoofed with `.pdf` extension are rejected.
4. **Image Content Inspection:** For JPG and PNG uploads, binary headers and PIL structural validation are strictly checked. Executables, HTML, or archives renamed to image extensions are rejected (`INVALID_IMAGE`).
5. **Immediate Temporary Sandbox Purge:** All temporary job directories are created under unique UUID subfolders and purged immediately upon response transmission using Starlette `BackgroundTask`.
6. **Masked Internal Exceptions:** Stack traces and internal library exceptions (`FileNotFoundError`, `fitz.FileDataError`, etc.) are never exposed to client responses.

---

## ⚡ Phase 4 Tools & REST API Documentation

Phase 4 introduces real PDF optimization, watermark stamping, page numbering, metadata inspection, and comparative diffing.

### 1. Compress PDF
- **Endpoint:** `POST /api/pdf/compress`
- **Method:** `POST` (multipart/form-data)
- **Parameters:**
  - `file`: PDF document (max 50 MB)
  - `compression_level`: Optimization intensity (`low`, `medium`, or `high`, default: `medium`)
- **Optimization Strategy:**
  - Performs **real PDF stream and image optimization** using PyMuPDF `rewrite_images` with deflate compression, font subsetting, and dead-object garbage collection (`garbage=4`).
  - `low`: DPI target 200, JPEG quality 85.
  - `medium`: DPI target 150, JPEG quality 70 (balanced visual fidelity).
  - `high`: DPI target 100, JPEG quality 50 (maximum file size reduction).
- **Size Metrics Headers:**
  - Returns `compressed.pdf` with genuine size information in response headers:
    - `X-Original-Size`: Uncompressed file size in bytes.
    - `X-Compressed-Size`: Resulting file size in bytes.
    - `X-Reduction-Percentage`: Percentage reduction (e.g. `99.34%`).
- **Minimal / Zero Reduction Handling:**
  - If compression does not reduce the file size (e.g. text-only PDFs or already-optimized files), the server safely returns the valid document and reports `0.00%` reduction. File sizes are never faked.
- **Example cURL Request:**
```bash
curl -X POST http://localhost:8000/api/pdf/compress \
  -F "file=@presentation.pdf" \
  -F "compression_level=high" \
  --output compressed.pdf
```

---

### 2. Add Watermark
- **Endpoint:** `POST /api/pdf/watermark`
- **Method:** `POST` (multipart/form-data)
- **Parameters:**
  - `file`: PDF document (max 50 MB)
  - `text`: Custom watermark text string (e.g. `CONFIDENTIAL`, `DRAFT`)
  - `image`: Optional watermark image file (PNG, JPG, JPEG)
  - `font_size`: Point size (e.g. `24`, `36`, `48`, `60`, `72`, default: `48`)
  - `opacity`: Alpha transparency between `0.0` and `1.0` (default: `0.3`)
  - `rotation`: Custom rotation angle in degrees (e.g. `45`, `0`, `90`, `-45`, default: `45`)
  - `position`: Alignment placement (`top-left`, `top-center`, `top-right`, `center`, `bottom-left`, `bottom-center`, `bottom-right`, default: `center`)
  - `pages`: Target pages (`all` or selected range syntax such as `1`, `1-3`, `1,3,5`, default: `all`)
- **Rendering Mechanism:**
  - Uses PyMuPDF vector drawing primitives (`new_shape`, `insert_text`, `morph` transformation matrix) to stamp watermarks at arbitrary angles with smooth alpha transparency without rasterizing existing document pages.
- **Example cURL Request:**
```bash
curl -X POST http://localhost:8000/api/pdf/watermark \
  -F "file=@contract.pdf" \
  -F "text=CONFIDENTIAL" \
  -F "position=center" \
  -F "opacity=0.3" \
  -F "rotation=45" \
  -F "pages=all" \
  --output watermarked.pdf
```

---

### 3. Add Page Numbers
- **Endpoint:** `POST /api/pdf/page-numbers`
- **Method:** `POST` (multipart/form-data)
- **Parameters:**
  - `file`: PDF document (max 50 MB)
  - `position`: Page location (`top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center`, `bottom-right`, default: `bottom-center`)
  - `font_size`: Numbering font size (default: `10`)
  - `starting_number`: Initial numbering offset (default: `1`)
  - `pages`: Target pages (`all` or range syntax such as `1-3`, default: `all`)
- **Output:** Returns `numbered.pdf` with clean, non-destructive page numbering (`Page 1`, `Page 2`, etc.).
- **Example cURL Request:**
```bash
curl -X POST http://localhost:8000/api/pdf/page-numbers \
  -F "file=@manual.pdf" \
  -F "position=bottom-center" \
  -F "starting_number=1" \
  -F "pages=all" \
  --output numbered.pdf
```

---

### 4. PDF Metadata
- **Endpoint:** `POST /api/pdf/metadata`
- **Method:** `POST` (multipart/form-data)
- **Parameters:**
  - `file`: PDF document (max 50 MB)
- **Output:** Structured JSON containing authentic PDF properties:
  - `File Name`
  - `File Size` (bytes and formatted string)
  - `Number of Pages`
  - `PDF Version`
  - `Author`
  - `Title`
  - `Creator`
  - `Creation Date`
  - `Modification Date`
- **Missing Field Fallback:**
  - Any metadata property not present in the document returns `"Not available"`. No fake or invented values.
- **Example cURL Request:**
```bash
curl -X POST http://localhost:8000/api/pdf/metadata \
  -F "file=@document.pdf"
```

---

### 5. Compare PDF
- **Endpoint:** `POST /api/pdf/compare`
- **Method:** `POST` (multipart/form-data)
- **Parameters:**
  - `file_a`: First PDF document (PDF A)
  - `file_b`: Second PDF document (PDF B)
- **Output:** Structured comparison JSON:
  ```json
  {
    "success": true,
    "identical": false,
    "summary": "Differences detected between PDF A and PDF B",
    "page_count": {
      "pdf_a": 2,
      "pdf_b": 3,
      "different": true
    },
    "text_differences": [
      {
        "page_number": 1,
        "diff_lines": [
          "--- PDF A (Page 1)",
          "+++ PDF B (Page 1)",
          "@@ -1 +1 @@",
          "-Original clause",
          "+Amended clause"
        ]
      }
    ],
    "metadata_differences": [
      {
        "field": "Title",
        "pdf_a": "Draft v1",
        "pdf_b": "Release v2"
      }
    ]
  }
  ```
- **Comparison Scope & Limitations:**
  - > ⚠️ **Explicit Technical Notice:** PDF comparison evaluates **structural page count, extractable text differences (via unified diff), and document metadata**. It is **NOT a pixel-perfect visual raster diff**. Visual comparison of non-text raster graphics is outside technical feasibility without rendering raster overhead.
  - Returns `"No differences detected"` when documents are identical.
- **Example cURL Request:**
```bash
curl -X POST http://localhost:8000/api/pdf/compare \
  -F "file_a=@contract_v1.pdf" \
  -F "file_b=@contract_v2.pdf"
```

---

---

## 🔒 Phase 5: PDF Security, Editing, HTML/Markdown & OCR Tools

All Phase 5 tools are fully implemented with authentic server-side engines, zero placeholders, and strict password security controls.

---

### 1. Protect PDF
- **Endpoint:** `POST /api/pdf/protect`
- **Method:** `POST` (multipart/form-data)
- **Parameters:**
  - `file`: Source PDF document (max 50 MB)
  - `password`: User password required to open document (non-empty)
  - `confirm_password`: Password confirmation matching `password`
- **Security Mechanisms:**
  - **AES-256 Encryption:** Standard PDF specification AES-256 bit encryption.
  - **Zero Password Logging:** Passwords are never written to server logs, stdout, or temporary files.
  - **Never Exposed in Errors:** Passwords are strictly omitted from exception traces and response payloads.
  - **Already Protected Rejection:** Returns controlled error `PDF_PASSWORD_REQUIRED` if document is already protected.
- **Output:** Returns `protected.pdf` which genuinely requires the password to open.
- **Example cURL Request:**
```bash
curl -X POST http://localhost:8000/api/pdf/protect \
  -F "file=@confidential.pdf" \
  -F "password=VaultPass2026" \
  -F "confirm_password=VaultPass2026" \
  --output protected.pdf
```

---

### 2. Unlock PDF
- **Endpoint:** `POST /api/pdf/unlock`
- **Method:** `POST` (multipart/form-data)
- **Parameters:**
  - `file`: Password-protected PDF document (max 50 MB)
  - `password`: Password required to decrypt document
- **Explicit Security Requirements:**
  - > ⚠️ **Explicit Security Notice:** Unlock PDF requires the **correct password**. Unknown passwords are **NEVER bypassed or cracked**.
  - Returns controlled error `INVALID_PASSWORD` if the password is incorrect or empty.
  - Produces an authentic, unlocked, decrypted copy without permission restrictions.
- **Output:** Returns `unlocked.pdf` which no longer requires a password.
- **Example cURL Request:**
```bash
curl -X POST http://localhost:8000/api/pdf/unlock \
  -F "file=@protected.pdf" \
  -F "password=VaultPass2026" \
  --output unlocked.pdf
```

---

### 3. Add Text
- **Endpoint:** `POST /api/pdf/add-text`
- **Method:** `POST` (multipart/form-data)
- **Parameters:**
  - `file`: PDF document (max 50 MB)
  - `text`: Text string to insert
  - `page`: 1-indexed target page (default: `1`)
  - `x`: Horizontal offset from left edge in points (default: `72.0`)
  - `y`: Vertical offset from top edge in points (default: `72.0`)
  - `font_size`: Font size in points (default: `16.0`)
  - `font`: Font family (`helv`, `times`, `couri`, default: `helv`)
  - `opacity`: Fill opacity from `0.0` to `1.0` (default: `1.0`)
  - `color`: Hex color string e.g. `#000000` (default: `#000000`)
- **Output:** Returns `edited.pdf` with text inserted at designated coordinates.
- **Example cURL Request:**
```bash
curl -X POST http://localhost:8000/api/pdf/add-text \
  -F "file=@contract.pdf" \
  -F "text=Approved by Director" \
  -F "page=1" \
  -F "x=100" \
  -F "y=200" \
  -F "font_size=16" \
  --output edited.pdf
```

---

### 4. Add Image
- **Endpoint:** `POST /api/pdf/add-image`
- **Method:** `POST` (multipart/form-data)
- **Parameters:**
  - `file`: PDF document (max 50 MB)
  - `image`: Image file to embed (`PNG`, `JPG`, `JPEG`)
  - `page`: 1-indexed target page (default: `1`)
  - `x`: Horizontal position in points (default: `72.0`)
  - `y`: Vertical position in points (default: `72.0`)
  - `width`: Image width in points (optional, maintains aspect ratio if omitted)
  - `height`: Image height in points (optional)
  - `rotation`: Rotation angle in degrees (`0`, `90`, `180`, `270`, default: `0`)
- **Output:** Returns `edited.pdf` with the image embedded on the page.
- **Validation:** Image magic bytes inspected; invalid or corrupt files rejected with `INVALID_IMAGE`.
- **Example cURL Request:**
```bash
curl -X POST http://localhost:8000/api/pdf/add-image \
  -F "file=@form.pdf" \
  -F "image=@signature.png" \
  -F "page=1" \
  -F "x=200" \
  -F "y=400" \
  -F "width=150" \
  --output edited.pdf
```

---

### 5. PDF to HTML
- **Endpoint:** `POST /api/pdf/pdf-to-html`
- **Method:** `POST` (multipart/form-data)
- **Parameters:**
  - `file`: PDF document (max 50 MB)
- **Output:** Returns `document.html` (`text/html; charset=utf-8`).
- **Formatting Scope & Limitations:**
  - > ⚠️ **Explicit Technical Notice:** PDF conversion to HTML preserves content where technically feasible (text hierarchy, paragraph structure, page separation, responsive container styles) but is **not guaranteed to perfectly reproduce original visual layout**. Complex multi-column absolute typographic layouts are simplified into clean semantic HTML.
- **Example cURL Request:**
```bash
curl -X POST http://localhost:8000/api/pdf/pdf-to-html \
  -F "file=@whitepaper.pdf" \
  --output document.html
```

---

### 6. PDF to Markdown
- **Endpoint:** `POST /api/pdf/pdf-to-markdown`
- **Method:** `POST` (multipart/form-data)
- **Parameters:**
  - `file`: PDF document (max 50 MB)
- **Output:** Returns `document.md` (`text/markdown; charset=utf-8`).
- **Structure Extraction:**
  - Headings (`# Document Title`, `## Page N`, `### Section Header`)
  - Paragraphs and line breaks
  - Basic bullet lists (`- Item`)
  - Page separation (`---`)
- **Example cURL Request:**
```bash
curl -X POST http://localhost:8000/api/pdf/pdf-to-markdown \
  -F "file=@notes.pdf" \
  --output document.md
```

---

### 7. OCR PDF
- **Endpoint:** `POST /api/pdf/ocr`
- **Method:** `POST` (multipart/form-data)
- **Parameters:**
  - `file`: Scanned or image-based PDF document (max 50 MB)
  - `language`: OCR language code (default: `eng`)
- **OCR Engine & Requirements:**
  - Utilizes PyMuPDF's built-in MuPDF Tesseract C-engine with language traineddata.
  - Requires `backend/tessdata/eng.traineddata` (configured via `TESSDATA_PREFIX`).
  - Supported language: `English (eng)`.
- **Searchable PDF Generation:**
  - Renders scanned pages at high resolution (150 DPI).
  - Performs word-level character recognition and extracts bounding coordinates.
  - Inserts an invisible text layer (`render_mode=3`) precisely aligned with scanned words.
- **Output:** Returns `ocr_result.pdf` (`application/pdf`) with extractable, searchable text.
- **Example cURL Request:**
```bash
curl -X POST http://localhost:8000/api/pdf/ocr \
  -F "file=@scanned_receipt.pdf" \
  -F "language=eng" \
  --output ocr_result.pdf
```



