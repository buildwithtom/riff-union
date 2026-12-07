import type { MetadataRoute } from "next";
import { publicOrigin } from "@/lib/publication";
export const dynamic = "force-static";
export default function robots(): MetadataRoute.Robots {
  return publicOrigin
    ? {
        rules: { userAgent: "*", allow: "/" },
        sitemap: publicOrigin + "/sitemap.xml",
      }
    : { rules: { userAgent: "*", disallow: "/" } };
}
