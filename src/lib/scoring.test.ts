import { describe, it } from "node:test";
import assert from "node:assert/strict";

import countriesJson from "../data/countries.json" with { type: "json" };
import goalSpecJson from "../data/goal_spec.json" with { type: "json" };
import { rankMarkets } from "./scoring.ts";
import { DEFAULT_GOAL_CONFIG } from "./validation.ts";
import type { CountryRecord, GoalConfig, GoalSpec } from "./types";

const countries = countriesJson as CountryRecord[];
const goalSpec = goalSpecJson as GoalSpec;

function countryByIso(iso3: string): CountryRecord {
  const country = countries.find((record) => record.iso3 === iso3);
  assert.ok(country, `${iso3} missing from countries.json`);
  return country;
}

function makeCountry(overrides: Partial<CountryRecord> = {}): CountryRecord {
  return {
    ...countryByIso("NGA"),
    ...overrides,
  };
}

function config(overrides: Partial<GoalConfig> = {}): GoalConfig {
  return { ...DEFAULT_GOAL_CONFIG, ...overrides };
}

describe("rankMarkets", () => {
  it("scores countries with the selected goal_spec weights", () => {
    const nigeria = countryByIso("NGA");
    const weights = goalSpec.goal_types.sme_lending.weights;
    const expectedScore =
      (nigeria.headroom_score * weights.headroom_score +
        nigeria.level_score * weights.level_score +
        nigeria.climate_safety_score * weights.climate_safety_score +
        nigeria.climate_readiness_score * weights.climate_readiness_score +
        nigeria.renewable_score * weights.renewable_score) *
      100;
    const result = rankMarkets([nigeria], config())[0];

    assert.ok(Math.abs(result.score - expectedScore) < 1e-10);
  });

  it("adjusts and normalizes climate dimensions for low, medium, and high", () => {
    const climateOnly = makeCountry({
      headroom_score: 0,
      level_score: 0,
      climate_safety_score: 1,
      climate_readiness_score: 1,
      renewable_score: 1,
    });
    const low = rankMarkets([climateOnly], config({ climateWeight: "low" }))[0];
    const medium = rankMarkets(
      [climateOnly],
      config({ climateWeight: "medium" })
    )[0];
    const high = rankMarkets(
      [climateOnly],
      config({ climateWeight: "high" })
    )[0];

    assert.ok(low.score < medium.score);
    assert.ok(medium.score < high.score);
    assert.ok(Math.abs(medium.score - 45) < 1e-10);
  });

  it("filters by West Africa and the GDP-proxy income band", () => {
    const result = rankMarkets(
      countries,
      config({ region: "west_africa", incomeBand: "low" })
    );

    assert.ok(result.length > 0);
    assert.ok(result.every((market) => market.westAfrica));
    assert.ok(result.every((market) => market.incomeBand === "low"));
    assert.ok(result.some((market) => market.iso3 === "NGA"));
  });

  it("groups by evidence tier without reordering countries within a tier", () => {
    const possibleFirst = makeCountry({
      iso3: "POS",
      tier: "possible",
      headroom_score: 1,
    });
    const strongFirst = makeCountry({
      iso3: "STR1",
      tier: "strong",
      headroom_score: 0,
    });
    const strongSecond = makeCountry({
      iso3: "STR2",
      tier: "strong",
      headroom_score: 1,
    });
    const withinRange = makeCountry({
      iso3: "WIR",
      tier: "within_range",
    });

    const result = rankMarkets(
      [possibleFirst, strongFirst, strongSecond, withinRange],
      config()
    );

    assert.deepEqual(
      result.map((market) => market.iso3),
      ["STR1", "STR2", "POS", "WIR"]
    );
    assert.ok(result[0].score < result[1].score);
    assert.equal("shortlistOrder" in result[0], false);
  });

  it("explains the tier and direction without presenting a precise expected value", () => {
    const belowPeers = rankMarkets(
      [countryByIso("NGA")],
      config()
    )[0];
    const possible = rankMarkets(
      [makeCountry({ tier: "possible" })],
      config()
    )[0];
    const withinRange = rankMarkets(
      [makeCountry({ tier: "within_range" })],
      config()
    )[0];

    assert.match(belowPeers.reason, /Clear headroom vs peers/);
    assert.match(belowPeers.reason, /below the peer benchmark/);
    assert.match(possible.reason, /not proof/);
    assert.match(withinRange.reason, /read nothing into the headroom/);
    assert.equal("expected" in belowPeers, false);
  });

  it("passes Nigeria's benchmark fields through using the MVP smoke values", () => {
    const nigeria = rankMarkets([countryByIso("NGA")], config())[0];

    assert.equal(nigeria.iso3, "NGA");
    assert.equal(nigeria.tier, "clear");
    assert.equal(nigeria.direction, "below_peers");
    assert.ok(nigeria.actual >= 30 && nigeria.actual <= 32);
    assert.ok(nigeria.rangeLow >= 35 && nigeria.rangeLow <= 36);
    assert.ok(nigeria.rangeHigh >= 240 && nigeria.rangeHigh <= 242);
  });
});
