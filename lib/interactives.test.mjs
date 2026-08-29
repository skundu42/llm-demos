import assert from "node:assert/strict";
import test from "node:test";
import { attentionWeights, entropy, nearest, pickByThreshold, softmax, vectorAnalogy } from "./interactives.mjs";

test("interactive math stays normalized and ordered", () => {
  assert.ok(Math.abs(softmax([2, 1, 0], 0.7).reduce((a, b) => a + b) - 1) < 1e-12);
  assert.deepEqual(nearest([{ id: "a", x: 0, y: 0 }, { id: "b", x: 1, y: 0 }, { id: "c", x: 4, y: 0 }], "a", 1).map(({ id }) => id), ["b"]);
  assert.ok(Math.abs(attentionWeights(1, 4).reduce((a, b) => a + b) - 1) < 1e-12);
});

test("sampling and vector analogy produce meaningful results", () => {
  assert.equal(pickByThreshold([0.6, 0.3, 0.1], 0.75), 1);
  assert.ok(entropy([0.5, 0.5]) > entropy([0.9, 0.1]));
  const result = vectorAnalogy([
    { id: "king", x: 7, y: 2 }, { id: "prince", x: 6, y: 4 },
    { id: "princess", x: 8, y: 5 }, { id: "queen", x: 9, y: 3 },
  ], "king", "prince", "princess");
  assert.equal(result.match.id, "queen");
});
