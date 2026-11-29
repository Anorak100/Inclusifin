import { describe, it } from "node:test";
import assert from "node:assert/strict";

import countriesJson from "../data/countries.json" with { type: "json" };
import {
  computeGapScore,
  computeGreenScore,
  computeTotalScore,
  getPresetDefaults,
  rankMarkets,
} from "./scoring.ts";
import type { CountryRecord, GoalConfig } from "./types";

const countries = countriesJson as unknown as CountryRecord[];
const byIso = (iso3: string) => {
  const c = countries.find((x) => x.iso3 === iso3);
  assert.ok(c, `${iso3} missing from countries.json`);
  return c;
};

function makeCountry(overrides: Partial<CountryRecord> = {}): CountryRecord {
  return {
    iso3: "TST",
    country: "Testland",
    region: "Sub-Saharan Africa",
    subRegion: null,
    incomeGroup: "Lower middle income",
    borrower: { actual: 10, predicted: 10, gap: 0, nYears: 5 },
    ...overrides,
  };
}

function presetConfig(
  preset: GoalConfig["preset"],
  overrides: Partial<GoalConfig> = {}
): GoalConfig {
  return {
    preset,
    region: "ALL",
    incomeGroups: [],
    accessGapWeight: 0.5,
    climateWeight: 0.5,
    minDataYears: 3,
    ...getPresetDefaults(preset),
    ...overrides,
  };
}

describe("computeGapScore", () => {
  const withGap = (gap: number) =>
    makeCountry({ borrower: { actual: 0, predicted: gap, gap, nYears: 5 } });

  it("maps the winsorization bounds to 0 and 100", () => {
    assert.equal(computeGapScore(withGap(-264.58)), 0);
    assert.equal(computeGapScore(withGap(170.83)), 100);
  });

  it("clamps gaps beyond the bounds", () => {
    assert.equal(computeGapScore(withGap(-1000)), 0);
    assert.equal(computeGapScore(withGap(1000)), 100);
  });

  it("is monotonic and linear between bounds", () => {
    const mid = (-264.58 + 170.83) / 2;
    assert.ok(Math.abs(computeGapScore(withGap(mid)) - 50) < 1e-9);
    assert.ok(computeGapScore(withGap(10)) > computeGapScore(withGap(-10)));
  });

  it("treats a missing borrower record as a zero gap", () => {
    const expected = computeGapScore(withGap(0));
    assert.equal(computeGapScore(makeCountry({ borrower: undefined })), expected);
  });
});

describe("computeGreenScore", () => {
  it("returns a neutral 50 with 0% completeness when no indicators exist", () => {
    assert.deepEqual(computeGreenScore(makeCountry()), {
      score: 50,
      completeness: 0,
    });
  });

  it("scores the best possible inputs at 100 and the worst at 0", () => {
    const best = computeGreenScore(
      makeCountry({
        ndGainReadiness: 1,
        renewableEnergyShare: 100,
        informClimateRisk: 0,
        co2PerCapita: 0,
      })
    );
    const worst = computeGreenScore(
      makeCountry({
        ndGainReadiness: 0,
        renewableEnergyShare: 0,
        informClimateRisk: 10,
        co2PerCapita: 40,
      })
    );
    assert.ok(Math.abs(best.score - 100) < 1e-9);
    assert.equal(best.completeness, 100);
    assert.ok(Math.abs(worst.score) < 1e-9);
  });

  it("applies the 0.35/0.30/0.20/0.15 weights", () => {
    // ND-GAIN 0.5 -> 50, renewables 40 -> 40, risk 5 -> 50, CO2 20 -> 50
    const { score } = computeGreenScore(
      makeCountry({
        ndGainReadiness: 0.5,
        renewableEnergyShare: 40,
        informClimateRisk: 5,
        co2PerCapita: 20,
      })
    );
    const expected = 0.35 * 50 + 0.3 * 40 + 0.2 * 50 + 0.15 * 50;
    assert.ok(Math.abs(score - expected) < 1e-9);
  });

  it("renormalizes weights over available indicators and reports completeness", () => {
    const r = computeGreenScore(
      makeCountry({ ndGainReadiness: 0.8, informClimateRisk: 2 })
    );
    // (0.35*80 + 0.20*80) / 0.55 = 80
    assert.ok(Math.abs(r.score - 80) < 1e-9);
    assert.equal(r.completeness, 50);
  });

  it("scores lower climate risk and lower CO2 higher", () => {
    const base = { ndGainReadiness: 0.5, renewableEnergyShare: 50 };
    const clean = computeGreenScore(
      makeCountry({ ...base, informClimateRisk: 2, co2PerCapita: 1 })
    );
    const dirty = computeGreenScore(
      makeCountry({ ...base, informClimateRisk: 8, co2PerCapita: 30 })
    );
    assert.ok(clean.score > dirty.score);
  });

  it("clamps CO2 per capita above the 40t ceiling", () => {
    const a = computeGreenScore(makeCountry({ co2PerCapita: 40 }));
    const b = computeGreenScore(makeCountry({ co2PerCapita: 80 }));
    assert.equal(a.score, b.score);
  });
});

