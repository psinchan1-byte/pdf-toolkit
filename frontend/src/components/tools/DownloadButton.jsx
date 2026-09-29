import React from "react";
import { Download } from "lucide-react";
import { Button } from "../common/Button";

export function DownloadButton({
  downloadUrl,
  fileName = "document.pdf",
  className = "",
  onClick,
}) {
  const handleClick = (e) => {
    if (onClick) {
      onClick(e);
      return;
    }

    if (downloadUrl) {
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  return (
    <Button
      variant="primary"
      size="md"
      onClick={handleClick}
      className={`bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500 shadow-emerald-500/20 ${className}`}
    >
      <Download className="w-4 h-4 mr-2" />
      <span>Download File</span>
    </Button>
  );
}
