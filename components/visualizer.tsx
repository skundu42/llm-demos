"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DEMOS, getDemoChunks, traceTokens } from "@/lib/demo.mjs";
import { InfoTerm } from "@/components/info-term";

const STEPS = ["Context", "Predict", "Choose", "Continue"];
const delayBySpeed = [720, 340, 100];
type TokenTrace = { step: number; piece: string; tokenId: number; position: number; logit: number; probability: number; cumulativeLogProbability: number; decision: string };

function tokenize(text: string) {
  return text.match(/[\p{L}\p{N}]+|[^\s\p{L}\p{N}]/gu) ?? [];
}

function tokenWeights(token: string) {
  const words = [token || "—", "the", "and", "of"];
  const seed = [...token].reduce((sum, char) => sum + char.codePointAt(0)!, 0);
  const top = 58 + (seed % 24);
  const rest = 100 - top;
  return words.map((word, index) => ({
    word,
    value: index === 0 ? top : index === 1 ? Math.ceil(rest * 0.5) : index === 2 ? Math.ceil(rest * 0.3) : Math.floor(rest * 0.2),
  }));
}

function Circuit({ active }: { active: number }) {
  return (
    <div className="circuit" aria-label={`Generation stage: ${STEPS[active]}`}>
      <svg viewBox="0 0 780 182" role="img">
        <title>Autoregressive generation loop</title>
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" />
          </marker>
        </defs>
        <path className="circuit-path" d="M120 65H246M344 65H470M568 65H625M676 115V151H69V96" markerEnd="url(#arrow)" />
        <g className={active === 0 ? "node active" : "node"}>
          <rect x="20" y="39" width="100" height="54" rx="9" />
          <text x="70" y="62">INPUT</text><text x="70" y="78">TOKENS</text>
        </g>
        <g className={active === 1 ? "node active" : "node"}>
          <rect x="246" y="39" width="98" height="54" rx="9" />
          <text x="295" y="62">COMPUTE</text><text x="295" y="78">WEIGHTS</text>
        </g>
        <g className={active === 2 ? "node active" : "node"}>
          <rect x="470" y="39" width="98" height="54" rx="9" />
          <text x="519" y="62">SELECT</text><text x="519" y="78">TOKEN</text>
        </g>
        <g className={active === 3 ? "node active" : "node"}>
          <path d="M650 17 692 66 650 115 608 66Z" />
          <text x="650" y="62">STOP?</text><text x="650" y="78">LOOP</text>
        </g>
      </svg>
      <div className="circuit-caption"><span>Signal path</span><strong>{STEPS[active]}</strong></div>
    </div>
  );
}

