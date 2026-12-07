import type { Metadata } from "next";
import { publicOrigin } from "./publication";

const title = "Song library | Riff Union";
const description =
  "Browse English and Malayalam songs, find guitar chords and transpose arrangements for practice.";
export const homeMetadata: Metadata = {
  title: { absolute: title },
  description,
  robots: { index: Boolean(publicOrigin), follow: Boolean(publicOrigin) },
  alternates: publicOrigin ? { canonical: publicOrigin + "/" } : undefined,
  openGraph: {
    type: "website",
    siteName: "Riff Union",
    locale: "en_US",
    title,
    description,
    url: publicOrigin,
  },
};

export const websiteSchema =
  publicOrigin &&
  JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Riff Union",
    url: publicOrigin + "/",
    inLanguage: "en",
  }).replace(/</g, "\\u003c");
