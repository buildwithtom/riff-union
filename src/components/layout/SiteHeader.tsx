import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { AccountLink } from "@/features/auth/AccountLink";
import { Brand } from "./Brand";
import styles from "./Shell.module.css";

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Brand />
        <div className={styles.actions}>
          <AccountLink />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
