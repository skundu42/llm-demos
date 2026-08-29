"use client";

import { useMemo, useState } from "react";
import { DemoFrame } from "@/components/demo-frame";
import { InfoTerm } from "@/components/info-term";
import { attentionWork, demoTokenize, filterCandidates, quantize, trainingLoss } from "@/lib/advanced.mjs";

type TokenPiece = { piece: string; id: number; bytes: number[] };
type Candidate = { token: string; probability: number; normalized?: number };

function Lab({ children, visual }: { children: React.ReactNode; visual: React.ReactNode }) {
  return <section className="advanced-lab"><div className="advanced-controls">{children}</div><div className="advanced-visual">{visual}</div></section>;
}

function TokenizerDemo() {
  const [text, setText] = useState("Tokenization turns text into pieces a model can process.");
  const [selected, setSelected] = useState(0);
  const tokens = useMemo(() => demoTokenize(text) as TokenPiece[], [text]);
  const token = tokens[Math.min(selected, Math.max(0, tokens.length - 1))];
  return <DemoFrame number="05" title="Tokenizer playground" description="Edit the sentence, then inspect the model-readable pieces hiding beneath the text.">
    <Lab visual={<><div className="token-ribbon">{tokens.map((item, index) => <button className={selected === index ? "selected" : ""} key={`${item.id}-${index}`} onClick={() => setSelected(index)}><b>{item.piece.replaceAll(" ", "·")}</b><span>{item.id}</span></button>)}</div><div className="token-anatomy"><span>Selected piece</span><strong>{token?.piece.replaceAll(" ", "·") || "—"}</strong><dl><div><dt>Token ID <InfoTerm term="Token ID" compact /></dt><dd>{token?.id ?? "—"}</dd></div><div><dt>UTF-8 bytes <InfoTerm term="UTF-8 bytes" compact /></dt><dd>{token?.bytes.join(" ") || "—"}</dd></div><div><dt>Characters</dt><dd>{token?.piece.length ?? 0}</dd></div></dl></div></>}>
      <label className="lab-label" htmlFor="tokenizer-input">Input text</label><textarea className="lab-textarea" id="tokenizer-input" value={text} onChange={(event) => { setText(event.target.value); setSelected(0); }} />
      <div className="metric-stack"><div><span>Characters</span><strong>{text.length}</strong></div><div><span>Tokens</span><strong>{tokens.length}</strong></div><div><span>Chars / token</span><strong>{tokens.length ? (text.length / tokens.length).toFixed(1) : "0"}</strong></div></div>
      <p>Whitespace often becomes part of the next token. Click any piece to inspect its deterministic teaching ID and bytes.</p>
    </Lab>
  </DemoFrame>;
}

const samplingCandidates: Candidate[] = [
  { token: "the", probability: .38 }, { token: "a", probability: .23 }, { token: "this", probability: .16 },
  { token: "one", probability: .11 }, { token: "every", probability: .07 }, { token: "some", probability: .05 },
];

function SamplingDemo() {
  const [topK, setTopK] = useState(5);
  const [topP, setTopP] = useState(.8);
  const [sample, setSample] = useState("the");
  const [turn, setTurn] = useState(0);
  const pool = useMemo(() => filterCandidates(samplingCandidates, topK, topP) as Array<Required<Candidate>>, [topK, topP]);
  const choose = () => { const thresholds = [.18, .62, .88, .35]; let sum = 0; const threshold = thresholds[turn % thresholds.length]; const next = pool.find((item) => (sum += item.normalized) >= threshold) ?? pool[0]; setSample(next.token); setTurn(turn + 1); };
  return <DemoFrame number="06" title="Top-k & top-p sampling" description="Trim the probability tail, renormalize what remains, then sample from the surviving tokens.">
    <Lab visual={<><div className="sampling-context">Once upon <strong>{sample}</strong></div><div className="gate-chart">{samplingCandidates.map((item) => { const kept = pool.find(({ token }) => token === item.token); return <div className={kept ? "kept" : "cut"} key={item.token}><span>{item.token}</span><i><b style={{ width: `${item.probability * 100}%` }} /></i><strong>{kept ? `${Math.round(kept.normalized * 100)}%` : "cut"}</strong></div>; })}</div><div className="gate-summary"><span>{pool.length} of {samplingCandidates.length} candidates survive</span><b>Probabilities renormalized to 100%</b></div></>}>
      <label className="lab-range">Top-k <strong>{topK}</strong><input type="range" min="1" max="6" value={topK} onChange={(event) => setTopK(Number(event.target.value))} /></label>
      <label className="lab-range">Top-p <strong>{topP.toFixed(2)}</strong><input type="range" min="0.2" max="1" step="0.05" value={topP} onChange={(event) => setTopP(Number(event.target.value))} /></label>
      <p>Top-k caps the number of choices. Top-p keeps the smallest set whose original probability reaches the threshold.</p><button className="lab-button" onClick={choose}>Sample from filtered pool</button>
    </Lab>
  </DemoFrame>;
}

