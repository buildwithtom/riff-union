import type { MetadataRoute } from "next";
import { catalogue } from "@/lib/catalogue";
import { publicOrigin } from "@/lib/publication";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!publicOrigin) return [];
  const urls = [{ url: publicOrigin + "/" }];
  for (let page = 0; ; page++) {
    const { songs, more } = await catalogue("", "", page);
    urls.push(
      ...songs.map((s) => ({ url: publicOrigin + "/songs/" + s.slug + "/" })),
    );
    if (!more) return urls;
  }
}
