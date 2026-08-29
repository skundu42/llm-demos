import { GLOSSARY } from "@/lib/glossary";

export function InfoTerm({ term, compact = false }: { term: string; compact?: boolean }) {
  const definition = GLOSSARY[term];
  if (!definition) return null;
  return (
    <details className={`info-term${compact ? " compact" : ""}`}>
      <summary aria-label={`Learn what ${term} means`}>i</summary>
      <div role="note">
        <strong>{term}</strong>
        <p>{definition}</p>
      </div>
    </details>
  );
}