function KvCacheDemo() {
  const [tokens, setTokens] = useState(24);
  const [cached, setCached] = useState(true);
  const work = attentionWork(tokens, cached) as number;
  const uncached = attentionWork(tokens, false) as number;
  return <DemoFrame number="07" title="KV cache" description="Grow a sequence and compare repeated attention work with and without cached keys and values.">
    <Lab visual={<><div className="cache-grid">{Array.from({ length: 64 }, (_, index) => <i className={index < tokens ? index < 8 ? "prompt" : "generated" : "empty"} key={index}><span>{index + 1}</span></i>)}</div><div className="cache-flow"><div>Current token <b>{tokens}</b></div><span>reads</span><div>Cached K/V slots <b>{tokens - 1}</b></div><span>then writes</span><div>One new slot <b>+1</b></div></div></>}>
      <label className="lab-range">Sequence length <strong>{tokens}</strong><input type="range" min="8" max="64" value={tokens} onChange={(event) => setTokens(Number(event.target.value))} /></label>
      <div className="toggle-row"><span>Reuse previous K/V states</span><button className={cached ? "on" : ""} onClick={() => setCached(!cached)}>{cached ? "Cache on" : "Cache off"}</button></div>
      <div className="metric-stack"><div><span>Attention work</span><strong>{work}</strong></div><div><span>Without cache</span><strong>{uncached}</strong></div><div><span>Work avoided</span><strong>{Math.round((1 - work / uncached) * 100)}%</strong></div></div>
      <p>The cache trades memory for speed: earlier key/value projections are stored instead of recomputed for every new token.</p>
    </Lab>
  </DemoFrame>;
}

const transformerStages = [
  ["Embed", "Token ID becomes a dense vector.", [0.2, -.7, .4, .9]],
  ["Self-attention", "The token mixes information from its context.", [.5, -.2, .7, .3]],
  ["Add & norm", "A residual path preserves the earlier representation.", [.6, -.5, .8, .7]],
  ["MLP", "A nonlinear network transforms features independently.", [-.1, .8, .6, .4]],
  ["Residual output", "The block emits an updated token representation.", [.5, .3, .9, .8]],
] as const;

function TransformerDemo() {
  const [stage, setStage] = useState(0);
  const current = transformerStages[stage];
  return <DemoFrame number="08" title="Transformer block" description="Step one token through the operations repeated throughout a transformer model.">
    <Lab visual={<><div className="transformer-flow">{transformerStages.map(([name], index) => <button className={index === stage ? "active" : index < stage ? "done" : ""} key={name} onClick={() => setStage(index)}><span>{String(index + 1).padStart(2, "0")}</span><b>{name}</b>{index < transformerStages.length - 1 && <i>→</i>}</button>)}</div><div className="vector-view"><span>Residual stream vector</span><div>{current[2].map((value, index) => <i key={index} style={{ height: `${Math.abs(value) * 100}%` }} className={value < 0 ? "negative" : ""}><b>{value}</b></i>)}</div></div></>}>
      <span className="lab-kicker">Active operation · {stage + 1}/{transformerStages.length}</span><h2 className="lab-operation">{current[0]}</h2><p>{current[1]}</p>
      <div className="formula-box">{stage === 1 ? "softmax(QKᵀ / √d) · V" : stage === 2 ? "LayerNorm(x + Attention(x))" : stage === 3 ? "GELU(xW₁ + b₁)W₂ + b₂" : stage === 4 ? "LayerNorm(x + MLP(x))" : "Embedding[token_id] + position"}</div>
      <button className="lab-button" onClick={() => setStage((stage + 1) % transformerStages.length)}>Advance one operation</button>
    </Lab>
  </DemoFrame>;
}

