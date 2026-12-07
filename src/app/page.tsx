import { GuitarPrint } from "@/components/art/GuitarPrint";
import { ActionLink } from "@/components/ui/ActionLink";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { PracticeSheet } from "@/features/practice/PracticeSheet";
import styles from "./Home.module.css";
import { homeMetadata, websiteSchema } from "@/lib/home-metadata";

export const metadata = homeMetadata;

export default function Home() {
  return (
    <>
      {websiteSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: websiteSchema }}
        />
      )}
      <section aria-labelledby="home-heading" className={styles.hero}>
        <div className={styles.intro}>
          <SectionLabel>Riff Union Play</SectionLabel>
          <h1 id="home-heading">
            United by
            <br />
            <em>music.</em>
          </h1>
          <p className={styles.lede}>
            A field guide for curious musicians. Pick up your instrument and
            settle into an original four-bar chord study.
          </p>
          <ActionLink href="#practice">Read the practice sheet</ActionLink>
        </div>
        <figure className={styles.plate}>
          <div className={styles.printFrame}>
            <GuitarPrint />
          </div>
          <figcaption>
            <span>Semi-hollow electric</span>
            <span>Original illustration</span>
          </figcaption>
        </figure>
      </section>
      <PracticeSheet />
    </>
  );
}
