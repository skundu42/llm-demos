import { DEMO_GUIDES } from "@/lib/catalog";
import { InfoTerm } from "@/components/info-term";

export function DemoFrame({ number, title, description, children }: { number: string; title: string; description: string; children: React.ReactNode }) {
  const guide = DEMO_GUIDES[title];
  return (
    <main className="instrument-page">
      <header className="instrument-title">
        <span>Demo {number}</span>
        <div><div className="title-term"><h1>{title}</h1><InfoTerm term={title} /></div><p>{description}</p></div>
      </header>
      {guide && <aside className="demo-guide" aria-label={`How to use the ${title} demo`}>
        <div><span>What this shows</span><p>{guide.what}</p></div>
        <div><span>Try this</span><p>{guide.interaction}</p></div>
        <div><span>Key takeaway</span><p>{guide.takeaway}</p></div>
      </aside>}
      {children}
    </main>
  );
}
