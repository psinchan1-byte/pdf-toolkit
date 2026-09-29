import React, { useState, useEffect } from "react";
import { ToolHeader } from "./ToolHeader";
import { FileDropzone } from "../upload/FileDropzone";
import { FileList } from "../upload/FileList";
import { FilePreview } from "../upload/FilePreview";
import { PagePreviewGrid } from "./PagePreviewGrid";
import { OptionsPanel } from "./OptionsPanel";
import { ProcessButton } from "./ProcessButton";
import { ProcessingState } from "./ProcessingState";
import { SuccessState } from "./SuccessState";
import { ErrorState } from "./ErrorState";
import { Button } from "../common/Button";
import { useToast } from "../../context/ToastContext";
import {
  mergePDF,
  splitPDF,
  extractPages,
  deletePages,
  rotatePDF,
  reorderPDF,
  previewPDFPages,
  imageToPDF,
  pdfToImage,
  pdfToText,
  compressPDF,
  watermarkPDF,
  addPageNumbers,
  getPDFMetadata,
  comparePDFs,
  protectPDF,
  unlockPDF,
  addTextToPDF,
  addImageToPDF,
  pdfToHTML,
  pdfToMarkdown,
  ocrPDF,
  downloadBlob,
} from "../../services/api";
import {
  AlertTriangle,
  CheckCircle2,
  FileCheck,
  Layers,
  Copy,
  Check,
  Download,
  RotateCcw,
  FileText,
  Minimize2,
  Stamp,
  Hash,
  Info,
  Columns,
} from "lucide-react";

