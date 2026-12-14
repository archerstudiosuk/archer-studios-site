import type { MetadataRoute } from "next";
import { classes } from "@/content/classes";
import { abs } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/classes", "/book", "/about", "/faq", "/music-production-lessons-salisbury", "/terms", "/privacy"];
  return [
    ...pages.map((path) => ({
      url: abs(path),
      changeFrequency: "monthly" as const,
      priority: path === "/" ? 1 : path.startsWith("/terms") || path.startsWith("/privacy") ? 0.2 : 0.7,
    })),
    ...classes.flatMap((c) => [
      { url: abs(`/classes/${c.slug}`), changeFrequency: "monthly" as const, priority: 0.8 },
      { url: abs(`/book/${c.slug}`), changeFrequency: "daily" as const, priority: 0.6 },
    ]),
  ];
}