export function Visualizer() {
  const [prompt, setPrompt] = useState(DEMOS[0].prompt);
  const system = "You are a clear, concise teacher.";
  const [promptMode, setPromptMode] = useState<"user" | "system">("user");
  const [response, setResponse] = useState("");
  const [buffered, setBuffered] = useState<string[]>([]);
  const [active, setActive] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [status, setStatus] = useState<"idle" | "playing" | "paused" | "done">("idle");
  const pendingRef = useRef(0);
  const currentText = promptMode === "user" ? prompt : system;
  const inputTokens = useMemo(() => tokenize(`${system} ${prompt}`), [prompt, system]);
  const outputTokens = useMemo(() => tokenize(response), [response]);
  const latestToken = outputTokens.at(-1) ?? "";
  const weights = useMemo(() => tokenWeights(latestToken), [latestToken]);
  const trace = useMemo(() => traceTokens(outputTokens, inputTokens.length, status === "done") as TokenTrace[], [inputTokens.length, outputTokens, status]);
  const latestTrace = trace.at(-1);
  const tokenBytes = latestToken ? [...latestToken].map((character) => character.codePointAt(0)!.toString(16).padStart(2, "0")).join(" ") : "—";

  const reset = useCallback(() => {
    setResponse("");
    setBuffered([]);
    setActive(0);
    setStatus("idle");
    pendingRef.current = 0;
  }, []);

  const generate = useCallback((mode: "playing" | "paused") => {
    if (!prompt.trim()) return;
    reset();
    const chunks = getDemoChunks(prompt);
    pendingRef.current = chunks.length;
    setBuffered(chunks);
    setStatus(chunks.length ? mode : "done");
  }, [prompt, reset]);

  useEffect(() => {
    if (status !== "playing" || buffered.length === 0) return;
    const timer = window.setTimeout(() => {
      const [next, ...rest] = buffered;
      setActive((value) => (value + 1) % 4);
      pendingRef.current -= 1;
      setResponse((text) => text + next);
      setBuffered(rest);
      if (pendingRef.current === 0) setStatus("done");
    }, delayBySpeed[speed]);
    return () => window.clearTimeout(timer);
  }, [buffered, speed, status]);

  const step = () => {
    if (status === "idle" || status === "done") {
      generate("paused");
      return;
    }
    setStatus("paused");
    const [next, ...rest] = buffered;
    if (!next) return;
    setActive((value) => (value + 1) % 4);
    pendingRef.current -= 1;
    setResponse((text) => text + next);
    setBuffered(rest);
    if (pendingRef.current === 0) setStatus("done");
  };

  const play = () => {
    if (status === "idle" || status === "done") generate("playing");
    else setStatus(status === "playing" ? "paused" : "playing");
  };

  const isRunning = status === "playing" || status === "paused";

  return (
    <main className="demo-main">
      <section className="workbench" aria-label="Interactive language model visualizer">
        <div className="workbench-title">
          <div><span>Demo 01</span><div className="compact-title-row"><h1>Token generation loop</h1><InfoTerm term="Autoregressive generation" compact /></div></div>
          <p>Run the scripted response continuously or advance one model step at a time.</p>
        </div>
        <div className="prompt-panel panel">
          <div className="panel-heading">
            <span className="panel-index">A</span>
            <h2>Set the context</h2>
            <div className="segmented" aria-label="Prompt type">
              <button className={promptMode === "user" ? "selected" : ""} onClick={() => setPromptMode("user")}>User</button>
              <button className={promptMode === "system" ? "selected" : ""} onClick={() => setPromptMode("system")}>System</button>
            </div>
          </div>
          <label htmlFor="prompt">{promptMode === "user" ? "Selected scripted prompt" : "Fixed model behavior"}</label>
          <textarea id="prompt" value={currentText} readOnly />
          <div className="prompt-footer">
            <select aria-label="Example prompts" value="" onChange={(event) => event.target.value && setPrompt(event.target.value)}>
              <option value="">Try an example</option>
              {DEMOS.map(({ prompt }) => <option key={prompt} value={prompt}>{prompt}</option>)}
            </select>
            <span>{currentText.length} chars</span>
          </div>
        </div>

        <div className="response-panel panel">
          <div className="panel-heading">
            <span className="panel-index">B</span>
            <h2>Observe the output</h2>
            <span className={`status ${status}`}>{status === "idle" ? "Ready" : status}</span>
          </div>
          <div className="response-copy" aria-live="polite">
            {response || <span>Response will assemble here, token by token.</span>}
            {isRunning && <i className="cursor" />}
          </div>
          <div className="response-footer"><span>{outputTokens.length} generated tokens</span><span>~{inputTokens.length} context tokens</span></div>
        </div>

        <Circuit active={active} />

        <div className="controls">
          <button className="primary" onClick={play} disabled={!prompt.trim()}>
            <span>{status === "playing" ? "Ⅱ" : "▶"}</span> {status === "playing" ? "Pause" : status === "done" ? "Run again" : response ? "Resume" : "Run loop"}
          </button>
          <button onClick={step} disabled={!prompt.trim()}>Step once</button>
          <button onClick={() => setSpeed((speed + 1) % 3)}>Speed · {speed === 0 ? "Slow" : speed === 1 ? "Normal" : "Fast"}</button>
          <button className="reset" onClick={reset} disabled={!isRunning && !response}>Reset</button>
        </div>
      </section>

      <section className="token-inspector" id="token-trace" aria-label="Per-token execution trace">
        <header className="trace-heading">
          <div><span>Live debugger</span><div className="compact-title-row"><h2>Per-token execution trace</h2><InfoTerm term="Autoregressive generation" compact /></div></div>
          <p>Scripted telemetry illustrates the operations an actual model performs for every generated token.</p>
        </header>

        <div className="trace-pipeline">
          <div><span>01 · Encode</span><strong>{latestToken || "Waiting"}</strong><small>UTF code points · {tokenBytes}</small></div>
          <div><span>02 · Forward pass</span><strong>{latestTrace ? `Position ${latestTrace.position}` : "Waiting"}</strong><small>KV cache · {inputTokens.length + outputTokens.length} occupied slots</small></div>
          <div><span>03 · Project</span><strong>{latestTrace ? `${latestTrace.logit.toFixed(2)} selected logit` : "Waiting"}</strong><small>Hidden state → vocabulary scores</small></div>
          <div><span>04 · Sample</span><strong>{latestTrace ? `${Math.round(latestTrace.probability * 100)}% probability` : "Waiting"}</strong><small>Temperature 0.7 · top candidate selected</small></div>
        </div>

        <div className="trace-table-wrap">
          <table className="trace-table">
            <thead><tr><th>Step</th><th>Decoded piece</th><th>Token ID <InfoTerm term="Token ID" compact /></th><th>Context pos. <InfoTerm term="Context position" compact /></th><th>Logit <InfoTerm term="Logit" compact /></th><th>P(token) <InfoTerm term="Probability" compact /></th><th>Σ log P <InfoTerm term="Cumulative log probability" compact /></th><th>Stop check</th></tr></thead>
            <tbody>
              {trace.map((token, index) => (
                <tr className={index === trace.length - 1 ? "current" : ""} key={`${token.tokenId}-${index}`}>
                  <td>{String(token.step).padStart(3, "0")}</td>
                  <td><strong>{token.piece}</strong></td>
                  <td>{token.tokenId}</td>
                  <td>{token.position}</td>
                  <td>{token.logit.toFixed(2)}</td>
                  <td>{(token.probability * 100).toFixed(1)}%</td>
                  <td>{token.cumulativeLogProbability.toFixed(2)}</td>
                  <td><span className={token.decision === "continue" ? "continue" : "stop"}>{token.decision}</span></td>
                </tr>
              ))}
              {!trace.length && <tr className="empty-row"><td colSpan={8}>Run or step the loop to record its first token.</td></tr>}
            </tbody>
          </table>
        </div>
        <p className="trace-note">Token IDs, logits, and probabilities are deterministic teaching values; the control flow mirrors autoregressive inference.</p>
      </section>

      <section className="inside" id="inside">
        <div className="section-heading">
          <p className="eyebrow">Inside this moment</p>
          <h2>Four beats.<br />One continuous loop.</h2>
        </div>

        <article className={active === 0 ? "stage-card active" : "stage-card"}>
          <span className="stage-number">01</span>
          <div><h3>Context window</h3><p>The prompt and everything generated so far become the model&apos;s working memory.</p></div>
          <div className="token-tray">
            {inputTokens.slice(-12).map((token, index) => <span key={`${token}-${index}`}>{token}</span>)}
            {!inputTokens.length && <em>No tokens yet</em>}
          </div>
          <strong className="metric">{inputTokens.length + outputTokens.length}<small>~ tokens in context</small></strong>
        </article>

        <article className={active === 1 ? "stage-card active" : "stage-card"}>
          <span className="stage-number">02</span>
          <div><h3>Candidate weights</h3><p>The model ranks possible continuations. These bars illustrate the current choice—not hidden model logits.</p></div>
          <div className="weights">
            {weights.map(({ word, value }, index) => <div key={`${word}-${index}`}><span>{word}</span><i><b style={{ width: `${value}%` }} /></i><strong>{value}%</strong></div>)}
          </div>
        </article>

        <article className={active === 2 ? "stage-card active" : "stage-card"}>
          <span className="stage-number">03</span>
          <div><h3>Select a token</h3><p>Sampling turns a weighted possibility into the next concrete piece of the response.</p></div>
          <div className="selected-token"><span>Latest selection</span><strong>{latestToken || "—"}</strong></div>
          <strong className="metric">0.7<small>temperature</small></strong>
        </article>

        <article className={active === 3 ? "stage-card active" : "stage-card"}>
          <span className="stage-number">04</span>
          <div><h3>Stop or continue</h3><p>If the answer is unfinished, the new token joins the context and the whole path runs again.</p></div>
          <div className="decision"><span className={!response ? "" : "on"}>Continue</span><span>Stop</span></div>
          <strong className="metric">{buffered.length}<small>pieces buffered</small></strong>
        </article>
      </section>

      <footer><span>INTERACTIVE LLM DEMOS / AI FIELD NOTES</span><span>Scripted locally for repeatable learning</span></footer>
    </main>
  );
}
