import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Combine,
  Scissors,
  FileOutput,
  Trash2,
  RotateCw,
  ArrowUpDown,
  Image,
  FileImage,
  FileText,
  Code,
  Minimize2,
  Type,
  Stamp,
  Hash,
  ImagePlus,
  Lock,
  Unlock,
  Info,
  Columns,
  ScanText,
  Sparkles,
} from "lucide-react";

// Icon mapping dictionary
const ICON_MAP = {
  Combine,
  Scissors,
  FileOutput,
  Trash2,
  RotateCw,
  ArrowUpDown,
  Image,
  FileImage,
  FileText,
  Code,
  Minimize2,
  Type,
  Stamp,
  Hash,
  ImagePlus,
  Lock,
  Unlock,
  Info,
  Columns,
  ScanText,
};

export function ToolCard({ tool }) {
  const IconComponent = ICON_MAP[tool.icon] || Sparkles;

  return (
    <Link
      to={tool.route}
      className="group relative flex flex-col justify-between p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-600 transition-all duration-200 hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
    >
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-200">
            <IconComponent className="w-6 h-6" />
          </div>

          {tool.badge && (
            <span className="text-[11px] font-semibold tracking-wide uppercase px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200/50 dark:border-indigo-800/50">
              {tool.badge}
            </span>
          )}
        </div>

        <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors mb-2">
          {tool.name}
        </h3>

        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
          {tool.description}
        </p>
      </div>

      <div className="pt-2 flex items-center text-xs font-semibold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-1 transition-transform">
        <span>Use Tool</span>
        <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
      </div>
    </Link>
  );
}
