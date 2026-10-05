import React from "react";
import { CheckCircle2, RotateCcw, Download } from "lucide-react";
import { Button } from "../common/Button";

export function SuccessState({
  title = "Done!",
  message = "Your PDF is ready.",
  downloadUrl,
  fileName = "document.pdf",
  onDownload,
  onReset,
  className = "",
}) {
  const handleDownload = (e) => {
    if (onDownload) {
      onDownload(e);
      return;
    }
    if (downloadUrl) {
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  return (
    <div
      className={`p-8 sm:p-10 bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl text-center flex flex-col items-center justify-center space-y-5 animate-fade-in ${className}`}
    >
      <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 text-[#16A34A] dark:text-emerald-400 flex items-center justify-center shadow-subtle">
        <CheckCircle2 className="w-9 h-9" />
      </div>

      <div className="space-y-1.5 max-w-md">
        <h3 className="text-2xl font-bold text-[#0F172A] dark:text-[#E6F4F2]">
          {title}
        </h3>
        <p className="text-sm font-medium text-[#475569] dark:text-[#9CB8B4]">
          {message}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-md pt-2">
        <Button
          variant="primary"
          size="lg"
          onClick={handleDownload}
          className="w-full sm:w-auto px-6 py-3 shadow-md shadow-[#0F766E]/20 dark:shadow-[#2DD4BF]/20 gap-2"
        >
          <Download className="w-4 h-4" />
          <span>Download PDF</span>
        </Button>

        {onReset && (
          <Button
            variant="outline"
            size="lg"
            onClick={onReset}
            className="w-full sm:w-auto px-5 py-3 gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Process Another</span>
          </Button>
        )}
      </div>
    </div>
  );
}
