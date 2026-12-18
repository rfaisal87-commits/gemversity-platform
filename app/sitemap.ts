import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";

const siteUrl = "https://gemversity.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fixedRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/academy`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/knowledge`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/verify`, changeFrequency: "monthly", priority: 0.4 },
  ];

  try {
    const supabase = await createClient();
    const { data: courses } = await supabase
      .from("courses")
      .select("slug,updated_at")
      .eq("status", "published");

    const courseRoutes: MetadataRoute.Sitemap = (courses ?? []).map((course) => ({
      url: `${siteUrl}/academy/${course.slug}`,
      lastModified: course.updated_at ? new Date(course.updated_at) : undefined,
      changeFrequency: "monthly",
      priority: 0.7,
    }));
    return [...fixedRoutes, ...courseRoutes];
  } catch {
    return fixedRoutes;
  }
}
