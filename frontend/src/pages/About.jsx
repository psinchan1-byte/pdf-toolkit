import React from "react";
import { Link } from "react-router-dom";
import {
  Shield,
  Server,
  Layers,
  CheckCircle2,
  Lock,
  Zap,
  ArrowRight,
  Code2,
} from "lucide-react";

export function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 sm:space-y-10 animate-fade-in">
      {/* Title */}
      <div className="space-y-2 sm:space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF]">
          Architecture & Privacy
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-[#E6F4F2] tracking-tight">
          About PDF Toolkit
        </h1>
        <p className="text-base sm:text-lg text-[#475569] dark:text-[#9CB8B4] leading-relaxed">
          PDF Toolkit is a modern, modular, production-ready web application designed for high-security, high-performance document manipulation directly from your browser.
        </p>
      </div>

      {/* Architecture Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        <div className="p-5 sm:p-6 bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] rounded-2xl shadow-subtle space-y-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center">
            <Server className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-[#0F172A] dark:text-[#E6F4F2]">
            High-Performance Backend Engine
          </h3>
          <p className="text-xs sm:text-sm text-[#475569] dark:text-[#9CB8B4] leading-relaxed">
            Engineered with FastAPI, Pydantic, and PyMuPDF/pypdf/ReportLab integration. Built with thin routes, dedicated service layers, and automated health checks.
          </p>
        </div>

        <div className="p-5 sm:p-6 bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] rounded-2xl shadow-subtle space-y-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center">
            <Code2 className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-[#0F172A] dark:text-[#E6F4F2]">
            Reactive SaaS Frontend
          </h3>
          <p className="text-xs sm:text-sm text-[#475569] dark:text-[#9CB8B4] leading-relaxed">
            Fast, responsive desktop, tablet, and mobile interface with a unified reusable workspace, drag-and-drop uploads, instant previews, and seamless dark/light modes.
          </p>
        </div>
      </div>

      {/* Security Principles */}
      <div className="p-6 sm:p-8 bg-[#0B1F1E] border border-[#1F4A47] text-[#E6F4F2] rounded-3xl space-y-4 sm:space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#E6F4F2]">Zero-Trust File Security</h2>
            <p className="text-xs text-[#9CB8B4]">Strict sandboxing & file confidentiality by design</p>
          </div>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm text-[#9CB8B4]">
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-emerald-400 shrink-0 mt-0.5" />
            <span className="text-[#E6F4F2]">Cryptographically randomized temp names prevent path traversal attacks.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-emerald-400 shrink-0 mt-0.5" />
            <span className="text-[#E6F4F2]">MIME magic byte inspection verifies authentic binary signatures (%PDF-, PNG, JPEG).</span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-emerald-400 shrink-0 mt-0.5" />
            <span className="text-[#E6F4F2]">Chunked streaming upload strictly enforces the 50 MB boundary without memory spikes.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-emerald-400 shrink-0 mt-0.5" />
            <span className="text-[#E6F4F2]">Isolated temporary sandboxes: files are purged automatically after execution.</span>
          </li>
        </ul>
      </div>

      {/* Document Capabilities */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#E6F4F2]">
          Comprehensive Tool Categories
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] space-y-2">
            <h4 className="text-sm font-bold text-[#0F172A] dark:text-[#E6F4F2] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#0F766E] dark:bg-[#2DD4BF]" />
              Document Organization
            </h4>
            <p className="text-xs text-[#475569] dark:text-[#9CB8B4] leading-relaxed">
              Merge multiple PDFs, split documents by custom ranges, extract specific pages, delete unwanted pages, rotate pages, and reorder sequence.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] space-y-2">
            <h4 className="text-sm font-bold text-[#0F172A] dark:text-[#E6F4F2] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#0F766E] dark:bg-[#2DD4BF]" />
              Format Conversion
            </h4>
            <p className="text-xs text-[#475569] dark:text-[#9CB8B4] leading-relaxed">
              Convert JPG/PNG to PDF, export PDF pages to high-res JPG/PNG, extract text content to TXT, and convert documents to clean HTML or Markdown.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] space-y-2">
            <h4 className="text-sm font-bold text-[#0F172A] dark:text-[#E6F4F2] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#0F766E] dark:bg-[#2DD4BF]" />
              Optimization & Quality
            </h4>
            <p className="text-xs text-[#475569] dark:text-[#9CB8B4] leading-relaxed">
              Intelligent stream and image compression reducing document size by up to 80% while retaining crisp visual resolution.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] space-y-2">
            <h4 className="text-sm font-bold text-[#0F172A] dark:text-[#E6F4F2] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#0F766E] dark:bg-[#2DD4BF]" />
              Security & Document Editing
            </h4>
            <p className="text-xs text-[#475569] dark:text-[#9CB8B4] leading-relaxed">
              AES-256 password encryption, authorized password removal, custom diagonal watermarks, sequential page numbers, and stamp image embeddings.
            </p>
          </div>
        </div>
      </div>

      <div className="pt-4 flex justify-center">
        <Link
          to="/tools"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-white dark:text-[#0F172A] bg-[#0F766E] hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] shadow-md shadow-[#0F766E]/20 dark:shadow-[#2DD4BF]/20 transition-all"
        >
          <span>Explore All 20+ PDF Tools</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
