import React, { useState } from "react";
import { FileText, Image as ImageIcon, Trash2, GripVertical, ChevronUp, ChevronDown, CheckCircle } from "lucide-react";
import { formatBytes } from "../../utils/fileValidation";

function ImageThumbnail({ file }) {
  const [thumbnailUrl, setThumbnailUrl] = useState(null);

  React.useEffect(() => {
    if (file && (file.type?.startsWith("image/") || /\.(jpe?g|png)$/i.test(file.name))) {
      const url = URL.createObjectURL(file);
      setThumbnailUrl(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    }
  }, [file]);

  if (thumbnailUrl) {
    return (
      <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0 bg-slate-100 dark:bg-slate-800 shadow-sm flex items-center justify-center">
        <img
          src={thumbnailUrl}
          alt={file.name}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
      <ImageIcon className="w-5 h-5" />
    </div>
  );
}

export function FileList({
  files,
  onRemoveFile,
  onClearAll,
  onReorderFiles,
  allowReorder = false,
  className = "",
}) {
  const [draggedIdx, setDraggedIdx] = useState(null);

  if (!files || files.length === 0) return null;

  const handleDragStart = (e, index) => {
    setDraggedIdx(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (draggedIdx === null || draggedIdx === index) return;

    if (onReorderFiles) {
      const updated = [...files];
      const [draggedItem] = updated.splice(draggedIdx, 1);
      updated.splice(index, 0, draggedItem);
      setDraggedIdx(index);
      onReorderFiles(updated);
    }
  };

  const handleDragEnd = () => {
    setDraggedIdx(null);
  };

  const moveUp = (index) => {
    if (index <= 0 || !onReorderFiles) return;
    const updated = [...files];
    const temp = updated[index - 1];
    updated[index - 1] = updated[index];
    updated[index] = temp;
    onReorderFiles(updated);
  };

  const moveDown = (index) => {
    if (index >= files.length - 1 || !onReorderFiles) return;
    const updated = [...files];
    const temp = updated[index + 1];
    updated[index + 1] = updated[index];
    updated[index] = temp;
    onReorderFiles(updated);
  };

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Selected File{files.length > 1 ? `s (${files.length})` : ""}
          </h4>
          {allowReorder && files.length > 1 && (
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              Drag items or use arrows to reorder merge sequence.
            </p>
          )}
        </div>
        {files.length > 1 && onClearAll && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 font-medium transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
        {files.map((file, index) => {
          const isPdf = file.name.toLowerCase().endsWith(".pdf");
          return (
            <div
              key={`${file.name}-${index}`}
              draggable={allowReorder && files.length > 1}
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              className={`flex items-center justify-between p-3.5 bg-white dark:bg-slate-900 border rounded-xl shadow-sm transition-all ${
                draggedIdx === index
                  ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/40 opacity-75"
                  : "border-slate-200 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-900/50"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                {allowReorder && files.length > 1 && (
                  <div className="flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-grab active:cursor-grabbing">
                    <GripVertical className="w-4 h-4" />
                  </div>
                )}

                <div className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-500 dark:text-slate-400 shrink-0">
                  {index + 1}
                </div>

                {isPdf ? (
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400">
                    <FileText className="w-5 h-5" />
                  </div>
                ) : (
                  <ImageThumbnail file={file} />
                )}

                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    {formatBytes(file.size)} {file.pageCount ? `• ${file.pageCount} pages` : ""}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {allowReorder && files.length > 1 && (
                  <div className="flex items-center mr-1">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveUp(index)}
                      className="p-1 text-slate-400 hover:text-indigo-600 disabled:opacity-30 disabled:hover:text-slate-400 rounded transition-colors"
                      aria-label="Move file up"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={index === files.length - 1}
                      onClick={() => moveDown(index)}
                      className="p-1 text-slate-400 hover:text-indigo-600 disabled:opacity-30 disabled:hover:text-slate-400 rounded transition-colors"
                      aria-label="Move file down"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {onRemoveFile && (
                  <button
                    type="button"
                    onClick={() => onRemoveFile(index)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    aria-label={`Remove file ${file.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
