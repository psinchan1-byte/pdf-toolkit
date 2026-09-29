import React from "react";
import { Sparkles, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "../common/Button";

export function ProcessButton({
  label = "Process PDF",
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
      className={`w-full py-4 text-base font-semibold shadow-lg shadow-indigo-500/25 ${className}`}
    >
      {!isLoading && <Sparkles className="w-5 h-5 mr-2" />}
      <span>{isLoading ? "Processing Document..." : label}</span>
      {!isLoading && <ArrowRight className="w-5 h-5 ml-2" />}
    </Button>
  );
}
