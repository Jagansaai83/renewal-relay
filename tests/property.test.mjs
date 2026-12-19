import test from "node:test";
import assert from "node:assert/strict";
import * as fc from "fast-check";
import { evidencePlan, validateNetwork } from "../app/runtime.mjs";
import { buildHandoff, validateHandoff } from "../app/grounding.mjs";
test("1000 generated valid accounts: priority matches count and handoff drops private fields", () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 0, max: 3650 }),
      fc.integer({ min: 0, max: 100 }),
      fc.integer({ min: 0, max: 10000 }),
      fc.constantFrom("Positive", "Neutral", "Concerned", "Unknown"),
      (days, usage, cases, sentiment) => {
        const plan = evidencePlan({
          name: "PRIVATE_ACCOUNT_MARKER",
          days,
          usage,
          cases,
          sentiment,
        });
        const points = plan.evidence.filter((e) => e.flag).length;
        assert.equal(
          plan.priority,
          points >= 3 ? "High" : points >= 1 ? "Moderate" : "Routine",
        );
        const handoff = buildHandoff(plan);
        assert.equal(validateHandoff(handoff), true);
        assert.ok(!JSON.stringify(handoff).includes("PRIVATE_ACCOUNT_MARKER"));
      },
    ),
    { numRuns: 1000, seed: 24680 },
  );
});
test("100 generated cyclic graphs fail validation", () => {
  fc.assert(
    fc.property(fc.integer({ min: 2, max: 20 }), (n) => {
      const tools = Array.from({ length: n }, (_, i) => ({
        name: "a" + i,
        function: { description: "Test" },
        instructions: "Test",
        tools: ["a" + ((i + 1) % n)],
      }));
      assert.throws(() => validateNetwork({ tools }, "a0"), /Cyclic/);
    }),
    { numRuns: 100, seed: 13579 },
  );
});
