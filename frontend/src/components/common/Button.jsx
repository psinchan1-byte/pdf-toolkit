import React from "react";
import { Loader2 } from "lucide-react";

export function Button({
  children,
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled = false,
  className = "",
  type = "button",
  onClick,
  ...props
}) {
  const baseStyles =
    "inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]";

  const variantStyles = {
    primary:
      "bg-[#0F766E] hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] text-white dark:text-[#0F172A] shadow-sm shadow-[#0F766E]/20 dark:shadow-[#2DD4BF]/20 focus:ring-[#0F766E] dark:focus:ring-[#2DD4BF] border border-transparent font-semibold",
    secondary:
      "bg-[#D5E3E1]/40 hover:bg-[#D5E3E1]/80 text-[#0F172A] dark:bg-[#1F4A47]/40 dark:hover:bg-[#1F4A47]/80 dark:text-[#E6F4F2] focus:ring-[#0F766E] dark:focus:ring-[#2DD4BF] border border-[#D5E3E1] dark:border-[#1F4A47]",
    outline:
      "bg-transparent hover:bg-[#D5E3E1]/30 text-[#0F172A] dark:text-[#E6F4F2] dark:hover:bg-[#1F4A47]/30 border border-[#D5E3E1] dark:border-[#1F4A47] focus:ring-[#0F766E] dark:focus:ring-[#2DD4BF]",
    danger:
      "bg-[#DC2626] hover:bg-[#B91C1C] text-white shadow-sm shadow-red-500/20 focus:ring-red-500 border border-transparent",
    ghost:
      "bg-transparent hover:bg-[#D5E3E1]/30 dark:hover:bg-[#1F4A47]/30 text-[#0F172A] dark:text-[#E6F4F2] focus:ring-[#0F766E] dark:focus:ring-[#2DD4BF]",
  }[variant] || variantStyles.primary;

  const sizeStyles = {
    sm: "px-3 py-1.5 text-xs gap-1.5",
    md: "px-4 py-2.5 text-sm gap-2",
    lg: "px-6 py-3 text-base gap-2.5 font-semibold",
  }[size] || sizeStyles.md;

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      onClick={onClick}
      className={`${baseStyles} ${variantStyles} ${sizeStyles} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
}
