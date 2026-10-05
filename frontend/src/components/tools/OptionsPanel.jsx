import React from "react";
import { SlidersHorizontal } from "lucide-react";

export function OptionsPanel({ options = [], values = {}, onChange, className = "" }) {
  if (!options || options.length === 0) return null;

  return (
    <div
      className={`p-6 bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] rounded-2xl shadow-subtle space-y-4 ${className}`}
    >
      <div className="flex items-center gap-2 pb-3 border-b border-[#D5E3E1] dark:border-[#1F4A47] text-[#0F172A] dark:text-[#E6F4F2]">
        <SlidersHorizontal className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />
        <h3 className="text-xs font-bold uppercase tracking-wider">Tool Options</h3>
      </div>

      <div className="space-y-4">
        {options.map((opt) => {
          const val = values[opt.id] !== undefined ? values[opt.id] : opt.default;

          if (opt.type === "checkbox") {
            return (
              <label
                key={opt.id}
                className="flex items-center gap-3 cursor-pointer text-sm font-medium text-[#0F172A] dark:text-[#E6F4F2] select-none hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors"
              >
                <input
                  type="checkbox"
                  checked={Boolean(val)}
                  onChange={(e) => onChange(opt.id, e.target.checked)}
                  className="w-4 h-4 rounded text-[#0F766E] focus:ring-[#0F766E] dark:focus:ring-[#2DD4BF] border-[#D5E3E1] dark:border-[#1F4A47] dark:bg-[#0B1F1E]"
                />
                <span>{opt.label}</span>
              </label>
            );
          }

          if (opt.type === "select") {
            return (
              <div key={opt.id} className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#9CB8B4]">
                  {opt.label}
                </label>
                <select
                  value={val}
                  onChange={(e) => onChange(opt.id, e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F6FAF9] dark:bg-[#0B1F1E] border border-[#D5E3E1] dark:border-[#1F4A47] rounded-xl text-sm text-[#0F172A] dark:text-[#E6F4F2] focus:outline-none focus:ring-2 focus:ring-[#0F766E] dark:focus:ring-[#2DD4BF]"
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
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#9CB8B4]">
                {opt.label}
              </label>
              <input
                type={opt.type === "password" ? "password" : "text"}
                value={val || ""}
                onChange={(e) => onChange(opt.id, e.target.value)}
                placeholder={`Enter ${opt.label.toLowerCase()}...`}
                className="w-full px-3.5 py-2.5 bg-[#F6FAF9] dark:bg-[#0B1F1E] border border-[#D5E3E1] dark:border-[#1F4A47] rounded-xl text-sm text-[#0F172A] dark:text-[#E6F4F2] focus:outline-none focus:ring-2 focus:ring-[#0F766E] dark:focus:ring-[#2DD4BF]"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
