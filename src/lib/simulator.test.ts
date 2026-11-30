import { describe, it } from "node:test";
import assert from "node:assert/strict";
import countriesJson from "../data/countries.json" with { type: "json" };
import sliderModelJson from "../data/slider_model.json" with { type: "json" };
import { clampScenarioValue, simulateScenario } from "./simulator.ts";
import type { CountryRecord, SliderModel } from "./types";

const countries = countriesJson as CountryRecord[];
const model = sliderModelJson as unknown as SliderModel;

describe("What-if country comparison", () => {
  it("shows about a 15% pattern for Nigeria with 10 more internet points", () => {
    const nigeria = countries.find((country) => country.iso3 === "NGA");
    assert.ok(nigeria, "Nigeria must exist in countries.json");

    const result = simulateScenario(nigeria, model, {
      ...nigeria.slider_base,
      internet_users_pct: nigeria.slider_base.internet_users_pct + 10,
      incomePctChange: 0,
    });

    assert.ok(Math.abs(result.expectedPctChange - 15) < 0.5);
    assert.ok(result.scenarioRangeHigh > result.baselineRangeHigh);
  });

  it("clamps a slider to the bounds in slider_model.json", () => {
    assert.equal(clampScenarioValue("internet_users_pct", 110, model), 100);
  });
});
