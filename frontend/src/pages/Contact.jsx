import React, { useState } from "react";
import { Send, CheckCircle2, HelpCircle, AlertCircle, Mail } from "lucide-react";
import { Button } from "../components/common/Button";
import { useToast } from "../context/ToastContext";

export function Contact() {
  const { success } = useToast();
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [touched, setTouched] = useState({ name: false, email: false, message: false });
  const [errors, setErrors] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const validateName = (val) => {
    if (!val || !val.trim()) {
      return "Please enter your name.";
    }
    return "";
  };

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

  const validateMessage = (val) => {
    if (!val || !val.trim()) {
      return "Message is required.";
    }
    if (val.trim().length < 10) {
      return "Message must be at least 10 characters.";
    }
    return "";
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    if (field === "name") setErrors((prev) => ({ ...prev, name: validateName(formData.name) }));
    if (field === "email") setErrors((prev) => ({ ...prev, email: validateEmail(formData.email) }));
    if (field === "message") setErrors((prev) => ({ ...prev, message: validateMessage(formData.message) }));
  };

  const handleChange = (field, val) => {
    setFormData((prev) => ({ ...prev, [field]: val }));
    if (touched[field]) {
      if (field === "name") setErrors((prev) => ({ ...prev, name: validateName(val) }));
      if (field === "email") setErrors((prev) => ({ ...prev, email: validateEmail(val) }));
      if (field === "message") setErrors((prev) => ({ ...prev, message: validateMessage(val) }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nameErr = validateName(formData.name);
    const emailErr = validateEmail(formData.email);
    const msgErr = validateMessage(formData.message);

    setTouched({ name: true, email: true, message: true });
    setErrors({ name: nameErr, email: emailErr, message: msgErr });

    if (nameErr || emailErr || msgErr) return;

    setSubmitted(true);
    success("Thank you for your message! Our team will get back to you shortly.", "Message Received");
  };

  const faqs = [
    {
      q: "Is my file safe?",
      a: "Yes. All uploaded files are processed in isolated temporary sandboxes and automatically deleted immediately after completion.",
    },
    {
      q: "What's the max file size?",
      a: "Each document can be up to 50 MB, allowing you to process large files, scans, and multi-page books.",
    },
    {
      q: "Are files deleted?",
      a: "Yes, permanently. Files are never stored permanently, viewed, or shared with third parties.",
    },
    {
      q: "Is it really free?",
      a: "Yes. All 21 PDF tools are 100% free with no account creation, subscription fees, or hidden file limits.",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 sm:space-y-10 animate-fade-in">
      {/* Title */}
      <div className="text-center space-y-2.5 sm:space-y-3">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0F172A] dark:text-[#E6F4F2] tracking-tight">
          We'd Love to Hear From You
        </h1>
        <p className="text-sm sm:text-base text-[#475569] dark:text-[#9CB8B4] max-w-xl mx-auto leading-relaxed">
          Have questions about our PDF tools, privacy standards, or want to suggest a new feature? Send us a message.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-start">
        {/* Contact Form with Inline Validation (Phase 3) */}
        <div className="p-5 sm:p-7 bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] rounded-2xl shadow-subtle">
          {submitted ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-[#16A34A] dark:text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#0F172A] dark:text-[#E6F4F2]">
                Message Received!
              </h3>
              <p className="text-xs sm:text-sm text-[#475569] dark:text-[#9CB8B4]">
                Thank you for your feedback. We appreciate your input and will reply promptly.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSubmitted(false);
                  setFormData({ name: "", email: "", message: "" });
                  setTouched({ name: false, email: false, message: false });
                  setErrors({ name: "", email: "", message: "" });
                }}
              >
                Send Another Message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Name */}
              <div>
                <label
                  htmlFor="contact-name-input"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#9CB8B4] mb-1.5"
                >
                  Your Name
                </label>
                <div className="relative">
                  <input
                    id="contact-name-input"
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    onBlur={() => handleBlur("name")}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "contact-name-error" : undefined}
                    placeholder="e.g. Jane Doe"
                    className={`w-full px-3.5 py-2.5 bg-[#F6FAF9] dark:bg-[#0B1F1E] border rounded-xl text-sm text-[#0F172A] dark:text-[#E6F4F2] focus:outline-none transition-colors ${
                      errors.name
                        ? "border-red-500 focus:ring-2 focus:ring-red-500/20"
                        : "border-[#D5E3E1] dark:border-[#1F4A47] focus:ring-2 focus:ring-[#0F766E] dark:focus:ring-[#2DD4BF]"
                    }`}
                  />
                  {errors.name && (
                    <AlertCircle className="w-4 h-4 text-red-500 absolute right-3 top-1/2 -translate-y-1/2" />
                  )}
                </div>
                {errors.name && (
                  <p
                    id="contact-name-error"
                    role="alert"
                    aria-live="polite"
                    className="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1"
                  >
                    <span>{errors.name}</span>
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="contact-email-input"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#9CB8B4] mb-1.5"
                >
                  Email Address
                </label>
                <div className="relative">
                  <input
                    id="contact-email-input"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    onBlur={() => handleBlur("email")}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "contact-email-error" : undefined}
                    placeholder="name@example.com"
                    className={`w-full px-3.5 py-2.5 bg-[#F6FAF9] dark:bg-[#0B1F1E] border rounded-xl text-sm text-[#0F172A] dark:text-[#E6F4F2] focus:outline-none transition-colors ${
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
                    id="contact-email-error"
                    role="alert"
                    aria-live="polite"
                    className="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1"
                  >
                    <span>{errors.email}</span>
                  </p>
                )}
              </div>

              {/* Message */}
              <div>
                <label
                  htmlFor="contact-message-input"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#9CB8B4] mb-1.5"
                >
                  Message
                </label>
                <div className="relative">
                  <textarea
                    id="contact-message-input"
                    rows={4}
                    value={formData.message}
                    onChange={(e) => handleChange("message", e.target.value)}
                    onBlur={() => handleBlur("message")}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? "contact-message-error" : undefined}
                    placeholder="How can we help you?"
                    className={`w-full px-3.5 py-2.5 bg-[#F6FAF9] dark:bg-[#0B1F1E] border rounded-xl text-sm text-[#0F172A] dark:text-[#E6F4F2] focus:outline-none transition-colors ${
                      errors.message
                        ? "border-red-500 focus:ring-2 focus:ring-red-500/20"
                        : "border-[#D5E3E1] dark:border-[#1F4A47] focus:ring-2 focus:ring-[#0F766E] dark:focus:ring-[#2DD4BF]"
                    }`}
                  />
                  {errors.message && (
                    <AlertCircle className="w-4 h-4 text-red-500 absolute right-3 top-3" />
                  )}
                </div>
                {errors.message && (
                  <p
                    id="contact-message-error"
                    role="alert"
                    aria-live="polite"
                    className="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center gap-1"
                  >
                    <span>{errors.message}</span>
                  </p>
                )}
              </div>

              <Button type="submit" variant="primary" className="w-full gap-2">
                <Send className="w-4 h-4" />
                <span>Send Message</span>
              </Button>
            </form>
          )}
        </div>

        {/* FAQs */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-[#0F172A] dark:text-[#E6F4F2] flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#0F766E] dark:text-[#2DD4BF]" />
            <span>Common Questions</span>
          </h2>

          <div className="space-y-3">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="p-4 sm:p-5 bg-white dark:bg-[#12302E] border border-[#D5E3E1] dark:border-[#1F4A47] rounded-xl space-y-1.5 shadow-subtle"
              >
                <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#E6F4F2]">
                  {faq.q}
                </h3>
                <p className="text-sm text-[#475569] dark:text-[#9CB8B4] leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
