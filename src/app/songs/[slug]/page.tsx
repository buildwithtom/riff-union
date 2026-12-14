import { ReadingActivity } from "@/features/discovery/ReadingActivity";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { publishedSong } from "@/lib/catalogue";
import { SongReader } from "@/features/reader/SongReader";
import { publicOrigin } from "@/lib/publication";

type SongRoute = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: SongRoute): Promise<Metadata> {
  const { slug } = await params;
  const song = await publishedSong(slug);
  if (!song) notFound();
  const title = `${song.title} — guitar chords`;
  const description = `${song.title} by ${song.artist}. Guitar chord sheet in ${song.key} major with transposition and chord diagrams.`;
  const canonical = publicOrigin
    ? `${publicOrigin}/songs/${song.slug}/`
    : undefined;
  return {
    title,
    description,
    robots: { index: Boolean(publicOrigin), follow: Boolean(publicOrigin) },
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      title,
      description,
      siteName: "Riff Union",
      type: "website",
      url: canonical,
    },
  };
}

export default async function SongPage({ params }: SongRoute) {
  const { slug } = await params;
  const song = await publishedSong(slug);
  if (!song) notFound();
  return (
    <>
      <ReadingActivity slug={song.slug} />
      <SongReader key={song.slug} song={song} />
    </>
  );
}
