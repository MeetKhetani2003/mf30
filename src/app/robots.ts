import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://mission3f.org").replace(/\/$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/about", "/mission-3f", "/students", "/road-safety", "/events", "/gallery", "/volunteer", "/contact", "/llms.txt"],
        disallow: ["/admin/", "/api/", "/portal/", "/coordinator/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
