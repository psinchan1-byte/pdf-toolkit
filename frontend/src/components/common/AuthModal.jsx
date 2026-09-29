import React from "react";
import { X, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "./Button";

export function AuthModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in"
    >
      <div className="relative w-full max-w-md p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-xl">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h3 id="auth-modal-title" className="text-lg font-bold text-slate-900 dark:text-white">
              Account Access
            </h3>
            <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
              Phase 1 Development Preview
            </p>
          </div>
        </div>

        <div className="space-y-3 mb-6 text-sm text-slate-600 dark:text-slate-300">
          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 rounded-xl flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <p>
              User accounts and cloud workspace syncing are scheduled for a future release.
              <strong className="text-slate-900 dark:text-white block mt-1">
                All PDF Toolkit tools are 100% free and unconstrained without requiring login.
              </strong>
            </p>
          </div>
        </div>

        <div className="flex justify-end">
          <Button variant="primary" onClick={onClose} className="w-full">
            Continue Using PDF Toolkit
          </Button>
        </div>
      </div>
    </div>
  );
}
