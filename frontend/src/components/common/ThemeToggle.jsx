import React from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export function ThemeToggle({ className = "" }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`p-2 rounded-xl text-[#475569] hover:text-[#0F172A] dark:text-[#9CB8B4] dark:hover:text-[#E6F4F2] bg-[#F6FAF9] hover:bg-[#D5E3E1] dark:bg-[#12302E] dark:hover:bg-[#1F4A47] border border-[#D5E3E1] dark:border-[#1F4A47] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#0F766E] dark:focus:ring-[#2DD4BF] ${className}`}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
    >
      {isDark ? (
        <Sun className="w-5 h-5 text-[#FBBF24] transition-transform duration-300 hover:rotate-45" />
      ) : (
        <Moon className="w-5 h-5 text-[#0F172A] transition-transform duration-300 hover:-rotate-12" />
      )}
    </button>
  );
}
