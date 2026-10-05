import React from "react";
import { Loader2, FileCheck, ShieldAlert, Cpu } from "lucide-react";

export function ProcessingState({
  status = "processing", // "uploading" | "processing" | "completed" | "failed"
  message,
  className = "",
}) {
  const statusConfig = {
    uploading: {
      icon: <Loader2 className="w-8 h-8 text-[#0F766E] dark:text-[#2DD4BF] animate-spin" />,
      title: "Uploading Documents...",
      desc: message || "Uploading file securely to local processing sandbox.",
      color: "text-[#0F172A] dark:text-[#E6F4F2]",
    },
    processing: {
      icon: <Loader2 className="w-8 h-8 text-[#0F766E] dark:text-[#2DD4BF] animate-spin" />,
      title: "Processing your PDF...",
      desc: message || "Please don't close this window.",
      color: "text-[#0F172A] dark:text-[#E6F4F2]",
    },
    completed: {
      icon: <FileCheck className="w-8 h-8 text-[#16A34A]" />,
      title: "PDF processed successfully",
      desc: message || "Your document is ready for download.",
      color: "text-[#16A34A]",
    },
    failed: {
      icon: <ShieldAlert className="w-8 h-8 text-[#DC2626]" />,
      title: "Processing Failed",
      desc: message || "An unexpected error occurred during execution.",
      color: "text-[#DC2626]",
    },
  }[status] || statusConfig.processing;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`p-8 bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] rounded-2xl shadow-subtle text-center flex flex-col items-center justify-center space-y-4 animate-fade-in ${className}`}
    >
      <div className="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/60">
        {statusConfig.icon}
      </div>

      <div className="space-y-1.5 max-w-md">
        <h4 className={`text-lg font-bold ${statusConfig.color}`}>
          {statusConfig.title}
        </h4>
        <p className="text-sm text-[#475569] dark:text-[#9CB8B4]">
          {statusConfig.desc}
        </p>
      </div>

      {(status === "uploading" || status === "processing") && (
        <div className="w-56 h-2 bg-[#F6FAF9] dark:bg-[#0B1F1E] rounded-full overflow-hidden relative mt-2 border border-[#D5E3E1] dark:border-[#1F4A47]">
          <div className="absolute inset-y-0 bg-[#0F766E] dark:bg-[#2DD4BF] rounded-full animate-pulse-subtle w-3/4 left-1/8 transition-all" />
        </div>
      )}
    </div>
  );
}
