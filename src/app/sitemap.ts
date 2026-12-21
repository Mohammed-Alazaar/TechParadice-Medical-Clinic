import type { MetadataRoute } from "next";
import { articles, doctors, services } from "@/lib/data";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const pages = ["", "/about", "/services", "/doctors", "/book", "/insurance", "/patients", "/faq", "/blog", "/careers", "/contact", "/emergency", "/privacy", "/terms", "/accessibility", "/security"];
  return [
    ...pages.map((p) => ({ url: `${base}${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.7 })),
    ...services.map((s) => ({ url: `${base}/services/${s.slug}`, priority: 0.8 })),
    ...doctors.map((d) => ({ url: `${base}/doctors/${d.slug}`, priority: 0.6 })),
    ...articles.map((a) => ({ url: `${base}/blog/${a.slug}`, lastModified: a.date, priority: 0.5 })),
  ];
}
