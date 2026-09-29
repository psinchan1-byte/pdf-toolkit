import axios from "axios";

/**
 * Centralized API client service.
 * Never hardcodes localhost; uses environment variables with fallback.
 */
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

// Intercept responses for consistent error sanitization
apiClient.interceptors.response.use(
  (response) => {
    // If response is a Blob, attach custom optimization headers if available
    if (response.data instanceof Blob && response.headers) {
      if (response.headers["x-original-size"]) {
        response.data.originalSize = parseInt(response.headers["x-original-size"], 10);
      }
      if (response.headers["x-compressed-size"]) {
        response.data.compressedSize = parseInt(response.headers["x-compressed-size"], 10);
      }
      if (response.headers["x-reduction-percentage"]) {
        response.data.reductionPercentage = response.headers["x-reduction-percentage"];
      }
    }
    return response.data;
  },
  async (error) => {
    // Network / server connection failure
    if (!error.response) {
      return Promise.reject({
        code: "NETWORK_ERROR",
        message: "Unable to reach the PDF Toolkit backend server. Please verify your connection or service status.",
      });
    }

    let data = error.response.data;

    // When responseType is 'blob', error responses are returned as Blobs
    if (data instanceof Blob) {
      try {
        const text = await data.text();
        data = JSON.parse(text);
      } catch {
        // If not json, fall back to status text
        data = null;
      }
    }

    // Backend domain error structure
    if (data && data.error) {
      return Promise.reject({
        code: data.error.code || `HTTP_${error.response.status}`,
        message: data.error.message || "An unexpected error occurred while processing your request.",
        details: data.error.details || null,
      });
    }

    // Fallback standard HTTP error
    return Promise.reject({
      code: `HTTP_${error.response.status}`,
      message: error.response.statusText || "Request failed.",
      details: null,
    });
  }
);

/**
 * Health check endpoint service.
 * Calls GET /api/health
 */
export const checkHealth = async () => {
  return await apiClient.get("/health");
};

/**
 * Trigger browser file download from a Blob.
 */
export const downloadBlob = (blob, filename = "document.pdf") => {
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => window.URL.revokeObjectURL(url), 1000);
};

// -------------------------------------------------------------
// PDF Organization API Endpoints
// -------------------------------------------------------------

/**
 * Merge multiple PDF files into one combined PDF.
 */
export const mergePDF = async (files) => {
  const formData = new FormData();
  for (const file of files) {
    formData.append("files", file);
  }
  return await apiClient.post("/pdf/merge", formData, {
    responseType: "blob",
  });
};

/**
 * Split a PDF into ranges packaged in a ZIP archive.
 */
export const splitPDF = async (file, ranges) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("ranges", ranges);
  return await apiClient.post("/pdf/split", formData, {
    responseType: "blob",
  });
};

/**
 * Extract specified pages into a new PDF.
 */
export const extractPages = async (file, pages) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("pages", pages);
  return await apiClient.post("/pdf/extract", formData, {
    responseType: "blob",
  });
};

/**
 * Delete specified pages from a PDF.
 */
export const deletePages = async (file, pages) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("pages", pages);
  return await apiClient.post("/pdf/delete-pages", formData, {
    responseType: "blob",
  });
};

/**
 * Rotate PDF pages by specified angle.
 */
export const rotatePDF = async (file, pages = "all", angle = 90) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("angle", angle.toString());
  if (pages) {
    formData.append("pages", pages);
  }
  return await apiClient.post("/pdf/rotate", formData, {
    responseType: "blob",
  });
};

/**
 * Reorder PDF pages according to new sequence.
 */
export const reorderPDF = async (file, pageOrder) => {
  const orderStr = Array.isArray(pageOrder) ? pageOrder.join(", ") : pageOrder;
  const formData = new FormData();
  formData.append("file", file);
  formData.append("page_order", orderStr);
  return await apiClient.post("/pdf/reorder", formData, {
    responseType: "blob",
  });
};

/**
 * Inspect PDF and render page preview thumbnails.
 */
export const previewPDFPages = async (file, maxPages = 100) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("max_pages", maxPages.toString());
  return await apiClient.post("/pdf/preview-pages", formData);
};

// -------------------------------------------------------------
// PDF Conversion API Endpoints (Phase 3)
// -------------------------------------------------------------

/**
 * Convert JPG/PNG images into a single PDF document.
 */
export const imageToPDF = async (files, options = {}) => {
  const formData = new FormData();
  for (const file of files) {
    formData.append("files", file);
  }
  if (options.pageSize) {
    formData.append("page_size", options.pageSize.toLowerCase());
  }
  if (options.orientation) {
    formData.append("orientation", options.orientation.toLowerCase());
  }
  return await apiClient.post("/pdf/image-to-pdf", formData, {
    responseType: "blob",
  });
};

/**
 * Convert PDF pages to JPG or PNG images (single image or ZIP).
 */
export const pdfToImage = async (file, options = {}) => {
  const formData = new FormData();
  formData.append("file", file);
  const fmt = (options.imageFormat || "jpg").toLowerCase();
  formData.append("format", fmt);
  if (options.pages && options.pages.trim()) {
    formData.append("pages", options.pages.trim());
  }
  if (options.dpi) {
    formData.append("dpi", options.dpi.toString());
  }
  return await apiClient.post("/pdf/pdf-to-image", formData, {
    responseType: "blob",
  });
};

/**
 * Extract plain text content from PDF pages.
 */
