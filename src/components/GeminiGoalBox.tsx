"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, LoaderCircle, MessageSquareText } from "lucide-react";
import type { GoalApiResponse, GoalConfig } from "@/lib/types";

interface GeminiGoalBoxProps {
  currentConfig: GoalConfig;
  onConfigChange: (config: GoalConfig) => void;
}

export default function GeminiGoalBox({
  currentConfig,
  onConfigChange,
}: GeminiGoalBoxProps) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    message: string;
    kind: "status" | "notice";
  } | null>(null);
  const [clarifyingQuestion, setClarifyingQuestion] = useState<string | null>(
    null,
  );
  const [summary, setSummary] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt || loading) return;

    setLoading(true);
    setFeedback(null);
    setClarifyingQuestion(null);
    setSummary(null);

    try {
      const response = await fetch("/api/goal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: trimmedPrompt, currentConfig }),
      });
      const data = (await response.json()) as GoalApiResponse & {
        error?: string;
      };

      if (!response.ok || !data.config) {
        setFeedback({
          message:
            data.error ??
            "Gemini could not process that goal. Use the manual filters on the right.",
          kind: "notice",
        });
        return;
      }

      setClarifyingQuestion(data.clarifyingQuestion ?? null);
      if (data.fallback || data.outOfScope) {
        setFeedback({
          message:
            data.message ??
            "Describe a country-level market screening goal, or use the manual filters.",
          kind: "notice",
        });
        return;
      }

      onConfigChange(data.config);
      setSummary(data.summary ?? null);
      setFeedback({
        message:
          data.message ??
          "Screening filters updated. Click Build my shortlist when ready.",
        kind: "status",
      });
    } catch {
      setFeedback({
        message:
          "AI assistant is unavailable right now. Use the manual filters on the right.",
        kind: "notice",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      aria-labelledby="gemini-goal-heading"
      className="flex flex-col justify-between rounded-xl bg-brand-plum p-6 text-white shadow-sm sm:p-7"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-brand-gold">
              <MessageSquareText aria-hidden="true" className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-gold">
                Optional AI Assistant
              </p>
              <h3
                id="gemini-goal-heading"
                className="mt-1 text-lg font-bold tracking-tight text-white sm:text-xl"
              >
                Describe your goal in plain English
              </h3>
            </div>
          </div>
        </div>

        <p className="mt-3 text-sm leading-6 text-white/70">
          Gemini translates your brief into the filters on the right. It never
          scores or ranks countries itself.
        </p>

        <form onSubmit={handleSubmit} className="mt-5">
          <label htmlFor="gemini-goal-prompt" className="sr-only">
            Describe your market screening goal
          </label>
          <textarea
            id="gemini-goal-prompt"
            value={prompt}
            onChange={(event) => setPrompt(event.currentTarget.value)}
            maxLength={500}
            rows={4}
            disabled={loading}
            placeholder="e.g. We are a fintech exploring SME lending in West Africa with strong climate readiness."
            className="w-full resize-y rounded-lg border border-white/20 bg-white/10 px-3.5 py-3 text-sm leading-6 text-white placeholder:text-white/45 focus:border-brand-gold focus:bg-white/15 focus:outline-none focus:ring-2 focus:ring-brand-gold/25 disabled:opacity-60"
          />

          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-xs text-white/50" aria-live="polite">
              {prompt.length}/500
            </span>
            <button
              type="submit"
              disabled={loading || !prompt.trim()}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-gold px-4 py-2.5 text-sm font-bold text-brand-plum transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-brand-gold/40 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <LoaderCircle
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin"
                  />
                  Interpreting&hellip;
                </>
              ) : (
                <>
                  Apply to filters
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>

        {feedback && (
          <p
            role={feedback.kind === "notice" ? "alert" : "status"}
            className={`mt-4 rounded-lg px-3.5 py-2.5 text-sm leading-5 ${
              feedback.kind === "notice"
                ? "bg-brand-coral/20 text-white"
                : "bg-white/12 text-white"
            }`}
          >
            {feedback.message}
          </p>
        )}
        {clarifyingQuestion && (
          <p className="mt-2.5 text-sm leading-5 text-white/80">
            {clarifyingQuestion}
          </p>
        )}
        {summary && (
          <div className="mt-4 rounded-lg border border-white/15 bg-white/10 p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand-gold">
              Shortlist context
            </p>
            <p className="mt-1 text-sm leading-5 text-white/85">{summary}</p>
          </div>
        )}
      </div>
    </section>
  );
}
