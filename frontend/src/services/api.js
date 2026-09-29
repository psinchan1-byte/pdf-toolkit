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
  (response) => response.data,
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

export default apiClient;