const ragQueries = [
  { query: "When was the first transformer paper published?", docs: [["Attention Is All You Need", .96], ["BERT paper", .64], ["GPT-2 report", .51]], answer: "The Transformer architecture was introduced in 2017." },
  { query: "What does RAG stand for?", docs: [["RAG overview", .94], ["Vector databases", .72], ["Prompt engineering", .44]], answer: "RAG stands for Retrieval-Augmented Generation." },
  { query: "Why use a vector database?", docs: [["Semantic search guide", .91], ["Database indexes", .68], ["Model serving", .39]], answer: "It retrieves semantically similar records by comparing embedding vectors." },
];

function RagDemo() {
  const [queryIndex, setQueryIndex] = useState(0);
  const [stage, setStage] = useState(0);
  const data = ragQueries[queryIndex];
  return <DemoFrame number="09" title="RAG pipeline" description="Move a question through retrieval, context assembly, and grounded generation.">
    <Lab visual={<div className="rag-lanes"><div className="rag-query"><span>Query</span><strong>{data.query}</strong></div><div className={stage >= 1 ? "rag-docs active" : "rag-docs"}>{data.docs.map(([title, score], index) => <div className={stage >= 1 && index < 2 ? "selected" : ""} key={title}><b>{Math.round(Number(score) * 100)}%</b><span>{title}</span></div>)}</div><div className={stage >= 2 ? "rag-answer active" : "rag-answer"}><span>Grounded answer</span><strong>{stage >= 2 ? data.answer : "Waiting for retrieved context…"}</strong>{stage >= 2 && <small>Sources: {data.docs.slice(0, 2).map(([title]) => title).join(" · ")}</small>}</div></div>}>
      <label className="lab-label" htmlFor="rag-query">Question</label><select className="lab-select" id="rag-query" value={queryIndex} onChange={(event) => { setQueryIndex(Number(event.target.value)); setStage(0); }}>{ragQueries.map(({ query }, index) => <option key={query} value={index}>{query}</option>)}</select>
      <div className="pipeline-status"><span className={stage >= 0 ? "active" : ""}>Embed query</span><span className={stage >= 1 ? "active" : ""}>Retrieve</span><span className={stage >= 2 ? "active" : ""}>Generate</span></div>
      <p>{stage === 0 ? "The question becomes an embedding used for semantic search." : stage === 1 ? "The two strongest documents are inserted into the prompt." : "The answer cites only facts available in the selected context."}</p>
      <button className="lab-button" onClick={() => setStage(Math.min(2, stage + 1))}>{stage === 0 ? "Retrieve documents" : stage === 1 ? "Generate grounded answer" : "Answer grounded"}</button>
    </Lab>
  </DemoFrame>;
}

const expertNames = ["Syntax", "Facts", "Code", "Math", "Style", "Planning", "Translation", "Commonsense"];
function MoeDemo() {
  const [token, setToken] = useState("calculate");
  const scores = useMemo(() => { const seed = [...token].reduce((sum, character) => sum + character.codePointAt(0)!, 0); const raw = expertNames.map((_, index) => 1 + ((seed * (index + 3)) % 17)); const total = raw.reduce((sum, value) => sum + value, 0); return raw.map((value, index) => ({ name: expertNames[index], value: value / total })).sort((a, b) => b.value - a.value); }, [token]);
  const active = new Set(scores.slice(0, 2).map(({ name }) => name));
  return <DemoFrame number="10" title="Expert routing" description="See a sparse Mixture-of-Experts layer choose two specialized networks for each token.">
    <Lab visual={<><div className="router-line"><span>Token</span><strong>{token}</strong><i>router softmax → top 2</i></div><div className="expert-grid">{expertNames.map((name) => { const score = scores.find((item) => item.name === name)!.value; return <div className={active.has(name) ? "active" : ""} key={name}><span>{name}</span><strong>{Math.round(score * 100)}%</strong><i><b style={{ width: `${score * 500}%` }} /></i></div>; })}</div></>}>
      <span className="control-label">Route a token</span><div className="word-picker">{["calculate", "translate", "function", "beautiful", "because"].map((word) => <button className={word === token ? "selected" : ""} key={word} onClick={() => setToken(word)}>{word}</button>)}</div>
      <div className="metric-stack"><div><span>Total experts</span><strong>8</strong></div><div><span>Activated</span><strong>2</strong></div><div><span>Compute used</span><strong>25%</strong></div></div>
      <p>The router evaluates every expert but sends the token through only the highest-scoring two, saving compute.</p>
    </Lab>
  </DemoFrame>;
}

