import React from "react";
import { Loader2, FileCheck, ShieldAlert, Cpu } from "lucide-react";

export function ProcessingState({
  status = "processing", // "uploading" | "processing" | "completed" | "failed"
  message,
  className = "",
}) {
  const statusConfig = {
    uploading: {
      icon: <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />,
      title: "Uploading Documents",
      desc: message || "Streaming file chunks safely to backend sandbox...",
      color: "text-indigo-600 dark:text-indigo-400",
    },
    processing: {
      icon: <Cpu className="w-10 h-10 text-indigo-600 animate-pulse" />,
      title: "Processing PDF",
      desc: message || "Executing document transformations. Please wait...",
      color: "text-indigo-600 dark:text-indigo-400",
    },
    completed: {
      icon: <FileCheck className="w-10 h-10 text-emerald-500" />,
      title: "Processing Complete",
      desc: message || "Your document is ready for secure download.",
      color: "text-emerald-600 dark:text-emerald-400",
    },
    failed: {
      icon: <ShieldAlert className="w-10 h-10 text-rose-500" />,
      title: "Processing Failed",
      desc: message || "An error occurred during execution. Please review input.",
      color: "text-rose-600 dark:text-rose-400",
    },
  }[status] || statusConfig.processing;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm text-center flex flex-col items-center justify-center space-y-4 ${className}`}
    >
      <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 shadow-inner">
        {statusConfig.icon}
      </div>

      <div className="space-y-1 max-w-md">
        <h4 className={`text-base font-bold ${statusConfig.color}`}>
          {statusConfig.title}
        </h4>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          {statusConfig.desc}
        </p>
      </div>

      {(status === "uploading" || status === "processing") && (
        <div className="w-48 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden relative">
          <div className="absolute inset-0 bg-indigo-600 rounded-full animate-[indeterminate_1.5s_infinite_linear]" />
        </div>
      )}
    </div>
  );
}
