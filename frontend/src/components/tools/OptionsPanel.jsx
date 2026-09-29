import React from "react";
import { SlidersHorizontal } from "lucide-react";

export function OptionsPanel({ options = [], values = {}, onChange, className = "" }) {
  if (!options || options.length === 0) return null;

  return (
    <div
      className={`p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4 ${className}`}
    >
      <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-100">
        <SlidersHorizontal className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
        <h3 className="text-sm font-bold uppercase tracking-wider">Tool Options</h3>
      </div>

      <div className="space-y-4">
        {options.map((opt) => {
          const val = values[opt.id] !== undefined ? values[opt.id] : opt.default;

          if (opt.type === "checkbox") {
            return (
              <label
                key={opt.id}
                className="flex items-center gap-3 cursor-pointer text-sm font-medium text-slate-700 dark:text-slate-300 select-none"
              >
                <input
                  type="checkbox"
                  checked={Boolean(val)}
                  onChange={(e) => onChange(opt.id, e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 dark:border-slate-700 dark:bg-slate-800"
                />
                <span>{opt.label}</span>
              </label>
            );
          }

          if (opt.type === "select") {
            return (
              <div key={opt.id} className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {opt.label}
                </label>
                <select
                  value={val}
                  onChange={(e) => onChange(opt.id, e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {opt.options.map((choice) => (
                    <option key={choice} value={choice}>
                      {choice}
                    </option>
                  ))}
                </select>
              </div>
            );
          }

          return (
            <div key={opt.id} className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {opt.label}
              </label>
              <input
                type={opt.type === "password" ? "password" : "text"}
                value={val || ""}
                onChange={(e) => onChange(opt.id, e.target.value)}
                placeholder={`Enter ${opt.label.toLowerCase()}...`}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
