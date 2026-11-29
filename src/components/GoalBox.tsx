"use client";

import { useState } from "react";
import type { GoalApiResponse, GoalConfig } from "@/lib/types";
import { MessageSquare, Sparkles, AlertCircle, Loader2 } from "lucide-react";

interface GoalBoxProps {
  onResult: (response: GoalApiResponse) => void;
  currentConfig?: GoalConfig;
  onLoadingChange?: (loading: boolean) => void;
}

export default function GoalBox({ onResult, currentConfig, onLoadingChange }: GoalBoxProps) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [question, setQuestion] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    onLoadingChange?.(true);
    setError(null);
    setSummary(null);
    setQuestion(null);

    try {
      const res = await fetch("/api/goal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim(), currentConfig }),
      });

      const data: GoalApiResponse & { error?: string } = await res.json();

      if (!res.ok || !data.config) {
        setError(data.error ?? "Failed to process your goal. Please use the guided form below.");
        return;
      }

      if (data.fallback || data.outOfScope || data.message) {
        setError(data.message ?? "AI assistant unavailable; using guided form settings.");
      }

      if (data.summary) {
        setSummary(data.summary);
      }

      if (data.clarifyingQuestion) {
        setQuestion(data.clarifyingQuestion);
      }

      onResult(data);
    } catch {
      setError("Failed to process your goal. Please use the guided form below.");
    } finally {
      setLoading(false);
      onLoadingChange?.(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-5 h-5 text-blue-600" />
        <h2 className="text-lg font-semibold text-gray-900">
          Describe Your Expansion Goal
        </h2>
      </div>
      <p className="text-sm text-gray-500 mb-4">
        Tell us what you&apos;re looking for in plain English, and our AI will
        configure the market screening for you.
      </p>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="relative">
          <MessageSquare className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
          <label htmlFor="goal-prompt" className="sr-only">
            Describe your expansion goal
          </label>
          <textarea
            id="goal-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder='e.g., "We are a Lagos fintech looking to expand SME lending in West Africa with low climate risk"'
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm text-gray-800 placeholder:text-gray-400"
            rows={3}
            maxLength={500}
            disabled={loading}
          />
        </div>
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-400">{prompt.length}/500</span>
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Analyze Goal
              </>
            )}
          </button>
        </div>
      </form>

      {error && (
        <div role="status" className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
          <p className="text-sm text-amber-800">{error}</p>
        </div>
      )}

      {question && (
        <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
          <p className="text-sm text-gray-800">{question}</p>
        </div>
      )}

      {summary && (
        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-900 font-medium mb-1">AI Summary</p>
          <p className="text-sm text-blue-800">{summary}</p>
        </div>
      )}
    </div>
  );
}
