import { catalogue } from "@/lib/catalogue";
export const dynamic = "force-dynamic";
import { SongLibrary } from "@/features/discovery/SongLibrary";

import { homeMetadata, websiteSchema } from "@/lib/home-metadata";
import styles from "./Home.module.css";

export const metadata = homeMetadata;

export default async function Home() {
  return (
    <div className={styles.library}>
      {websiteSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: websiteSchema }}
        />
      )}
      <h1>Song library</h1>
      <SongLibrary initial={await catalogue()} />
    </div>
  );
}
