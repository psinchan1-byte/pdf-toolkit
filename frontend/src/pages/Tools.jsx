import React, { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, X, Sparkles } from "lucide-react";
import { ToolCard } from "../components/tools/ToolCard";
import { TOOLS, CATEGORIES } from "../utils/constants";

export function Tools() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get("category") || "all";
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTools = useMemo(() => {
    return TOOLS.filter((tool) => {
      const matchesCategory =
        activeCategory === "all" || tool.category === activeCategory;
      const matchesSearch =
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const handleCategorySelect = (categoryId) => {
    if (categoryId === "all") {
      searchParams.delete("category");
      setSearchParams(searchParams);
    } else {
      setSearchParams({ category: categoryId });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 sm:space-y-10 animate-fade-in">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-2 sm:space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] border border-[#0F766E]/20 dark:border-[#2DD4BF]/30">
          <Sparkles className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
          <span>Complete Utility Suite</span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F172A] dark:text-[#E6F4F2] tracking-tight">
          PDF Tools
        </h1>
        <p className="text-base sm:text-lg text-[#475569] dark:text-[#9CB8B4] max-w-xl mx-auto">
          Everything you need to work with PDFs.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pt-1 sm:pt-2">
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#475569] dark:text-[#9CB8B4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search tools by name or task..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-9 py-2.5 bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] rounded-xl text-sm text-[#0F172A] dark:text-[#E6F4F2] placeholder:text-[#475569] dark:placeholder:text-[#9CB8B4] focus:outline-none focus:ring-2 focus:ring-[#0F766E] dark:focus:ring-[#2DD4BF] shadow-subtle"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#475569] hover:text-[#0F172A] dark:text-[#9CB8B4] dark:hover:text-[#E6F4F2]"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Category Pills (Task 5.4: Wrap without clipping on any screen width) */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategorySelect(cat.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-[#0F766E] dark:focus:ring-[#2DD4BF] ${
                  isActive
                    ? "bg-[#0F766E] dark:bg-[#2DD4BF] text-white dark:text-[#0F172A] shadow-sm shadow-[#0F766E]/20"
                    : "bg-white dark:bg-[#12302E] text-[#475569] dark:text-[#9CB8B4] border border-[#D5E3E1] dark:border-[#1F4A47] hover:border-[#0F766E]/40 dark:hover:border-[#2DD4BF]/40"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Category & Filter Status (Task 5.2 & Task 5.3) */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#475569] dark:text-[#9CB8B4] px-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span>
            Showing <strong>{filteredTools.length}</strong> {filteredTools.length === 1 ? "tool" : "tools"}
          </span>
          {activeCategory !== "all" && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] border border-[#0F766E]/20 dark:border-[#2DD4BF]/30">
              <span>Category: {CATEGORIES.find((c) => c.id === activeCategory)?.name || activeCategory}</span>
              <button
                type="button"
                onClick={() => handleCategorySelect("all")}
                className="hover:text-[#0F172A] dark:hover:text-white p-0.5 rounded"
                aria-label="Remove category filter"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {searchQuery && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium bg-[#D5E3E1]/40 dark:bg-[#1F4A47]/40 text-[#0F172A] dark:text-[#E6F4F2] border border-[#D5E3E1] dark:border-[#1F4A47]">
              <span>Search: "{searchQuery}"</span>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="hover:text-[#0F172A] dark:hover:text-white p-0.5 rounded"
                aria-label="Clear search query"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
        </div>

        {(searchQuery || activeCategory !== "all") && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              handleCategorySelect("all");
            }}
            className="text-[#0F766E] dark:text-[#2DD4BF] font-semibold hover:underline"
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* Tools Grid */}
      {filteredTools.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 items-stretch">
          {filteredTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      ) : (
        /* Empty search state (Task 8.1) */
        <div className="text-center py-16 p-8 bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] rounded-3xl space-y-3 shadow-subtle">
          <Search className="w-8 h-8 text-[#475569] dark:text-[#9CB8B4] mx-auto" />
          <p className="text-base font-semibold text-[#0F172A] dark:text-[#E6F4F2]">
            No tools found matching "{searchQuery || activeCategory}"
          </p>
          <p className="text-xs sm:text-sm text-[#475569] dark:text-[#9CB8B4]">
            Try searching for 'merge', 'split', or 'compress'.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              handleCategorySelect("all");
            }}
            className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white dark:text-[#0F172A] bg-[#0F766E] hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] rounded-xl transition-colors shadow-sm"
          >
            Reset All Filters
          </button>
        </div>
      )}
    </div>
  );
}
