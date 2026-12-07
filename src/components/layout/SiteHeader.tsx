import Link from "next/link";
import { ThemeSelect } from "@/components/ui/ThemeSelect";
import { Brand } from "./Brand";
import styles from "./Shell.module.css";

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Brand />
        <div className={styles.theme}>
          <ThemeSelect />
        </div>
        <nav className={styles.nav} aria-label="Primary">
          <Link href="/#practice">Practice sheet</Link>
          <Link prefetch={false} href="/design-system/">
            Design system
          </Link>
        </nav>
      </div>
    </header>
  );
}