describe("computeTotalScore", () => {
  it("returns the weighted average of gap and green scores", () => {
    assert.ok(Math.abs(computeTotalScore(80, 20, 0.7, 0.3) - 62) < 1e-9);
  });

  it("normalizes weights that do not sum to 1", () => {
    assert.ok(
      Math.abs(
        computeTotalScore(80, 20, 7, 3) - computeTotalScore(80, 20, 0.7, 0.3)
      ) < 1e-9
    );
  });

  it("returns the gap score when only the gap is weighted, and green likewise", () => {
    assert.equal(computeTotalScore(80, 20, 1, 0), 80);
    assert.equal(computeTotalScore(80, 20, 0, 1), 20);
  });

  it("falls back to equal weights when both weights are zero", () => {
    assert.equal(computeTotalScore(80, 20, 0, 0), 50);
  });
});

describe("rankMarkets", () => {
  it("ranks by totalScore descending with sequential ranks", () => {
    const ranked = rankMarkets(countries, presetConfig("market_entry"));
    assert.ok(ranked.length > 0);
    ranked.forEach((m, i) => {
      assert.equal(m.rank, i + 1);
      if (i > 0) assert.ok(ranked[i - 1].totalScore >= m.totalScore);
    });
  });

  it("drops countries without borrower data or with too few data years", () => {
    const list = [
      makeCountry({ iso3: "AAA", borrower: undefined }),
      makeCountry({
        iso3: "BBB",
        borrower: { actual: 1, predicted: 2, gap: 1, nYears: 2 },
      }),
      makeCountry({ iso3: "CCC" }),
    ];
    const ranked = rankMarkets(list, presetConfig("market_entry"));
    assert.deepEqual(
      ranked.map((m) => m.iso3),
      ["CCC"]
    );
  });

  it("filters by region, including the West Africa sub-region", () => {
    const sasia = rankMarkets(
      countries,
      presetConfig("market_entry", { region: "South Asia" })
    );
    assert.ok(sasia.length > 0);
    assert.ok(sasia.every((m) => m.region === "South Asia"));

    const west = rankMarkets(
      countries,
      presetConfig("market_entry", { region: "West Africa" })
    );
    assert.ok(west.length > 0);
    assert.ok(west.every((m) => m.subRegion === "West Africa"));
  });

  it("applies the max climate risk ceiling", () => {
    const ranked = rankMarkets(
      countries,
      presetConfig("market_entry", { maxClimateRisk: 5 })
    );
    assert.ok(ranked.length > 0);
    for (const m of ranked) {
      const risk = byIso(m.iso3).informClimateRisk;
      if (risk != null) assert.ok(risk <= 5, `${m.iso3} risk ${risk}`);
    }
  });

  it("rounds scores to two decimals and passes gap data through", () => {
    const [m] = rankMarkets(
      [makeCountry({ borrower: { actual: 3, predicted: 9, gap: 6, nYears: 4 } })],
      presetConfig("market_entry")
    );
    assert.equal(m.borrowerGap, 6);
    assert.equal(m.borrowerActual, 3);
    assert.equal(m.borrowerPredicted, 9);
    assert.equal(m.totalScore, Math.round(m.totalScore * 100) / 100);
  });
});

describe("emerging-market presets on the panel data", () => {
  const sme = presetConfig("sme_lending", { region: "West Africa" });
  const ranked = rankMarkets(countries, sme);

  it("SME lending defaults weight the gap higher and exclude High income", () => {
    const d = getPresetDefaults("sme_lending");
    assert.ok(d.accessGapWeight! > d.climateWeight!);
    assert.ok(!d.incomeGroups!.includes("High income"));
  });

  it("West Africa / SME lending puts Nigeria at the top of the shortlist", () => {
    assert.ok(ranked.length >= 3);
    assert.equal(ranked[0].iso3, "NGA");
    assert.ok(ranked[0].gapScore > 70);
  });

  it("West Africa / SME lending contains no High income markets", () => {
    assert.ok(ranked.every((m) => m.incomeGroup !== "High income"));
  });

  it("Gulf and East Asian high-income markets are excluded for emerging-market presets", () => {
    const highIncome = ["ARE", "BHR", "KWT", "QAT", "SAU", "SGP", "BRN"];
    for (const code of highIncome) {
      assert.equal(byIso(code).incomeGroup, "High income");
    }
    for (const preset of [
      "sme_lending",
      "digital_finance",
      "green_lending",
    ] as const) {
      const iso = new Set(
        rankMarkets(countries, presetConfig(preset)).map((m) => m.iso3)
      );
      for (const code of highIncome) {
        assert.ok(!iso.has(code), `${code} leaked into ${preset}`);
      }
    }
  });

  it("benchmarking is the preset that keeps high-income markets", () => {
    const iso = new Set(
      rankMarkets(countries, presetConfig("benchmarking")).map((m) => m.iso3)
    );
    assert.ok(["ARE", "SGP", "SAU"].some((c) => iso.has(c)));
  });

  it("Kenya is over-penetrated: negative gap, zero gap score, ranked below Nigeria", () => {
    const kenya = byIso("KEN");
    assert.ok(kenya.borrower!.gap < -300);
    assert.equal(computeGapScore(kenya), 0);

    const ssa = rankMarkets(
      countries,
      presetConfig("sme_lending", { region: "Sub-Saharan Africa" })
    );
    const ken = ssa.find((m) => m.iso3 === "KEN");
    const nga = ssa.find((m) => m.iso3 === "NGA");
    assert.ok(ken && nga);
    assert.ok(ken.borrowerGap < 0);
    assert.equal(ken.gapScore, 0);
    assert.ok(ken.rank > nga.rank);
    const underPenetrated = ssa.filter((m) => m.borrowerGap > 0);
    assert.ok(underPenetrated.length > 0);
    assert.ok(underPenetrated.every((m) => m.gapScore > ken.gapScore));
  });
});
