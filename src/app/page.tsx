import { SONGS } from "@/data/songs";
import { SongLibrary } from "@/features/discovery/SongLibrary";
import { summarizeSong } from "@/features/discovery/search";
import { homeMetadata, websiteSchema } from "@/lib/home-metadata";
import styles from "./Home.module.css";

export const metadata = homeMetadata;

export default function Home() {
  return (
    <div className={styles.library}>
      {websiteSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: websiteSchema }}
        />
      )}
      <h1>Song library</h1>
      <SongLibrary songs={SONGS.map(summarizeSong)} />
    </div>
  );
}
