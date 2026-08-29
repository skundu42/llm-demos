import Link from "next/link";
import { DEMO_CATALOG } from "@/lib/catalog";

export default function DemosPage() {
  return (
    <main className="catalog-page">
      <div className="catalog-grid">
        {DEMO_CATALOG.map((demo) => (
          <Link href={demo.href} key={demo.slug}>
            <span>{demo.number} · {demo.family}</span>
            <h2>{demo.title}</h2>
            <p>{demo.description}</p>
            <b>Open demo →</b>
          </Link>
        ))}
      </div>
    </main>
  );
}
