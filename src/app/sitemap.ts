import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://mission3f.org").replace(/\/$/, "");
  const now = new Date();

  return [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/students`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${baseUrl}/mission-3f`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${baseUrl}/road-safety`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${baseUrl}/volunteer`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${baseUrl}/events`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/gallery`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
  ];
}
