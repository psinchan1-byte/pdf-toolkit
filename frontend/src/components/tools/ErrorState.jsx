import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "../common/Button";

export function ErrorState({
  title = "Unable to process this PDF.",
  message = "Please check the file and try again.",
  onRetry,
  className = "",
}) {
  return (
    <div
      role="alert"
      className={`p-8 bg-red-50/70 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-2xl text-center flex flex-col items-center justify-center space-y-4 animate-fade-in ${className}`}
    >
      <div className="w-14 h-14 rounded-2xl bg-red-100 dark:bg-red-900/40 text-[#DC2626] dark:text-red-400 flex items-center justify-center shadow-subtle">
        <AlertCircle className="w-7 h-7" />
      </div>

      <div className="space-y-1.5 max-w-md">
        <h4 className="text-lg font-bold text-[#0F172A] dark:text-[#E6F4F2]">
          {title}
        </h4>
        <p className="text-sm text-[#475569] dark:text-[#9CB8B4]">
          {message}
        </p>
      </div>

      {onRetry && (
        <div className="pt-2">
          <Button variant="danger" size="md" onClick={onRetry} className="gap-2">
            <RefreshCw className="w-4 h-4" />
            <span>Try Again</span>
          </Button>
        </div>
      )}
    </div>
  );
}
