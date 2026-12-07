import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Brand } from "./Brand";
import styles from "./Shell.module.css";

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Brand />
        <ThemeToggle />
      </div>
    </header>
  );
}
