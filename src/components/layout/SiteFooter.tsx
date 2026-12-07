import Link from "next/link";
import { Brand } from "./Brand";
import styles from "./Shell.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <Brand />
        <span className={styles.tagline}>United by music.</span>
        <Link
          prefetch={false}
          className={styles.footerLink}
          href="/design-system/"
        >
          Design system <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </footer>
  );
}
