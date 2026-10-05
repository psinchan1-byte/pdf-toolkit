import React from "react";
import { useParams, Link } from "react-router-dom";
import { ToolPageLayout } from "../components/tools/ToolPageLayout";
import { TOOLS } from "../utils/constants";
import { ArrowLeft, AlertCircle } from "lucide-react";

export function ToolDetailPage() {
  const { toolId } = useParams();
  const tool = TOOLS.find(
    (t) => t.id === toolId || t.aliases?.includes(toolId) || t.route === `/tools/${toolId}`
  );

  if (!tool) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-6 animate-fade-in">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
          <AlertCircle className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Tool Not Found
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            The requested tool ID "<span className="font-mono text-[#0F766E] dark:text-[#2DD4BF]">{toolId}</span>" is not configured in the tool registry.
          </p>
        </div>
        <Link
          to="/tools"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-white dark:text-[#0F172A] bg-[#0F766E] hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] transition-colors shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Tools</span>
        </Link>
      </div>
    );
  }

  return <ToolPageLayout tool={tool} />;
}
