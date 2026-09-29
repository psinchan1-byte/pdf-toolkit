/**
 * Centralized Tool Metadata Catalog and System Constants
 */

export const MAX_FILE_SIZE_MB = 50;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export const CATEGORIES = [
  { id: "all", name: "All Tools" },
  { id: "organization", name: "PDF Organization" },
  { id: "conversion", name: "PDF Conversion" },
  { id: "optimization", name: "PDF Optimization" },
  { id: "editing", name: "PDF Editing" },
  { id: "security", name: "PDF Security" },
  { id: "information", name: "PDF Information" },
  { id: "comparison", name: "PDF Comparison" },
  { id: "ocr", name: "PDF OCR" },
];

export const TOOLS = [
  // 1. Organization
  {
    id: "merge-pdf",
    name: "Merge PDF",
    description: "Combine multiple PDF documents into a single organized file.",
    category: "organization",
    route: "/tools/merge-pdf",
    icon: "Combine",
    badge: "Popular",
    isPopular: true,
    acceptedTypes: ["application/pdf"],
    maxFiles: 20,
    actionLabel: "Merge PDFs",
    options: [
      { id: "normalizeOrientation", label: "Normalize Page Orientation", type: "checkbox", default: true },
    ],
  },
  {
    id: "split-pdf",
    name: "Split PDF",
    description: "Separate specific pages or divide a document into individual PDF files.",
    category: "organization",
    route: "/tools/split-pdf",
    icon: "Scissors",
    badge: "Popular",
    isPopular: true,
    acceptedTypes: ["application/pdf"],
    maxFiles: 1,
    actionLabel: "Split PDF",
    options: [
      { id: "customRange", label: "Split Ranges (e.g. 1-2, 3-5)", type: "text", default: "1-2, 3-5" },
    ],
  },
  {
    id: "extract-pages",
    name: "Extract Pages",
    description: "Selectively extract only the pages you need into a new PDF document.",
    category: "organization",
    route: "/tools/extract-pages",
    icon: "FileOutput",
    acceptedTypes: ["application/pdf"],
    maxFiles: 1,
    actionLabel: "Extract Pages",
    options: [
      { id: "pageRange", label: "Page Ranges to Extract (e.g. 1, 3-5)", type: "text", default: "1" },
    ],
  },
  {
    id: "delete-pages",
    name: "Delete Pages",
    description: "Remove unwanted or duplicate pages from your PDF file effortlessly.",
    category: "organization",
    route: "/tools/delete-pages",
    icon: "Trash2",
    acceptedTypes: ["application/pdf"],
    maxFiles: 1,
    actionLabel: "Delete Pages",
    options: [
      { id: "pagesToDelete", label: "Pages to Delete (e.g. 2, 4)", type: "text", default: "" },
    ],
  },
  {
    id: "rotate-pdf",
    name: "Rotate PDF",
    description: "Rotate your PDF pages 90, 180, or 270 degrees clockwise or counter-clockwise.",
    category: "organization",
    route: "/tools/rotate-pdf",
    icon: "RotateCw",
    acceptedTypes: ["application/pdf"],
    maxFiles: 1,
    actionLabel: "Rotate Pages",
    options: [
      { id: "rotationDegrees", label: "Rotation Angle", type: "select", options: ["90° Clockwise", "180° Half turn", "270° Counter-clockwise"], default: "90° Clockwise" },
      { id: "selectedPages", label: "Target Pages ('all' or e.g. 1, 3)", type: "text", default: "all" },
    ],
  },
  {
    id: "reorder-pages",
    name: "Reorder Pages",
    description: "Rearrange the sequence of pages within your PDF file.",
    category: "organization",
    route: "/tools/reorder-pages",
    icon: "ArrowUpDown",
    acceptedTypes: ["application/pdf"],
    maxFiles: 1,
    actionLabel: "Reorder Pages",
    options: [
      { id: "newOrder", label: "Target Page Sequence (e.g. 3, 1, 2)", type: "text", default: "" },
    ],
  },

  // 2. Conversion
  {
    id: "image-to-pdf",
    name: "JPG to PDF",
    description: "Convert JPG, JPEG, and PNG images into a clean high-resolution PDF document.",
    category: "conversion",
    route: "/tools/image-to-pdf",
    icon: "Image",
    badge: "Popular",
    isPopular: true,
    acceptedTypes: ["image/jpeg", "image/png"],
    maxFiles: 30,
    actionLabel: "Convert to PDF",
    options: [
      { id: "pageSize", label: "Page Size", type: "select", options: ["Auto", "A4", "Letter"], default: "Auto" },
      { id: "orientation", label: "Orientation", type: "select", options: ["Auto", "Portrait", "Landscape"], default: "Auto" },
    ],
  },
  {
    id: "pdf-to-image",
    name: "PDF to JPG",
    description: "Extract and convert pages of a PDF document into high-quality JPG or PNG images.",
    category: "conversion",
    route: "/tools/pdf-to-image",
    icon: "FileImage",
    badge: "Popular",
    isPopular: true,
    acceptedTypes: ["application/pdf"],
    maxFiles: 1,
    actionLabel: "Convert to Images",
    options: [
      { id: "imageFormat", label: "Image Format", type: "select", options: ["JPG", "PNG"], default: "JPG" },
      { id: "pageSelection", label: "Pages", type: "select", options: ["All pages", "Selected pages"], default: "All pages" },
      { id: "selectedPages", label: "Page Selection (e.g. 1-3, 5)", type: "text", default: "" },
    ],
  },
  {
    id: "pdf-to-text",
    name: "PDF to Text",
    description: "Extract all selectable plain text content from your PDF document into a text file.",
    category: "conversion",
    route: "/tools/pdf-to-text",
    icon: "FileText",
    badge: "Popular",
    isPopular: true,
    acceptedTypes: ["application/pdf"],
    maxFiles: 1,
    actionLabel: "Extract Text",
    options: [
      { id: "pageSelection", label: "Pages", type: "select", options: ["All pages", "Selected pages"], default: "All pages" },
      { id: "selectedPages", label: "Page Selection (e.g. 1-3, 5)", type: "text", default: "" },
    ],
  },
  {
    id: "pdf-to-markdown",
    name: "PDF to HTML/Markdown",
    description: "Convert structured PDF documents into formatted HTML or clean Markdown syntax.",
    category: "conversion",
    route: "/tools/pdf-to-markdown",
    icon: "Code",
    acceptedTypes: ["application/pdf"],
    maxFiles: 1,
    actionLabel: "Convert Document",
    options: [
      { id: "outputFormat", label: "Target Format", type: "select", options: ["Markdown (.md)", "HTML (.html)"], default: "Markdown (.md)" },
    ],
  },

  // 3. Optimization
  {
    id: "compress-pdf",
    name: "Compress PDF",
    description: "Reduce PDF file size while maintaining the best possible visual clarity.",
    category: "optimization",
    route: "/tools/compress-pdf",
    icon: "Minimize2",
    badge: "Popular",
    isPopular: true,
    acceptedTypes: ["application/pdf"],
    maxFiles: 1,
    actionLabel: "Compress PDF",
    options: [
      { id: "compressionLevel", label: "Compression Level", type: "select", options: ["Recommended (Balanced Quality)", "High Compression (Smallest File)", "Low Compression (Highest Quality)"], default: "Recommended (Balanced Quality)" },
    ],
  },

  // 4. Editing
  {
    id: "add-text",
    name: "Add Text",
    description: "Insert custom text, headings, or annotations directly onto your PDF pages.",
    category: "editing",
    route: "/tools/add-text",
    icon: "Type",
    acceptedTypes: ["application/pdf"],
    maxFiles: 1,
    actionLabel: "Apply Text",
    options: [
      { id: "textContent", label: "Text to Insert", type: "text", default: "Sample Text" },
      { id: "fontSize", label: "Font Size", type: "select", options: ["12pt", "16pt", "20pt", "24pt"], default: "16pt" },
    ],
  },
  {
    id: "add-watermark",
    name: "Add Watermark",
    description: "Stamp a custom text or logo watermark diagonally across all pages of your PDF.",
    category: "editing",
    route: "/tools/add-watermark",
    icon: "Stamp",
    acceptedTypes: ["application/pdf"],
    maxFiles: 1,
    actionLabel: "Apply Watermark",
    options: [
      { id: "watermarkText", label: "Watermark Text", type: "text", default: "CONFIDENTIAL" },
      { id: "opacity", label: "Opacity", type: "select", options: ["20% (Subtle)", "40% (Medium)", "70% (Prominent)"], default: "20% (Subtle)" },
    ],
  },
  {
    id: "add-page-numbers",
    name: "Add Page Numbers",
    description: "Number the pages of your PDF with customizable numbering positions and formats.",
    category: "editing",
    route: "/tools/add-page-numbers",
    icon: "Hash",
    acceptedTypes: ["application/pdf"],
    maxFiles: 1,
    actionLabel: "Add Numbers",
    options: [
      { id: "position", label: "Position", type: "select", options: ["Bottom Right", "Bottom Center", "Top Right"], default: "Bottom Right" },
      { id: "format", label: "Format", type: "select", options: ["Page {n}", "Page {n} of {total}", "{n}"], default: "Page {n} of {total}" },
    ],
  },
  {
    id: "add-image",
    name: "Add Image",
    description: "Embed an image or signature stamp into designated pages of your PDF file.",
    category: "editing",
    route: "/tools/add-image",
    icon: "ImagePlus",
    acceptedTypes: ["application/pdf"],
    maxFiles: 1,
    actionLabel: "Embed Image",
    options: [
      { id: "targetPage", label: "Target Page", type: "text", default: "1" },
    ],
  },

  // 5. Security
  {
    id: "protect-pdf",
    name: "Protect PDF",
    description: "Encrypt your PDF with strong password protection and restricted permissions.",
    category: "security",
    route: "/tools/protect-pdf",
    icon: "Lock",
    acceptedTypes: ["application/pdf"],
    maxFiles: 1,
    actionLabel: "Encrypt & Protect",
    options: [
      { id: "password", label: "Protection Password", type: "password", default: "" },
      { id: "restrictPrinting", label: "Restrict Printing", type: "checkbox", default: false },
    ],
  },
  {
    id: "unlock-pdf",
    name: "Unlock PDF",
    description: "Remove passwords and permission restrictions from authorized PDF files.",
    category: "security",
    route: "/tools/unlock-pdf",
    icon: "Unlock",
    acceptedTypes: ["application/pdf"],
    maxFiles: 1,
    actionLabel: "Unlock PDF",
    options: [
      { id: "currentPassword", label: "Current Document Password", type: "password", default: "" },
    ],
  },

  // 6. Information
  {
    id: "pdf-metadata",
    name: "PDF Metadata",
    description: "Inspect, view, and modify document title, author, subject, and producer metadata.",
    category: "information",
    route: "/tools/pdf-metadata",
    icon: "Info",
    acceptedTypes: ["application/pdf"],
    maxFiles: 1,
    actionLabel: "View & Edit Metadata",
    options: [
      { id: "readOnly", label: "Read-only Inspection", type: "checkbox", default: true },
    ],
  },

  // 7. Comparison
  {
    id: "compare-pdf",
    name: "Compare PDF",
    description: "Compare two versions of a PDF side-by-side to highlight visual and text differences.",
    category: "comparison",
    route: "/tools/compare-pdf",
    icon: "Columns",
    acceptedTypes: ["application/pdf"],
    maxFiles: 2,
    actionLabel: "Compare Documents",
    options: [
      { id: "comparisonMode", label: "Highlight Differences", type: "select", options: ["Visual & Text", "Text Only"], default: "Visual & Text" },
    ],
  },

  // 8. OCR
  {
    id: "ocr-pdf",
    name: "OCR PDF",
    description: "Optical Character Recognition to convert scanned non-searchable PDFs into searchable text.",
    category: "ocr",
    route: "/tools/ocr-pdf",
    icon: "ScanText",
    acceptedTypes: ["application/pdf"],
    maxFiles: 1,
    actionLabel: "Perform OCR",
    options: [
      { id: "language", label: "Primary Document Language", type: "select", options: ["English", "Spanish", "French", "German"], default: "English" },
    ],
  },
];
