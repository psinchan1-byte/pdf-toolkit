import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

const CATEGORY_NAMES = {
  organization: "PDF Organization",
  conversion: "PDF Conversion",
  optimization: "PDF Optimization",
  editing: "PDF Editing",
  security: "PDF Security",
  information: "PDF Information",
  comparison: "PDF Comparison",
  ocr: "PDF OCR",
};

export function ToolHeader({ tool }) {
  if (!tool) return null;

  const categoryName = CATEGORY_NAMES[tool.category] || tool.category;

  return (
    <div className="space-y-3 mb-6 sm:mb-8 text-center sm:text-left">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumbs" className="flex items-center justify-center sm:justify-start gap-1.5 text-xs text-[#475569] dark:text-[#9CB8B4]">
        <Link to="/" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/tools" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">
          PDF Tools
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#0F172A] dark:text-[#E6F4F2] font-semibold truncate">{tool.name}</span>
      </nav>

      {/* Main Title & Category Tag */}
      <div>
        <div className="inline-flex items-center mb-2">
          <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/60 text-[#0F766E] dark:text-[#2DD4BF] border border-[#D5E3E1] dark:border-[#1F4A47]">
            {categoryName}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0F172A] dark:text-[#E6F4F2] tracking-tight">
          {tool.name}
        </h1>
        <p className="mt-1.5 sm:mt-2 text-sm sm:text-base text-[#475569] dark:text-[#9CB8B4] max-w-2xl">
          {tool.description}
        </p>
      </div>
    </div>
  );
}
