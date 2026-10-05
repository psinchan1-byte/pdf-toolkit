import React from "react";
import { Link } from "react-router-dom";
import { FileText, Shield, ArrowUpRight } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#D5E3E1] dark:border-[#1F4A47] bg-white dark:bg-[#12302E] mt-auto transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 sm:gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5 font-bold text-lg text-[#0F172A] dark:text-[#E6F4F2]">
              <div className="w-8 h-8 rounded-lg bg-[#0F766E] dark:bg-[#2DD4BF] flex items-center justify-center text-white dark:text-[#0F172A] shadow-sm shadow-[#0F766E]/20">
                <FileText className="w-4 h-4" />
              </div>
              <span>
                PDF <span className="text-[#0F766E] dark:text-[#2DD4BF]">Toolkit</span>
              </span>
            </Link>
            <p className="text-sm text-[#475569] dark:text-[#9CB8B4] max-w-sm leading-relaxed">
              Simple, secure PDF tools for everyday work. Convert, merge, split, compress, and edit documents directly with maximum privacy and speed.
            </p>

            {/* Trust Badge (Task 4.3: Real user-facing privacy and security cue) */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium border bg-[#F6FAF9] dark:bg-[#0B1F1E] border-[#D5E3E1] dark:border-[#1F4A47] text-[#0F172A] dark:text-[#E6F4F2] shadow-subtle">
              <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
              <span>Files auto-deleted after processing • Isolated sandboxes</span>
            </div>
          </div>

          {/* Quick Links / Tools */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#E6F4F2] mb-4">
              PDF Tools
            </h4>
            <ul className="space-y-2.5 text-sm text-[#475569] dark:text-[#9CB8B4]">
              <li>
                <Link to="/tools/merge-pdf" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">
                  Merge PDF
                </Link>
              </li>
              <li>
                <Link to="/tools/split-pdf" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">
                  Split PDF
                </Link>
              </li>
              <li>
                <Link to="/tools/compress-pdf" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">
                  Compress PDF
                </Link>
              </li>
              <li>
                <Link to="/tools/pdf-to-image" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">
                  PDF to JPG
                </Link>
              </li>
              <li>
                <Link to="/tools" className="font-semibold text-[#0F766E] dark:text-[#2DD4BF] hover:text-[#115E59] dark:hover:text-[#5EEAD4] inline-flex items-center gap-1">
                  <span>View All 20+ Tools</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Features & Product */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#E6F4F2] mb-4">
              Features & Navigation
            </h4>
            <ul className="space-y-2.5 text-sm text-[#475569] dark:text-[#9CB8B4]">
              <li>
                <Link to="/#features" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">
                  Core Features
                </Link>
              </li>
              <li>
                <Link to="/#how-it-works" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/#security" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">
                  Security Overview
                </Link>
              </li>
              <li>
                <Link to="/tools?category=organization" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">
                  Organize & Reorder
                </Link>
              </li>
              <li>
                <Link to="/tools/ocr-pdf" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">
                  OCR Text Recognition
                </Link>
              </li>
            </ul>
          </div>

          {/* Privacy & Legal */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] dark:text-[#E6F4F2] mb-4">
              Privacy & Legal
            </h4>
            <ul className="space-y-2.5 text-sm text-[#475569] dark:text-[#9CB8B4]">
              <li>
                <Link to="/about" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">
                  Security Architecture
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF] transition-colors">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 sm:mt-10 pt-6 sm:pt-8 border-t border-[#D5E3E1] dark:border-[#1F4A47] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#475569] dark:text-[#9CB8B4]">
          <p>© {new Date().getFullYear()} PDF Toolkit. Simple, secure PDF tools for everyday work.</p>
          <div className="flex items-center gap-6">
            <span className="inline-flex items-center gap-1.5 text-[#475569] dark:text-[#9CB8B4]">
              <Shield className="w-3.5 h-3.5 text-emerald-500" />
              <span>TLS Encrypted & Sandboxed</span>
            </span>
            <Link to="/about" className="hover:underline">
              Privacy
            </Link>
            <Link to="/about" className="hover:underline">
              Terms
            </Link>
            <Link to="/#security" className="hover:underline">
              Security
            </Link>
            <Link to="/contact" className="hover:underline">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
