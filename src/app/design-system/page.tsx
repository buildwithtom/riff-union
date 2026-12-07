import type { Metadata } from "next";
import { ActionLink } from "@/components/ui/ActionLink";
import { SectionLabel } from "@/components/ui/SectionLabel";
import styles from "./DesignSystem.module.css";

export const metadata: Metadata = {
  title: "Design system",
  description:
    "An internal specimen of Riff Union’s edition colours, typography and controls.",
  robots: { index: false, follow: false },
};

const SWATCHES = [
  { label: "Canvas", style: styles.canvas, token: "background" },
  { label: "Surface", style: styles.surface, token: "surface" },
  { label: "Ink", style: styles.ink, token: "text-primary" },
  { label: "Accent", style: styles.accent, token: "brand" },
] as const;

export default function DesignSystemPage() {
  return (
    <div className={styles.sheet}>
      <header className={styles.intro}>
        <SectionLabel>Internal specimen</SectionLabel>
        <h1>Design system</h1>
        <p>
          Use the theme selector to inspect the same type, inks and controls in
          each edition.
        </p>
      </header>
      <section className={styles.spread} aria-labelledby="ink-heading">
        <h2 id="ink-heading">Colour</h2>
        <ul className={styles.swatches}>
          {SWATCHES.map(({ label, style, token }) => (
            <li key={token}>
              <span
                aria-hidden="true"
                className={`${styles.swatch} ${style}`}
              />
              <strong>{label}</strong>
              <code>--color-{token}</code>
            </li>
          ))}
        </ul>
      </section>
      <section className={styles.spread} aria-labelledby="type-heading">
        <h2 id="type-heading">Typography</h2>
        <dl className={styles.typeList}>
          <div>
            <dt>Display</dt>
            <dd className={styles.display}>United by music.</dd>
          </div>
          <div>
            <dt>Interface</dt>
            <dd>
              Keep a steady pulse. <span lang="ml">സംഗീതം</span>
            </dd>
          </div>
          <div>
            <dt>Notation</dt>
            <dd className={styles.notation}>Dm7 &nbsp; G7 &nbsp; Cmaj7</dd>
          </div>
        </dl>
      </section>
      <section className={styles.spread} aria-labelledby="interaction-heading">
        <h2 id="interaction-heading">Interaction</h2>
        <div className={styles.interaction}>
          <ActionLink href="/#practice">Open the practice study</ActionLink>
          <p>Tab to a link or theme control to inspect its focus outline.</p>
        </div>
      </section>
    </div>
  );
}
