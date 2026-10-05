import React, { useState } from "react";
import { Check, Trash2, GripVertical, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

export function PagePreviewGrid({
  pages = [],
  mode = "select", // "select" | "reorder"
  selectedPages = [],
  onTogglePage,
  pageOrder = [],
  onReorderPages,
  actionType = "extract", // "extract" | "delete" | "rotate"
  isLoading = false,
  className = "",
}) {
  const [draggedPage, setDraggedPage] = useState(null);

  if (isLoading) {
    return (
      <div className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-center space-y-3">
        <div className="w-10 h-10 mx-auto rounded-xl bg-teal-50 dark:bg-teal-950/60 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center">
          <Loader2 className="w-5 h-5 animate-spin" />
        </div>
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          Generating Page Thumbnails...
        </p>
        <p className="text-xs text-slate-500">
          Inspecting document pages for visual preview.
        </p>
      </div>
    );
  }

  if (!pages || pages.length === 0) return null;

  // Build a lookup map of page_number -> page object
  const pageMap = new Map(pages.map((p) => [p.page_number, p]));

  // In reorder mode, render pages in the sequence specified by pageOrder
  const displayPages =
    mode === "reorder" && pageOrder.length === pages.length
      ? pageOrder.map((num) => pageMap.get(num)).filter(Boolean)
      : pages;

  // Reorder drag-and-drop handlers
  const handleDragStart = (e, pageNum) => {
    setDraggedPage(pageNum);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e, targetPageNum) => {
    e.preventDefault();
    if (draggedPage === null || draggedPage === targetPageNum) return;

    if (onReorderPages) {
      const currentOrder = [...pageOrder];
      const fromIdx = currentOrder.indexOf(draggedPage);
      const toIdx = currentOrder.indexOf(targetPageNum);

      if (fromIdx !== -1 && toIdx !== -1) {
        currentOrder.splice(fromIdx, 1);
        currentOrder.splice(toIdx, 0, draggedPage);
        onReorderPages(currentOrder);
      }
    }
  };

  const handleDragEnd = () => {
    setDraggedPage(null);
  };

  const moveLeft = (index) => {
    if (index <= 0 || !onReorderPages) return;
    const updated = [...pageOrder];
    const temp = updated[index - 1];
    updated[index - 1] = updated[index];
    updated[index] = temp;
    onReorderPages(updated);
  };

  const moveRight = (index) => {
    if (index >= pageOrder.length - 1 || !onReorderPages) return;
    const updated = [...pageOrder];
    const temp = updated[index + 1];
    updated[index + 1] = updated[index];
    updated[index] = temp;
    onReorderPages(updated);
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <span>Document Pages ({pages.length})</span>
          {mode === "reorder" && (
            <span className="text-xs font-normal text-slate-500">
              Drag cards or use arrows to adjust sequence
            </span>
          )}
        </h4>

        {mode === "select" && (
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Click cards to {actionType === "delete" ? "mark for deletion" : "select"}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-h-[480px] overflow-y-auto p-2 pr-3 border border-slate-100 dark:border-slate-800/60 rounded-2xl bg-slate-50/50 dark:bg-slate-950/30">
        {displayPages.map((page, index) => {
          const isSelected = selectedPages.includes(page.page_number);

          // Card styling based on actionType and selection
          let borderStyle = "border-slate-200 dark:border-slate-800";
          let bgStyle = "bg-white dark:bg-slate-900";

          if (mode === "select" && isSelected) {
            if (actionType === "delete") {
              borderStyle = "border-red-500 ring-2 ring-red-500/20";
              bgStyle = "bg-red-50/50 dark:bg-red-950/30";
            } else {
              borderStyle = "border-[#0F766E] dark:border-[#2DD4BF] ring-2 ring-[#0F766E]/20 dark:ring-[#2DD4BF]/20";
              bgStyle = "bg-teal-50/60 dark:bg-teal-950/40";
            }
          }

          if (mode === "reorder" && draggedPage === page.page_number) {
            borderStyle = "border-[#0F766E] dark:border-[#2DD4BF] opacity-60";
          }

          return (
            <div
              key={page.page_number}
              draggable={mode === "reorder"}
              onDragStart={(e) => handleDragStart(e, page.page_number)}
              onDragOver={(e) => handleDragOver(e, page.page_number)}
              onDragEnd={handleDragEnd}
              onClick={() => mode === "select" && onTogglePage && onTogglePage(page.page_number)}
              className={`group relative flex flex-col items-center p-3 rounded-xl border ${borderStyle} ${bgStyle} shadow-subtle transition-all duration-150 select-none ${
                mode === "select" ? "cursor-pointer hover:border-[#0F766E] dark:hover:border-[#2DD4BF]" : "cursor-grab active:cursor-grabbing"
              }`}
            >
              {/* Header Bar */}
              <div className="w-full flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {mode === "reorder" ? `#${index + 1} (Page ${page.page_number})` : `Page ${page.page_number}`}
                </span>

                {/* Selection indicator pill */}
                {mode === "select" && (
                  <div
                    className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors ${
                      isSelected
                        ? actionType === "delete"
                          ? "bg-red-600 text-white"
                          : "bg-[#0F766E] dark:bg-[#2DD4BF] text-white dark:text-[#0F172A]"
                        : "border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-transparent"
                    }`}
                  >
                    {actionType === "delete" ? <Trash2 className="w-3 h-3" /> : <Check className="w-3 h-3" />}
                  </div>
                )}

                {/* Reorder grip */}
                {mode === "reorder" && (
                  <GripVertical className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
                )}
              </div>

              {/* Thumbnail Image */}
              <div className="w-full aspect-[1/1.3] bg-white rounded-lg border border-slate-200/80 dark:border-slate-700 flex items-center justify-center overflow-hidden shadow-sm">
                <img
                  src={page.thumbnail}
                  alt={`Page ${page.page_number}`}
                  className="max-w-full max-h-full object-contain pointer-events-none"
                  loading="lazy"
                />
              </div>

              {/* Reorder Arrow Controls */}
              {mode === "reorder" && (
                <div className="flex items-center justify-between w-full mt-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      moveLeft(index);
                    }}
                    className="p-1 rounded text-slate-400 hover:text-[#0F766E] dark:hover:text-[#2DD4BF] disabled:opacity-20"
                    aria-label="Move left"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-[11px] font-mono text-slate-400">Position {index + 1}</span>
                  <button
                    type="button"
                    disabled={index === pageOrder.length - 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      moveRight(index);
                    }}
                    className="p-1 rounded text-slate-400 hover:text-[#0F766E] dark:hover:text-[#2DD4BF] disabled:opacity-20"
                    aria-label="Move right"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
