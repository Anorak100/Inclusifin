"use client";

import { useState } from "react";
import type { GoalApiResponse, GoalConfig } from "@/lib/types";
import { AlertCircle, Loader2 } from "lucide-react";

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
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-lg font-bold text-ink mb-2">
        Describe Your Expansion Goal
      </h2>
      <p className="text-sm text-gray-500 mb-4">
        Tell us what you&apos;re looking for in plain English, and our AI will
        configure the market screening for you.
      </p>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="relative">
          <label htmlFor="goal-prompt" className="sr-only">
            Describe your expansion goal
          </label>
          <textarea
            id="goal-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder='e.g., "We are a Lagos fintech looking to expand SME lending in West Africa with low climate risk"'
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent resize-none text-sm text-gray-800 placeholder:text-gray-500"
            rows={3}
            maxLength={500}
            disabled={loading}
          />
        </div>
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-500">{prompt.length}/500</span>
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="px-6 py-2 bg-brand text-white text-sm rounded-lg hover:bg-brand-strong disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              "Analyze Goal"
            )}
          </button>
        </div>
      </form>

      {error && (
        <div role="status" className="mt-4 flex items-start gap-2 border-t border-gray-200 pt-4">
          <AlertCircle className="w-4 h-4 text-ink mt-0.5 shrink-0" />
          <p className="text-sm text-gray-700">{error}</p>
        </div>
      )}

      {question && (
        <div className="mt-4 border-l-4 border-gray-300 pl-4">
          <p className="text-sm text-gray-800">{question}</p>
        </div>
      )}

      {summary && (
        <div className="mt-4 border-l-4 border-brand pl-4">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">AI Summary</p>
          <p className="text-sm text-gray-700">{summary}</p>
        </div>
      )}
    </div>
  );
}