const weights = [-1, -.72, -.44, -.18, .08, .31, .57, .83, 1];
function QuantizationDemo() {
  const [bits, setBits] = useState(8);
  const values = quantize(weights, bits) as number[];
  const error = Math.sqrt(values.reduce((sum, value, index) => sum + (value - weights[index]) ** 2, 0) / values.length);
  return <DemoFrame number="11" title="Quantization" description="Reduce weight precision and inspect the memory savings and numerical distortion.">
    <Lab visual={<><div className="precision-matrix"><div><span>Original FP16</span>{weights.map((value, index) => <i key={index} style={{ background: `rgba(236,91,56,${(value + 1) / 2})` }}>{value.toFixed(2)}</i>)}</div><div><span>{bits === 16 ? "FP16 copy" : `INT${bits} quantized`}</span>{values.map((value, index) => <i key={index} style={{ background: `rgba(236,91,56,${(value + 1) / 2})` }}>{value.toFixed(2)}</i>)}</div></div><div className="quant-delta"><span>Quantization error by weight</span>{values.map((value, index) => <i key={index} style={{ height: `${Math.abs(value - weights[index]) * 500 + 2}px` }} />)}</div></>}>
      <span className="control-label">Numerical format</span><div className="precision-picker">{[16, 8, 4].map((value) => <button className={bits === value ? "selected" : ""} key={value} onClick={() => setBits(value)}>{value === 16 ? "FP16" : `INT${value}`}</button>)}</div>
      <div className="metric-stack"><div><span>Model memory</span><strong>{bits === 16 ? "14.0" : bits === 8 ? "7.0" : "3.5"} GB</strong></div><div><span>Compression</span><strong>{16 / bits}×</strong></div><div><span>RMSE</span><InfoTerm term="RMSE" compact /><strong>{error.toFixed(3)}</strong></div></div>
      <p>Fewer bits mean fewer representable values. The model gets smaller, but each weight moves to a coarser level.</p>
    </Lab>
  </DemoFrame>;
}

function FineTuningDemo() {
  const [epoch, setEpoch] = useState(0);
  const losses = Array.from({ length: 11 }, (_, index) => trainingLoss(index) as number);
  const preferred = 28 + epoch * 6.2;
  const points = losses.map((loss, index) => `${index * 10},${95 - (1 - loss / losses[0]) * 75}`).join(" ");
  return <DemoFrame number="12" title="Fine-tuning" description="Advance training epochs and watch task loss reshape the model’s preferred response.">
    <Lab visual={<><div className="loss-chart"><span>Training loss</span><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points={points} /><line x1={epoch * 10} x2={epoch * 10} y1="10" y2="95" /></svg><strong>{losses[epoch].toFixed(3)}</strong></div><div className="prediction-shift"><span>Response preference</span><div><b style={{ width: `${preferred}%` }}>Domain format · {Math.round(preferred)}%</b></div><div><b style={{ width: `${100 - preferred}%` }}>Generic format · {Math.round(100 - preferred)}%</b></div></div></>}>
      <label className="lab-range">Training epoch <strong>{epoch} / 10</strong><input type="range" min="0" max="10" value={epoch} onChange={(event) => setEpoch(Number(event.target.value))} /></label>
      <div className="precision-picker">{[0, 5, 10].map((value) => <button className={epoch === value ? "selected" : ""} key={value} onClick={() => setEpoch(value)}>Epoch {value}</button>)}</div>
      <div className="metric-stack"><div><span>Loss</span><strong>{losses[epoch].toFixed(3)}</strong></div><div><span>Examples seen</span><strong>{epoch * 240}</strong></div><div><span>Learning rate</span><InfoTerm term="Learning rate" compact /><strong>2e-5</strong></div></div>
      <p>The fixed curve illustrates supervised fine-tuning: repeated examples shift probability toward the target behavior.</p>
    </Lab>
  </DemoFrame>;
}

const demos: Record<string, () => React.ReactNode> = {
  tokenizer: TokenizerDemo, sampling: SamplingDemo, "kv-cache": KvCacheDemo, transformer: TransformerDemo,
  rag: RagDemo, moe: MoeDemo, quantization: QuantizationDemo, "fine-tuning": FineTuningDemo,
};

export function AdvancedDemo({ slug }: { slug: string }) {
  const Demo = demos[slug];
  return Demo ? <Demo /> : null;
}
