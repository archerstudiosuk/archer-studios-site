import type { MetadataRoute } from "next";
import { abs } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const isProd = process.env.VERCEL_ENV === "production" || !process.env.VERCEL_ENV;
  return {
    rules: isProd
      ? { userAgent: "*", allow: "/", disallow: ["/api/", "/book/confirmed"] }
      : { userAgent: "*", disallow: "/" },
    sitemap: abs("/sitemap.xml"),
  };
}
