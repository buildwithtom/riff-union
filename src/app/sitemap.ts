import type { MetadataRoute } from "next";
import { SONGS } from "@/data/songs";
import { publicOrigin } from "@/lib/publication";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  if (!publicOrigin) return [];
  return ["/", ...SONGS.map((song) => `/songs/${song.slug}/`)].map((path) => ({
    url: publicOrigin + path,
  }));
}
