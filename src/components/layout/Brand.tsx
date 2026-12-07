import Link from "next/link";
import styles from "./Shell.module.css";

export function Brand() {
  return (
    <Link href="/" aria-label="Riff Union home" className={styles.brand}>
      <svg
        viewBox="0 0 42 42"
        width="36"
        height="36"
        fill="none"
        aria-hidden="true"
      >
        <g fill="currentColor">
          <path d="M1 28 12 6h8L9 28z" />
          <path d="m10 34 14-28h8L18 34z" />
          <path d="m20 37 14-28h8L28 37z" />
        </g>
      </svg>
      <span>Riff Union</span>
    </Link>
  );
}
