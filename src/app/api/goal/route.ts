import { NextRequest, NextResponse } from "next/server";
import { validateGoalConfig } from "@/lib/validation";
import { rankMarkets } from "@/lib/scoring";
import type { CountryRecord, GoalConfig, GoalApiResponse } from "@/lib/types";
import countriesData from "@/data/countries.json";

const countries = countriesData as CountryRecord[];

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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, currentConfig } = body;

    // Validate prompt
    if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    if (prompt.length > 500) {
      return NextResponse.json(
        { error: "Prompt must be 500 characters or fewer" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    // If no API key, graceful fallback
    if (!apiKey) {
      const fallbackConfig = validateGoalConfig(currentConfig);
      const markets = rankMarkets(countries, fallbackConfig);
      return NextResponse.json({
        fallback: true,
        message: "AI assistant unavailable; using guided form settings.",
        config: fallbackConfig,
        markets: markets.slice(0, 20),
      } satisfies GoalApiResponse);
    }

    // Call Gemini
    const genai = await getGenAI();
    if (!genai) {
      const fallbackConfig = validateGoalConfig(currentConfig);
      const markets = rankMarkets(countries, fallbackConfig);
      return NextResponse.json({
        fallback: true,
        message: "AI module unavailable; using guided form settings.",
        config: fallbackConfig,
        markets: markets.slice(0, 20),
      } satisfies GoalApiResponse);
    }

    const ai = new genai.GoogleGenAI({ apiKey });

    // Step 1: Extract GoalConfig from natural language
    const extractionPrompt = `You are a financial market screening assistant. Parse the user's goal into a structured JSON configuration.

The user said: "${prompt.trim()}"

Extract the following fields:
- preset: one of "sme_lending", "digital_finance", "green_lending", "market_entry", "benchmarking"
- region: one of "ALL", "Sub-Saharan Africa", "West Africa", "South Asia", "East Asia & Pacific", "Europe & Central Asia", "Latin America & Caribbean", "Middle East & North Africa", "North America"
- incomeGroups: array of income levels from ["Low income", "Lower middle income", "Upper middle income", "High income"]
- accessGapWeight: 0.0 to 1.0 (how much to weight financial access gap)
- climateWeight: 0.0 to 1.0 (how much to weight climate/sustainability)
- maxClimateRisk: optional number 0-10 (max INFORM climate risk score)
- minDataYears: 1-6 (minimum years of data required)
- clarifyingQuestion: null or a follow-up question if the goal is ambiguous
- outOfScope: true if the user is asking about individual borrower evaluation, loan approval, or personal finance advice

Respond with ONLY valid JSON matching this structure. Do not invent data or statistics.`;

    const extractionResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: extractionPrompt,
    });

    let extractedConfig: Partial<GoalConfig> & {
      clarifyingQuestion?: string | null;
      outOfScope?: boolean;
    };

    try {
      const responseText = extractionResponse.text ?? "{}";
      // Strip markdown code fences if present
      const cleaned = responseText
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim();
      extractedConfig = JSON.parse(cleaned);
    } catch {
      const fallbackConfig = validateGoalConfig(currentConfig);
      const markets = rankMarkets(countries, fallbackConfig);
      return NextResponse.json({
        fallback: true,
        message: "Could not parse AI response; using guided form settings.",
        config: fallbackConfig,
        markets: markets.slice(0, 20),
      } satisfies GoalApiResponse);
    }

    // Check out-of-scope
    if (extractedConfig.outOfScope) {
      const fallbackConfig = validateGoalConfig(currentConfig);
      const markets = rankMarkets(countries, fallbackConfig);
      return NextResponse.json({
        outOfScope: true,
        message:
          "This tool screens country-level market opportunities, not individual borrower evaluation. Please describe a market-level expansion goal.",
        config: fallbackConfig,
        markets: markets.slice(0, 20),
      } satisfies GoalApiResponse);
    }

    // Validate extracted config
    const validatedConfig = validateGoalConfig(extractedConfig);

    // Run deterministic engine
    const markets = rankMarkets(countries, validatedConfig);
    const topMarkets = markets.slice(0, 5);

    // Step 2: Generate grounded summary
    const summaryPrompt = `You are a concise financial market analyst. Based on the following validated configuration and top 5 market results, write a 3-4 sentence plain-language summary.

Configuration: ${JSON.stringify(validatedConfig)}

Top 5 markets:
${topMarkets.map((m, i) => `${i + 1}. ${m.country} (${m.iso3}) — Total Score: ${m.totalScore.toFixed(1)}, Gap: ${m.borrowerGap > 0 ? "+" : ""}${m.borrowerGap.toFixed(1)} borrowers/1K adults, Green Score: ${m.greenScore.toFixed(1)}`).join("\n")}

Rules:
- ONLY cite numbers from the data above. Never invent statistics.
- Describe opportunity gaps as structural model benchmarks, not guaranteed credit demand.
- Do NOT evaluate individual borrowers or give loan-approval advice.
- Keep it concise and actionable for a bank or fintech decision-maker.`;

    const summaryResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: summaryPrompt,
    });

    const summary = summaryResponse.text ?? undefined;

    return NextResponse.json({
      config: validatedConfig,
      markets: markets.slice(0, 20),
      summary,
      clarifyingQuestion: extractedConfig.clarifyingQuestion ?? undefined,
      outOfScope: false,
      fallback: false,
    } satisfies GoalApiResponse);
  } catch (error) {
    console.error("Goal API error:", error);

    // Graceful fallback
    const fallbackConfig = validateGoalConfig(undefined);
    const markets = rankMarkets(countries, fallbackConfig);
    return NextResponse.json({
      fallback: true,
      message: "AI assistant encountered an error; using default settings.",
      config: fallbackConfig,
      markets: markets.slice(0, 20),
    } satisfies GoalApiResponse);
  }
}
