import React from "react";
import { Link } from "react-router-dom";
import {
  Shield,
  Server,
  Layers,
  CheckCircle2,
  Terminal,
  ArrowRight,
  Code2,
} from "lucide-react";

export function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12 animate-fade-in">
      {/* Title */}
      <div className="space-y-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          Architecture & System Design
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          About PDF Toolkit
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
          PDF Toolkit is a modern, modular, production-ready web application designed for high-security, high-performance document manipulation.
        </p>
      </div>

      {/* Architecture Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Server className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            FastAPI Backend Engine
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Engineered with Python 3.11+, Pydantic v2 settings, and PyMuPDF/pypdf/ReportLab integration. Built with thin routes, dedicated service layers, and automated pytest test suites.
          </p>
        </div>

        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 flex items-center justify-center">
            <Code2 className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            React + Vite Frontend
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Reactive desktop, tablet, and mobile interface with a unified reusable tool page system (`ToolPageLayout`, `FileDropzone`, `OptionsPanel`, `ProcessingState`), light/dark theming, and toast notifications.
          </p>
        </div>
      </div>

      {/* Security Principles */}
      <div className="p-6 sm:p-8 bg-slate-900 text-white rounded-3xl space-y-6">
        <div className="flex items-center gap-3">
          <Shield className="w-6 h-6 text-emerald-400" />
          <h2 className="text-xl font-bold tracking-tight">Zero-Trust File Security</h2>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm text-slate-300">
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>Never trust user filenames: cryptographically randomized temp names.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>Magic byte inspection: verifies actual binary signatures (%PDF-, PNG, JPEG).</span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>Chunked streaming upload: strictly enforces the 50 MB boundary without memory spikes.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>Isolated temporary sandboxes: cleaned up safely via Python context managers.</span>
          </li>
        </ul>
      </div>

      {/* Roadmap & Phases */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Implementation Roadmap
        </h2>
        <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
          <div className="p-5 flex items-start gap-4">
            <span className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 font-bold text-xs flex items-center justify-center shrink-0">
              ✓
            </span>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Phase 1: Project Architecture & UI Framework
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                FastAPI backend scaffold, security utilities, pytest health verification, React 19 + Tailwind UI design system, reusable tool layout engine, and client-side validation.
              </p>
            </div>
          </div>

          <div className="p-5 flex items-start gap-4">
            <span className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 font-bold text-xs flex items-center justify-center shrink-0">
              ✓
            </span>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Phase 2: PDF Organization Tools (Complete)
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Real PyMuPDF server-side processing for Merge PDF, Split PDF (ZIP export), Extract Pages, Delete Pages, Rotate PDF, Reorder Pages, and interactive page previews.
              </p>
            </div>
          </div>

          <div className="p-5 flex items-start gap-4">
            <span className="w-7 h-7 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold text-xs flex items-center justify-center shrink-0">
              3
            </span>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Phase 3: Conversion, Security & Editing Engines (Upcoming)
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Image-to-PDF / PDF-to-Image conversions, document password protection, compression, and watermarking.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