export const pdfToText = async (file, options = {}) => {
  const formData = new FormData();
  formData.append("file", file);
  if (options.pages && options.pages.trim()) {
    formData.append("pages", options.pages.trim());
  }
  if (options.asFile) {
    formData.append("as_file", "true");
    return await apiClient.post("/pdf/pdf-to-text", formData, {
      responseType: "blob",
    });
  }
  return await apiClient.post("/pdf/pdf-to-text", formData);
};

// -------------------------------------------------------------
// Phase 4: Optimization, Watermark, Page Numbers, Metadata & Compare
// -------------------------------------------------------------

/**
 * Compress PDF document using PyMuPDF optimization.
 */
export const compressPDF = async (file, options = {}) => {
  const formData = new FormData();
  formData.append("file", file);
  const level = (options.compressionLevel || "medium").toLowerCase();
  formData.append("compression_level", level);
  return await apiClient.post("/pdf/compress", formData, {
    responseType: "blob",
  });
};

/**
 * Apply text or image watermark to PDF pages.
 */
export const watermarkPDF = async (file, options = {}) => {
  const formData = new FormData();
  formData.append("file", file);
  if (options.text) {
    formData.append("text", options.text);
  }
  if (options.image) {
    formData.append("image", options.image);
  }
  if (options.fontSize) {
    formData.append("font_size", options.fontSize.toString());
  }
  if (options.opacity !== undefined && options.opacity !== null) {
    formData.append("opacity", options.opacity.toString());
  }
  if (options.rotation !== undefined && options.rotation !== null) {
    formData.append("rotation", options.rotation.toString());
  }
  if (options.position) {
    formData.append("position", options.position.toLowerCase());
  }
  if (options.pages) {
    formData.append("pages", options.pages);
  }
  return await apiClient.post("/pdf/watermark", formData, {
    responseType: "blob",
  });
};

/**
 * Insert sequential page numbering onto PDF pages.
 */
export const addPageNumbers = async (file, options = {}) => {
  const formData = new FormData();
  formData.append("file", file);
  if (options.position) {
    formData.append("position", options.position.toLowerCase());
  }
  if (options.fontSize) {
    formData.append("font_size", options.fontSize.toString());
  }
  if (options.startingNumber !== undefined && options.startingNumber !== null) {
    formData.append("starting_number", options.startingNumber.toString());
  }
  if (options.pages) {
    formData.append("pages", options.pages);
  }
  return await apiClient.post("/pdf/page-numbers", formData, {
    responseType: "blob",
  });
};

/**
 * Inspect PDF document metadata.
 */
export const getPDFMetadata = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return await apiClient.post("/pdf/metadata", formData);
};

/**
 * Compare two PDF files across page counts, text differences, and metadata.
 */
export const comparePDFs = async (fileA, fileB) => {
  const formData = new FormData();
  formData.append("file_a", fileA);
  formData.append("file_b", fileB);
  return await apiClient.post("/pdf/compare", formData);
};

// -------------------------------------------------------------
// Phase 5: Security, Editing, HTML/Markdown & OCR
// -------------------------------------------------------------

/**
 * Encrypt and password-protect a PDF document.
 */
export const protectPDF = async (file, password, confirmPassword) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("password", password);
  formData.append("confirm_password", confirmPassword);
  return await apiClient.post("/pdf/protect", formData, {
    responseType: "blob",
  });
};

/**
 * Remove password protection and decrypt an authorized PDF document.
 */
export const unlockPDF = async (file, password) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("password", password);
  return await apiClient.post("/pdf/unlock", formData, {
    responseType: "blob",
  });
};

/**
 * Insert custom text onto a specific page of a PDF.
 */
export const addTextToPDF = async (file, options = {}) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("text", options.text || "");
  formData.append("page", (options.page || 1).toString());
  formData.append("x", (options.x || 72).toString());
  formData.append("y", (options.y || 72).toString());
  formData.append("font_size", (options.fontSize || 16).toString());
  formData.append("font", options.font || "helv");
  formData.append("opacity", (options.opacity !== undefined ? options.opacity : 1.0).toString());
  formData.append("color", options.color || "#000000");
  return await apiClient.post("/pdf/add-text", formData, {
    responseType: "blob",
  });
};

/**
 * Embed an image (PNG, JPG) onto a specific PDF page.
 */
export const addImageToPDF = async (file, imageFile, options = {}) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("image", imageFile);
  formData.append("page", (options.page || 1).toString());
  formData.append("x", (options.x || 72).toString());
  formData.append("y", (options.y || 72).toString());
  if (options.width) {
    formData.append("width", options.width.toString());
  }
  if (options.height) {
    formData.append("height", options.height.toString());
  }
  if (options.rotation) {
    formData.append("rotation", options.rotation.toString());
  }
  return await apiClient.post("/pdf/add-image", formData, {
    responseType: "blob",
  });
};

/**
 * Convert PDF document into clean HTML.
 */
export const pdfToHTML = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return await apiClient.post("/pdf/pdf-to-html", formData, {
    responseType: "blob",
  });
};

/**
 * Convert PDF document into formatted Markdown.
 */
export const pdfToMarkdown = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return await apiClient.post("/pdf/pdf-to-markdown", formData, {
    responseType: "blob",
  });
};

/**
 * Perform OCR on scanned PDF and return searchable PDF.
 */
export const ocrPDF = async (file, language = "eng") => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("language", language);
  return await apiClient.post("/pdf/ocr", formData, {
    responseType: "blob",
  });
};

export default apiClient;



