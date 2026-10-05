import React, { useRef, useState, useMemo, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  Lock,
  Layers,
  Scissors,
  Combine,
  Minimize2,
  FileImage,
  UploadCloud,
  FileText,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Search,
  X,
} from "lucide-react";
import { FileDropzone } from "../components/upload/FileDropzone";
import { ToolCard } from "../components/tools/ToolCard";
import { ProcessingState } from "../components/tools/ProcessingState";
import { SuccessState } from "../components/tools/SuccessState";
import { ErrorState } from "../components/tools/ErrorState";
import { TOOLS, CATEGORIES, MAX_FILE_SIZE_MB } from "../utils/constants";
import { compressPDF, downloadBlob } from "../services/api";
import { formatBytes } from "../utils/fileValidation";
import { useToast } from "../context/ToastContext";

export function Home() {
  const { error: toastError, success: toastSuccess } = useToast();
  const location = useLocation();

  // Hero Upload & Processing State
  const [heroFiles, setHeroFiles] = useState([]);
  const [heroStage, setHeroStage] = useState("idle"); // "idle" | "uploaded" | "processing" | "completed" | "error"
  const [heroDownloadInfo, setHeroDownloadInfo] = useState(null);
  const [heroErrorMessage, setHeroErrorMessage] = useState("");

  // Canonical Tool Discovery State
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);

  const heroDropzoneRef = useRef(null);

  // Filtered tools
  const filteredTools = useMemo(() => {
    return TOOLS.filter((tool) => {
      const matchesCategory =
        activeCategory === "all" || tool.category === activeCategory;
      const matchesSearch =
        tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  // Displayed tools: 8 if collapsed on 'all', or all when expanded/searched/filtered
  const displayedTools = useMemo(() => {
    if (searchQuery || activeCategory !== "all" || isExpanded) {
      return filteredTools;
    }
    return filteredTools.slice(0, 8);
  }, [filteredTools, searchQuery, activeCategory, isExpanded]);

  // Handle hero file upload
  const handleHeroFilesSelected = (files) => {
    if (!files || files.length === 0) return;
    setHeroFiles(files);
    setHeroStage("uploaded");
    setHeroErrorMessage("");
    setHeroDownloadInfo(null);
  };

  // Immediate 1-click compress in hero
  const handleHeroCompress = async () => {
    if (!heroFiles || heroFiles.length === 0) return;
    const file = heroFiles[0];
    try {
      setHeroStage("processing");
      const resultBlob = await compressPDF(file, { compressionLevel: "medium" });
      const filename = file.name.replace(/\.pdf$/i, "-compressed.pdf");
      setHeroDownloadInfo({ blob: resultBlob, filename });
      setHeroStage("completed");
      toastSuccess("PDF compressed successfully!", "Done");
    } catch (err) {
      setHeroStage("error");
      setHeroErrorMessage(
        err?.message || "Unable to compress this PDF. Please verify the document is not corrupted."
      );
    }
  };

  const handleHeroDownload = () => {
    if (heroDownloadInfo?.blob) {
      downloadBlob(heroDownloadInfo.blob, heroDownloadInfo.filename);
    }
  };

  const handleHeroReset = () => {
    setHeroFiles([]);
    setHeroStage("idle");
    setHeroDownloadInfo(null);
    setHeroErrorMessage("");
  };

  // Handle smooth scroll when navigating to hash anchors
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace("#", "");
      const el = document.getElementById(id);
      if (el) {
        const timer = setTimeout(() => {
          el.scrollIntoView({ behavior: "smooth" });
        }, 80);
        return () => clearTimeout(timer);
      }
    }
  }, [location.hash]);

  // Scroll spy observer for home sections
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset;

      // 1. Top of page (Hero): No section active
      if (scrollY < 180) {
        window.dispatchEvent(
          new CustomEvent("app-section-change", { detail: "" })
        );
        return;
      }

      // 2. Near bottom of page: Contact section is active
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      if (windowHeight + scrollY >= documentHeight - 70) {
        window.dispatchEvent(
          new CustomEvent("app-section-change", { detail: "contact" })
        );
        return;
      }

      // 3. Prominent lower view check for contact section
      const contactEl = document.getElementById("contact");
      if (contactEl) {
        const rect = contactEl.getBoundingClientRect();
        if (rect.top <= windowHeight * 0.65 && rect.bottom > 140) {
          window.dispatchEvent(
            new CustomEvent("app-section-change", { detail: "contact" })
          );
          return;
        }
      }

      // 4. Focal line check (just below sticky navbar, 160px)
      // Check sections in reverse order: security, how-it-works, features, tools
      const sectionIds = ["security", "how-it-works", "features", "tools"];
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 160 && rect.bottom > 140) {
            window.dispatchEvent(
              new CustomEvent("app-section-change", { detail: id })
            );
            return;
          }
        }
      }

      // 5. Fallback viewport center check
      const allSections = ["tools", "features", "how-it-works", "security", "contact"];
      const viewportCenter = windowHeight / 2;
      for (const id of allSections) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= viewportCenter && rect.bottom >= viewportCenter) {
            window.dispatchEvent(
              new CustomEvent("app-section-change", { detail: id })
            );
            return;
          }
        }
      }
    };

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // FAQs written in clear user language
  const faqs = [
    {
      q: "Is my file safe?",
      a: "Yes, completely. All PDF operations run in isolated temporary server sandboxes. Your documents are never stored permanently, never shared, and never used for machine learning. Files are deleted immediately upon completion.",
    },
    {
      q: "What's the max file size?",
      a: "You can process files up to 50 MB each. This accommodates large multipage reports, high-resolution scans, presentations, and ebooks.",
    },
    {
      q: "Are files deleted?",
      a: "Yes. All uploaded files and generated outputs are permanently purged from the system after processing or when your download finishes. We maintain zero data retention.",
    },
    {
      q: "Is PDF Toolkit really free?",
      a: "Yes. All 21 PDF tools are 100% free with no account registration, credit cards, or hidden limits.",
    },
  ];

  return (
    <div className="space-y-16 sm:space-y-20 lg:space-y-24 pb-16 sm:pb-20 animate-fade-in">
      {/* ----------------- Hero Section ----------------- */}
      <section id="hero" className="relative pt-8 sm:pt-14 pb-2 sm:pb-4 overflow-hidden text-center">
        {/* Subtle primary background ambient glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-[650px] h-[340px] bg-[#0F766E]/10 dark:bg-[#2DD4BF]/5 blur-[120px] pointer-events-none rounded-full" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10 space-y-4 sm:space-y-5">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] border border-[#0F766E]/20 dark:border-[#2DD4BF]/30 shadow-subtle">
            <Sparkles className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
            <span>100% Free • No Account Required</span>
          </div>

          {/* Hero Heading */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-[#0F172A] dark:text-[#E6F4F2] tracking-tight leading-[1.12]">
            All Your PDF Tools.{" "}
            <span className="text-[#0F766E] dark:text-[#2DD4BF]">
              In One Place.
            </span>
          </h1>

          {/* Supporting Text */}
          <p className="text-base sm:text-lg lg:text-xl text-[#475569] dark:text-[#9CB8B4] max-w-2xl mx-auto leading-relaxed">
            Merge, split, compress, convert, edit and secure your PDFs — quickly and securely directly from your browser.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1 sm:pt-2">
            <Link
              to="/tools"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl font-semibold text-white dark:text-[#0F172A] bg-[#0F766E] hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] shadow-md shadow-[#0F766E]/20 dark:shadow-[#2DD4BF]/20 transition-all duration-200 active:scale-95"
            >
              <span>Explore All 21 Tools</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={() => {
                const el = document.getElementById("how-it-works");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-[#0F172A] dark:text-[#E6F4F2] bg-white dark:bg-[#12302E] hover:bg-[#F6FAF9] dark:hover:bg-[#1F4A47]/40 border border-[#D5E3E1] dark:border-[#1F4A47] shadow-subtle transition-all duration-200 active:scale-95"
            >
              <span>How It Works</span>
            </button>
          </div>
        </div>

        {/* ----------------- PHASE 1: Prominent Hero Upload Experience ----------------- */}
        <div ref={heroDropzoneRef} className="max-w-3xl mx-auto px-4 sm:px-6 mt-8 sm:mt-10">
          <div className="rounded-3xl bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] shadow-card hover:shadow-card-hover transition-all duration-300 p-5 sm:p-7 text-left">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-[#D5E3E1] dark:border-[#1F4A47]">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A] dark:text-[#E6F4F2] flex items-center gap-2">
                  <UploadCloud className="w-5 h-5 text-[#0F766E] dark:text-[#2DD4BF]" />
                  <span>Immediate PDF Upload & Quick Tasks</span>
                </h2>
                <p className="text-xs sm:text-sm text-[#475569] dark:text-[#9CB8B4]">
                  Drop a PDF to compress in 1-click or choose a tool below.
                </p>
              </div>
              <span className="self-start sm:self-auto text-xs px-2.5 py-1 rounded-full font-semibold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/60">
                Up to {MAX_FILE_SIZE_MB} MB
              </span>
            </div>

            {/* Stage: Idle / Empty Upload Zone */}
            {heroStage === "idle" && (
              <FileDropzone
                onFilesSelected={handleHeroFilesSelected}
                onError={(err) => toastError(err, "Upload Error")}
                acceptedTypes={["application/pdf"]}
                maxFiles={1}
              />
            )}

            {/* Stage: File Uploaded & Action Selection */}
            {heroStage === "uploaded" && heroFiles.length > 0 && (
              <div className="space-y-5 animate-fade-in">
                {/* File summary pill */}
                <div className="flex items-center justify-between p-4 bg-[#F6FAF9] dark:bg-[#0B1F1E] rounded-xl border border-[#D5E3E1] dark:border-[#1F4A47]">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0F172A] dark:text-[#E6F4F2] truncate">
                        {heroFiles[0].name}
                      </p>
                      <p className="text-xs text-[#475569] dark:text-[#9CB8B4]">
                        {formatBytes(heroFiles[0].size)} • PDF Ready
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleHeroReset}
                    className="text-xs font-semibold text-red-600 hover:text-red-700 dark:hover:text-red-400 px-3 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                  >
                    Change File
                  </button>
                </div>

                {/* Quick actions for the uploaded file */}
                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#9CB8B4]">
                    Choose what to do with this document:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={handleHeroCompress}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white dark:text-[#0F172A] bg-[#0F766E] hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] shadow-sm shadow-[#0F766E]/20 dark:shadow-[#2DD4BF]/20 transition-all active:scale-95"
                    >
                      <Minimize2 className="w-4 h-4" />
                      <span>Compress PDF (Instant)</span>
                    </button>

                    <Link
                      to="/tools/split-pdf"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#0F172A] dark:text-[#E6F4F2] bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors shadow-subtle"
                    >
                      <Scissors className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                      <span>Split into Pages</span>
                    </Link>

                    <Link
                      to="/tools/pdf-to-image"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#0F172A] dark:text-[#E6F4F2] bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors shadow-subtle"
                    >
                      <FileImage className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                      <span>Convert to JPG Images</span>
                    </Link>

                    <Link
                      to="/tools/merge-pdf"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#0F172A] dark:text-[#E6F4F2] bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors shadow-subtle"
                    >
                      <Combine className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                      <span>Merge with other PDFs</span>
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* Stage: Processing */}
            {heroStage === "processing" && (
              <ProcessingState
                status="processing"
                message="Optimizing PDF streams and compressing images..."
              />
            )}

            {/* Stage: Completed Success */}
            {heroStage === "completed" && heroDownloadInfo && (
              <SuccessState
                title="Done! Your PDF is ready."
                message={`Successfully processed "${heroDownloadInfo.filename}".`}
                onDownload={handleHeroDownload}
                onReset={handleHeroReset}
              />
            )}

            {/* Stage: Error */}
            {heroStage === "error" && (
              <ErrorState
                title="Unable to process this PDF."
                message={heroErrorMessage}
                onRetry={handleHeroReset}
              />
            )}
          </div>

          {/* ----------------- Task 1.2: Compact Quick-Action Chips ----------------- */}
          <div className="mt-4 sm:mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#9CB8B4] mr-1">
              Quick Tools:
            </span>

            <Link
              to="/tools/merge-pdf"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-[#12302E] text-[#0F172A] dark:text-[#E6F4F2] border border-[#D5E3E1] dark:border-[#1F4A47] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] shadow-subtle transition-all active:scale-95"
            >
              <Combine className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
              <span>Merge</span>
            </Link>

            <Link
              to="/tools/split-pdf"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-[#12302E] text-[#0F172A] dark:text-[#E6F4F2] border border-[#D5E3E1] dark:border-[#1F4A47] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] shadow-subtle transition-all active:scale-95"
            >
              <Scissors className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
              <span>Split</span>
            </Link>

            <Link
              to="/tools/compress-pdf"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-[#12302E] text-[#0F172A] dark:text-[#E6F4F2] border border-[#D5E3E1] dark:border-[#1F4A47] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] shadow-subtle transition-all active:scale-95"
            >
              <Minimize2 className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
              <span>Compress</span>
            </Link>

            <Link
              to="/tools/pdf-to-image"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-[#12302E] text-[#0F172A] dark:text-[#E6F4F2] border border-[#D5E3E1] dark:border-[#1F4A47] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] hover:text-[#0F766E] dark:hover:text-[#2DD4BF] shadow-subtle transition-all active:scale-95"
            >
              <FileImage className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
              <span>Convert</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ----------------- PHASE 7: One Canonical Tool Discovery Experience ----------------- */}
      <section id="tools" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF] bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 border border-[#0F766E]/20 dark:border-[#2DD4BF]/30 mb-2">
              <span>All-In-One Toolkit</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-[#E6F4F2] tracking-tight">
              Explore All PDF Tools
            </h2>
            <p className="mt-1 text-sm sm:text-base text-[#475569] dark:text-[#9CB8B4]">
              Select an operation or search by name. Zero registration required.
            </p>
          </div>

          <Link
            to="/tools"
            className="inline-flex items-center text-sm font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:underline gap-1 self-start sm:self-auto"
          >
            <span>Dedicated Tools Page</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Search & Categories Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pt-1">
          {/* Search Input with Clear Button */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-[#475569] dark:text-[#9CB8B4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search tools by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-9 py-2.5 bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] rounded-xl text-sm text-[#0F172A] dark:text-[#E6F4F2] placeholder:text-[#475569] dark:placeholder:text-[#9CB8B4] focus:outline-none focus:ring-2 focus:ring-[#0F766E] dark:focus:ring-[#2DD4BF] shadow-subtle"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#475569] hover:text-[#0F172A] dark:text-[#9CB8B4] dark:hover:text-[#E6F4F2] rounded-md"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Chips with intentional wrapping on mobile (Task 5.4) */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-150 ${
                    isActive
                      ? "bg-[#0F766E] dark:bg-[#2DD4BF] text-white dark:text-[#0F172A] shadow-sm shadow-[#0F766E]/20"
                      : "bg-white dark:bg-[#12302E] text-[#475569] dark:text-[#9CB8B4] border border-[#D5E3E1] dark:border-[#1F4A47] hover:border-[#0F766E]/40 dark:hover:border-[#2DD4BF]/40"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Filter / Search summary */}
        {(searchQuery || activeCategory !== "all") && (
          <div className="flex items-center justify-between text-xs text-[#475569] dark:text-[#9CB8B4] px-1">
            <span>
              Showing {filteredTools.length} {filteredTools.length === 1 ? "tool" : "tools"} for {activeCategory !== "all" ? `category "${CATEGORIES.find(c => c.id === activeCategory)?.name}"` : ""}{searchQuery ? ` matching "${searchQuery}"` : ""}
            </span>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveCategory("all");
              }}
              className="text-[#0F766E] dark:text-[#2DD4BF] font-semibold hover:underline"
            >
              Clear filters
            </button>
          </div>
        )}

        {/* Canonical Tool Grid (Phase 7: No duplicate sections) */}
        {displayedTools.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 items-stretch">
            {displayedTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        ) : (
          /* Empty search state (Task 8.1) */
          <div className="text-center py-16 p-8 bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] rounded-3xl space-y-3 shadow-subtle">
            <Search className="w-8 h-8 text-[#475569] dark:text-[#9CB8B4] mx-auto" />
            <p className="text-base font-semibold text-[#0F172A] dark:text-[#E6F4F2]">
              No tools found matching "{searchQuery}"
            </p>
            <p className="text-xs sm:text-sm text-[#475569] dark:text-[#9CB8B4]">
              Try searching for 'merge', 'split', or 'compress'.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveCategory("all");
              }}
              className="mt-2 inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs font-semibold text-[#0F172A] dark:text-[#E6F4F2] bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] hover:border-[#0F766E] dark:hover:border-[#2DD4BF]"
            >
              Reset Search & Filters
            </button>
          </div>
        )}

        {/* Task 7.2: Progressive Disclosure Expand/Collapse Button */}
        {!searchQuery && activeCategory === "all" && filteredTools.length > 8 && (
          <div className="pt-4 text-center">
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl font-semibold text-sm text-[#0F172A] dark:text-[#E6F4F2] bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] shadow-subtle transition-all"
            >
              <span>{isExpanded ? "Show fewer tools" : `Show all ${filteredTools.length} tools`}</span>
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        )}
      </section>

      {/* ----------------- 3. Why PDF Toolkit Section ----------------- */}
      <section id="features" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2 sm:space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF] bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 border border-[#0F766E]/20 dark:border-[#2DD4BF]/30 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
            <span>Key Features & Capabilities</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-[#E6F4F2] tracking-tight">
            Why Choose PDF Toolkit?
          </h2>
          <p className="text-sm sm:text-base text-[#475569] dark:text-[#9CB8B4] leading-relaxed">
            Built from the ground up for privacy, speed, and real document manipulation without bloated software.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 items-stretch">
          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] shadow-subtle space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="text-base font-bold text-[#0F172A] dark:text-[#E6F4F2]">
                Privacy-First Processing
              </h3>
              <p className="text-xs sm:text-sm text-[#475569] dark:text-[#9CB8B4] leading-relaxed">
                Files are processed in isolated memory sandboxes and deleted immediately upon completion.
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] shadow-subtle space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center">
                <Zap className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="text-base font-bold text-[#0F172A] dark:text-[#E6F4F2]">
                Sub-Second Speed
              </h3>
              <p className="text-xs sm:text-sm text-[#475569] dark:text-[#9CB8B4] leading-relaxed">
                PyMuPDF server processing performs merges, splits, and compressions in fractions of a second.
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] shadow-subtle space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center">
                <Lock className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="text-base font-bold text-[#0F172A] dark:text-[#E6F4F2]">
                AES-256 Encryption
              </h3>
              <p className="text-xs sm:text-sm text-[#475569] dark:text-[#9CB8B4] leading-relaxed">
                Protect sensitive PDFs with industry-standard encryption, permission flags, and password security.
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] shadow-subtle space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center">
                <Layers className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="text-base font-bold text-[#0F172A] dark:text-[#E6F4F2]">
                100% Free Always
              </h3>
              <p className="text-xs sm:text-sm text-[#475569] dark:text-[#9CB8B4] leading-relaxed">
                No daily quotas, no forced sign-ups, and no watermarks stamped onto your documents.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ----------------- 4. How It Works Section ----------------- */}
      <section id="how-it-works" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2 sm:space-y-3">
          <div className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF]">
            <span>Simple Workflow</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-[#E6F4F2] tracking-tight">
            How It Works
          </h2>
          <p className="text-sm sm:text-base text-[#475569] dark:text-[#9CB8B4] leading-relaxed">
            Three simple steps to transform, organize, or protect any PDF document.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] shadow-subtle space-y-3">
            <div className="w-10 h-10 rounded-full bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] font-extrabold flex items-center justify-center text-sm">
              01
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-[#E6F4F2]">
              Choose or Drop PDF
            </h3>
            <p className="text-xs sm:text-sm text-[#475569] dark:text-[#9CB8B4] leading-relaxed">
              Upload any PDF or image up to 50 MB. Instant client-side validation inspects MIME types before upload.
            </p>
          </div>

          <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] shadow-subtle space-y-3">
            <div className="w-10 h-10 rounded-full bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] font-extrabold flex items-center justify-center text-sm">
              02
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-[#E6F4F2]">
              Configure & Process
            </h3>
            <p className="text-xs sm:text-sm text-[#475569] dark:text-[#9CB8B4] leading-relaxed">
              Fine-tune page ranges, rotation angles, password protection, or compression quality, then click Process.
            </p>
          </div>

          <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] shadow-subtle space-y-3">
            <div className="w-10 h-10 rounded-full bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] font-extrabold flex items-center justify-center text-sm">
              03
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-[#E6F4F2]">
              Download Your File
            </h3>
            <p className="text-xs sm:text-sm text-[#475569] dark:text-[#9CB8B4] leading-relaxed">
              Your processed file is ready immediately. Download your document with one click and get back to work.
            </p>
          </div>
        </div>
      </section>

      {/* ----------------- 5. Security / Privacy Section ----------------- */}
      <section id="security" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-6 sm:p-10 rounded-3xl bg-[#0B1F1E] text-[#E6F4F2] border border-[#1F4A47] relative overflow-hidden">
          <div className="absolute right-0 bottom-0 w-64 sm:w-96 h-64 sm:h-96 bg-[#0F766E]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl space-y-4 sm:space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Strict Privacy Standards</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
              Your Documents Never Leave Your Control
            </h2>

            <p className="text-sm sm:text-base text-[#9CB8B4] leading-relaxed">
              We believe online document tools should not compromise confidentiality. All document operations execute within isolated memory boundaries with strict 50 MB quotas, TLS encryption, and immediate file purging.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-1 sm:pt-2">
              <div className="p-3.5 sm:p-4 rounded-xl bg-white/5 border border-white/10 space-y-1">
                <p className="text-sm font-bold text-white">No Cloud Retention</p>
                <p className="text-xs text-[#9CB8B4]">Files are purged automatically</p>
              </div>
              <div className="p-3.5 sm:p-4 rounded-xl bg-white/5 border border-white/10 space-y-1">
                <p className="text-sm font-bold text-white">TLS Encrypted</p>
                <p className="text-xs text-[#9CB8B4]">Protected in-transit</p>
              </div>
              <div className="p-3.5 sm:p-4 rounded-xl bg-white/5 border border-white/10 space-y-1">
                <p className="text-sm font-bold text-white">Zero Tracking</p>
                <p className="text-xs text-[#9CB8B4]">No cookies, ads, or data resale</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ----------------- 6. FAQ Section (Phase 4 User-Facing Copy) ----------------- */}
      <section id="faq" className="scroll-mt-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        <div className="text-center space-y-2 sm:space-y-3">
          <div className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF]">
            <span>Got Questions?</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-[#E6F4F2] tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-sm sm:text-base text-[#475569] dark:text-[#9CB8B4]">
            Everything you need to know about file privacy, limits, and tools.
          </p>
        </div>

        <div className="space-y-3 sm:space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="p-5 sm:p-6 bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] rounded-2xl space-y-2 shadow-subtle"
            >
              <h3 className="text-sm sm:text-base font-bold text-[#0F172A] dark:text-[#E6F4F2] flex items-center gap-2">
                <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" />
                <span>{faq.q}</span>
              </h3>
              <p className="text-xs sm:text-sm text-[#475569] dark:text-[#9CB8B4] leading-relaxed pl-6 sm:pl-7">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ----------------- 7. Contact & Get Started Section ----------------- */}
      <section id="contact" className="scroll-mt-20 max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-4 sm:space-y-5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF] bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 border border-[#0F766E]/20 dark:border-[#2DD4BF]/30">
          <span>Get in Touch & Get Started</span>
        </div>
        <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-[#E6F4F2] tracking-tight">
          Ready to Work with Your PDFs?
        </h2>
        <p className="text-sm sm:text-base text-[#475569] dark:text-[#9CB8B4] max-w-xl mx-auto leading-relaxed">
          Start converting, merging, splitting, and optimizing your documents right now. Have feedback, questions, or need enterprise support?
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1 sm:pt-2">
          <Link
            to="/tools"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-bold text-white dark:text-[#0F172A] bg-[#0F766E] hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] shadow-md shadow-[#0F766E]/20 dark:shadow-[#2DD4BF]/20 transition-all duration-200 active:scale-95"
          >
            <span>Explore All 21 Tools</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/contact"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-[#0F172A] dark:text-[#E6F4F2] bg-white dark:bg-[#12302E] hover:bg-[#F6FAF9] dark:hover:bg-[#1F4A47]/40 border border-[#D5E3E1] dark:border-[#1F4A47] shadow-subtle transition-all duration-200 active:scale-95"
          >
            <span>Contact Support</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
