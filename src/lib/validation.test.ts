import { describe, it } from "node:test";
import assert from "node:assert/strict";

import goalSpecJson from "../data/goal_spec.json" with { type: "json" };
import {
  VALID_CLIMATE_WEIGHTS,
  VALID_GOAL_TYPES,
  VALID_INCOME_BANDS,
  VALID_REGIONS,
} from "./validation.ts";
import type { GoalSpec } from "./types";

const goalSpec = goalSpecJson as GoalSpec;

describe("goal form options", () => {
  it("uses the goal types and filters from goal_spec.json", () => {
    assert.deepEqual(VALID_GOAL_TYPES, Object.keys(goalSpec.goal_types));
    assert.deepEqual(VALID_REGIONS, goalSpec.filters.region);
    assert.deepEqual(VALID_INCOME_BANDS, goalSpec.filters.income_band);
    assert.deepEqual(VALID_CLIMATE_WEIGHTS, goalSpec.filters.climate_weight);
  });
});
