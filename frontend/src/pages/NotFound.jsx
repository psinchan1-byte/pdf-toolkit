import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, FileQuestion } from "lucide-react";
import { Button } from "../components/common/Button";

export function NotFound() {
  return (
    <div className="max-w-md mx-auto px-4 py-16 sm:py-24 text-center space-y-6 animate-fade-in">
      <div className="w-16 h-16 mx-auto rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center">
        <FileQuestion className="w-8 h-8" />
      </div>

      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-[#0F172A] dark:text-[#E6F4F2]">
          404 - Page Not Found
        </h1>
        <p className="text-sm text-[#475569] dark:text-[#9CB8B4]">
          The page or document route you are looking for does not exist or has been relocated.
        </p>
      </div>

      <div className="flex justify-center gap-3">
        <Link to="/">
          <Button variant="primary">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>
        <Link to="/tools">
          <Button variant="outline">Browse Tools</Button>
        </Link>
      </div>
    </div>
  );
}
