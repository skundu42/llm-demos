"use client";

import { useMemo, useState } from "react";
import { attentionWeights, entropy, nearest, pickByThreshold, softmax, vectorAnalogy } from "@/lib/interactives.mjs";
import { DemoFrame } from "@/components/demo-frame";
import { InfoTerm } from "@/components/info-term";

const candidates = [
  { token: "precise", logit: 2.4 },
  { token: "unexpected", logit: 1.6 },
  { token: "gentle", logit: 1.2 },
  { token: "wild", logit: 0.8 },
  { token: "quiet", logit: 0.2 },
];

type Point = { id: string; x: number; y: number; group: string };

const points: Point[] = [
  { id: "king", x: 73, y: 25, group: "royal" }, { id: "queen", x: 82, y: 36, group: "royal" },
  { id: "prince", x: 68, y: 42, group: "royal" }, { id: "princess", x: 78, y: 50, group: "royal" },
  { id: "apple", x: 22, y: 28, group: "food" }, { id: "pear", x: 29, y: 35, group: "food" },
  { id: "orange", x: 18, y: 43, group: "food" }, { id: "car", x: 42, y: 72, group: "machine" },
  { id: "truck", x: 50, y: 79, group: "machine" }, { id: "bicycle", x: 34, y: 82, group: "machine" },
];

const sentence = ["The", "cat", "sat", "on", "the", "warm", "mat"];

export function TemperatureDemo() {
  const [temperature, setTemperature] = useState(0.7);
  const [samples, setSamples] = useState(["precise"]);
  const [turn, setTurn] = useState(0);
  const probabilities = useMemo(() => softmax(candidates.map(({ logit }) => logit), temperature) as number[], [temperature]);
  const sample = samples.at(-1)!;
  const diversity = entropy(probabilities) as number;

  const choose = () => {
    const thresholds = [0.08, 0.42, 0.71, 0.91, 0.26, 0.58];
    const next = candidates[pickByThreshold(probabilities, thresholds[turn % thresholds.length]) as number].token;
    setSamples((history) => [...history.slice(-7), next]);
    setTurn(turn + 1);
  };

  return (
    <DemoFrame number="02" title="Temperature" description="Change one number and watch the model move from predictable to adventurous.">
      <section className="instrument-grid temperature-demo">
        <div className="control-bay">
          <label htmlFor="temperature">Temperature <strong>{temperature.toFixed(1)}</strong></label>
          <input id="temperature" type="range" min="0.2" max="2" step="0.1" value={temperature} onChange={(event) => setTemperature(Number(event.target.value))} />
          <div className="range-labels"><span>Focused</span><span>Exploratory</span></div>
          <div className="preset-row" aria-label="Temperature presets">
            {[{ label: "Focused", value: 0.3 }, { label: "Balanced", value: 0.7 }, { label: "Creative", value: 1.4 }].map(({ label, value }) => <button className={temperature === value ? "selected" : ""} key={label} onClick={() => setTemperature(value)}>{label}</button>)}
          </div>
          <p>Lower values sharpen the ranking. Higher values flatten it, giving unlikely tokens more room.</p>
          <button className="lab-button" onClick={choose}>Sample next token</button>
          <div className="diversity-meter"><span>Distribution entropy</span><InfoTerm term="Distribution entropy" compact /><strong>{diversity.toFixed(2)} bits</strong><i><b style={{ width: `${(diversity / Math.log2(candidates.length)) * 100}%` }} /></i></div>
        </div>
        <div className="chart-bay">
          <div className="sentence-preview">The scientist gave a <strong>{sample}</strong> answer.</div>
          <div className="probability-chart">
            {candidates.map(({ token }, index) => <div key={token} className={sample === token ? "chosen" : ""}><span>{token}</span><i><b style={{ width: `${probabilities[index] * 100}%` }} /></i><strong>{Math.round(probabilities[index] * 100)}%</strong></div>)}
          </div>
          <div className="sample-history"><span>Recent samples</span><div>{samples.map((token, index) => <b key={`${token}-${index}`}>{token}</b>)}</div></div>
        </div>
      </section>
    </DemoFrame>
  );
}

