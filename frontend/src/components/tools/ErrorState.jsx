import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "../common/Button";

export function ErrorState({
  title = "Processing Error",
  message = "An error occurred while handling your request.",
  onRetry,
  className = "",
}) {
  return (
    <div
      role="alert"
      className={`p-6 sm:p-8 bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 rounded-2xl text-center flex flex-col items-center justify-center space-y-4 animate-fade-in ${className}`}
    >
      <div className="w-14 h-14 rounded-2xl bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shadow-sm">
        <AlertCircle className="w-7 h-7" />
      </div>

      <div className="space-y-1 max-w-md">
        <h4 className="text-lg font-bold text-slate-900 dark:text-white">
          {title}
        </h4>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {message}
        </p>
      </div>

      {onRetry && (
        <Button variant="danger" size="sm" onClick={onRetry}>
          <RefreshCw className="w-4 h-4 mr-1.5" />
          Try Again
        </Button>
      )}
    </div>
  );
}
