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

const CATEGORY_NAMES = {
  organization: "Organize",
  conversion: "Convert",
  optimization: "Optimize",
  editing: "Edit",
  security: "Security",
  information: "Info",
  comparison: "Compare",
  ocr: "OCR",
};

export function ToolCard({ tool }) {
  const IconComponent = ICON_MAP[tool.icon] || Sparkles;
  const categoryLabel = CATEGORY_NAMES[tool.category] || tool.category;

  return (
    <Link
      to={tool.route}
      className="group relative h-full flex flex-col justify-between p-5 sm:p-6 bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] rounded-2xl shadow-subtle hover:shadow-card-hover hover:border-[#0F766E]/40 dark:hover:border-[#2DD4BF]/50 transition-all duration-200 hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] dark:focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-2"
    >
      <div>
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center group-hover:bg-[#0F766E] group-hover:text-white dark:group-hover:bg-[#2DD4BF] dark:group-hover:text-[#0F172A] transition-all duration-200 shadow-sm">
            <IconComponent className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>

          <div className="flex items-center gap-1.5">
            {categoryLabel && (
              <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#D5E3E1]/30 dark:bg-[#1F4A47]/40 text-[#475569] dark:text-[#9CB8B4] border border-[#D5E3E1] dark:border-[#1F4A47]">
                {categoryLabel}
              </span>
            )}

            {tool.badge && (
              <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#F59E0B] dark:bg-[#FBBF24] text-[#0F172A] shadow-sm">
                {tool.badge}
              </span>
            )}
          </div>
        </div>

        <h3 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-[#E6F4F2] group-hover:text-[#0F766E] dark:group-hover:text-[#2DD4BF] transition-colors mb-1.5 sm:mb-2">
          {tool.name}
        </h3>

        <p className="text-sm text-[#475569] dark:text-[#9CB8B4] leading-relaxed mb-4 sm:mb-5">
          {tool.description}
        </p>
      </div>

      <div className="pt-1 sm:pt-2 flex items-center text-sm font-semibold text-[#0F766E] dark:text-[#2DD4BF] group-hover:translate-x-1.5 transition-transform">
        <span>Use Tool</span>
        <ArrowRight className="w-4 h-4 ml-1.5" />
      </div>
    </Link>
  );
}