export function EmbeddingsDemo() {
  const [selected, setSelected] = useState("king");
  const neighbors = useMemo(() => nearest(points, selected) as Array<Point & { distance: number }>, [selected]);
  const selectedPoint = points.find(({ id }) => id === selected)!;
  const closeIds = new Set(neighbors.map(({ id }) => id));
  const analogy = vectorAnalogy(points, "king", "prince", "princess") as { x: number; y: number; match: Point & { distance: number } };

  return (
    <DemoFrame number="03" title="Embedding space" description="Select a word to see which meanings live nearby in a tiny two-dimensional map.">
      <section className="instrument-grid embedding-demo">
        <div className="control-bay">
          <span className="control-label">Choose a word</span>
          <div className="word-picker">{points.map(({ id }) => <button className={selected === id ? "selected" : ""} key={id} onClick={() => setSelected(id)}>{id}</button>)}</div>
          <p>Real embeddings use hundreds or thousands of dimensions. This fixed map compresses the idea into two.</p>
          <div className="neighbor-list"><span>Nearest neighbors</span>{neighbors.map(({ id, distance }, index) => <div key={id}><b>0{index + 1}</b><strong>{id}</strong><em>{distance.toFixed(1)} units</em></div>)}</div>
          <div className="analogy-card"><span>Vector arithmetic</span><InfoTerm term="Vector arithmetic" compact /><p><b>king</b> − prince + princess</p><strong>≈ {analogy.match.id}</strong></div>
        </div>
        <div className="map-bay">
          <svg viewBox="0 0 100 100" role="img" aria-label="Two dimensional word embedding map">
            {neighbors.map(({ id, x, y }) => <line key={id} x1={selectedPoint.x} y1={selectedPoint.y} x2={x} y2={y} />)}
            <path className="analogy-vector" d={`M73 25 L68 42 L78 50 L${analogy.x} ${analogy.y}`} />
            <g className="analogy-result"><circle cx={analogy.x} cy={analogy.y} r="2.5" /><text x={analogy.x + 2.5} y={analogy.y - 2}>calculated ≈ {analogy.match.id}</text></g>
            {points.map(({ id, x, y, group }) => <g key={id} className={`${group} ${selected === id ? "selected" : closeIds.has(id) ? "neighbor" : ""}`}><circle cx={x} cy={y} r={selected === id ? 2.8 : 1.8} /><text x={x + 2.5} y={y - 2}>{id}</text></g>)}
          </svg>
          <div className="map-legend"><span>● Concepts cluster by use</span><strong>Selected: {selected}</strong></div>
        </div>
      </section>
    </DemoFrame>
  );
}

export function AttentionDemo() {
  const [query, setQuery] = useState(2);
  const [head, setHead] = useState<"syntax" | "local" | "long-range">("syntax");
  const weights = useMemo(() => attentionWeights(query, sentence.length, head) as number[], [head, query]);
  const headCopy = {
    syntax: "Tracks grammatical relationships between words.",
    local: "Concentrates on the current token and nearby context.",
    "long-range": "Connects distant tokens across the sequence.",
  };

  return (
    <DemoFrame number="04" title="Attention map" description="Pick a token and inspect how strongly it looks at every other token in the sentence.">
      <section className="instrument-grid attention-demo">
        <div className="control-bay">
          <span className="control-label">Attention head</span>
          <div className="head-picker">{(["syntax", "local", "long-range"] as const).map((name) => <button className={head === name ? "selected" : ""} key={name} onClick={() => setHead(name)}>{name}</button>)}</div>
          <p className="head-copy">{headCopy[head]}</p>
          <span className="control-label">Query token</span>
          <div className="sentence-tokens">{sentence.map((token, index) => <button className={query === index ? "selected" : ""} key={`${token}-${index}`} onClick={() => setQuery(index)}>{token}</button>)}</div>
          <p>Switch heads or tokens to see how the same sequence can produce different attention patterns.</p>
          <div className="attention-readout"><span>Strongest connection</span><strong>{sentence[query]} → {sentence[weights.indexOf(Math.max(...weights))]}</strong></div>
        </div>
        <div className="matrix-bay">
          <div className="matrix-label">Keys →</div>
          <div className="attention-matrix" style={{ gridTemplateColumns: `repeat(${sentence.length}, 1fr)` }}>
            {sentence.map((token, index) => <span className="matrix-token" key={`${token}-${index}`}>{token}</span>)}
            {sentence.flatMap((_, row) => (attentionWeights(row, sentence.length, head) as number[]).map((weight, column) => <button key={`${row}-${column}`} className={row === query ? "active-row" : ""} onClick={() => setQuery(row)} style={{ background: `rgba(236, 91, 56, ${0.08 + weight * 2.2})` }} aria-label={`${sentence[row]} attends ${Math.round(weight * 100)} percent to ${sentence[column]}`}>{Math.round(weight * 100)}</button>))}
          </div>
          <div className="matrix-foot"><span>Rows are queries</span><span>Darker = stronger attention</span></div>
        </div>
      </section>
    </DemoFrame>
  );
}
