import type { MetadataRoute } from "next";
import { DEMO_CATALOG } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/demos", ...DEMO_CATALOG.map(({ href }) => href)].map((path) => ({
    url: new URL(path, SITE_URL).href,
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : 0.8,
  }));
}
