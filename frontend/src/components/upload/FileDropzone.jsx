import React, { useRef, useState } from "react";
import { FileText, Image as ImageIcon, UploadCloud } from "lucide-react";
import { validateFileList } from "../../utils/fileValidation";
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

  const fileTypeLabel = acceptsPdf && acceptsImages
    ? "files"
    : acceptsImages
    ? "images"
    : "PDF";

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
      className={`relative group cursor-pointer rounded-2xl border-2 border-dashed p-6 sm:p-8 md:p-10 transition-all duration-200 text-center flex flex-col items-center justify-center focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0F766E] dark:focus:ring-[#2DD4BF] ${
        isDragOver
          ? "border-[#0F766E] dark:border-[#2DD4BF] bg-teal-50/80 dark:bg-teal-950/40 shadow-primary-glow scale-[1.008]"
          : "border-[#D5E3E1] dark:border-[#1F4A47] bg-white dark:bg-[#12302E] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] hover:bg-[#F6FAF9] dark:hover:bg-[#12302E]/90"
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

      {/* PDF Icon container */}
      <div
        className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center mb-3 sm:mb-4 transition-all duration-200 ${
          isDragOver
            ? "bg-[#0F766E] dark:bg-[#2DD4BF] text-white dark:text-[#0F172A] scale-110 shadow-lg shadow-[#0F766E]/30"
            : "bg-teal-50 dark:bg-teal-950/60 text-[#0F766E] dark:text-[#2DD4BF] group-hover:bg-teal-100 dark:group-hover:bg-teal-900/50 group-hover:scale-105"
        }`}
      >
        {acceptsImages && !acceptsPdf ? (
          <ImageIcon className="w-7 h-7 sm:w-8 sm:h-8" />
        ) : (
          <FileText className="w-7 h-7 sm:w-8 sm:h-8" />
        )}
      </div>

      {/* Headline */}
      <p className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-[#E6F4F2] mb-1">
        Drag & drop your {fileTypeLabel} here
      </p>

      {/* Divider "or" */}
      <p className="text-xs uppercase font-medium text-[#475569] dark:text-[#9CB8B4] my-1 sm:my-1.5">
        or
      </p>

      {/* Choose File Button */}
      <div className="mt-1 mb-3 sm:mb-4">
        <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-white dark:text-[#0F172A] bg-[#0F766E] group-hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:group-hover:bg-[#5EEAD4] shadow-sm shadow-[#0F766E]/20 transition-all duration-150">
          <UploadCloud className="w-4 h-4" />
          <span>Choose {fileTypeLabel.toUpperCase()}</span>
        </span>
      </div>

      {/* Small limit text */}
      <p className="text-xs text-[#475569] dark:text-[#9CB8B4]">
        Maximum file size: {MAX_FILE_SIZE_MB} MB {maxFiles > 1 ? `• Up to ${maxFiles} files` : ""}
      </p>
    </div>
  );
}
