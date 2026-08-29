import assert from "node:assert/strict";
import test from "node:test";
import { DEMOS, getDemoChunks, traceTokens } from "./demo.mjs";

test("scripted output reconstructs exactly", () => {
  assert.equal(getDemoChunks(DEMOS[1].prompt).join(""), DEMOS[1].response);
  assert.equal(getDemoChunks("custom prompt").join(""), DEMOS[0].response);
});

test("token trace is deterministic and accumulates likelihood", () => {
  const trace = traceTokens(["hello", "."], 12, true);
  assert.equal(trace[0].position, 12);
  assert.ok(trace[1].cumulativeLogProbability < trace[0].cumulativeLogProbability);
  assert.equal(trace[1].decision, "end sequence");
});
