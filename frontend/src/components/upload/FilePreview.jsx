import React from "react";
import { FileText, Image as ImageIcon, Calendar, HardDrive } from "lucide-react";
import { formatBytes } from "../../utils/fileValidation";

export function FilePreview({ file, className = "" }) {
  if (!file) return null;

  const isPdf = file.name.toLowerCase().endsWith(".pdf");

  return (
    <div
      className={`p-4 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3 ${className}`}
    >
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
        <span>File Preview & Metadata</span>
      </div>

      <div className="flex items-center gap-3">
        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
            isPdf
              ? "bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400"
              : "bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400"
          }`}
        >
          {isPdf ? <FileText className="w-6 h-6" /> : <ImageIcon className="w-6 h-6" />}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
            {file.name}
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-500 dark:text-slate-400">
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
