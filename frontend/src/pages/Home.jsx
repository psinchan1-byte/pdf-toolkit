import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  Lock,
  Layers,
  FileCheck2,
  CheckCircle2,
} from "lucide-react";
import { FileDropzone } from "../components/upload/FileDropzone";
import { FileList } from "../components/upload/FileList";
import { ToolCard } from "../components/tools/ToolCard";
import { TOOLS } from "../utils/constants";
import { useToast } from "../context/ToastContext";

export function Home() {
  const { info, error: toastError } = useToast();
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const dropzoneRef = useRef(null);

  // Popular tools filtered from centralized catalog
  const popularTools = TOOLS.filter((t) => t.isPopular);

  const handleFilesSelected = (files) => {
    setUploadedFiles((prev) => [...prev, ...files]);
    info(
      `Validated ${files.length} file(s) successfully! File security validation (50 MB limit, MIME inspection) passed.`,
      "Client Validation Verified"
    );
  };

  const handleScrollToDropzone = () => {
    dropzoneRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="space-y-20 pb-20 animate-fade-in">
      {/* ----------------- Hero Section ----------------- */}
      <section className="relative pt-12 sm:pt-20 pb-8 sm:pb-12 overflow-hidden text-center">
        {/* Subtle background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-indigo-500/10 dark:bg-indigo-500/5 blur-3xl pointer-events-none rounded-full" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10 space-y-6">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Next-Generation PDF Platform</span>
          </div>

          {/* Hero Heading */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.15]">
            All Your PDF Tools in{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              One Place
            </span>
          </h1>

          {/* Supporting Text */}
          <p className="text-base sm:text-lg lg:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Manage, convert, optimize, edit, and secure your PDF documents seamlessly from a unified, modern application. Fast, private, and zero compromises.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
            <Link
              to="/tools"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-500/25 transition-all duration-200 active:scale-95"
            >
              <span>Explore All Tools</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={handleScrollToDropzone}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 shadow-sm transition-all duration-200 active:scale-95"
            >
              <span>Upload PDF</span>
            </button>
          </div>
        </div>
      </section>

      {/* ----------------- Interactive Dropzone Section ----------------- */}
      <section ref={dropzoneRef} className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800/80 shadow-sm space-y-6">
          <div className="text-center space-y-1">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              Instant File Validation Dropzone
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Test real client-side validation, file size limits (50 MB), and MIME security checking.
            </p>
          </div>

          <FileDropzone
            onFilesSelected={handleFilesSelected}
            onError={(err) => toastError(err, "Upload Error")}
            acceptedTypes={["application/pdf", "image/jpeg", "image/png"]}
            maxFiles={10}
            existingCount={uploadedFiles.length}
          />

          {uploadedFiles.length > 0 && (
            <div className="pt-2">
              <FileList
                files={uploadedFiles}
                onRemoveFile={(idx) =>
                  setUploadedFiles((prev) => prev.filter((_, i) => i !== idx))
                }
                onClearAll={() => setUploadedFiles([])}
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-6 pt-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              Zero-Trust Sanitization
            </span>
            <span className="flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-indigo-500" />
              Isolated Temp Directory
            </span>
            <span className="flex items-center gap-1.5">
              <FileCheck2 className="w-4 h-4 text-blue-500" />
              Strict 50 MB Boundary
            </span>
          </div>
        </div>
      </section>

      {/* ----------------- Popular Tools Section ----------------- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Popular Tools
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              The most frequently used document tools, engineered for high efficiency.
            </p>
          </div>

          <Link
            to="/tools"
            className="inline-flex items-center text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline gap-1"
          >
            <span>View all 20+ tools</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {popularTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </section>

      {/* ----------------- Value Proposition / Feature Grid ----------------- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-3xl bg-slate-900 dark:bg-slate-900/40 text-white border border-slate-800">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Built with Real Engineering Principles
            </h3>
            <p className="text-sm text-slate-300">
              A robust architectural separation between Python backend services and a reactive frontend.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-3 p-5 rounded-2xl bg-white/5 border border-white/10">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold">Never Trust Original Input</h4>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Cryptographic temp filenames, strict path traversal blocking, and MIME magic-byte verification protect the file system.
              </p>
            </div>

            <div className="space-y-3 p-5 rounded-2xl bg-white/5 border border-white/10">
              <div className="w-10 h-10 rounded-xl bg-violet-500/20 text-violet-400 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold">Modular Service Layer</h4>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                FastAPI routes stay thin, business logic resides in dedicated services, and file utilities provide isolated sandboxes.
              </p>
            </div>

            <div className="space-y-3 p-5 rounded-2xl bg-white/5 border border-white/10">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Zap className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold">Standardized Tool Architecture</h4>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                All 20+ PDF tools share a unified component lifecycle, eliminating code duplication and ensuring visual consistency.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
