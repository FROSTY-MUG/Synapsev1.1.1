"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Loader2, AlertCircle } from "lucide-react";
import { getAIInsights } from "@/app/actions";
import Markdown from "react-markdown";

export function AIInsights() {
  const [insights, setInsights] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateInsights = async () => {
    setLoading(true);
    setError(null);
    
    const contextData = {
      metrics: {
        actualRevenue: "$4.2M",
        expectedRevenue: "$4.5M",
        lastYearPredicted: "$3.8M",
        currentCash: "$1.8M",
        profitMargin: "24.5%",
        futurePredictionQ3: "$5.1M"
      },
      trends: {
        revenue: "Growing steadily but slightly below expectations",
        profitMargin: "Improving, up 1.2% from last quarter",
        cashFlow: "Healthy, up 2.4%"
      },
      marketContext: "High volatility in tech sector, recommending defensive low-beta stocks like JNJ, PG, KO."
    };

    try {
      const response = await getAIInsights(contextData);
      if (response.error) {
        setError(response.error);
      } else {
        setInsights(response.content || null);
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-indigo-900 to-slate-900 p-6 rounded-xl shadow-lg text-white relative overflow-hidden h-full flex flex-col">
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 rounded-full bg-purple-500/10 blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col h-full">
        <div className="flex items-center justify-between mb-6 shrink-0">
          <div>
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              AI Financial Analyst
            </h3>
            <p className="text-sm text-indigo-200 mt-1">Powered by Groq</p>
          </div>
          <button
            onClick={generateInsights}
            disabled={loading}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              "Generate Insights"
            )}
          </button>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 rounded-lg p-4 flex items-start gap-3 mb-4 shrink-0">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div className="text-sm text-rose-200">
              <p className="font-medium text-rose-100 mb-1">Configuration Error</p>
              <p>{error}</p>
            </div>
          </div>
        )}

        <div className="bg-black/20 rounded-xl p-5 border border-white/5 flex-1 overflow-auto custom-scrollbar">
          {insights ? (
            <div className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-headings:text-indigo-300">
              <Markdown>{insights}</Markdown>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-indigo-200/50 py-12">
              <Sparkles className="w-8 h-8 mb-3 opacity-50" />
              <p className="text-sm text-center max-w-xs">
                Click generate to analyze current financial metrics, market conditions, and future predictions.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
