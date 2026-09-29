import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FileText, Shield, Heart, Activity } from "lucide-react";
import { checkHealth } from "../../services/api";

export function Footer() {
  const [apiOnline, setApiOnline] = useState(null);

  useEffect(() => {
    let mounted = true;
    checkHealth()
      .then((data) => {
        if (mounted && data.success) setApiOnline(true);
      })
      .catch(() => {
        if (mounted) setApiOnline(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white/50 dark:bg-slate-950/50 mt-auto transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4 md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 font-bold text-lg text-slate-900 dark:text-white">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <FileText className="w-4 h-4" />
              </div>
              <span>
                PDF <span className="text-indigo-600 dark:text-indigo-400">Toolkit</span>
              </span>
            </Link>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              A modern, production-grade PDF SaaS architecture built for security, speed, and real document manipulation.
            </p>
            {/* Live API Health Pill */}
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-medium border bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
              <span
                className={`w-2 h-2 rounded-full ${
                  apiOnline === true
                    ? "bg-emerald-500 animate-pulse"
                    : apiOnline === false
                    ? "bg-rose-500"
                    : "bg-amber-400"
                }`}
              />
              <span>
                {apiOnline === true
                  ? "API Online (v1.0)"
                  : apiOnline === false
                  ? "API Standby / Offline"
                  : "Checking Backend..."}
              </span>
            </div>
          </div>

          {/* Popular Tools */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Popular Tools
            </h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/tools/merge-pdf" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Merge PDF
                </Link>
              </li>
              <li>
                <Link to="/tools/split-pdf" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Split PDF
                </Link>
              </li>
              <li>
                <Link to="/tools/compress-pdf" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Compress PDF
                </Link>
              </li>
              <li>
                <Link to="/tools/pdf-to-image" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  PDF to JPG
                </Link>
              </li>
              <li>
                <Link to="/tools/image-to-pdf" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  JPG to PDF
                </Link>
              </li>
            </ul>
          </div>

          {/* Architecture & Categories */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Categories
            </h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/tools?category=organization" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  PDF Organization
                </Link>
              </li>
              <li>
                <Link to="/tools?category=conversion" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  PDF Conversion
                </Link>
              </li>
              <li>
                <Link to="/tools?category=security" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  PDF Security
                </Link>
              </li>
              <li>
                <Link to="/tools?category=editing" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  PDF Editing
                </Link>
              </li>
            </ul>
          </div>

          {/* Privacy & Project Info */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Security & Privacy
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 leading-relaxed">
              Zero-trust file handling. Uploads are strictly validated, sandboxed in temporary memory or isolated directories, and immediately purged.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Shield className="w-4 h-4 text-emerald-500" />
              <span>TLS / Local Sandbox Ready</span>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} PDF Toolkit. Built for academic & production evaluation.</p>
          <div className="flex items-center gap-4">
            <Link to="/about" className="hover:underline">
              Architecture Overview
            </Link>
            <Link to="/contact" className="hover:underline">
              Feedback & Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
