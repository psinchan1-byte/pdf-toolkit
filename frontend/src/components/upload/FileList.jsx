import React, { useMemo } from "react";
import { FileText, Image as ImageIcon, Trash2, GripVertical, ChevronUp, ChevronDown } from "lucide-react";
import { formatBytes } from "../../utils/fileValidation";

function ImageThumbnail({ file }) {
  const isImage = file && (file.type?.startsWith("image/") || /\.(jpe?g|png)$/i.test(file.name));
  const thumbnailUrl = useMemo(() => {
    if (isImage) {
      return URL.createObjectURL(file);
    }
    return null;
  }, [file, isImage]);

  React.useEffect(() => {
    return () => {
      if (thumbnailUrl) {
        URL.revokeObjectURL(thumbnailUrl);
      }
    };
  }, [thumbnailUrl]);

  if (thumbnailUrl) {
    return (
      <div className="w-10 h-10 rounded-lg overflow-hidden border border-[#D5E3E1] dark:border-[#1F4A47] shrink-0 bg-[#F6FAF9] dark:bg-[#12302E] shadow-sm flex items-center justify-center">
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
  const [draggedIdx, setDraggedIdx] = React.useState(null);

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
          <h4 className="text-sm font-semibold text-[#0F172A] dark:text-[#E6F4F2]">
            Selected File{files.length > 1 ? `s (${files.length})` : ""}
          </h4>
          {allowReorder && files.length > 1 && (
            <p className="text-[11px] text-[#475569] dark:text-[#9CB8B4]">
              Drag items or use arrows to change ordering sequence.
            </p>
          )}
        </div>
        {files.length > 1 && onClearAll && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs text-[#DC2626] hover:text-red-700 dark:hover:text-red-400 font-semibold transition-colors"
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
              className={`flex items-center justify-between p-3.5 bg-white dark:bg-[#12302E] border rounded-xl shadow-subtle transition-all ${
                draggedIdx === index
                  ? "border-[#0F766E] dark:border-[#2DD4BF] bg-teal-50/60 dark:bg-teal-950/40 opacity-75"
                  : "border-[#D5E3E1] dark:border-[#1F4A47] hover:border-[#0F766E] dark:hover:border-[#2DD4BF]"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                {allowReorder && files.length > 1 && (
                  <div className="flex items-center text-slate-400 hover:text-[#0F766E] dark:hover:text-[#2DD4BF] cursor-grab active:cursor-grabbing">
                    <GripVertical className="w-4 h-4" />
                  </div>
                )}

                <div className="w-6 h-6 rounded-md bg-[#F6FAF9] dark:bg-[#0B1F1E] flex items-center justify-center text-xs font-bold text-[#475569] dark:text-[#9CB8B4] shrink-0">
                  {index + 1}
                </div>

                {isPdf ? (
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400">
                    <FileText className="w-5 h-5" />
                  </div>
                ) : (
                  <ImageThumbnail file={file} />
                )}

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0F172A] dark:text-[#E6F4F2] truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-[#475569] dark:text-[#9CB8B4]">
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
                      className="p-1 text-slate-400 hover:text-[#0F766E] dark:hover:text-[#2DD4BF] disabled:opacity-30 disabled:hover:text-slate-400 rounded transition-colors"
                      aria-label="Move file up"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={index === files.length - 1}
                      onClick={() => moveDown(index)}
                      className="p-1 text-slate-400 hover:text-[#0F766E] dark:hover:text-[#2DD4BF] disabled:opacity-30 disabled:hover:text-slate-400 rounded transition-colors"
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
                    className="p-1.5 text-slate-400 hover:text-[#DC2626] rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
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
