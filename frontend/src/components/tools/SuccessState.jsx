import React from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { DownloadButton } from "./DownloadButton";
import { Button } from "../common/Button";

export function SuccessState({
  title = "Ready for Download!",
  message = "Your PDF has been processed and validated successfully.",
  downloadUrl,
  fileName = "processed-document.pdf",
  onReset,
  className = "",
}) {
  return (
    <div
      className={`p-8 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl text-center flex flex-col items-center justify-center space-y-5 animate-fade-in ${className}`}
    >
      <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-sm">
        <CheckCircle2 className="w-8 h-8" />
      </div>

      <div className="space-y-1 max-w-md">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">
          {title}
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {message}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-sm">
        <DownloadButton
          downloadUrl={downloadUrl}
          fileName={fileName}
          className="w-full"
        />
        {onReset && (
          <Button
            variant="outline"
            onClick={onReset}
            className="w-full sm:w-auto"
          >
            <RotateCcw className="w-4 h-4 mr-1.5" />
            Process Another
          </Button>
        )}
      </div>
    </div>
  );
}
