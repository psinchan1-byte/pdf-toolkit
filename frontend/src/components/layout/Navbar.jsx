import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { FileText, Menu, X, Sparkles, User } from "lucide-react";
import { ThemeToggle } from "../common/ThemeToggle";
import { AuthModal } from "../common/AuthModal";

const NAV_ITEMS = [
  { id: "tools", label: "PDF Tools" },
  { id: "features", label: "Features" },
  { id: "how-it-works", label: "How It Works" },
  { id: "security", label: "Security" },
  { id: "contact", label: "Contact" },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const signInButtonRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Scroll spy active state tracking for homepage sections
  useEffect(() => {
    if (location.pathname !== "/") {
      setActiveSection("");
      return;
    }

    const handleSectionChange = (e) => {
      if (typeof e.detail === "string") {
        setActiveSection(e.detail);
      }
    };

    window.addEventListener("app-section-change", handleSectionChange);
    return () => window.removeEventListener("app-section-change", handleSectionChange);
  }, [location.pathname]);

  const handleNavClick = (sectionId) => {
    setMobileMenuOpen(false);
    if (location.pathname === "/") {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
        window.history.replaceState(null, "", `#${sectionId}`);
      }
    } else {
      navigate(`/#${sectionId}`);
    }
  };

  const isItemActive = (itemId) => {
    if (location.pathname === "/") {
      return activeSection === itemId;
    }
    if (itemId === "tools" && location.pathname === "/tools") {
      return true;
    }
    if (itemId === "contact" && location.pathname === "/contact") {
      return true;
    }
    return false;
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/95 dark:bg-[#12302E]/95 border-b border-[#D5E3E1] dark:border-[#1F4A47] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left: Brand Logo & Name */}
            <div className="flex items-center gap-8">
              <Link
                to="/"
                onClick={() => {
                  if (location.pathname === "/") {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
                className="flex items-center gap-2.5 font-bold text-lg sm:text-xl tracking-tight text-[#0F172A] dark:text-[#E6F4F2] group focus:outline-none focus:ring-2 focus:ring-[#0F766E] dark:focus:ring-[#2DD4BF] rounded-xl p-1 transition-transform"
              >
                <div className="w-9 h-9 rounded-xl bg-[#0F766E] dark:bg-[#2DD4BF] flex items-center justify-center text-white dark:text-[#0F172A] shadow-sm shadow-[#0F766E]/20 group-hover:scale-105 transition-transform duration-200">
                  <FileText className="w-5 h-5" />
                </div>
                <span className="flex items-center gap-1.5">
                  PDF <span className="text-[#0F766E] dark:text-[#2DD4BF]">Toolkit</span>
                </span>
              </Link>

              {/* Center/Left: Navigation Links with Scroll-Spy & Active States */}
              <nav className="hidden md:flex items-center gap-1 text-sm font-medium" aria-label="Main Navigation">
                {NAV_ITEMS.map((item) => {
                  const active = isItemActive(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      className={`px-3.5 py-2 rounded-xl text-sm transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-[#0F766E] dark:focus:ring-[#2DD4BF] ${
                        active
                          ? "text-[#0F766E] dark:text-[#2DD4BF] bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 font-semibold"
                          : "text-[#475569] hover:text-[#0F172A] dark:text-[#9CB8B4] dark:hover:text-[#E6F4F2] hover:bg-[#D5E3E1]/30 dark:hover:bg-[#1F4A47]/40 font-medium"
                      }`}
                      aria-current={active ? "page" : undefined}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Right side actions */}
            <div className="hidden md:flex items-center gap-3">
              <ThemeToggle />

              <button
                ref={signInButtonRef}
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-[#0F172A] dark:text-[#E6F4F2] bg-[#D5E3E1]/40 dark:bg-[#1F4A47]/50 hover:bg-[#D5E3E1]/80 dark:hover:bg-[#1F4A47] border border-[#D5E3E1] dark:border-[#1F4A47] rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-[#0F766E] dark:focus:ring-[#2DD4BF]"
              >
                <User className="w-4 h-4 text-[#475569] dark:text-[#9CB8B4]" />
                <span>Sign In</span>
              </button>

              <Link
                to="/tools"
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white dark:text-[#0F172A] bg-[#0F766E] hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] shadow-sm shadow-[#0F766E]/20 dark:shadow-[#2DD4BF]/20 rounded-xl transition-all duration-200 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#0F766E] dark:focus:ring-[#2DD4BF] whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Get Started</span>
              </Link>
            </div>

            {/* Mobile Menu & Theme Toggle */}
            <div className="flex md:hidden items-center gap-2">
              <ThemeToggle />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-[#475569] hover:text-[#0F172A] dark:text-[#9CB8B4] dark:hover:text-[#E6F4F2] rounded-xl hover:bg-[#D5E3E1]/40 dark:hover:bg-[#1F4A47]/40 focus:outline-none focus:ring-2 focus:ring-[#0F766E] dark:focus:ring-[#2DD4BF]"
                aria-expanded={mobileMenuOpen}
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile navigation drawer with backdrop */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#D5E3E1] dark:border-[#1F4A47] bg-white/98 dark:bg-[#12302E]/98 backdrop-blur-lg px-4 pt-4 pb-6 space-y-3 animate-fade-in shadow-xl">
            <nav className="flex flex-col space-y-1" aria-label="Mobile Navigation">
              {NAV_ITEMS.map((item) => {
                const active = isItemActive(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-base transition-colors focus:outline-none focus:ring-2 focus:ring-[#0F766E] dark:focus:ring-[#2DD4BF] ${
                      active
                        ? "text-[#0F766E] dark:text-[#2DD4BF] bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 font-semibold"
                        : "text-[#0F172A] dark:text-[#E6F4F2] hover:bg-[#D5E3E1]/30 dark:hover:bg-[#1F4A47]/40 font-medium"
                    }`}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-[#D5E3E1] dark:border-[#1F4A47] flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAuthModalOpen(true);
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-[#0F172A] dark:text-[#E6F4F2] bg-[#D5E3E1]/40 dark:bg-[#1F4A47]/50 rounded-xl"
              >
                <User className="w-4 h-4 text-[#475569] dark:text-[#9CB8B4]" />
                <span>Sign In</span>
              </button>

              <Link
                to="/tools"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white dark:text-[#0F172A] bg-[#0F766E] hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] rounded-xl shadow-sm transition-all duration-200"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Get Started — Free</span>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Auth Modal with focus restoration to Sign In button */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          signInButtonRef.current?.focus();
        }}
      />
    </>
  );
}
