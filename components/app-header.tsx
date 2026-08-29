import Link from "next/link";

const demos = [
  ["All demos", "/"],
  ["Token loop", "/token-loop"],
  ["Sampling", "/demos/sampling"],
  ["Attention", "/attention"],
];

export function AppHeader() {
  return (
    <header className="topbar">
      <Link className="brand" href="/" aria-label="Interactive LLM Demos home">
        <span className="brand-mark">LLM</span>
        <span>Interactive LLM Demos</span>
      </Link>
      <nav aria-label="AI visualizations">
        {demos.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
      </nav>
    </header>
  );
}
