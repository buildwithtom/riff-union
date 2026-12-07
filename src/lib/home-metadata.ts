import type { Metadata } from "next";
import { publicOrigin } from "./publication";

const title = "Riff Union — United by music.";
const description =
  "An independent field guide for musicians. Explore an original four-bar practice study from Riff Union Play.";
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
