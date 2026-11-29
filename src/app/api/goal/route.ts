import { NextRequest, NextResponse } from "next/server";
import { validateGoalConfig } from "@/lib/validation";
import { rankMarkets } from "@/lib/scoring";
import {
  EXTRACTION_SYSTEM_INSTRUCTION,
  buildExtractionContents,
  isRateLimitError,
  parseModelJson,
  toExtractedGoal,
} from "@/lib/goalParsing";
import type { CountryRecord, GoalConfig, GoalApiResponse } from "@/lib/types";
import countriesData from "@/data/countries.json";

const countries = countriesData as CountryRecord[];

const MODEL = "gemini-2.5-flash";

// Gemini API - only imported when available
let genaiModule: typeof import("@google/genai") | null = null;

async function getGenAI() {
  if (!genaiModule) {
    try {
      genaiModule = await import("@google/genai");
    } catch {
      return null;
    }
  }
  return genaiModule;
}

/** Respond with the deterministic engine on the caller's current settings. */
function fallbackResponse(
  currentConfig: Partial<GoalConfig> | undefined,
  message: string,
  extra: Partial<GoalApiResponse> = {}
) {
  const config = validateGoalConfig(currentConfig);
  return NextResponse.json({
    fallback: true,
    message,
    config,
    markets: rankMarkets(countries, config).slice(0, 20),
    ...extra,
  } satisfies GoalApiResponse);
}

export async function POST(request: NextRequest) {
  let body: { prompt?: unknown; currentConfig?: Partial<GoalConfig> };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { prompt, currentConfig } = body ?? {};

  if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
    return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
  }

  if (prompt.length > 500) {
    return NextResponse.json(
      { error: "Prompt must be 500 characters or fewer" },
      { status: 400 }
    );
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    // No key: Path A (guided form) keeps working
    if (!apiKey) {
      return fallbackResponse(
        currentConfig,
        "AI assistant unavailable; using guided form settings."
      );
    }

    const genai = await getGenAI();
    if (!genai) {
      return fallbackResponse(
        currentConfig,
        "AI module unavailable; using guided form settings."
      );
    }

    const ai = new genai.GoogleGenAI({ apiKey });

    // Step 1: Extract GoalConfig from natural language
    let responseText: string | undefined;
    try {
      const extractionResponse = await ai.models.generateContent({
        model: MODEL,
        contents: buildExtractionContents(prompt),
        config: {
          systemInstruction: EXTRACTION_SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          temperature: 0,
        },
      });
      responseText = extractionResponse.text;
    } catch (error) {
      console.error("Goal API Gemini extraction error:", error);
      if (isRateLimitError(error)) {
        return fallbackResponse(
          currentConfig,
          "The AI assistant is busy right now (rate limit reached). Using guided form settings; try again in a minute.",
          { rateLimited: true }
        );
      }
      return fallbackResponse(
        currentConfig,
        "AI assistant encountered an error; using guided form settings."
      );
    }

    const raw = parseModelJson(responseText);
    if (!raw) {
      return fallbackResponse(
        currentConfig,
        "Could not parse AI response; using guided form settings."
      );
    }

    const extracted = toExtractedGoal(raw);

    // Personal / borrower-level questions are out of scope
    if (extracted.outOfScope) {
      const config = validateGoalConfig(currentConfig);
      return NextResponse.json({
        outOfScope: true,
        message:
          "This tool screens country-level market opportunities, not individual borrower evaluation. Please describe a market-level expansion goal.",
        config,
        markets: rankMarkets(countries, config).slice(0, 20),
      } satisfies GoalApiResponse);
    }

    // Run deterministic engine
    const validatedConfig = extracted.config;
    const markets = rankMarkets(countries, validatedConfig);
    const topMarkets = markets.slice(0, 5);

    // Step 2: Generate grounded summary. A failure here must not discard the
    // already-computed ranking, so it only drops the summary.
    let summary: string | undefined;
    let rateLimited = false;
    if (topMarkets.length > 0) {
      const summaryPrompt = `You are a concise financial market analyst. Based on the following validated configuration and top 5 market results, write a 3-4 sentence plain-language summary in English.

Configuration: ${JSON.stringify(validatedConfig)}

Top 5 markets:
${topMarkets.map((m, i) => `${i + 1}. ${m.country} (${m.iso3}) — Total Score: ${m.totalScore.toFixed(1)}, Gap: ${m.borrowerGap > 0 ? "+" : ""}${m.borrowerGap.toFixed(1)} borrowers/1K adults, Green Score: ${m.greenScore.toFixed(1)}`).join("\n")}

Rules:
- ONLY cite numbers from the data above. Never invent statistics.
- Describe opportunity gaps as structural model benchmarks, not guaranteed credit demand.
- Do NOT evaluate individual borrowers or give loan-approval advice.
- Keep it concise and actionable for a bank or fintech decision-maker.`;

      try {
        const summaryResponse = await ai.models.generateContent({
          model: MODEL,
          contents: summaryPrompt,
          config: { temperature: 0.2 },
        });
        summary = summaryResponse.text ?? undefined;
      } catch (error) {
        console.error("Goal API Gemini summary error:", error);
        rateLimited = isRateLimitError(error);
      }
    }

    const noResults = markets.length === 0;
    return NextResponse.json({
      config: validatedConfig,
      markets: markets.slice(0, 20),
      summary,
      clarifyingQuestion: extracted.clarifyingQuestion,
      outOfScope: false,
      fallback: false,
      ...(noResults && {
        message:
          "No markets matched this goal. Try a wider region, more income groups, or a higher climate-risk ceiling.",
      }),
      ...(!summary &&
        !noResults && {
          message: rateLimited
            ? "Rankings are ready, but the AI summary is unavailable (rate limit reached)."
            : "Rankings are ready, but the AI summary is unavailable.",
        }),
      ...(rateLimited && { rateLimited: true }),
    } satisfies GoalApiResponse);
  } catch (error) {
    console.error("Goal API error:", error);
    return fallbackResponse(
      currentConfig,
      "AI assistant encountered an error; using guided form settings."
    );
  }
}
