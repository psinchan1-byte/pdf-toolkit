import React from "react";
import { FileText, Image as ImageIcon, Calendar, HardDrive } from "lucide-react";
import { formatBytes } from "../../utils/fileValidation";

export function FilePreview({ file, className = "" }) {
  if (!file) return null;

  const isPdf = file.name.toLowerCase().endsWith(".pdf");

  return (
    <div
      className={`p-4 bg-[#F6FAF9] dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] rounded-xl space-y-3 ${className}`}
    >
      <div className="flex items-center gap-2 text-xs font-semibold text-[#475569] dark:text-[#9CB8B4] uppercase tracking-wider">
        <span>File Preview & Metadata</span>
      </div>

      <div className="flex items-center gap-3">
        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
            isPdf
              ? "bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400"
              : "bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400"
          }`}
        >
          {isPdf ? <FileText className="w-6 h-6" /> : <ImageIcon className="w-6 h-6" />}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[#0F172A] dark:text-[#E6F4F2] truncate">
            {file.name}
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-[#475569] dark:text-[#9CB8B4]">
            <span className="flex items-center gap-1">
              <HardDrive className="w-3.5 h-3.5" />
              {formatBytes(file.size)}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(file.lastModified || Date.now()).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
