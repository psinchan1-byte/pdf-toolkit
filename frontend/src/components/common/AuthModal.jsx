import React, { useState, useEffect, useRef } from "react";
import { X, Sparkles, Mail, Lock, ArrowRight, ShieldCheck, Eye, EyeOff, AlertCircle } from "lucide-react";
import { Button } from "./Button";

export function AuthModal({ isOpen, onClose, triggerRef }) {
  const [tab, setTab] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Validation state (Phase 3)
  const [touched, setTouched] = useState({ email: false, password: false });
  const [errors, setErrors] = useState({ email: "", password: "" });

  const modalRef = useRef(null);
  const emailInputRef = useRef(null);

  const handleClose = () => {
    onClose();
    // Return focus to trigger element (Task 8.6)
    if (triggerRef?.current) {
      triggerRef.current.focus();
    }
  };

  // Focus trap & Escape key handling (Phase 2 & Phase 8)
  useEffect(() => {
    if (!isOpen) return;

    // Focus first input on open
    setTimeout(() => {
      emailInputRef.current?.focus();
    }, 50);

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
        return;
      }

      // Focus trap
      if (e.key === "Tab" && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const validateEmail = (val) => {
    if (!val || !val.trim()) {
      return "Email is required.";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(val)) {
      return "Add a valid domain, like name@example.com";
    }
    return "";
  };

  const validatePassword = (val) => {
    if (!val || !val.trim()) {
      return "Password is required.";
    }
    if (val.length < 8) {
      return "Password must be at least 8 characters.";
    }
    return "";
  };

  const handleEmailBlur = () => {
    setTouched((prev) => ({ ...prev, email: true }));
    setErrors((prev) => ({ ...prev, email: validateEmail(email) }));
  };

  const handlePasswordBlur = () => {
    setTouched((prev) => ({ ...prev, password: true }));
    setErrors((prev) => ({ ...prev, password: validatePassword(password) }));
  };

  const handleEmailChange = (e) => {
    const val = e.target.value;
    setEmail(val);
    if (touched.email) {
      setErrors((prev) => ({ ...prev, email: validateEmail(val) }));
    }
  };

  const handlePasswordChange = (e) => {
    const val = e.target.value;
    setPassword(val);
    if (touched.password) {
      setErrors((prev) => ({ ...prev, password: validatePassword(val) }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const emailErr = validateEmail(email);
    const passwordErr = validatePassword(password);
    setTouched({ email: true, password: true });
    setErrors({ email: emailErr, password: passwordErr });

    if (emailErr || passwordErr) return;

    handleClose();
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1F1E]/80 backdrop-blur-sm animate-fade-in"
    >
      <div
        ref={modalRef}
        className="relative w-full max-w-md max-h-[90vh] overflow-y-auto p-5 sm:p-7 bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] rounded-2xl shadow-2xl"
      >
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-4 right-4 p-1.5 text-[#475569] hover:text-[#0F172A] dark:text-[#9CB8B4] dark:hover:text-[#E6F4F2] rounded-lg hover:bg-[#D5E3E1]/40 dark:hover:bg-[#1F4A47]/40 transition-colors focus:outline-none focus:ring-2 focus:ring-[#0F766E] dark:focus:ring-[#2DD4BF]"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 id="auth-modal-title" className="text-xl font-bold text-[#0F172A] dark:text-[#E6F4F2]">
              {tab === "signin" ? "Welcome back" : "Create your account"}
            </h3>
            <p className="text-xs text-[#475569] dark:text-[#9CB8B4]">
              Sign in to save history and sync documents across devices
            </p>
          </div>
        </div>

        {/* Tab switch */}
        <div className="flex border-b border-[#D5E3E1] dark:border-[#1F4A47] mb-4">
          <button
            type="button"
            onClick={() => {
              setTab("signin");
              setErrors({ email: "", password: "" });
            }}
            className={`flex-1 pb-2.5 text-sm font-semibold transition-colors border-b-2 -mb-px ${
              tab === "signin"
                ? "border-[#0F766E] dark:border-[#2DD4BF] text-[#0F766E] dark:text-[#2DD4BF]"
                : "border-transparent text-[#475569] hover:text-[#0F172A] dark:text-[#9CB8B4] dark:hover:text-[#E6F4F2]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("register");
              setErrors({ email: "", password: "" });
            }}
            className={`flex-1 pb-2.5 text-sm font-semibold transition-colors border-b-2 -mb-px ${
              tab === "register"
                ? "border-[#0F766E] dark:border-[#2DD4BF] text-[#0F766E] dark:text-[#2DD4BF]"
                : "border-transparent text-[#475569] hover:text-[#0F172A] dark:text-[#9CB8B4] dark:hover:text-[#E6F4F2]"
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Email field (Task 2.3: renamed from Work Email to Email) */}
          <div>
            <label
              htmlFor="auth-email-input"
              className="block text-xs font-semibold text-[#0F172A] dark:text-[#E6F4F2] mb-1.5"
            >
              Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#475569] dark:text-[#9CB8B4] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={emailInputRef}
                id="auth-email-input"
                type="email"
                value={email}
                onChange={handleEmailChange}
                onBlur={handleEmailBlur}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "auth-email-error" : undefined}
                placeholder="name@example.com"
                className={`w-full pl-9 pr-3.5 py-2.5 bg-white dark:bg-[#0B1F1E] border rounded-xl text-sm text-[#0F172A] dark:text-[#E6F4F2] placeholder:text-[#475569] dark:placeholder:text-[#9CB8B4] focus:outline-none transition-colors ${
                  errors.email
                    ? "border-red-500 focus:ring-2 focus:ring-red-500/20"
                    : "border-[#D5E3E1] dark:border-[#1F4A47] focus:ring-2 focus:ring-[#0F766E] dark:focus:ring-[#2DD4BF]"
                }`}
              />
              {errors.email && (
                <AlertCircle className="w-4 h-4 text-red-500 absolute right-3 top-1/2 -translate-y-1/2" />
              )}
            </div>
            {errors.email && (
              <p
                id="auth-email-error"
                role="alert"
                aria-live="polite"
                className="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1"
              >
                <span>{errors.email}</span>
              </p>
            )}
          </div>

          {/* Password field with show/hide toggle (Task 2.3) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="auth-password-input"
                className="block text-xs font-semibold text-[#0F172A] dark:text-[#E6F4F2]"
              >
                Password
              </label>
              <span className="text-[11px] text-[#475569] dark:text-[#9CB8B4]">
                Min. 8 characters
              </span>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#475569] dark:text-[#9CB8B4] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="auth-password-input"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={handlePasswordChange}
                onBlur={handlePasswordBlur}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? "auth-password-error" : undefined}
                placeholder="••••••••"
                className={`w-full pl-9 pr-10 py-2.5 bg-white dark:bg-[#0B1F1E] border rounded-xl text-sm text-[#0F172A] dark:text-[#E6F4F2] placeholder:text-[#475569] dark:placeholder:text-[#9CB8B4] focus:outline-none transition-colors ${
                  errors.password
                    ? "border-red-500 focus:ring-2 focus:ring-red-500/20"
                    : "border-[#D5E3E1] dark:border-[#1F4A47] focus:ring-2 focus:ring-[#0F766E] dark:focus:ring-[#2DD4BF]"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#475569] hover:text-[#0F172A] dark:text-[#9CB8B4] dark:hover:text-[#E6F4F2] transition-colors focus:outline-none"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && (
              <p
                id="auth-password-error"
                role="alert"
                aria-live="polite"
                className="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1"
              >
                <span>{errors.password}</span>
              </p>
            )}
          </div>

          {/* Core access notice (Task 2.2) */}
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/60 rounded-xl flex items-start gap-2.5 text-xs text-emerald-800 dark:text-emerald-300">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <span>
              <strong>100% Free & No Account Required:</strong> You can process unlimited documents without logging in.
            </span>
          </div>

          <Button type="submit" variant="primary" className="w-full gap-2">
            <span>{tab === "signin" ? "Sign In & Continue" : "Create Account & Continue"}</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
