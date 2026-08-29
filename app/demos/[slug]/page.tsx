import { notFound } from "next/navigation";
import { AdvancedDemo } from "@/components/advanced-demos";
import { ADVANCED_SLUGS } from "@/lib/catalog";

export function generateStaticParams() {
  return ADVANCED_SLUGS.map((slug) => ({ slug }));
}

export default async function AdvancedDemoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!ADVANCED_SLUGS.includes(slug as never)) notFound();
  return <AdvancedDemo slug={slug} />;
}