const formatBytes = (bytes) => {
  if (bytes === 0 || !bytes) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

export function ToolPageLayout({ tool }) {
  const { success, warning, info, error: toastError } = useToast();

  const isOrgTool = [
    "merge-pdf",
    "split-pdf",
    "extract-pages",
    "delete-pages",
    "rotate-pdf",
    "reorder-pages",
  ].includes(tool.id);

  const isConversionTool = [
    "image-to-pdf",
    "pdf-to-image",
    "pdf-to-text",
  ].includes(tool.id);

  const isPhase4Tool = [
    "compress-pdf",
    "watermark",
    "add-watermark",
    "page-numbers",
    "add-page-numbers",
    "metadata",
    "pdf-metadata",
    "compare-pdf",
  ].includes(tool.id);

  const isPhase5Tool = [
    "protect-pdf",
    "unlock-pdf",
    "add-text",
    "add-image",
    "pdf-to-html",
    "pdf-to-markdown",
    "pdf-to-html-markdown",
    "ocr-pdf",
  ].includes(tool.id);

  const isActiveTool = isOrgTool || isConversionTool || isPhase4Tool || isPhase5Tool;

  const [files, setFiles] = useState([]);
  const [options, setOptions] = useState({});
  const [stage, setStage] = useState("idle"); // "idle" | "processing" | "completed" | "error"
  const [errorMessage, setErrorMessage] = useState("");
  const [downloadInfo, setDownloadInfo] = useState(null);

  // PDF to Text specialized state
  const [extractedText, setExtractedText] = useState("");
  const [isCopied, setIsCopied] = useState(false);

  // Phase 4 specialized states
  const [compressionStats, setCompressionStats] = useState(null);
  const [pdfMetadata, setPdfMetadata] = useState(null);
  const [comparisonResult, setComparisonResult] = useState(null);

  // Page inspection and interactive preview state
  const [pageThumbnails, setPageThumbnails] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoadingPreviews, setIsLoadingPreviews] = useState(false);
  const [selectedPages, setSelectedPages] = useState([]);
  const [pageOrder, setPageOrder] = useState([]);

  // Initialize options defaults from tool catalog
  useEffect(() => {
    const defaults = {};
    if (tool.options) {
      tool.options.forEach((opt) => {
        defaults[opt.id] = opt.default;
      });
    }
    setOptions(defaults);
    setFiles([]);
    setStage("idle");
    setErrorMessage("");
    setDownloadInfo(null);
    setExtractedText("");
    setIsCopied(false);
    setCompressionStats(null);
    setPdfMetadata(null);
    setComparisonResult(null);
    setPageThumbnails([]);
    setTotalPages(0);
    setSelectedPages([]);
    setPageOrder([]);
  }, [tool.id]);

  // When files change on page-based tools, fetch thumbnails and inspection data
  useEffect(() => {
    if (
      files.length === 1 &&
      [
        "split-pdf",
        "extract-pages",
        "delete-pages",
        "rotate-pdf",
        "reorder-pages",
        "pdf-to-image",
        "pdf-to-text",
        "watermark",
        "add-watermark",
        "page-numbers",
        "add-page-numbers",
      ].includes(tool.id)
    ) {
      let isSubscribed = true;
      setIsLoadingPreviews(true);

      previewPDFPages(files[0])
        .then((res) => {
          if (!isSubscribed) return;
          setIsLoadingPreviews(false);
          setTotalPages(res.total_pages);
          setPageThumbnails(res.pages || []);

          // Initialize order or selection based on tool
          if (tool.id === "reorder-pages") {
            const initialOrder = Array.from({ length: res.total_pages }, (_, i) => i + 1);
            setPageOrder(initialOrder);
            setOptions((prev) => ({ ...prev, newOrder: initialOrder.join(", ") }));
          } else if (tool.id === "extract-pages") {
            setSelectedPages([1]);
            setOptions((prev) => ({ ...prev, pageRange: "1" }));
          } else if (tool.id === "delete-pages") {
            setSelectedPages([]);
            setOptions((prev) => ({ ...prev, pagesToDelete: "" }));
          } else if (tool.id === "pdf-to-image" || tool.id === "pdf-to-text") {
            setSelectedPages([]);
            setOptions((prev) => ({ ...prev, selectedPages: "", pageSelection: "All pages" }));
          }
        })
        .catch((err) => {
          if (!isSubscribed) return;
          setIsLoadingPreviews(false);
          loggerWarning(err);
        });

      return () => {
        isSubscribed = false;
      };
    } else {
      setPageThumbnails([]);
      setTotalPages(0);
    }
  }, [files, tool.id]);

  const loggerWarning = (err) => {
    if (err && err.code === "PDF_PASSWORD_REQUIRED") {
      toastError("This PDF is password protected. Processing is restricted.", "Encrypted Document");
    }
  };

  const handleFilesSelected = (newFiles) => {
    if (tool.maxFiles === 1) {
      setFiles(newFiles.slice(0, 1));
    } else {
      setFiles((prev) => [...prev, ...newFiles].slice(0, tool.maxFiles));
    }
    setStage("idle");
    setErrorMessage("");
    setDownloadInfo(null);
    setExtractedText("");
    setIsCopied(false);
  };

  const handleRemoveFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    if (files.length <= 1) {
      setStage("idle");
      setDownloadInfo(null);
      setExtractedText("");
      setIsCopied(false);
    }
  };

  const handleClearAll = () => {
    setFiles([]);
    setStage("idle");
    setDownloadInfo(null);
    setExtractedText("");
    setIsCopied(false);
    setCompressionStats(null);
    setPdfMetadata(null);
    setComparisonResult(null);
    setPageThumbnails([]);
    setTotalPages(0);
    setSelectedPages([]);
    setPageOrder([]);
  };

  const handleOptionChange = (key, value) => {
    setOptions((prev) => ({ ...prev, [key]: value }));

    // Sync input changes with visual selection if applicable
    if (tool.id === "extract-pages" && key === "pageRange") {
      parseAndSetSelectedPages(value);
    } else if (tool.id === "delete-pages" && key === "pagesToDelete") {
      parseAndSetSelectedPages(value);
    } else if ((tool.id === "pdf-to-image" || tool.id === "pdf-to-text") && key === "selectedPages") {
      parseAndSetSelectedPages(value);
      if (value.trim()) {
        setOptions((prev) => ({ ...prev, pageSelection: "Selected pages" }));
      }
    } else if ((tool.id === "pdf-to-image" || tool.id === "pdf-to-text") && key === "pageSelection") {
      if (value === "All pages") {
        setSelectedPages([]);
        setOptions((prev) => ({ ...prev, selectedPages: "" }));
      }
    } else if (["watermark", "add-watermark", "page-numbers", "add-page-numbers"].includes(tool.id) && key === "targetPages") {
      parseAndSetSelectedPages(value);
    }
  };

  const parseAndSetSelectedPages = (str) => {
    if (!str || !str.trim()) {
      setSelectedPages([]);
      return;
    }
    const numbers = [];
    const tokens = str.split(",");
    for (const t of tokens) {
      const trimmed = t.trim();
      if (trimmed.includes("-")) {
        const [start, end] = trimmed.split("-").map((v) => parseInt(v.trim(), 10));
        if (!isNaN(start) && !isNaN(end) && start <= end) {
          for (let p = start; p <= end; p++) {
            if (p <= totalPages && !numbers.includes(p)) numbers.push(p);
          }
        }
      } else {
        const num = parseInt(trimmed, 10);
        if (!isNaN(num) && num <= totalPages && !numbers.includes(num)) {
          numbers.push(num);
        }
      }
    }
    setSelectedPages(numbers);
  };

  // Toggle page selection from visual thumbnail click
  const handleTogglePage = (pageNum) => {
    let updated;
    if (selectedPages.includes(pageNum)) {
      updated = selectedPages.filter((p) => p !== pageNum);
    } else {
      updated = [...selectedPages, pageNum].sort((a, b) => a - b);
    }
    setSelectedPages(updated);

    // Sync back to options text field
    const rangeString = updated.join(", ");
    if (tool.id === "extract-pages") {
      setOptions((prev) => ({ ...prev, pageRange: rangeString }));
    } else if (tool.id === "delete-pages") {
      setOptions((prev) => ({ ...prev, pagesToDelete: rangeString }));
    } else if (tool.id === "rotate-pdf") {
      setOptions((prev) => ({ ...prev, selectedPages: rangeString }));
    } else if (tool.id === "pdf-to-image" || tool.id === "pdf-to-text") {
      setOptions((prev) => ({
        ...prev,
        selectedPages: rangeString,
        pageSelection: updated.length > 0 ? "Selected pages" : "All pages",
      }));
    } else if (["watermark", "add-watermark", "page-numbers", "add-page-numbers"].includes(tool.id)) {
      setOptions((prev) => ({
        ...prev,
        targetPages: updated.length > 0 ? rangeString : "all",
      }));
    }
  };

  // Reorder page sequence from drag-and-drop or arrows
  const handleReorderPages = (newOrder) => {
    setPageOrder(newOrder);
    setOptions((prev) => ({ ...prev, newOrder: newOrder.join(", ") }));
  };

  // Copy extracted text to clipboard
  const handleCopyText = async () => {
    if (!extractedText) return;
    try {
      await navigator.clipboard.writeText(extractedText);
      setIsCopied(true);
      success("Extracted text copied to clipboard!", "Copied");
      setTimeout(() => setIsCopied(false), 2000);
    } catch {
      toastError("Failed to copy text to clipboard.", "Clipboard Error");
    }
  };

  // Execution handler
  const handleProcessClick = async () => {
    if (files.length === 0) {
      toastError("Please select or drop a valid file first.", "No File Selected");
      return;
    }

    if (!isActiveTool) {
      info(
        `The processing engine for "${tool.name}" is scheduled for subsequent phases.`,
        "Roadmap Notice"
      );
      return;
    }

    // Client-side validations
    if (tool.id === "merge-pdf") {
      if (files.length < 2) {
        toastError("Please select at least two PDF files to merge.", "Merge Requirement");
        return;
      }
    } else if (tool.id === "split-pdf") {
      const ranges = options.splitMode || "1-3, 5-7";
      const customRange = options.customRange || "1";
      const finalRanges =
        options.splitMode && options.splitMode.includes("Custom") ? customRange : "1";
      if (!finalRanges.trim()) {
        toastError("Please specify a valid split range.", "Invalid Split Range");
        return;
      }
    } else if (tool.id === "extract-pages") {
      const pagesStr = options.pageRange || selectedPages.join(", ");
      if (!pagesStr || !pagesStr.trim()) {
        toastError("Please select or enter at least one page to extract.", "No Pages Selected");
        return;
      }
    } else if (tool.id === "delete-pages") {
      const pagesStr = options.pagesToDelete || selectedPages.join(", ");
      if (!pagesStr || !pagesStr.trim()) {
        toastError("Please mark or specify pages to delete.", "No Pages Selected");
        return;
      }
      if (totalPages > 0 && selectedPages.length >= totalPages) {
        toastError("You cannot delete every page from the PDF.", "Invalid Operation");
        return;
      }
    } else if (tool.id === "image-to-pdf") {
      if (files.length < 1) {
        toastError("Please select at least one image file.", "No Images Selected");
        return;
      }
    }

    setStage("processing");
    setErrorMessage("");

    try {
      let resultBlob;
      let targetFilename = "processed-document.pdf";

      if (tool.id === "merge-pdf") {
        resultBlob = await mergePDF(files);
        targetFilename = "merged.pdf";
      } else if (tool.id === "split-pdf") {
        const splitRanges =
          options.customRange || (options.splitMode && options.splitMode.includes("Custom") ? options.customRange : `1-${Math.max(1, Math.floor(totalPages / 2))}, ${Math.max(1, Math.floor(totalPages / 2)) + 1}-${totalPages || 1}`);
        resultBlob = await splitPDF(files[0], splitRanges);
        targetFilename = "split_documents.zip";
      } else if (tool.id === "extract-pages") {
        const pagesStr = options.pageRange || selectedPages.join(", ");
        resultBlob = await extractPages(files[0], pagesStr);
        targetFilename = "extracted_pages.pdf";
      } else if (tool.id === "delete-pages") {
        const pagesStr = options.pagesToDelete || selectedPages.join(", ");
        resultBlob = await deletePages(files[0], pagesStr);
        targetFilename = "pages_deleted.pdf";
      } else if (tool.id === "rotate-pdf") {
        const angleMap = { "90° Clockwise": 90, "180° Half turn": 180, "270° Counter-clockwise": 270 };
        const angle = angleMap[options.rotationDegrees] || 90;
        const pagesStr = options.selectedPages || "all";
        resultBlob = await rotatePDF(files[0], pagesStr, angle);
        targetFilename = "rotated.pdf";
      } else if (tool.id === "reorder-pages") {
        const finalOrder = pageOrder.length > 0 ? pageOrder : options.newOrder;
        resultBlob = await reorderPDF(files[0], finalOrder);
        targetFilename = "reordered.pdf";
      } else if (tool.id === "image-to-pdf") {
        resultBlob = await imageToPDF(files, {
          pageSize: options.pageSize,
          orientation: options.orientation,
        });
        targetFilename = "converted.pdf";
      } else if (tool.id === "pdf-to-image") {
        const isSelectedMode = options.pageSelection === "Selected pages";
        const pagesStr = isSelectedMode ? (options.selectedPages || selectedPages.join(", ")) : "";
        resultBlob = await pdfToImage(files[0], {
          imageFormat: options.imageFormat || "jpg",
          pages: pagesStr,
        });

        if (resultBlob.type === "application/zip") {
          targetFilename = "converted_images.zip";
        } else if (resultBlob.type === "image/png") {
          targetFilename = "page_001.png";
        } else {
          targetFilename = "page_001.jpg";
        }
      } else if (tool.id === "pdf-to-text") {
        const isSelectedMode = options.pageSelection === "Selected pages";
        const pagesStr = isSelectedMode ? (options.selectedPages || selectedPages.join(", ")) : "";
        const textResponse = await pdfToText(files[0], { pages: pagesStr });
        const textContent = textResponse.text || "";
        setExtractedText(textContent);
        resultBlob = new Blob([textContent], { type: "text/plain;charset=utf-8" });
        targetFilename = textResponse.filename || "extracted_text.txt";
      } else if (tool.id === "compress-pdf") {
        const levelMap = {
          "Medium (Balanced)": "medium",
          "High (Maximum Compression)": "high",
          "Low (Light Compression)": "low",
        };
        const level = levelMap[options.compressionLevel] || "medium";
        resultBlob = await compressPDF(files[0], { compressionLevel: level });
        targetFilename = "compressed.pdf";
        setCompressionStats({
          originalSize: resultBlob.originalSize || files[0].size,
          compressedSize: resultBlob.compressedSize || resultBlob.size,
          reductionPercentage: resultBlob.reductionPercentage || "0.00%",
        });
      } else if (tool.id === "watermark" || tool.id === "add-watermark") {
        const posMap = {
          "Center": "center",
          "Top Left": "top-left",
          "Top Center": "top-center",
          "Top Right": "top-right",
          "Bottom Left": "bottom-left",
          "Bottom Center": "bottom-center",
          "Bottom Right": "bottom-right",
        };
        const opacityMap = {
          "20% (Subtle)": 0.2,
          "30% (Standard)": 0.3,
          "50% (Visible)": 0.5,
          "80% (Bold)": 0.8,
        };
        const rotMap = {
          "45° Diagonal": 45,
          "0° Horizontal": 0,
          "90° Vertical": 90,
          "-45° Diagonal": -45,
        };
        resultBlob = await watermarkPDF(files[0], {
          text: options.watermarkText || "CONFIDENTIAL",
          position: posMap[options.position] || "center",
          fontSize: parseInt(options.fontSize, 10) || 48,
          opacity: opacityMap[options.opacity] ?? 0.3,
          rotation: rotMap[options.rotation] ?? 45,
          pages: options.targetPages || (selectedPages.length > 0 ? selectedPages.join(", ") : "all"),
        });
        targetFilename = "watermarked.pdf";
      } else if (tool.id === "page-numbers" || tool.id === "add-page-numbers") {
        const posMap = {
          "Bottom Center": "bottom-center",
          "Bottom Right": "bottom-right",
          "Bottom Left": "bottom-left",
          "Top Center": "top-center",
          "Top Right": "top-right",
          "Top Left": "top-left",
        };
        resultBlob = await addPageNumbers(files[0], {
          position: posMap[options.position] || "bottom-center",
          fontSize: parseInt(options.fontSize, 10) || 10,
          startingNumber: parseInt(options.startingNumber, 10) || 1,
          pages: options.targetPages || (selectedPages.length > 0 ? selectedPages.join(", ") : "all"),
        });
        targetFilename = "numbered.pdf";
      } else if (tool.id === "metadata" || tool.id === "pdf-metadata") {
        const metaRes = await getPDFMetadata(files[0]);
        setPdfMetadata(metaRes.metadata);
        setStage("completed");
        success("Document metadata extracted successfully.", "Metadata Ready");
        return;
      } else if (tool.id === "compare-pdf") {
        if (files.length < 2) {
          toastError("Please select both PDF A and PDF B to compare.", "Two Files Required");
          setStage("idle");
          return;
        }
        const cmpRes = await comparePDFs(files[0], files[1]);
        setComparisonResult(cmpRes.comparison || cmpRes);
        setStage("completed");
        success("Document comparison completed.", "Comparison Ready");
        return;
      } else if (tool.id === "protect-pdf") {
        if (!options.password || !options.password.trim()) {
          toastError("Please enter a user password.", "Password Required");
          setStage("idle");
          return;
        }
        if (options.password !== options.confirmPassword) {
          toastError("The password and confirmation password do not match.", "Password Mismatch");
          setStage("idle");
          return;
        }
        resultBlob = await protectPDF(files[0], options.password, options.confirmPassword);
        targetFilename = "protected.pdf";
      } else if (tool.id === "unlock-pdf") {
        if (!options.password || !options.password.trim()) {
          toastError("Please enter the document password.", "Password Required");
          setStage("idle");
          return;
        }
        resultBlob = await unlockPDF(files[0], options.password);
        targetFilename = "unlocked.pdf";
      } else if (tool.id === "add-text") {
        if (!options.textContent || !options.textContent.trim()) {
          toastError("Please enter text content to insert.", "Text Required");
          setStage("idle");
          return;
        }
        const fontMap = { "Helvetica": "helv", "Times-Roman": "times", "Courier": "couri" };
        const opacityMap = { "100% (Solid)": 1.0, "80%": 0.8, "50%": 0.5, "30%": 0.3 };
        resultBlob = await addTextToPDF(files[0], {
          text: options.textContent,
          page: parseInt(options.targetPage, 10) || 1,
          x: parseFloat(options.xCoord) || 72.0,
          y: parseFloat(options.yCoord) || 72.0,
          fontSize: parseFloat(options.fontSize) || 16.0,
          font: fontMap[options.fontFamily] || "helv",
          opacity: opacityMap[options.opacity] ?? 1.0,
          color: options.textColor || "#000000",
        });
        targetFilename = "edited.pdf";
      } else if (tool.id === "add-image") {
        const pdfFile = files.find((f) => f.type === "application/pdf") || files[0];
        const imgFile = files.find((f) => f.type && f.type.startsWith("image/")) || files[1];
        if (!imgFile) {
          toastError("Please select both a PDF file and an image file (PNG, JPG).", "Image Required");
          setStage("idle");
          return;
        }
        const rotMap = { "0°": 0, "90°": 90, "180°": 180, "270°": 270 };
        resultBlob = await addImageToPDF(pdfFile, imgFile, {
          page: parseInt(options.targetPage, 10) || 1,
          x: parseFloat(options.xCoord) || 72.0,
          y: parseFloat(options.yCoord) || 72.0,
          width: options.imgWidth ? parseFloat(options.imgWidth) : null,
          height: options.imgHeight ? parseFloat(options.imgHeight) : null,
          rotation: rotMap[options.rotation] || 0,
        });
        targetFilename = "edited.pdf";
      } else if (tool.id === "pdf-to-html") {
        resultBlob = await pdfToHTML(files[0]);
        targetFilename = "document.html";
      } else if (tool.id === "pdf-to-markdown" || tool.id === "pdf-to-html-markdown") {
        resultBlob = await pdfToMarkdown(files[0]);
        targetFilename = "document.md";
      } else if (tool.id === "ocr-pdf") {
        resultBlob = await ocrPDF(files[0], "eng");
        targetFilename = "ocr_result.pdf";
      }

      const downloadUrl = window.URL.createObjectURL(resultBlob);
      setDownloadInfo({
        url: downloadUrl,
        blob: resultBlob,
        filename: targetFilename,
      });

      setStage("completed");
      success(
        `"${tool.name}" executed successfully. Download your file below.`,
        "Operation Complete"
      );
    } catch (err) {
      setStage("error");
      const msg = err.message || "An unexpected error occurred while processing the file.";
      setErrorMessage(msg);
      toastError(msg, err.code || "Processing Failed");
    }
  };

  const getProcessingMessage = () => {
    const map = {
      "merge-pdf": "Merging PDF documents in sequence...",
      "split-pdf": "Splitting PDF into designated range files...",
      "extract-pages": "Extracting selected pages into new PDF...",
      "delete-pages": "Deleting pages and rebuilding document...",
      "rotate-pdf": "Rotating requested document pages...",
      "reorder-pages": "Reordering pages and preserving content...",
      "image-to-pdf": "Converting images into clean PDF pages...",
      "pdf-to-image": "Rendering high-resolution document images...",
      "pdf-to-text": "Extracting document text and preserving layout...",
      "compress-pdf": "Optimizing PDF streams and compressing resources...",
      "watermark": "Applying watermark across requested pages...",
      "add-watermark": "Applying watermark across requested pages...",
      "page-numbers": "Stamping sequential page numbers...",
      "add-page-numbers": "Stamping sequential page numbers...",
      "metadata": "Inspecting document metadata and properties...",
      "pdf-metadata": "Inspecting document metadata and properties...",
      "compare-pdf": "Analyzing page structures, text content, and metadata...",
      "protect-pdf": "Encrypting document with AES-256 password protection...",
      "unlock-pdf": "Authenticating and decrypting protected document...",
      "add-text": "Inserting formatted text at specified coordinates...",
      "add-image": "Embedding image asset into document page...",
      "pdf-to-html": "Converting document structure into standalone HTML...",
      "pdf-to-markdown": "Extracting sections and generating Markdown document...",
      "ocr-pdf": "Running OCR engine to produce searchable PDF...",
    };
    return map[tool.id] || "Processing document...";
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-fade-in">
      {/* Tool Header */}
      <ToolHeader tool={tool} />

      {/* Banner: Active Tool vs Roadmap Preview */}
      {isActiveTool ? (
        <div className="mb-8 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-between gap-3 text-emerald-800 dark:text-emerald-300">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              <strong>Real PDF Processing Active:</strong> This tool performs live server-side PyMuPDF document operations.
            </span>
          </div>
          <span className="hidden sm:inline-flex text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400">
            {isOrgTool ? "Organization Engine" : isConversionTool ? "Conversion Engine" : isPhase4Tool ? "Phase 4 Engine" : "Phase 5 Engine"}
          </span>
        </div>
      ) : (
        <div className="mb-8 p-4 sm:p-5 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-start gap-3 text-amber-800 dark:text-amber-300">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <div className="text-xs sm:text-sm leading-relaxed">
            <strong className="font-semibold block mb-0.5 text-amber-900 dark:text-amber-200">
              Roadmap Feature
            </strong>
            The UI and client-side validation for <strong>{tool.name}</strong> are ready. Processing engines for this tool are scheduled for subsequent phases.
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left / Main Workspace: Dropzone, FileList, Preview, Thumbnails */}
        <div className="lg:col-span-2 space-y-6">
          {/* File Upload Zone */}
          <FileDropzone
            onFilesSelected={handleFilesSelected}
            onError={(err) => toastError(err, "Validation Failed")}
            acceptedTypes={tool.acceptedTypes}
            maxFiles={tool.maxFiles}
            existingCount={files.length}
            disabled={files.length >= tool.maxFiles && tool.maxFiles === 1}
          />

          {/* Selected Files List with reorder support for Merge PDF and Image to PDF */}
          {files.length > 0 && (
            <FileList
              files={files}
              onRemoveFile={handleRemoveFile}
              onClearAll={handleClearAll}
              onReorderFiles={setFiles}
              allowReorder={tool.id === "merge-pdf" || tool.id === "image-to-pdf"}
            />
          )}

          {/* Interactive Visual Page Preview Grid for page-based tools */}
          {files.length === 1 && (
            <>
              {tool.id === "extract-pages" && (
                <PagePreviewGrid
                  pages={pageThumbnails}
                  mode="select"
                  actionType="extract"
                  selectedPages={selectedPages}
                  onTogglePage={handleTogglePage}
                  isLoading={isLoadingPreviews}
                />
              )}

              {tool.id === "delete-pages" && (
                <PagePreviewGrid
                  pages={pageThumbnails}
                  mode="select"
                  actionType="delete"
                  selectedPages={selectedPages}
                  onTogglePage={handleTogglePage}
                  isLoading={isLoadingPreviews}
                />
              )}

              {tool.id === "reorder-pages" && (
                <PagePreviewGrid
                  pages={pageThumbnails}
                  mode="reorder"
                  pageOrder={pageOrder}
                  onReorderPages={handleReorderPages}
                  isLoading={isLoadingPreviews}
                />
              )}

              {tool.id === "rotate-pdf" && pageThumbnails.length > 0 && (
                <PagePreviewGrid
                  pages={pageThumbnails}
                  mode="select"
                  actionType="rotate"
                  selectedPages={selectedPages}
                  onTogglePage={handleTogglePage}
                  isLoading={isLoadingPreviews}
                />
              )}

              {(tool.id === "pdf-to-image" || tool.id === "pdf-to-text") && pageThumbnails.length > 0 && (
                <PagePreviewGrid
                  pages={pageThumbnails}
                  mode="select"
                  actionType="extract"
                  selectedPages={selectedPages}
                  onTogglePage={handleTogglePage}
                  isLoading={isLoadingPreviews}
                />
              )}

              {["watermark", "add-watermark", "page-numbers", "add-page-numbers"].includes(tool.id) && pageThumbnails.length > 0 && (
                <PagePreviewGrid
                  pages={pageThumbnails}
                  mode="select"
                  actionType="select"
                  selectedPages={selectedPages}
                  onTogglePage={handleTogglePage}
                  isLoading={isLoadingPreviews}
                />
              )}

              {tool.id !== "reorder-pages" &&
                tool.id !== "extract-pages" &&
                tool.id !== "delete-pages" &&
                tool.id !== "rotate-pdf" &&
                tool.id !== "pdf-to-image" &&
                tool.id !== "pdf-to-text" &&
                tool.id !== "watermark" &&
                tool.id !== "add-watermark" &&
                tool.id !== "page-numbers" &&
                tool.id !== "add-page-numbers" && <FilePreview file={files[0]} />}
            </>
          )}

          {/* Processing State Indicator during API request */}
          {stage === "processing" && (
            <ProcessingState
              status="processing"
              message={getProcessingMessage()}
            />
          )}

          {/* Success State with specialized Text Viewer for PDF to Text */}
          {stage === "completed" && tool.id === "pdf-to-text" && (
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4 shadow-sm animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Extracted Text Content
                    </h3>
                    <p className="text-xs text-slate-500">
                      {extractedText.length.toLocaleString()} characters •{" "}
                      {extractedText.split(/\s+/).filter(Boolean).length.toLocaleString()} words
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    id="copy-text-btn"
                    variant="outline"
                    size="sm"
                    onClick={handleCopyText}
                    className="gap-1.5 text-xs font-semibold"
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{isCopied ? "Copied!" : "Copy Text"}</span>
                  </Button>

                  <Button
                    id="download-txt-btn"
                    size="sm"
                    onClick={() => {
                      if (downloadInfo) downloadBlob(downloadInfo.blob, downloadInfo.filename);
                    }}
                    className="gap-1.5 text-xs font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download TXT</span>
                  </Button>
                </div>
              </div>

              {/* Text viewer area */}
              <div className="relative">
                <pre
                  id="extracted-text-viewer"
                  className="w-full max-h-80 overflow-y-auto p-4 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs sm:text-sm font-mono text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed select-text"
                >
                  {extractedText}
                </pre>
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setStage("idle");
                    setDownloadInfo(null);
                    setExtractedText("");
                  }}
                  className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                  Process Another Document
                </Button>
              </div>
            </div>
          )}

          {/* Compress PDF Specialized Result Card */}
          {stage === "completed" && tool.id === "compress-pdf" && compressionStats && (
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-6 shadow-sm animate-fade-in">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <Minimize2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      PDF Optimized Successfully!
                    </h3>
                    <p className="text-xs text-slate-500">
                      Real PyMuPDF stream and resource optimization applied
                    </p>
                  </div>
                </div>
                <div className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                  {compressionStats.reductionPercentage} Reduction
                </div>
              </div>

              {/* Metric Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-medium text-slate-500 block mb-1">Original Size</span>
                  <span className="text-xl font-bold text-slate-900 dark:text-white">
                    {formatBytes(compressionStats.originalSize)}
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-medium text-slate-500 block mb-1">Compressed Size</span>
                  <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                    {formatBytes(compressionStats.compressedSize)}
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-medium text-slate-500 block mb-1">Reduction</span>
                  <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
                    {compressionStats.reductionPercentage}
                  </span>
                </div>
              </div>

              {parseFloat(compressionStats.reductionPercentage) <= 0 && (
                <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-300 text-xs">
                  This document was already optimized. Document validity is preserved with minimal or zero size reduction.
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setStage("idle");
                    setDownloadInfo(null);
                    setCompressionStats(null);
                  }}
                  className="text-xs text-slate-500"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                  Compress Another Document
                </Button>

                <Button
                  size="md"
                  onClick={() => {
                    if (downloadInfo) downloadBlob(downloadInfo.blob, downloadInfo.filename);
                  }}
                  className="gap-2 px-6"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Compressed PDF</span>
                </Button>
              </div>
            </div>
          )}

          {/* Metadata Inspection Specialized Card */}
          {stage === "completed" && (tool.id === "metadata" || tool.id === "pdf-metadata") && pdfMetadata && (
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-6 shadow-sm animate-fade-in">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <Info className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      Document Metadata Information
                    </h3>
                    <p className="text-xs text-slate-500">
                      Authentic document properties inspected from PDF file
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[
                  { label: "File Name", value: pdfMetadata.file_name },
                  { label: "File Size", value: pdfMetadata.file_size_formatted || formatBytes(pdfMetadata.file_size) },
                  { label: "Number of Pages", value: pdfMetadata.number_of_pages ?? pdfMetadata.page_count },
                  { label: "PDF Version", value: pdfMetadata.pdf_version },
                  { label: "Title", value: pdfMetadata.title },
                  { label: "Author", value: pdfMetadata.author },
                  { label: "Creator", value: pdfMetadata.creator },
                  { label: "Creation Date", value: pdfMetadata.creation_date },
                  { label: "Modification Date", value: pdfMetadata.modification_date },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800/80 flex flex-col gap-1"
                  >
                    <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 dark:text-slate-500">
                      {item.label}
                    </span>
                    <span className={`text-sm font-medium ${item.value === "Not available" || !item.value ? "text-slate-400 italic" : "text-slate-800 dark:text-slate-200"}`}>
                      {item.value || "Not available"}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setStage("idle");
                    setPdfMetadata(null);
                  }}
                  className="text-xs text-slate-500"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                  Inspect Another Document
                </Button>
              </div>
            </div>
          )}

          {/* Compare PDF Specialized Result Card */}
          {stage === "completed" && tool.id === "compare-pdf" && comparisonResult && (
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-6 shadow-sm animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${comparisonResult.identical ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400" : "bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400"}`}>
                    <Columns className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {comparisonResult.identical ? "No differences detected" : "Document Differences Detected"}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {comparisonResult.summary}
                    </p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${comparisonResult.identical ? "bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-400 dark:border-emerald-800" : "bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950 dark:text-amber-400 dark:border-amber-800"}`}>
                  {comparisonResult.identical ? "Identical" : "Differences Found"}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 leading-relaxed">
                <strong>Technical Scope:</strong> Comparison evaluates structural page count, extractable text differences, and document metadata properties. It is not a pixel-perfect visual raster diff.
              </div>

              {/* Page Count Comparison */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Page Count
                </span>
                <div className="flex items-center gap-6 text-sm">
                  <div>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">PDF A: </span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">{comparisonResult.page_count?.pdf_a} pages</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">PDF B: </span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">{comparisonResult.page_count?.pdf_b} pages</span>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded font-medium ${comparisonResult.page_count?.different ? "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300" : "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"}`}>
                    {comparisonResult.page_count?.different ? "Different Count" : "Matches"}
                  </span>
                </div>
              </div>

              {/* Metadata Differences */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Metadata Differences
                </span>
                {(!comparisonResult.metadata_differences || comparisonResult.metadata_differences.length === 0) ? (
                  <p className="text-xs text-slate-500 italic">No metadata differences detected.</p>
                ) : (
                  <div className="space-y-2">
                    {comparisonResult.metadata_differences.map((m, idx) => (
                      <div key={idx} className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <span className="font-bold text-slate-700 dark:text-slate-300">{m.field}:</span>
                        <div className="flex items-center gap-3">
                          <span className="text-rose-600 dark:text-rose-400 line-through">PDF A: {m.pdf_a}</span>
                          <span className="text-slate-400">→</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">PDF B: {m.pdf_b}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Text Differences */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Text Differences
                </span>
                {(!comparisonResult.text_differences || comparisonResult.text_differences.length === 0) ? (
                  <p className="text-xs text-slate-500 italic">No text differences detected.</p>
                ) : (
                  <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
                    {comparisonResult.text_differences.map((td, idx) => (
                      <div key={idx} className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                          Page {td.page_number}
                        </span>
                        <pre className="p-2.5 rounded bg-slate-950 text-slate-200 font-mono text-xs whitespace-pre-wrap overflow-x-auto leading-relaxed">
                          {td.diff_lines?.length > 0
                            ? td.diff_lines.join("\n")
                            : `PDF A text differs from PDF B on page ${td.page_number}.`}
                        </pre>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setStage("idle");
                    setComparisonResult(null);
                  }}
                  className="text-xs text-slate-500"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                  Compare Another Pair
                </Button>
              </div>
            </div>
          )}

          {/* Standard Success State with Download Action for file results */}
          {stage === "completed" &&
            tool.id !== "pdf-to-text" &&
            tool.id !== "compress-pdf" &&
            tool.id !== "metadata" &&
            tool.id !== "pdf-metadata" &&
            tool.id !== "compare-pdf" &&
            downloadInfo && (
            <SuccessState
              title="Document Ready!"
              message={`Successfully generated "${downloadInfo.filename}". Click below to download.`}
              downloadUrl={downloadInfo.url}
              fileName={downloadInfo.filename}
              onReset={() => {
                setStage("idle");
                setDownloadInfo(null);
              }}
            />
          )}

          {/* Error State */}
          {stage === "error" && (
            <ErrorState
              title="Execution Failed"
              message={errorMessage}
              onRetry={() => setStage("idle")}
            />
          )}
        </div>

        {/* Right Sidebar: Tool Options & Process Button */}
        <div className="space-y-6">
          <OptionsPanel
            options={tool.options}
            values={options}
            onChange={handleOptionChange}
          />

          <div className="space-y-3">
            <ProcessButton
              label={tool.actionLabel || `Process with ${tool.name}`}
              disabled={files.length === 0 || stage === "processing"}
              isLoading={stage === "processing"}
              onClick={handleProcessClick}
            />

            <p className="text-center text-xs text-slate-400 dark:text-slate-500">
              Zero-trust file sandbox • 50 MB max limit • Auto-purged
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
