import React, { useRef, useState } from "react";
import { UploadCloud, FileText, Image as ImageIcon, AlertCircle } from "lucide-react";
import { validateFileList, formatBytes } from "../../utils/fileValidation";
import { MAX_FILE_SIZE_MB } from "../../utils/constants";

export function FileDropzone({
  onFilesSelected,
  onError,
  acceptedTypes = ["application/pdf"],
  maxFiles = 1,
  existingCount = 0,
  className = "",
  disabled = false,
}) {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const acceptsImages =
    acceptedTypes.includes("image/jpeg") || acceptedTypes.includes("image/png");
  const acceptsPdf = acceptedTypes.includes("application/pdf");

  const acceptString = [
    ...(acceptsPdf ? [".pdf", "application/pdf"] : []),
    ...(acceptsImages ? [".jpg", ".jpeg", ".png", "image/jpeg", "image/png"] : []),
  ].join(",");

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (disabled) return;

    const droppedFiles = Array.from(e.dataTransfer.files || []);
    processFiles(droppedFiles);
  };

  const handleFileInputChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    processFiles(selectedFiles);
    // Reset file input value so re-selecting same file triggers change
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const processFiles = (files) => {
    if (!files || files.length === 0) return;

    const validation = validateFileList(files, acceptedTypes, maxFiles, existingCount);
    if (!validation.valid) {
      if (onError) onError(validation.error);
      return;
    }

    if (onFilesSelected) {
      onFilesSelected(files);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fileInputRef.current?.click();
    }
  };

  return (
    <div
      role="region"
      aria-label="File upload zone"
      tabIndex={disabled ? -1 : 0}
      onKeyDown={handleKeyDown}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => !disabled && fileInputRef.current?.click()}
      className={`relative group cursor-pointer rounded-2xl border-2 border-dashed p-8 md:p-12 transition-all duration-200 text-center flex flex-col items-center justify-center focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
        isDragOver
          ? "border-indigo-500 bg-indigo-50/60 dark:bg-indigo-950/30 scale-[1.01]"
          : "border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/50 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-slate-50/50 dark:hover:bg-slate-900/80"
      } ${disabled ? "opacity-60 cursor-not-allowed" : ""} ${className}`}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple={maxFiles > 1}
        accept={acceptString}
        onChange={handleFileInputChange}
        disabled={disabled}
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
      />

      {/* Floating Animated Icon */}
      <div
        className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-all duration-200 shadow-sm ${
          isDragOver
            ? "bg-indigo-600 text-white scale-110 shadow-indigo-500/30"
            : "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/50"
        }`}
      >
        <UploadCloud className="w-8 h-8" />
      </div>

      <h3 className="text-base sm:text-lg font-semibold text-slate-800 dark:text-slate-100 mb-1">
        <span className="text-indigo-600 dark:text-indigo-400">Drop your {acceptsImages && !acceptsPdf ? "images" : "PDF"} here</span>
        , or <span className="underline decoration-indigo-300 dark:decoration-indigo-700 underline-offset-4">Browse Files</span>
      </h3>

      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-4">
        {maxFiles > 1 ? `Upload up to ${maxFiles} files` : "Single document upload"} • Maximum {MAX_FILE_SIZE_MB} MB per file
      </p>

      {/* Supported file badge pill */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {acceptsPdf && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            <FileText className="w-3.5 h-3.5 text-rose-500" />
            PDF format
          </span>
        )}
        {acceptsImages && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            <ImageIcon className="w-3.5 h-3.5 text-blue-500" />
            JPG, JPEG, PNG
          </span>
        )}
      </div>
    </div>
  );
}
