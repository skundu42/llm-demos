import assert from "node:assert/strict";
import test from "node:test";
import { attentionWork, demoTokenize, filterCandidates, quantize, trainingLoss } from "./advanced.mjs";

test("advanced demo calculations preserve their core invariants", () => {
  assert.equal(demoTokenize("Hello, world!").length, 4);
  const kept = filterCandidates([{ token: "a", probability: 0.6 }, { token: "b", probability: 0.3 }, { token: "c", probability: 0.1 }], 3, 0.8);
  assert.deepEqual(kept.map(({ token }) => token), ["a", "b"]);
  assert.ok(Math.abs(kept.reduce((sum, item) => sum + item.normalized, 0) - 1) < 1e-12);
  assert.ok(attentionWork(10, true) < attentionWork(10, false));
  assert.notDeepEqual(quantize([-1, -0.2, 0.4, 1], 2), [-1, -0.2, 0.4, 1]);
  assert.ok(trainingLoss(10) < trainingLoss(0));
});
