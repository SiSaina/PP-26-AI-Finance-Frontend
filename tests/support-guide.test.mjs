/** Verifies the onboarding order, optional guides and settings link. */
import test from "node:test";
import assert from "node:assert/strict";
import { gettingStarted, optionalGuides } from "../features/support/guides.ts";

test("the required workflow contains five distinct ordered steps", () => {
  assert.deepEqual(gettingStarted.map(guide => guide.title), [
    "Create bank account",
    "Connect your AI provider",
    "Scan a bank statement",
    "Review and import",
    "Done",
  ]);
  assert.equal(gettingStarted[1].href, "/settings/ai-provider");
  assert.equal(gettingStarted[2].href, "/scan");
  assert.equal(gettingStarted[3].href, "/scan");
  assert.ok(gettingStarted[4].steps.some(step => step.includes("authenticated tab")));
});

test("optional instructions cover manual entry, categories and reports", () => {
  assert.deepEqual(optionalGuides.map(guide => guide.href), ["/transactions", "/settings/categories", "/reports", "/salary"]);
  assert.ok([...gettingStarted, ...optionalGuides].every(guide => guide.steps.length > 0 && guide.action));
});
