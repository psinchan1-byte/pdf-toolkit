import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from "lucide-react";

const ToastContext = createContext();

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((type, message, title = null, duration = 4500) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { id, type, message, title }]);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, [removeToast]);

  const success = useCallback((msg, title = "Success") => addToast("success", msg, title), [addToast]);
  const error = useCallback((msg, title = "Error") => addToast("error", msg, title, 6000), [addToast]);
  const warning = useCallback((msg, title = "Notice") => addToast("warning", msg, title), [addToast]);
  const info = useCallback((msg, title = "Information") => addToast("info", msg, title), [addToast]);

  return (
    <ToastContext.Provider value={{ addToast, removeToast, success, error, warning, info }}>
      {children}

      {/* Floating Toast Notification Container */}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-md w-full px-4 pointer-events-none"
      >
        {toasts.map((toast) => {
          const styles = {
            success: {
              border: "border-emerald-500/30 dark:border-emerald-500/20",
              bg: "bg-white dark:bg-slate-900",
              icon: <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />,
              badge: "text-emerald-700 dark:text-emerald-400",
            },
            error: {
              border: "border-rose-500/30 dark:border-rose-500/20",
              bg: "bg-white dark:bg-slate-900",
              icon: <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />,
              badge: "text-rose-700 dark:text-rose-400",
            },
            warning: {
              border: "border-amber-500/30 dark:border-amber-500/20",
              bg: "bg-white dark:bg-slate-900",
              icon: <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />,
              badge: "text-amber-700 dark:text-amber-400",
            },
            info: {
              border: "border-indigo-500/30 dark:border-indigo-500/20",
              bg: "bg-white dark:bg-slate-900",
              icon: <Info className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />,
              badge: "text-indigo-700 dark:text-indigo-400",
            },
          }[toast.type] || styles.info;

          return (
            <div
              key={toast.id}
              role="alert"
              className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-lg ${styles.bg} ${styles.border} text-slate-800 dark:text-slate-200 transition-all duration-300 animate-fade-in`}
            >
              {styles.icon}
              <div className="flex-1 min-w-0">
                {toast.title && (
                  <p className={`text-xs font-semibold uppercase tracking-wider ${styles.badge} mb-0.5`}>
                    {toast.title}
                  </p>
                )}
                <p className="text-sm font-medium leading-relaxed">{toast.message}</p>
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
