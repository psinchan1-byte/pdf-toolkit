import React from "react";
import { Sparkles, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "../common/Button";

export function ProcessButton({
  label = "Process PDF",
  loadingLabel,
  onClick,
  disabled = false,
  isLoading = false,
  className = "",
}) {
  return (
    <Button
      variant="primary"
      size="lg"
      onClick={onClick}
      disabled={disabled || isLoading}
      isLoading={isLoading}
      className={`w-full py-3.5 text-base font-semibold shadow-md shadow-[#0F766E]/20 dark:shadow-[#2DD4BF]/20 ${className}`}
    >
      {!isLoading && <Sparkles className="w-4 h-4 mr-2" />}
      <span>{isLoading ? (loadingLabel || "Processing PDF...") : label}</span>
      {!isLoading && <ArrowRight className="w-4 h-4 ml-2" />}
    </Button>
  );
}
