"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle, Sparkles } from "lucide-react";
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
    null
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
            data.error ?? "Gemini could not process that goal. Try the guided form below.",
          kind: "notice",
        });
        return;
      }

      setClarifyingQuestion(data.clarifyingQuestion ?? null);
      if (data.fallback || data.outOfScope) {
        setFeedback({
          message:
            data.message ??
            "Describe a country-level market screening goal, or use the guided form below.",
          kind: "notice",
        });
        return;
      }

      onConfigChange(data.config);
      setSummary(data.summary ?? null);
      setFeedback({
        message:
          data.message ??
          "Your screening settings were updated. The shortlist is calculated by InclusiFin's scoring engine.",
        kind: "status",
      });
    } catch {
      setFeedback({
        message: "Gemini is unavailable right now. You can still use the guided form below.",
        kind: "notice",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      aria-labelledby="gemini-goal-heading"
      className="mb-5 rounded-[1.5rem] border border-brand-violet/15 bg-white p-4 shadow-sm sm:rounded-[1.75rem] sm:p-6"
    >
      <div className="flex items-center gap-2">
        <Sparkles aria-hidden="true" className="h-4 w-4 text-brand-violet" />
        <h2
          id="gemini-goal-heading"
          className="text-base font-bold text-brand-plum"
        >
          Describe your screening goal
        </h2>
        <span className="rounded-full bg-brand-lavender px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-plum/65">
          Optional AI
        </span>
      </div>
      <p className="mt-2 text-sm leading-6 text-brand-plum/65">
        Gemini can translate a market-level goal into the filters below. It does
        not score or rank countries; the deterministic screening engine does.
      </p>

      <form onSubmit={handleSubmit} className="mt-4">
        <label htmlFor="gemini-goal-prompt" className="sr-only">
          Describe your market screening goal
        </label>
        <textarea
          id="gemini-goal-prompt"
          value={prompt}
          onChange={(event) => setPrompt(event.currentTarget.value)}
          maxLength={500}
          rows={3}
          disabled={loading}
          placeholder="For example: We are a fintech exploring SME lending in West Africa with a focus on climate readiness."
          className="w-full resize-y rounded-xl border border-brand-violet/20 bg-brand-lavender/35 px-3 py-2.5 text-sm text-brand-plum placeholder:text-brand-plum/40 focus:border-brand-violet focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-violet/15 disabled:opacity-60"
        />
        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="text-xs text-brand-plum/45" aria-live="polite">
            {prompt.length}/500
          </span>
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-plum px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-violet focus:outline-none focus:ring-2 focus:ring-brand-violet/30 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
                Interpreting…
              </>
            ) : (
              <>
                <Sparkles aria-hidden="true" className="h-4 w-4" />
                Apply goal
              </>
            )}
          </button>
        </div>
      </form>

      {feedback && (
        <p
          role={feedback.kind === "notice" ? "alert" : "status"}
          className={`mt-3 rounded-xl px-3 py-2 text-sm leading-5 ${feedback.kind === "notice" ? "bg-brand-gold/20 text-brand-plum" : "bg-brand-lavender text-brand-plum"}`}
        >
          {feedback.message}
        </p>
      )}
      {clarifyingQuestion && (
        <p className="mt-2 text-sm leading-5 text-brand-plum/70">
          {clarifyingQuestion}
        </p>
      )}
      {summary && (
        <div className="mt-3 rounded-xl bg-brand-lavender/70 p-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-brand-violet">
            Shortlist context
          </p>
          <p className="mt-1 text-sm leading-5 text-brand-plum/80">{summary}</p>
        </div>
      )}
    </section>
  );
}
