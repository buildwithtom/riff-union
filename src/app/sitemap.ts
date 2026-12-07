import type { MetadataRoute } from "next";
import { publicOrigin } from "@/lib/publication";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return publicOrigin ? [{ url: publicOrigin + "/" }] : [];
}
